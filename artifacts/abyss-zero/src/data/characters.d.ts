export type Localized = { ar: string; en: string };
export interface Character {
  id: string;
  avatar: string;
  image: string;
  accent: string;
  name: Localized;
  role: Localized;
}
export declare const CHARACTERS: Record<string, Character>;
