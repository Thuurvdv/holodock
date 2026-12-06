import { strict as assert } from "node:assert";
import { test } from "node:test";
import { readFileSync } from "node:fs";
import ts from "typescript";

const source = readFileSync(new URL("../src/presentation.ts", import.meta.url), "utf8");
const { outputText } = ts.transpileModule(source, { compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022 } });
const { distributeCallouts, getEquipmentCategoryStyle } = await import(
  `data:text/javascript;base64,${Buffer.from(outputText).toString("base64")}`
);

test("callouts hold their order and separate within the available projection height", () => {
  assert.deepEqual(distributeCallouts([13, 30, 31, 90], 12, 88, 18), [13, 31, 49, 88]);
  assert.deepEqual(distributeCallouts([75, 76, 80], 20, 84, 18), [48, 66, 84]);
  assert.deepEqual(distributeCallouts([12, 13, 14], 10, 30, 18), [10, 20, 30]);
  assert.deepEqual(distributeCallouts([], 0, 100, 18), []);
});

test("category accents use names without requiring stored category types", () => {
  assert.equal(getEquipmentCategoryStyle("weapons").key, "weapons");
  assert.equal(getEquipmentCategoryStyle("Defence").key, "defense");
  assert.equal(getEquipmentCategoryStyle("  Engine ").key, "engines");
  assert.equal(getEquipmentCategoryStyle("Experimental drives").key, "neutral");
});
