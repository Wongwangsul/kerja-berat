import React from 'react';

// ===== Komponen tokoh & gerobak (SVG, pose dihitung per frame dari Video.tsx) =====
// Konvensi: origin (0,0) = titik tanah di bawah tokoh, sumbu y negatif ke atas.

export const Bowl: React.FC<{ x: number; y: number; s?: number; covered?: boolean }> = ({ x, y, s = 1, covered = true }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path d="M -46 0 A 46 40 0 0 0 46 0 Z" fill="#f2ede2" stroke="#cbbfa8" strokeWidth={3} />
    <rect x={-50} y={-6} width={100} height={9} rx={4} fill="#e5dcc8" />
    {covered && <path d="M -40 -6 A 40 26 0 0 1 40 -6 Z" fill="#d9d2c0" stroke="#bdb29a" strokeWidth={3} />}
    {covered && <circle cx={0} cy={-30} r={6} fill="#bdb29a" />}
  </g>
);

export type ArmMode = 'down' | 'push' | 'carry' | 'offer' | 'knock' | 'chest' | 'hold';

const ARM: Record<ArmMode, { ex: number; ey: number; cx: number; cy: number }> = {
  down:  { ex: 34,  ey: -208, cx: 44,  cy: -300 },
  push:  { ex: 158, ey: -322, cx: 92,  cy: -372 },
  carry: { ex: 100, ey: -292, cx: 62,  cy: -330 },
  offer: { ex: 158, ey: -284, cx: 96,  cy: -330 },
  knock: { ex: 128, ey: -428, cx: 74,  cy: -418 },
  chest: { ex: 16,  ey: -348, cx: 58,  cy: -318 },
  hold:  { ex: 84,  ey: -268, cx: 56,  cy: -312 },
};

export const Darman: React.FC<{
  x: number; y: number; s?: number;
  walk?: number | null;      // fase langkah 0..1 (null = berdiri)
  lean?: number;             // derajat condong badan
  squash?: number;           // 1 = normal
  arm?: ArmMode; armAlt?: ArmMode;
  young?: boolean;
  slump?: number;            // 0..1 lesu/menunduk
  bowlInHand?: boolean;
  bowlAlt?: boolean;         // mangkuk di tangan jauh (digendong di dada)
  sad?: number;              // 0..1 ekspresi sedih (mulut)
}> = ({ x, y, s = 1, walk = null, lean = 0, squash = 1, arm = 'down', armAlt, young = false, slump = 0, bowlInHand = false, bowlAlt = false, sad = 0 }) => {
  const ph = walk === null ? 0 : walk * Math.PI * 2;
  const sw = walk === null ? 0 : Math.sin(ph);
  const sw2 = walk === null ? 0 : Math.sin(ph + Math.PI);
  const bob = walk === null ? 0 : Math.abs(Math.sin(ph)) * 7;
  const legA = { kx: sw * 52, fx: sw * 102, lift: Math.max(0, sw2) * 20 };
  const legB = { kx: sw2 * 52, fx: sw2 * 102, lift: Math.max(0, sw) * 20 };
  const a = ARM[arm];
  const aAlt = ARM[armAlt ?? arm];
  const sway = walk === null ? 0 : Math.sin(ph) * 7;
  const hair = young ? '#33302e' : '#d9d9d9';
  const headTilt = slump * 16;
  const bodyY = -bob + slump * 14;
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <g transform={`translate(0 ${bodyY}) rotate(${lean}) scale(1 ${squash})`}>
        {/* kaki jauh */}
        <path d={`M 0 -205 Q ${legB.kx - 4} -105 ${legB.fx} ${-legB.lift}`} fill="none" stroke="#33313f" strokeWidth={37} strokeLinecap="round" />
        <ellipse cx={legB.fx + 8} cy={-legB.lift - 2} rx={26} ry={9} fill="#6b4a2f" />
        {/* lengan jauh */}
        <path d={`M 2 -392 Q ${aAlt.cx - 14} ${aAlt.cy} ${aAlt.ex - 12} ${aAlt.ey}`} fill="none" stroke={young ? '#4c6b8a' : '#4a6a8c'} strokeWidth={31} strokeLinecap="round" />
        {/* badan */}
        <path d="M -42 -200 L -36 -398 Q -34 -428 0 -428 Q 36 -428 40 -398 L 44 -200 Q 0 -186 -42 -200 Z" fill={young ? '#5f7f9e' : '#5b7fa6'} />
        <path d="M -42 -200 L 44 -200 L 46 -96 Q 0 -84 -44 -96 Z" fill="#413c33" opacity={0.9} />
        {/* kaki dekat */}
        <path d={`M 0 -205 Q ${legA.kx} -105 ${legA.fx} ${-legA.lift}`} fill="none" stroke="#3d3a4a" strokeWidth={39} strokeLinecap="round" />
        <ellipse cx={legA.fx + 9} cy={-legA.lift - 2} rx={27} ry={9} fill="#7a5636" />
        {/* kepala */}
        <g transform={`translate(${6 + slump * 10} -486) rotate(${headTilt})`}>
          <circle cx={0} cy={0} r={60} fill="#c68e5e" />
          <path d="M -60 -6 A 60 60 0 0 1 58 -22 L 58 -34 A 60 52 0 0 0 -58 -30 Z" fill={hair} />
          {!young && <rect x={17} y={15} width={25} height={8} rx={4} fill="#cfcfcf" />}
          <circle cx={26} cy={-6} r={5.5} fill="#26221f" />
          <path d={`M 16 34 Q 30 ${40 + sad * -8 + (1 - sad) * 4} 44 32`} fill="none" stroke="#7c4f2a" strokeWidth={5} strokeLinecap="round" />
          <path d="M 13 -20 Q 26 -25 39 -20" fill="none" stroke={hair} strokeWidth={5} strokeLinecap="round" />
        </g>
        {/* lengan dekat */}
        <path d={`M 8 -392 Q ${a.cx + sway} ${a.cy} ${a.ex + sway} ${a.ey}`} fill="none" stroke={young ? '#5f7f9e' : '#5b7fa6'} strokeWidth={33} strokeLinecap="round" />
        <circle cx={a.ex + sway} cy={a.ey} r={16} fill="#c68e5e" />
        {bowlInHand && <Bowl x={a.ex + sway + 6} y={a.ey - 6} s={0.92} />}
        {bowlAlt && <Bowl x={aAlt.ex - 2} y={aAlt.ey - 2} s={0.92} />}
      </g>
    </g>
  );
};

export const Icih: React.FC<{
  x: number; y: number; s?: number;
  arm?: ArmMode;
  young?: boolean;
  kneel?: number;   // 0..1
  smile?: number;   // 0..1
  bowlInHand?: boolean;
}> = ({ x, y, s = 1, arm = 'down', young = false, kneel = 0, smile = 1, bowlInHand = false }) => {
  const a = ARM[arm];
  const drop = kneel * 66;
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <g transform={`translate(0 ${drop})`}>
        {/* rok batik */}
        <path d="M -34 -252 L 36 -252 L 58 0 L -56 0 Z" fill="#7a4a56" />
        <path d="M -46 -84 L 50 -84 M -40 -150 L 44 -150" stroke="#96606e" strokeWidth={7} />
        {/* kebaya */}
        <path d="M -38 -246 L -32 -404 Q -30 -430 0 -430 Q 32 -430 36 -404 L 38 -246 Q 0 -234 -38 -246 Z" fill={young ? '#9c6478' : '#8a5a72'} />
        {/* lengan jauh */}
        <path d={`M 0 -396 Q ${a.cx - 16} ${a.cy} ${a.ex - 14} ${a.ey}`} fill="none" stroke="#7c4f63" strokeWidth={29} strokeLinecap="round" />
        {/* kepala */}
        <g transform="translate(4 -488)">
          <circle cx={0} cy={0} r={56} fill="#cf9a68" />
          <path d="M -56 -2 A 56 56 0 0 1 54 -26 L 54 -38 A 56 50 0 0 0 -54 -34 Z" fill="#2e2226" />
          <circle cx={-38} cy={-44} r={19} fill="#2e2226" />
          <circle cx={24} cy={-5} r={5.2} fill="#26221f" />
          <path d={`M 14 30 Q 28 ${30 + smile * 12} 42 28`} fill="none" stroke="#8a5636" strokeWidth={5} strokeLinecap="round" />
          <path d="M 11 -20 Q 24 -26 37 -20" fill="none" stroke="#2e2226" strokeWidth={6} strokeLinecap="round" />
        </g>
        {/* lengan dekat */}
        <path d={`M 6 -396 Q ${a.cx} ${a.cy} ${a.ex} ${a.ey}`} fill="none" stroke={young ? '#9c6478' : '#8a5a72'} strokeWidth={31} strokeLinecap="round" />
        <circle cx={a.ex} cy={a.ey} r={15} fill="#cf9a68" />
        {bowlInHand && <Bowl x={a.ex + 4} y={a.ey - 4} s={0.92} covered={false} />}
      </g>
    </g>
  );
};

export const Cart: React.FC<{
  x: number; y: number; s?: number;
  wheelRot?: number; rock?: number;
  bowlOnBoard?: boolean;
}> = ({ x, y, s = 1, wheelRot = 0, rock = 0, bowlOnBoard = true }) => (
  <g transform={`translate(${x} ${y}) scale(${s}) rotate(${rock})`}>
    {/* roda */}
    {[188, -188].map((wx, i) => (
      <g key={i} transform={`translate(${wx} -80) rotate(${wheelRot + i * 24})`}>
        <circle cx={0} cy={0} r={78} fill="none" stroke="#4a3826" strokeWidth={13} />
        {[0, 60, 120].map((r) => (
          <line key={r} x1={-70} y1={0} x2={70} y2={0} transform={`rotate(${r})`} stroke="#6e5638" strokeWidth={9} />
        ))}
        <circle cx={0} cy={0} r={14} fill="#4a3826" />
      </g>
    ))}
    {/* kaki penyangga */}
    <line x1={-238} y1={-160} x2={-262} y2={-6} stroke="#5d4630" strokeWidth={15} strokeLinecap="round" />
    {/* bak kayu */}
    <rect x={-268} y={-336} width={536} height={182} rx={12} fill="#8a6844" />
    <path d="M -268 -276 L 268 -276 M -268 -216 L 268 -216" stroke="#75552f" strokeWidth={6} />
    <rect x={-268} y={-336} width={536} height={26} rx={10} fill="#a07a4e" />
    {/* etalase kaca */}
    <g>
      <rect x={-258} y={-472} width={238} height={140} rx={8} fill="#bcd6de" opacity={0.5} />
      <rect x={-258} y={-472} width={238} height={140} rx={8} fill="none" stroke="#6e5638" strokeWidth={9} />
      <circle cx={-196} cy={-392} r={30} fill="#e8e2d2" /><circle cx={-118} cy={-392} r={30} fill="#e8e2d2" />
      <circle cx={-196} cy={-428} r={24} fill="#ded6c2" /><circle cx={-118} cy={-428} r={24} fill="#ded6c2" />
    </g>
    {/* dandang besar */}
    <g>
      <rect x={52} y={-452} width={196} height={122} rx={14} fill="#9aa3ab" />
      <rect x={52} y={-452} width={196} height={122} rx={14} fill="none" stroke="#6f787f" strokeWidth={6} />
      <path d="M 44 -452 A 106 40 0 0 1 256 -452 Z" fill="#b4bcc2" stroke="#6f787f" strokeWidth={6} />
      <circle cx={150} cy={-494} r={11} fill="#6f787f" />
    </g>
    {/* papan samping + mangkuk khusus */}
    <rect x={-352} y={-262} width={96} height={15} rx={6} fill="#75552f" />
    {bowlOnBoard && <Bowl x={-304} y={-268} s={0.95} />}
    {/* gagang dorong */}
    <line x1={268} y1={-308} x2={392} y2={-322} stroke="#5d4630" strokeWidth={17} strokeLinecap="round" />
  </g>
);

export const Steam: React.FC<{ x: number; y: number; t: number; n?: number; spread?: number }> = ({ x, y, t, n = 5, spread = 60 }) => (
  <g>
    {Array.from({ length: n }).map((_, i) => {
      const cyc = (t * 0.45 + i / n) % 1;
      const px = x + Math.sin((cyc * 5 + i * 2.1)) * spread * cyc + (i - (n - 1) / 2) * 16;
      const py = y - cyc * 190;
      const r = 13 + cyc * 30;
      const op = Math.sin(cyc * Math.PI) * 0.5;
      return <circle key={i} cx={px} cy={py} r={r} fill="#f5f0e6" opacity={op} />;
    })}
  </g>
);
