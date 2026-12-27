import test from "node:test";
import assert from "node:assert/strict";
import { safeInternalPath } from "../src/lib/safe-path";

test("keeps paths inside the portal", () => {
  assert.equal(safeInternalPath("/applicant/application/1?begin=1"), "/applicant/application/1?begin=1");
});

test("refuses anything a browser would send elsewhere", () => {
  for (const bad of ["https://evil.example", "//evil.example", "/\\evil.example", "/\t/evil.example", "javascript:alert(1)", "", null, undefined, ["/a"]]) {
    assert.equal(safeInternalPath(bad), null);
  }
});
