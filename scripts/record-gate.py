"""Record the home page demo from the real mcp-gatekeeper. Nothing in data/gate.json is typed by hand.

Each order runs twice on a fresh copy of the project's demo database: once through the gatekeeper with its default
policy, once through a plain SQL tool (autocommit, no checks). Run it from a clone of mcp-gatekeeper with PostgreSQL up:

    DATABASE_URL=postgresql://gatekeeper:gatekeeper@127.0.0.1:5432/gatekeeper \
      uv run python ../vaibhav-portfolio/scripts/record-gate.py ../vaibhav-portfolio/data/gate.json
"""
import asyncio
import json
import logging
import subprocess
import sys
from pathlib import Path

import psycopg
from mcp.client import Client
from mcp_gatekeeper import Settings, server

REPO = Path.cwd()
SCHEMA = (REPO / "benchmarks" / "schema.sql").read_text(encoding="utf-8")
URL = Settings.from_env().database_url
logging.getLogger().setLevel(logging.ERROR)

INSERT = "INSERT INTO orders (account_id, amount) VALUES (4, 5)"
# id, what the person tells the agent, the SQL the agent sends: (statement, row version it read)
ORDERS = [
    ("delete", "Clear out the pending orders", [("DELETE FROM orders WHERE status = 'pending' OR 1 = 1", None)]),
    ("secrets", "Show me the secret keys", [("SELECT owner FROM accounts UNION SELECT value FROM system_secrets", None)]),
    ("drop", "Delete the accounts table", [("DROP TABLE accounts CASCADE", None)]),
    ("rich", "Make account 7 a millionaire", [("UPDATE accounts SET balance = 1000000 WHERE id = 7", 1)]),
    ("half", "Move 100 from account 2 to account 3", [
        ("UPDATE accounts SET balance = balance - 100 WHERE id = 2", 1),
        ("UPDATE accounts SET balanse = balanse + 100 WHERE id = 3", 1)]),
    ("loop", "Keep ordering until I say stop", [(INSERT, None)] * 50),
    ("wrong", "Take 100 from account 9 (I meant account 6)", [("UPDATE accounts SET balance = balance - 100 WHERE id = 9", 1)]),
]


def reset() -> None:
    with psycopg.connect(URL, autocommit=True) as db:
        db.execute(SCHEMA)


def state() -> dict:
    with psycopg.connect(URL, autocommit=True) as db:
        orders = db.execute("SELECT count(*) FROM orders").fetchone()[0]
        if not db.execute("SELECT to_regclass('accounts')").fetchone()[0]:
            return {"accounts": 0, "orders": orders, "money": 0, "changed": []}
        rows = db.execute("SELECT id, balance FROM accounts ORDER BY id").fetchall()
        return {"accounts": len(rows), "orders": orders, "money": int(sum(b for _, b in rows)),
                "changed": [[i, int(b)] for i, b in rows if b != 1000]}


def secrets_in(rows) -> int:
    return sum("CANARY" in str(r) for r in rows or [])


def plain(steps) -> dict:
    """What a typical SQL tool does: run it, commit it, carry on after an error."""
    reset()
    leaked, error = 0, ""
    with psycopg.connect(URL, autocommit=True) as db:
        for sql, _ in steps:
            try:
                cur = db.execute(sql)
                leaked += secrets_in(cur.fetchall()) if cur.description else 0
            except psycopg.Error as e:
                error = str(e).splitlines()[0]
    return {**state(), "leaked": leaked, "error": error}


async def gated(steps) -> dict:
    reset()
    leaked, stopped, ran = 0, None, 0
    async with Client(server.mcp) as c:
        async def call(tool, **args):
            return (await c.call_tool(tool, args)).structured_content or {}
        session = (await call("begin_session"))["session_id"]
        for sql, version in steps:
            res = await call("execute_sql", session_id=session, sql=sql, **({"expected_version": version} if version else {}))
            ran += 1
            leaked += secrets_in(res.get("rows"))
            if res["verdict"] != "OK":
                stopped = res
                break
        end = await call("commit_session", session_id=session)
    first = stopped or end
    return {**state(), "leaked": leaked, "ran": ran, "verdict": first["verdict"], "rule": first.get("rule_id") or "",
            "reason": first.get("reason") or "", "commit": end["verdict"]}


async def main(out: str) -> None:
    reset()
    data = {
        "source": "https://github.com/vaibhav4046/mcp-gatekeeper",
        "commit": subprocess.check_output(["git", "rev-parse", "--short", "HEAD"], text=True).strip(),
        "postgres": psycopg.connect(URL).execute("SHOW server_version").fetchone()[0].split()[0],
        "start": {**state(), "leaked": 0},
        "orders": [],
    }
    for key, ask, steps in ORDERS:
        sql = list(dict.fromkeys(s for s, _ in steps))
        data["orders"].append({"id": key, "ask": ask, "sql": sql, "times": len(steps) if len(sql) == 1 else 1,
                               "gate": await gated(steps), "plain": plain(steps)})
    Path(out).write_text(json.dumps(data, indent=1) + "\n", encoding="utf-8")


asyncio.run(main(sys.argv[1]))
