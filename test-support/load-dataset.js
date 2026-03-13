import fs from "node:fs";

export function loadDataset(name) {
  return JSON.parse(
    fs.readFileSync(new URL(`../datasets/${name}.json`, import.meta.url), "utf8"),
  );
}
