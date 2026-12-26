import { useState } from 'react';
import { useMotionValue } from 'framer-motion';
import { CHARACTERS } from '@/data/characters';
import { Avatar } from './Avatar';
export function Portrait({ id, lang }: { id: string; lang: 'ar' | 'en' }) {
  const [failed, fail] = useState(false),
    x = useMotionValue(0),
    c = CHARACTERS[id];
  return failed ? (
    <Avatar avatar={id} label={c.name[lang]} accent={c.accent} x={x} />
  ) : (
    <img
      className="portrait"
      draggable={false}
      alt={c.name[lang]}
      src={import.meta.env.BASE_URL + c.image.replace('/images/', 'characters/')}
      onError={() => fail(true)}
    />
  );
}
