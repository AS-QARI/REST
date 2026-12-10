import assert from "node:assert/strict";
import test from "node:test";
import ts from "typescript";
import { readFile } from "node:fs/promises";

const source = await readFile(new URL("../app/workout-duration.ts", import.meta.url), "utf8");
const { outputText } = ts.transpileModule(source, { compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022 } });
const { workoutDurationMinutes } = await import(`data:text/javascript;base64,${Buffer.from(outputText).toString("base64")}`);

const at = (hhmm) => `2026-12-10T${hhmm}:00+03:00`;

test("first to last set", () => {
  assert.equal(workoutDurationMinutes([at("18:40"), at("18:00"), at("18:20")]), 40);
});

test("stops at a gap longer than 30 minutes", () => {
  assert.equal(workoutDurationMinutes([at("18:00"), at("18:25"), at("18:50"), at("21:00")]), 50);
  assert.equal(workoutDurationMinutes([at("18:00"), at("18:30")]), 30, "exactly 30 still counts");
});

test("one set or nothing is zero", () => {
  assert.equal(workoutDurationMinutes([at("18:00")]), 0);
  assert.equal(workoutDurationMinutes([]), 0);
});

test("days that started before tracking began show nothing", () => {
  assert.equal(workoutDurationMinutes([at("18:00"), at("18:20"), at("18:40")], "2026-12-11T00:00:00Z"), 0);
  assert.equal(workoutDurationMinutes([at("18:00"), at("18:20"), at("18:40")], "2026-12-10T00:00:00Z"), 40);
});
