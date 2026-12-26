import { spawnSync } from "node:child_process";

const result = spawnSync("uv", ["run", "scripts/build_resume.py"], { stdio: "inherit" });
process.exit(result.status ?? 1);
