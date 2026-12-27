import test from "node:test";
import assert from "node:assert/strict";
import { feeTiersOf, trainingFee } from "../src/features/payments/training-fee";

const tiered = { fees: 25000, fee_type: "tiered", fee_tiers: [{ label: "Students", amount: 25000 }, { label: "Non-Students", amount: "35000" }] };

test("one fee for everyone", () => {
  assert.equal(trainingFee({ fees: "25000", fee_type: "single", fee_tiers: [] }), 25000);
  assert.deepEqual(feeTiersOf({ fees: 1, fee_type: "single" }), []);
});

test("fee groups must be chosen and must exist", () => {
  assert.equal(trainingFee(tiered, "Non-Students"), 35000);
  assert.throws(() => trainingFee(tiered), /Choose the fee/);
  assert.throws(() => trainingFee(tiered, "Free for me"), /Choose the fee/);
});
