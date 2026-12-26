import { CARDS, CHAPTERS } from '../data/cards.js';
export { CHAPTERS };
const key = 'abyss-card-edits-v1';
function load() {
  try {
    return JSON.parse(localStorage.getItem(key) || '{}');
  } catch {
    return {};
  }
}
let edits = load();
export function loadCards() {
  return [
    ...new Map(
      [
        ...CARDS,
        ...Object.values(edits).filter((e) => e.id.startsWith('custom_') || CARDS.some((c) => c.id === e.id)),
      ].map((c) => [c.id, c]),
    ).values(),
  ];
}
export function saveCard(card) {
  const next = { ...edits, [card.id]: card };
  localStorage.setItem(key, JSON.stringify(next));
  edits = next;
}
export const exportCards = () => JSON.stringify(loadCards(), null, 2);
