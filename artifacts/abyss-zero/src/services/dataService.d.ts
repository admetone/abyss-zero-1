import type { Card } from '../data/cards';
export { CHAPTERS } from '../data/cards';
export declare function loadCards(): Card[];
export declare function saveCard(card: Card): void;
export declare function exportCards(): string;
export declare function lookupCard(id: string): Card | undefined;
