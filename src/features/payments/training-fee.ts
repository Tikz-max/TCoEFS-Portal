type Fees = { fees: number | string | null; fee_type?: string | null; fee_tiers?: Array<{ label: string; amount: number | string }> | null };

/** Fee groups a participant can choose between, or an empty list when everyone pays the same. */
export function feeTiersOf(programme: Fees | null) {
  if (programme?.fee_type !== "tiered" || !Array.isArray(programme.fee_tiers)) return [];
  return programme.fee_tiers.map((t) => ({ label: t.label, amount: Number(t.amount) })).filter((t) => t.label && t.amount > 0);
}

/** The amount owed for a training programme. Asks for a group when there is more than one. */
export function trainingFee(programme: Fees | null, tierLabel?: string): number {
  if (!programme) throw new Error("Training programme not found.");
  const tiers = feeTiersOf(programme);
  if (tiers.length === 0) return Number(programme.fees) || 0;
  const tier = tiers.find((t) => t.label === tierLabel);
  if (!tier) throw new Error("Choose the fee that applies to you.");
  return tier.amount;
}
