import test from "node:test";
import assert from "node:assert/strict";
import { loadDataset } from "./load-dataset.js";

export function assertSingleOutputCases(fixtureName, title, runner, outputKey = "result") {
  const fixture = loadDataset(fixtureName);
  for (const scenario of fixture.cases) {
    test(`${title} [${scenario.id}]`, () => {
      assert.equal(runner(scenario.inputs), scenario.outputs[outputKey]);
    });
  }
}

export function assertCustomCases(fixtureName, title, runner, verify) {
  const fixture = loadDataset(fixtureName);
  for (const scenario of fixture.cases) {
    test(`${title} [${scenario.id}]`, () => {
      verify(runner(scenario.inputs), scenario.outputs, scenario.inputs, assert);
    });
  }
}
