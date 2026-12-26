// Keep the authored cards intact. Only tune the gameplay effects, before local editor overrides.
const adjustments = {
  s3_sky: [{ sanity: 15 }, { oxygen: 10, sanity: -15 }],
  s3_coffee: [
    { resources: -15, sanity: 20 },
    { order: 15, sanity: -15 },
  ],
  s3_minisub: [
    { oxygen: -10, resources: 20 },
    { order: 10, resources: -10 },
  ],
  s3_prayer: [
    { order: -10, sanity: 20 },
    { order: 15, sanity: -15 },
  ],
  s3_dive: [{ oxygen: -15 }, { oxygen: 20, resources: -5 }],
  s3_refinery: [
    { oxygen: -20, resources: 20 },
    { oxygen: 10, resources: -10 },
  ],
  s4_mural: [{ order: 15, sanity: -15 }, { sanity: 15 }],
  s4_fish: [
    { oxygen: 15, resources: -5 },
    { oxygen: 10, sanity: -10 },
  ],
  s4_uvlamps: [
    { oxygen: -15, sanity: 20 },
    { oxygen: 10, sanity: -15 },
  ],
  s5_celebrations: [{ order: 10 }, { order: -15, sanity: 20 }],
  s7_117_cardgame: [{ sanity: 15 }, { order: -10, sanity: -10 }],
  s8_137_school: [
    { resources: -10, sanity: 20 },
    { resources: 15, sanity: -20 },
  ],
  s12_192_salute: [{ sanity: 15 }, { order: 15 }],
  s12_197_circle: [{ sanity: 25 }, { order: 15, sanity: 5 }],
  s3_crack: [
    { oxygen: -15, resources: 10, sanity: -10 },
    { oxygen: 10, resources: -15, sanity: 5 },
  ],
  s3_pressure: [
    { oxygen: 10, resources: 5, sanity: -15 },
    { oxygen: -15, resources: -5, sanity: 10 },
  ],
  s3_surplus: [
    { oxygen: -10, order: -10, resources: 15 },
    { oxygen: -15, resources: -5, sanity: 5 },
  ],
  s3_algae: [
    { oxygen: 20, resources: 5, sanity: -20 },
    { oxygen: -10, resources: -5, sanity: 10 },
  ],
  s5_deal: [
    { oxygen: -15, order: -5, resources: 10, sanity: -10 },
    { oxygen: -5, order: 10, resources: -10, sanity: 5 },
  ],
  s4_gate: [
    { oxygen: -10, order: -10, resources: 15, sanity: -10 },
    { oxygen: -5, order: 5, resources: -5, sanity: 10 },
  ],
};
export function balance(card) {
  const pair = adjustments[card.id];
  if (!pair) return card;
  return { ...card, left: { ...card.left, effects: pair[0] }, right: { ...card.right, effects: pair[1] } };
}
