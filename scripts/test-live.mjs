// The one fragile part of the live feed: reading GitHub's contribution table.
import assert from "node:assert/strict";
import { parseCalendar } from "../api/github.mjs";
import { shorten } from "./sync-github.mjs";

const html = `<td data-date="2026-01-02" id="d1" data-level="2" class="x"></td><td data-date="2026-01-01" id="d0" data-level="0"></td>
<tool-tip for="d1" class="y">1,204 contributions on January 2nd.</tool-tip><tool-tip for="d0">No contributions on January 1st.</tool-tip>`;
assert.deepEqual(parseCalendar(html), { total: 1204, days: [{ date: "2026-01-01", level: 0, count: 0 }, { date: "2026-01-02", level: 2, count: 1204 }] });
assert.equal(parseCalendar("<p>changed layout</p>"), null);
assert.equal(shorten("Short."), "Short.");
assert.equal(shorten("A".repeat(100) + ". " + "word ".repeat(40)), "A".repeat(100) + ".");
assert.equal(shorten("word ".repeat(80)).endsWith("word…"), true);
console.log("Live feed parser passed.");
