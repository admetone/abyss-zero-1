import type { Localized } from './characters';
export type StatKey = 'oxygen' | 'order' | 'resources' | 'sanity';
export interface Choice {
  label: Localized;
  effects: Partial<Record<StatKey, number>>;
  setsFlag?: string;
}
export interface Card {
  id: string;
  character: string;
  chapter: number;
  minDay?: number;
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
