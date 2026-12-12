import { useId, type ReactNode } from 'react';

/* Palette sampled from the reference frames. */
const NAVY = '#0B3B78';
const INK = '#0A1222';
const RING = '#6683A8';
const BAND = '#B9CCE1';

interface Props {
  id: string;
  className?: string;
}

/** Per-device geometric silhouettes (viewBox 480×440). Each model has its own geometry. */
export function Silhouette({ id, className }: Props) {
  const uid = useId().replace(/:/g, '');
  const g = (n: string) => `${n}-${uid}`;
  const url = (n: string) => `url(#${g(n)})`;

  const defs = (
    <defs>
      <linearGradient id={g('cup')} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#E8F1FA" />
        <stop offset="1" stopColor="#8FB2D8" />
      </linearGradient>
      <linearGradient id={g('dark')} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#3E5C80" />
        <stop offset="1" stopColor="#14243C" />
      </linearGradient>
      <radialGradient id={g('ref')} cx="0.5" cy="0.35" r="0.7">
        <stop offset="0" stopColor="#F4F9FE" />
        <stop offset="1" stopColor="#B7D3EF" />
      </radialGradient>
      <pattern id={g('mesh')} width="9" height="9" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
        <rect width="9" height="9" fill="#7E9FC6" />
        <path d="M0 0H9M0 0V9" stroke="#24497A" strokeWidth="2.2" />
      </pattern>
      <pattern id={g('grill')} width="8" height="8" patternUnits="userSpaceOnUse">
        <rect width="8" height="8" fill="#E7EFF8" />
        <circle cx="4" cy="4" r="1.5" fill="#2A3D59" />
      </pattern>
      <pattern id={g('knit')} width="6" height="10" patternUnits="userSpaceOnUse">
        <rect width="6" height="10" fill="#A9BFD8" />
        <path d="M1.5 0V10" stroke="#4C6A8F" strokeWidth="1.6" />
      </pattern>
    </defs>
  );

  const svg = (children: ReactNode) => (
    <svg viewBox="0 0 480 440" className={className} aria-hidden="true" focusable="false">
      {defs}
      {children}
    </svg>
  );

  switch (id) {
    case 'wh1000xm5':
      return svg(
        <>
          <path d="M98 232 C98 60 160 12 240 12 C320 12 382 60 382 232" fill="none" stroke={RING} strokeWidth="20" strokeLinecap="round" />
          <path d="M98 232 C98 60 160 12 240 12 C320 12 382 60 382 232" fill="none" stroke={BAND} strokeWidth="10" strokeLinecap="round" />
          {[90, 390].map((cx) => (
            <g key={cx}>
              <ellipse cx={cx} cy="324" rx="80" ry="114" fill={RING} />
              <ellipse cx={cx} cy="324" rx="68" ry="102" fill={url('cup')} stroke={NAVY} strokeWidth="6" />
              <circle cx={cx - 12} cy="256" r="4" fill={NAVY} />
              <circle cx={cx + 12} cy="256" r="4" fill={NAVY} />
            </g>
          ))}
        </>,
      );
    case 'dt990pro':
      return svg(
        <>
          <path d="M126 230 C126 70 170 20 240 20 C310 20 354 70 354 230" fill="none" stroke={NAVY} strokeWidth="26" strokeLinecap="round" />
          <path d="M126 230 C126 70 170 20 240 20 C310 20 354 70 354 230" fill="none" stroke="#E3EDF7" strokeWidth="19" strokeLinecap="round" />
          <path d="M126 230 C126 70 170 20 240 20 C310 20 354 70 354 230" fill="none" stroke={NAVY} strokeWidth="1.6" strokeDasharray="5 4" />
          {[110, 370].map((cx) => (
            <g key={cx}>
              <circle cx={cx} cy="318" r="98" fill={RING} />
              <circle cx={cx} cy="318" r="84" fill={url('mesh')} stroke={NAVY} strokeWidth="5" />
              <circle cx={cx} cy="318" r="24" fill="#F7FAFD" stroke={NAVY} strokeWidth="5" />
            </g>
          ))}
          <path d="M4 300 C8 232 50 202 104 206" fill="none" stroke={INK} strokeWidth="7" strokeLinecap="round" />
          <path d="M476 300 C472 232 430 202 376 206" fill="none" stroke={INK} strokeWidth="7" strokeLinecap="round" />
        </>,
      );
    case 'airpodsmax':
      return svg(
        <>
          <path d="M102 214 C102 72 160 18 240 18 C320 18 378 72 378 214" fill="none" stroke={INK} strokeWidth="40" strokeLinecap="round" />
          <path d="M102 214 C102 72 160 18 240 18 C320 18 378 72 378 214" fill="none" stroke={url('knit')} strokeWidth="30" strokeLinecap="round" />
          <rect x="88" y="200" width="28" height="26" rx="4" fill={INK} />
          <rect x="364" y="200" width="28" height="26" rx="4" fill={INK} />
          <rect x="410" y="214" width="34" height="16" rx="5" fill={INK} />
          {[34, 324].map((x) => (
            <g key={x}>
              <rect x={x} y="224" width="122" height="176" rx="34" fill={url('dark')} stroke={INK} strokeWidth="6" />
              <rect x={x + 16} y="242" width="90" height="140" rx="24" fill="none" stroke="#7D9BBF" strokeWidth="2.5" />
            </g>
          ))}
        </>,
      );
    case 'studio3':
      return svg(
        <>
          <path d="M106 236 C106 72 166 16 240 16 C314 16 374 72 374 236" fill="none" stroke={NAVY} strokeWidth="24" strokeLinecap="round" />
          <path d="M106 236 C106 72 166 16 240 16 C314 16 374 72 374 236" fill="none" stroke={BAND} strokeWidth="16" strokeLinecap="round" />
          <rect x="92" y="160" width="28" height="16" rx="4" fill={INK} />
          <rect x="360" y="160" width="28" height="16" rx="4" fill={INK} />
          {[106, 374].map((cx) => (
            <g key={cx}>
              <circle cx={cx} cy="326" r="96" fill={RING} />
              <circle cx={cx} cy="326" r="84" fill={url('cup')} stroke={NAVY} strokeWidth="5" />
              <path d={`M${cx - 58} ${292} A66 66 0 0 1 ${cx + 58} ${292}`} fill="none" stroke={NAVY} strokeWidth="4" strokeLinecap="round" />
              <circle cx={cx} cy="334" r="42" fill={url('dark')} />
            </g>
          ))}
        </>,
      );
    case 'hd600':
      return svg(
        <>
          <path d="M118 236 C118 70 168 20 240 20 C312 20 362 70 362 236" fill="none" stroke={INK} strokeWidth="18" strokeLinecap="round" />
          <path d="M118 236 C118 70 168 20 240 20 C312 20 362 70 362 236" fill="none" stroke="#EAF2FA" strokeWidth="10" strokeLinecap="round" />
          <path d="M172 48 C200 26 280 26 308 48 L298 70 C272 54 208 54 182 70 Z" fill="#D9E7F4" stroke={INK} strokeWidth="4" strokeLinejoin="round" />
          {[110, 370].map((cx) => (
            <g key={cx}>
              <ellipse cx={cx} cy="322" rx="86" ry="110" fill={RING} />
              <ellipse cx={cx} cy="322" rx="72" ry="96" fill={url('grill')} stroke={NAVY} strokeWidth="5" />
              <ellipse cx={cx} cy="322" rx="15" ry="24" fill="#1B2A40" />
            </g>
          ))}
        </>,
      );
    case 'reference':
      return svg(
        <>
          <path d="M122 244 C122 64 172 18 240 18 C308 18 358 64 358 244" fill="none" stroke={INK} strokeWidth="7" strokeLinecap="round" />
          {[120, 360].map((cx) => (
            <g key={cx}>
              <circle cx={cx} cy="318" r="92" fill={url('ref')} stroke={INK} strokeWidth="7" />
              <circle cx={cx} cy="318" r="82" fill="none" stroke="#4C8FDA" strokeWidth="2" opacity="0.6" />
              <path d={`M${cx - 58} 318H${cx + 58}`} stroke="#0A6BE0" strokeWidth="9" strokeLinecap="round" />
            </g>
          ))}
        </>,
      );

    /* In-ear pairs: left bud mirrored onto the right with scale(-1, 1). */
    case 'wf1000xm5':
      return svg(
        <>
          {[0, 1].map((m) => (
            <g key={m} transform={m ? 'translate(480 0) scale(-1 1)' : undefined}>
              <ellipse cx="132" cy="236" rx="92" ry="86" fill={RING} />
              <ellipse cx="132" cy="236" rx="79" ry="73" fill={url('dark')} stroke={INK} strokeWidth="6" />
              <circle cx="122" cy="228" r="40" fill="none" stroke="#7D9BBF" strokeWidth="3" />
              <ellipse cx="200" cy="270" rx="26" ry="21" fill={BAND} stroke={NAVY} strokeWidth="5" />
            </g>
          ))}
        </>,
      );
    case 'airpodspro2':
      return svg(
        <>
          {[0, 1].map((m) => (
            <g key={m} transform={m ? 'translate(480 0) scale(-1 1)' : undefined}>
              <rect x="118" y="160" width="52" height="236" rx="26" fill={url('cup')} stroke={NAVY} strokeWidth="6" />
              <ellipse cx="160" cy="150" rx="70" ry="62" fill={url('cup')} stroke={NAVY} strokeWidth="6" />
              <ellipse cx="206" cy="168" rx="30" ry="24" fill={BAND} stroke={NAVY} strokeWidth="5" />
              <rect x="134" y="352" width="20" height="30" rx="10" fill={NAVY} opacity="0.7" />
              <rect x="128" y="112" width="34" height="14" rx="7" fill={url('mesh')} />
            </g>
          ))}
        </>,
      );
    case 'qcultra':
      return svg(
        <>
          {[0, 1].map((m) => (
            <g key={m} transform={m ? 'translate(480 0) scale(-1 1)' : undefined}>
              <path d="M70 196 C70 120 200 104 226 170 C246 222 214 300 148 300 C98 300 70 260 70 196 Z" fill={url('dark')} stroke={INK} strokeWidth="6" />
              <path d="M96 134 C70 92 112 52 160 70" fill="none" stroke={RING} strokeWidth="18" strokeLinecap="round" />
              <ellipse cx="226" cy="236" rx="30" ry="26" fill={BAND} stroke={NAVY} strokeWidth="5" />
              <ellipse cx="140" cy="214" rx="36" ry="30" fill="none" stroke="#7D9BBF" strokeWidth="3" />
            </g>
          ))}
        </>,
      );
    case 'buds2pro':
      return svg(
        <>
          {[0, 1].map((m) => (
            <g key={m} transform={m ? 'translate(480 0) scale(-1 1)' : undefined}>
              <path d="M72 250 C64 170 132 132 192 152 C240 168 246 240 214 286 C184 330 82 330 72 250 Z" fill={RING} stroke={NAVY} strokeWidth="6" />
              <path d="M96 246 C92 192 136 166 178 178" fill="none" stroke="#E8F1FA" strokeWidth="10" strokeLinecap="round" />
              <ellipse cx="226" cy="214" rx="28" ry="24" fill={BAND} stroke={NAVY} strokeWidth="5" />
            </g>
          ))}
        </>,
      );
    case 'mtw4':
      return svg(
        <>
          {[0, 1].map((m) => (
            <g key={m} transform={m ? 'translate(480 0) scale(-1 1)' : undefined}>
              <circle cx="132" cy="232" r="88" fill={RING} />
              <circle cx="132" cy="232" r="76" fill={url('cup')} stroke={INK} strokeWidth="6" />
              <circle cx="132" cy="232" r="46" fill={url('dark')} stroke="#B9CCE1" strokeWidth="4" />
              <ellipse cx="204" cy="274" rx="24" ry="20" fill={BAND} stroke={NAVY} strokeWidth="5" />
            </g>
          ))}
        </>,
      );
    case 'iem-reference':
      return svg(
        <>
          {[146, 334].map((cx) => (
            <g key={cx}>
              <circle cx={cx} cy="232" r="84" fill={url('ref')} stroke={INK} strokeWidth="7" />
              <circle cx={cx} cy="232" r="74" fill="none" stroke="#4C8FDA" strokeWidth="2" opacity="0.6" />
              <path d={`M${cx - 50} 232H${cx + 50}`} stroke="#0A6BE0" strokeWidth="9" strokeLinecap="round" />
            </g>
          ))}
        </>,
      );
    case 'stanmore':
      return svg(
        <>
          <rect x="30" y="96" width="420" height="270" rx="22" fill={INK} />
          <rect x="44" y="110" width="392" height="44" rx="10" fill="#C9A86A" />
          {[110, 170, 230, 290, 350].map((x) => (
            <g key={x}>
              <circle cx={x} cy="132" r="14" fill="#E9D7AE" stroke="#6E5A33" strokeWidth="3" />
              <path d={`M${x} 121V131`} stroke="#6E5A33" strokeWidth="3" strokeLinecap="round" />
            </g>
          ))}
          <rect x="44" y="166" width="392" height="186" rx="10" fill={url('grill')} opacity="0.32" />
          <rect x="44" y="166" width="392" height="186" rx="10" fill="none" stroke="#3A4A60" strokeWidth="3" />
          <rect x="60" y="366" width="24" height="12" rx="3" fill={INK} />
          <rect x="396" y="366" width="24" height="12" rx="3" fill={INK} />
        </>,
      );
    default:
      return svg(null);
  }
}

/** Small "Headphones on" glyph used in the footer. */
export function HeadphoneGlyph({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 40 40" className={className} aria-hidden="true" focusable="false">
      <path d="M6 26V20a14 14 0 0 1 28 0v6" fill="none" stroke="#1D2530" strokeWidth="3.4" strokeLinecap="round" />
      <rect x="3.5" y="22" width="9" height="14" rx="4" fill="#1D2530" />
      <rect x="27.5" y="22" width="9" height="14" rx="4" fill="#1D2530" />
      <rect x="6.5" y="25" width="3" height="8" rx="1.5" fill="#8BA6C6" />
      <rect x="30.5" y="25" width="3" height="8" rx="1.5" fill="#8BA6C6" />
    </svg>
  );
}
