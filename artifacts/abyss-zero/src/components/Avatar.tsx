import { useId, type ReactNode } from 'react';
import { motion, useTransform, type MotionValue } from 'framer-motion';

/*
 * Portraits share one 300x400 frame: a backdrop that drifts against the drag,
 * and a figure that drifts with it. To add a character, write a scene and
 * register it in SCENES under the character's `avatar` key.
 */
interface SceneProps {
  accent: string;
  id: string;
}
interface Scene {
  Back: (p: SceneProps) => ReactNode;
  Figure: (p: SceneProps) => ReactNode;
}

const lyra: Scene = {
  // Specimen columns in a flooded laboratory.
  Back: ({ accent, id }) => (
    <>
      {[-6, 52, 226, 284].map((x, i) => (
        <g key={x}>
          <rect x={x} y={-20} width={40} height={350} rx={18} fill={`url(#${id}tube)`} stroke={accent} strokeOpacity={0.28} />
          <circle cx={x + 20} cy={70 + i * 34} r={9} fill={accent} opacity={0.3} />
          <path
            d={`M${x + 12} ${74 + i * 34}q-4 22 3 42m5-42q4 26-2 54m8-54q5 18 0 36`}
            fill="none"
            stroke={accent}
            strokeOpacity={0.4}
          />
          <path d={`M${x + 7} 0v290`} stroke="#d8fbff" strokeOpacity={0.12} strokeWidth={2} />
        </g>
      ))}
    </>
  ),
  Figure: ({ accent, id }) => (
    <>
      <path d="M92 172C82 96 114 58 154 58c46 0 66 40 58 114l6 74c-34 16-98 16-132 0z" fill="#06131f" />
      <path d="M154 58c46 0 66 40 58 114l6 74" fill="none" stroke={accent} strokeOpacity={0.75} strokeWidth={2} />
      <path d="M130 208l-4 66 26 30 26-30-6-66z" fill="#143346" />
      <path d="M152 224l20-14 6 64-26 30z" fill="#2b6174" />
      <path d="M107 148c-1-38 15-60 45-60s44 22 43 60c-1 38-17 68-43 84-26-16-44-46-45-84z" fill={`url(#${id}skin)`} />
      <path d="M107 148c-1-38 15-60 43-60l-4 74-9 28 13 5-2 36c-24-16-40-45-41-83z" fill="#0a2131" opacity={0.82} />
      <path d="M150 162l9 30-11 5" fill="none" stroke="#0b2636" strokeWidth={2.5} />
      <path d="M135 210q16-7 32 0-16 11-32 0z" fill="#0d2b3b" />
      <path d="M144 219q8 3 15 0" stroke="#9adbe6" strokeOpacity={0.5} fill="none" />
      <path d="M98 172C90 108 116 70 158 72c34 2 52 34 46 98-6-30-18-48-40-60-14 20-38 28-56 30z" fill="#0a1f2f" />
      <path d="M164 110c22 12 34 30 40 60M118 124c18-6 32-14 40-28M112 112c16-6 28-14 36-26" fill="none" stroke={accent} strokeOpacity={0.34} />
      <path d="M102 144l49 3 48-3-5 25c-14 9-30 7-38-5h-10c-8 12-25 14-39 5z" fill={`url(#${id}lens)`} stroke="#d4fdff" strokeOpacity={0.75} />
      <path d="M170 148l-12 14m24-14l-16 21" stroke="#f1ffff" strokeOpacity={0.75} strokeWidth={2} />
      <path d="M14 400c4-84 52-112 114-136l24 40 26-40c62 24 106 52 110 136z" fill={`url(#${id}coat)`} />
      <path d="M128 264l-22 22 20 24-10 14 34 76 2-96zM178 264l22 22-20 24 10 14-38 76v-96z" fill="#1d5063" />
      <path d="M178 264l22 22-20 24 10 14-38 76" fill="none" stroke={accent} strokeOpacity={0.6} />
      <path d="M182 266c58 24 100 52 104 134" fill="none" stroke={accent} strokeOpacity={0.55} strokeWidth={2} />
      <circle cx={232} cy={284} r={62} fill={`url(#${id}glow)`} />
      <rect x={214} y={236} width={36} height={86} rx={13} fill="#0a2b3a" fillOpacity={0.8} stroke={accent} />
      <rect x={211} y={230} width={42} height={12} rx={4} fill="#1c4252" />
      <path d="M220 272q12-20 24 0-3 7-12 7t-12-7zm3 7q-4 13 2 24m7-24q3 14-1 28m9-28q4 11-1 22" fill={accent} fillOpacity={0.8} stroke={accent} strokeWidth={1.5} />
      <path d="M262 400c10-36 6-66-6-84l-44-6c-9 2-7 12 2 13-9 2-8 13 2 14-7 3-5 12 4 13-4 18-8 30-20 50z" fill="#0c2535" stroke={accent} strokeOpacity={0.4} />
    </>
  ),
};

const marcus: Scene = {
  // A sealed pressure hatch under an alarm lamp.
  Back: ({ accent }) => (
    <>
      <circle cx={150} cy={160} r={148} fill="#0b1420" stroke="#2c3b4c" strokeWidth={12} />
      <circle cx={150} cy={160} r={118} fill="none" stroke={accent} strokeOpacity={0.3} strokeWidth={2} />
      {Array.from({ length: 12 }, (_, i) => (
        <g key={i} transform={`rotate(${i * 30} 150 160)`}>
          <circle cx={150} cy={12} r={5} fill="#33475a" />
          {i % 3 === 0 && <path d="M145 54h10v52h-10z" fill="#1c2c3c" />}
        </g>
      ))}
      <path d="M-20-10L88 0 20 330H-20z" fill={accent} opacity={0.09} />
      <path d="M320-10L212 0l68 330h40z" fill={accent} opacity={0.17} />
    </>
  ),
  Figure: ({ accent, id }) => (
    <>
      <path d="M-6 400l8-82c22-36 70-48 110-60h76c40 12 88 24 110 60l8 82z" fill={`url(#${id}coat)`} />
      <path d="M2 318c18-30 52-42 86-52l-12 58-40 20-38 6zM298 318c-18-30-52-42-86-52l12 58 40 20 38 6z" fill="#1b2835" />
      <path d="M212 266c34 10 68 22 86 52l4 32" fill="none" stroke={accent} strokeWidth={2.5} strokeOpacity={0.85} />
      <path d="M20 330l52-16M280 330l-52-16" stroke="#3b4d5e" strokeWidth={3} />
      <path d="M118 202h64l14 62-46 26-46-26z" fill="#111d29" />
      <path d="M96 250l26-20 28 24 28-24 26 20 14 48-68 26-68-26z" fill="#223342" />
      <path d="M150 254l28-24 26 20 14 48-68 26z" fill="#30333f" />
      <path d="M178 230l26 20 14 48" fill="none" stroke={accent} strokeOpacity={0.8} strokeWidth={2} />
      <path d="M100 126c0-38 22-56 50-56s50 18 50 56l-3 60-16 38-31 13-31-13-16-38z" fill={`url(#${id}skin)`} />
      <path d="M100 126c0-38 22-56 48-56l-3 82-8 34 12 7 1 44-31-13-16-38z" fill="#0c1621" opacity={0.86} />
      <path d="M168 168l28-10-2 28-16 14z" fill="#e88496" opacity={0.25} />
      <path d="M108 188l26 8 16-6 16 6 28-8-13 36-31 13-31-13z" fill="#101722" opacity={0.78} />
      <path d="M131 210q19-7 38-1" fill="none" stroke="#04090f" strokeWidth={4} />
      <path d="M150 154l10 32-10 6-11-5" fill="none" stroke="#070f18" strokeWidth={3} />
      <path d="M97 140c-6-54 20-78 53-78s59 24 53 78l-9-26-16-16h-56l-16 16z" fill="#070d15" />
      <path d="M172 66c22 10 34 34 31 74" fill="none" stroke={accent} strokeOpacity={0.8} strokeWidth={2} />
      <path d="M106 138l40 11h8l40-11-3 16-34 6h-14l-34-6z" fill="#050b12" />
      <path d="M118 159l20 2-6 5h-10z" fill="#c4d5de" />
      <circle cx={128} cy={162} r={2.5} fill="#050b14" />
      <path d="M113 128l10 22m3 14l9 24" stroke="#7c5963" strokeWidth={2.5} />
      <path d="M190 146l14-8v46l-10 6z" fill="#263441" />
      <circle cx={174} cy={160} r={34} fill={`url(#${id}glow)`} />
      <circle cx={174} cy={160} r={16} fill="#0a121b" stroke="#52667a" strokeWidth={4} />
      <circle cx={174} cy={160} r={7} fill={accent} />
      <circle cx={171} cy={157} r={2.500} fill="#ffe3e8" />
      <path d="M232 300l12 5v12c0 9-6 14-12 17-6-3-12-8-12-17v-12z" fill="none" stroke={accent} strokeWidth={2} />
    </>
  ),
};

const noah: Scene = {
  // Something vast has opened its eye behind him.
  Back: ({ accent, id }) => (
    <>
      <ellipse cx={150} cy={142} rx={186} ry={140} fill={`url(#${id}iris)`} />
      {[62, 84, 106, 128, 150].map((r) => (
        <ellipse key={r} cx={150} cy={142} rx={r * 1.2} ry={r * 0.92} fill="none" stroke={accent} strokeOpacity={0.42 - r / 480} strokeWidth={r % 4 ? 1 : 2} strokeDasharray={`${r / 5} 5`} />
      ))}
      <path
        d="M-10 330C40 280-6 214 26 168c20-30 40-8 26 8M310 330c-50-50-4-116-36-162-20-30-40-8-26 8M-10 250C20 200-10 120 24 70c16-22 34-6 22 8M310 250c-30-50 0-130-34-180-16-22-34-6-22 8"
        fill="none"
        stroke="#0a0a1b"
        strokeWidth={15}
        strokeLinecap="round"
      />
      <path d="M-4 330C46 280 0 214 32 170M304 330c-50-50-4-116-36-160" fill="none" stroke={accent} strokeOpacity={0.45} strokeWidth={1.5} />
    </>
  ),
  Figure: ({ accent, id }) => (
    <>
      <path d="M150 36C94 42 66 98 72 176c4 50-14 88-60 122L0 400h300l-12-102c-46-34-64-72-60-122 6-78-22-134-78-140z" fill={`url(#${id}coat)`} />
      <path d="M150 36c56 6 84 62 78 140-4 50 14 88 60 122M150 36C94 42 66 98 72 176" fill="none" stroke={accent} strokeOpacity={0.7} strokeWidth={2} />
      <path d="M150 74c-38 4-54 44-52 96 2 42 22 78 52 104 30-26 50-62 52-104 2-52-14-92-52-96z" fill="#04050d" />
      <path d="M88 110c-6 50-2 98-34 154M212 110c6 50 2 98 34 154M76 250c4 50-10 96-22 150M224 250c-4 50 10 96 22 150M104 262c4 50-4 96-10 138M196 262c-4 50 4 96 10 138" fill="none" stroke={accent} strokeOpacity={0.2} strokeWidth={2} />
      <path d="M116 158c0-34 12-52 34-52s34 18 34 52l-6 40-28 34-28-34z" fill={`url(#${id}skin)`} />
      <path d="M116 158c0-34 12-52 32-52l-2 60-6 26 10 6v34l-28-34z" fill="#090a18" opacity={0.75} />
      <path d="M121 176l16 8-8 18zM179 176l-16 8 8 18z" fill="#080817" opacity={0.75} />
      <path d="M150 158l7 28-7 5-7-5z" fill="#7f6da9" opacity={0.5} />
      <path d="M120 150l22 8-4 10-16-4zM180 150l-22 8 4 10 16-4z" fill="#050510" />
      <circle cx={132} cy={160} r={18} fill={`url(#${id}glow)`} />
      <circle cx={168} cy={160} r={18} fill={`url(#${id}glow)`} />
      <path d="M124 158q8-3 14 4-8 4-14-4zM176 158q-8-3-14 4 8 4 14-4z" fill="#fbf5ff" />
      <path d="M118 188l18 12 14-6 14 6 18-12c4 48-14 108-32 146-18-38-36-98-32-146z" fill={`url(#${id}beard)`} />
      <path d="M128 202c0 40 10 80 20 116M138 206c0 36 6 70 11 96M172 202c0 40-10 80-20 116M162 206c0 36-6 70-11 96M150 204v114" fill="none" stroke="#1a1533" strokeWidth={1.5} />
      <path d="M139 209q11-5 22 0" fill="none" stroke="#120e25" strokeWidth={3} />
      <ellipse cx={150} cy={128} rx={6} ry={8.500} fill="none" stroke={accent} strokeWidth={2} />
      <path d="M150 38c6-30 58-34 66 6 3 14 0 26-4 36" fill="none" stroke="#3b2f63" strokeWidth={4} />
      <circle cx={211} cy={88} r={42} fill={`url(#${id}glow)`} />
      <circle cx={211} cy={88} r={8} fill="#f1e6ff" />
    </>
  ),
};

// Anyone without a portrait yet arrives in a sealed diving helmet.
const diver: Scene = {
  Back: ({ accent }) => (
    <>
      {[70, 110, 150, 190].map((r) => (
        <circle key={r} cx={150} cy={160} r={r} fill="none" stroke={accent} strokeOpacity={0.32 - r / 800} />
      ))}
      <path d="M150 160L40-20h90z" fill={accent} opacity={0.12} />
    </>
  ),
  Figure: ({ accent, id }) => (
    <>
      <path d="M8 400c6-80 48-114 104-126h76c56 12 98 46 104 126z" fill={`url(#${id}coat)`} />
      <path d="M90 250h120l18 40H72z" fill="#203b4c" stroke={accent} strokeOpacity={0.45} />
      <circle cx={150} cy={162} r={92} fill="#102535" stroke="#36566a" strokeWidth={5} />
      <path d="M150 70a92 92 0 0 1 92 92" fill="none" stroke={accent} strokeWidth={3} />
      <circle cx={150} cy={164} r={58} fill="#04101a" stroke="#4c7084" strokeWidth={10} />
      <circle cx={150} cy={164} r={50} fill={`url(#${id}glow)`} />
      <path d="M116 150q8-26 34-32" fill="none" stroke="#e0fbff" strokeWidth={5} strokeLinecap="round" />
      {[0, 60, 120, 180, 240, 300].map((a) => (
        <circle key={a} cx={150} cy={106} r={4} fill="#a5c5d2" transform={`rotate(${a} 150 164)`} />
      ))}
      <path d="M242 170c34 20 20 70 34 110" fill="none" stroke="#28495c" strokeWidth={13} />
    </>
  ),
};

const SCENES: Record<string, Scene> = { lyra, marcus, noah };

interface AvatarProps {
  avatar: string;
  accent: string;
  label: string;
  x: MotionValue<number>;
}

export function Avatar({ avatar, accent, label, x }: AvatarProps) {
  const id = `a${useId().replace(/[^a-zA-Z0-9]/g, '')}`;
  const { Back, Figure } = SCENES[avatar] ?? diver;
  const backX = useTransform(x, [-220, 220], [15, -15]);
  const figureX = useTransform(x, [-220, 220], [-9, 9]);

  return (
    <svg viewBox="0 0 300 400" preserveAspectRatio="xMidYMin slice" role="img" aria-label={label}>
      <defs>
        <radialGradient id={`${id}bg`} cx="50%" cy="38%" r="75%">
          <stop offset="0" stopColor={accent} stopOpacity={0.36} />
          <stop offset="0.55" stopColor={accent} stopOpacity={0.09} />
          <stop offset="1" stopColor={accent} stopOpacity={0} />
        </radialGradient>
        <radialGradient id={`${id}glow`}>
          <stop offset="0" stopColor={accent} stopOpacity={0.75} />
          <stop offset="0.35" stopColor={accent} stopOpacity={0.24} />
          <stop offset="1" stopColor={accent} stopOpacity={0} />
        </radialGradient>
        <radialGradient id={`${id}iris`}>
          <stop offset="0" stopColor="#efe2ff" stopOpacity={0.8} />
          <stop offset="0.3" stopColor={accent} stopOpacity={0.5} />
          <stop offset="1" stopColor={accent} stopOpacity={0} />
        </radialGradient>
        <linearGradient id={`${id}skin`} x1="0" x2="1" y1="0.7" y2="0.2">
          <stop offset="0.2" stopColor="#243c4c" />
          <stop offset="0.75" stopColor="#7f9ba6" />
          <stop offset="1" stopColor={accent} />
        </linearGradient>
        <linearGradient id={`${id}lens`} x1="0" x2="1">
          <stop offset="0" stopColor={accent} stopOpacity={0.35} />
          <stop offset="1" stopColor={accent} stopOpacity={0.95} />
        </linearGradient>
        <linearGradient id={`${id}coat`} x1="0" x2="1">
          <stop offset="0" stopColor="#07121d" />
          <stop offset="0.7" stopColor="#142a3a" />
          <stop offset="1" stopColor="#1e3a4a" />
        </linearGradient>
        <linearGradient id={`${id}beard`} x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" stopColor="#b7a8d6" />
          <stop offset="1" stopColor="#3b3060" />
        </linearGradient>
        <linearGradient id={`${id}tube`} x1="0" x2="1">
          <stop offset="0" stopColor={accent} stopOpacity={0.03} />
          <stop offset="1" stopColor={accent} stopOpacity={0.17} />
        </linearGradient>
      </defs>
      <rect width={300} height={400} fill="#071320" />
      <rect width={300} height={400} fill={`url(#${id}bg)`} />
      <motion.g style={{ x: backX }}>
        <Back accent={accent} id={id} />
      </motion.g>
      <motion.g style={{ x: figureX }}>
        <Figure accent={accent} id={id} />
      </motion.g>
    </svg>
  );
}
