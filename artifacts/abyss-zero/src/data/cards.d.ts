import type { Localized } from './characters';
export type StatKey = 'oxygen' | 'order' | 'resources' | 'sanity';
export interface Choice {
  oceanFall?: boolean;
  item?: 'ring' | 'book' | 'pact' | 'vial';
  ending?: import('./endings').EndingId;
  label: Localized;
  effects: Partial<Record<StatKey, number>>;
  setsFlag?: string;
  /** Card drawn immediately after this choice. Linked cards never appear at random. */
  nextCardId?: string;
}
export interface Card {
  isOneTimeStory?: boolean;
  forcedDay?: number;
  opening?: boolean;
  final?: boolean;
  id: string;
  character: string;
  chapter: number;
  minDay?: number;
  drawChance?: number;
  chapterOnly?: boolean;
  requiredFlag?: string;
  setsFlag?: string;
  once?: boolean;
  text: Localized;
  left: Choice;
  right: Choice;
}
export interface Chapter {
  id: number;
  minDay: number;
  title: Localized;
}
export declare const CHAPTERS: Chapter[];
export declare const CARDS: Card[];
