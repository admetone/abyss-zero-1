import { CARDS, CHAPTERS } from '../data/cards.js';
import { balance } from '../data/balance.js';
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
const base = CARDS.map(balance);
function buildDeck() {
  const byId = new Map(base.map((card) => [card.id, card]));
  for (const card of Object.values(edits)) {
    const original = byId.get(card.id);
    if (!original && !card.id.startsWith('custom_')) continue;
    // Older user edits predate rarity; retain their custom text and effects.
    byId.set(
      card.id,
      original?.drawChance !== undefined
        ? {
            ...card,
            minDay: original.minDay,
            drawChance: original.drawChance,
            chapterOnly: original.chapterOnly,
          }
        : card,
    );
  }
  return byId;
}
let deck = buildDeck();
export const loadCards = () => Array.from(deck.values());
export const lookupCard = (id) => deck.get(id);
export function saveCard(card) {
  const next = { ...edits, [card.id]: card };
  localStorage.setItem(key, JSON.stringify(next));
  edits = next;
  deck = buildDeck();
}
export const exportCards = () => JSON.stringify(loadCards(), null, 2);
