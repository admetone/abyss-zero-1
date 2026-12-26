import { useEffect } from 'react';
import { animate, motion, useMotionValue, useSpring, useTransform, type MotionValue } from 'framer-motion';
import { Brain, Package, ShieldHalf, Wind, type LucideIcon } from 'lucide-react';
import type { StatKey } from '@/data/cards';

export const STAT_ICONS: Record<StatKey, LucideIcon> = {
  oxygen: Wind,
  order: ShieldHalf,
  resources: Package,
  sanity: Brain,
};

/** Both ends kill, so both ends count as critical. */
export const isCritical = (value: number) => value <= 20 || value >= 80;

interface TankProps {
  stat: StatKey;
  value: number;
  /** Drag offset of the card; the water inside tilts with it. */
  lean: MotionValue<number>;
  iconSize?: number;
}

export function Tank({ stat, value, lean, iconSize = 21 }: TankProps) {
  const Icon = STAT_ICONS[stat];
  const level = useMotionValue(value);
  const y = useTransform(level, (v) => `${100 - v}%`);
  const slosh = useSpring(useTransform(lean, [-160, 160], [11, -11]), { stiffness: 90, damping: 7, mass: 0.7 });

  useEffect(() => {
    const move = animate(level, value, { type: 'spring', stiffness: 60, damping: 13 });
    return () => move.stop();
  }, [level, value]);

  return (
    <div className="tank" data-critical={isCritical(value)}>
      <motion.div className="tank-water" style={{ y }}>
        <motion.div style={{ rotate: slosh }} />
      </motion.div>
      <Icon size={iconSize} strokeWidth={1.75} aria-hidden="true" />
    </div>
  );
}
