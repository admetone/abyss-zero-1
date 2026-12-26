import { CARDS, CHAPTERS } from '../data/cards.js';
export { CHAPTERS };
import { versionedStore } from './storage.js';
import { CHARACTERS } from '../data/characters.js';
const store = versionedStore('abyss-card-edits');
let edits = store.read() ?? {};
function localized(text) {
  return typeof text?.en === 'string' && typeof text?.ar === 'string';
}
function valid(card) {
  return (
    typeof card?.id === 'string' &&
    Object.hasOwn(CHARACTERS, card.character) &&
    CHAPTERS.some((c) => c.id === card.chapter) &&
    localized(card.text) &&
    [card.left, card.right].every(
      (choice) =>
        localized(choice?.label) &&
        choice.effects &&
        typeof choice.effects === 'object' &&
        Object.values(choice.effects).every(Number.isFinite),
    )
  );
}
const base = CARDS;
function buildDeck() {
  const byId = new Map(base.map((card) => [card.id, card]));
  for (const card of Object.values(edits)) {
    if (!valid(card)) continue;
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
  if (!valid(card) || !store.write(next)) throw Error('Card changes could not be saved');
  edits = next;
  deck = buildDeck();
}
export const exportCards = () => JSON.stringify(loadCards(), null, 2);
