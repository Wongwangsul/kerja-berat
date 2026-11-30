import React from 'react';
import { AbsoluteFill, Sequence, useCurrentFrame, interpolate, Easing, spring, useVideoConfig } from 'remotion';
import { Darman, Icih, Cart, Steam, Bowl } from './chars';
import { SEG_FRAMES, NASKAH, sceneStarts } from './timings';

const W = 1080, H = 1920;
const clamp01 = (v: number) => Math.max(0, Math.min(1, v));
const seg = (f: number, a: number, b: number) => clamp01((f - a) / (b - a));
const ez = Easing.bezier(0.33, 1, 0.68, 1);

// ---------- Latar ----------
const Sky: React.FC<{ top: string; mid: string; bot: string; sunY?: number; sunX?: number }> = ({ top, mid, bot, sunY = 560, sunX = 800 }) => (
  <>
    <defs>
      <linearGradient id={`sky-${top}`} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor={top} /><stop offset="55%" stopColor={mid} /><stop offset="100%" stopColor={bot} />
      </linearGradient>
    </defs>
    <rect x={0} y={0} width={W} height={H} fill={`url(#sky-${top})`} />
    <circle cx={sunX} cy={sunY} r={120} fill="#ffb35c" opacity={0.85} />
    <circle cx={sunX} cy={sunY} r={190} fill="#ffb35c" opacity={0.22} />
  </>
);

const HouseRow: React.FC<{ offset: number; baseY: number; color: string; h: number; gap?: number }> = ({ offset, baseY, color, h, gap = 380 }) => {
  const span = gap * 6;
  const houses = [];
  for (let i = 0; i < 7; i++) {
    const x = ((i * gap - offset) % span + span) % span - gap;
    const hh = h * (0.8 + ((i * 37) % 10) / 25);
    houses.push(
      <g key={i}>
        <rect x={x} y={baseY - hh} width={gap * 0.72} height={hh} fill={color} />
        <path d={`M ${x - 12} ${baseY - hh} L ${x + gap * 0.36} ${baseY - hh - 52} L ${x + gap * 0.72 + 12} ${baseY - hh} Z`} fill={color} />
        <rect x={x + gap * 0.16} y={baseY - hh * 0.55} width={44} height={56} fill="#ffd98a" opacity={0.75} />
        <rect x={x + gap * 0.44} y={baseY - hh * 0.55} width={44} height={56} fill="#ffd98a" opacity={0.4} />
      </g>
    );
  }
  return <>{houses}</>;
};

const Ground: React.FC<{ y: number; color: string; road?: string }> = ({ y, color, road = '#57453a' }) => (
  <>
    <rect x={0} y={y} width={W} height={H - y} fill={color} />
    <rect x={0} y={y + 150} width={W} height={210} fill={road} />
  </>
);

// ---------- Adegan 1: mangkuk khusus ----------
const Scene1: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const zoom = interpolate(f, [0, dur], [1, 1.07]);
  const place = seg(f, Math.round(dur * 0.34), Math.round(dur * 0.66));
  const placeE = ez(place);
  const lean = Math.sin(placeE * Math.PI) * 9;
  const handX = 310, handY = 1240, boardX = 290, boardY = 1272;
  const bx = interpolate(placeE, [0, 1], [handX, boardX]);
  const by = interpolate(placeE, [0, 1], [handY, boardY]) - Math.sin(placeE * Math.PI) * 90;
  const landed = place >= 1;
  const nod = f > dur * 0.72 ? Math.sin(seg(f, Math.round(dur * 0.72), Math.round(dur * 0.9)) * Math.PI) * 3 : 0;
  return (
    <AbsoluteFill>
      <div style={{ width: '100%', height: '100%', transform: `scale(${zoom})`, transformOrigin: '50% 62%' }}>
        <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`}>
          <Sky top="#2c3a5e" mid="#7a5a78" bot="#e8906a" sunY={480} sunX={850} />
          <HouseRow offset={60} baseY={1180} color="#454b6e" h={330} />
          <Ground y={1180} color="#4c3d33" />
          <Darman x={120} y={1580} s={1.2} arm={place < 1 ? 'offer' : 'down'} lean={lean + nod} />
          <Cart x={640} y={1580} s={1.15} bowlOnBoard={landed} />
          <Steam x={812} y={1005} t={f / fps} n={6} spread={70} />
          {!landed && <Bowl x={bx} y={by} s={1.5} />}
        </svg>
      </div>
    </AbsoluteFill>
  );
};

// ---------- Adegan 2: perjalanan keliling kampung ----------
const Scene2: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const walk = (f / 15) % 1;
  return (
    <AbsoluteFill>
      <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`}>
        <Sky top="#2c3a5e" mid="#7a5a78" bot="#e8906a" sunY={500} sunX={830} />
        <HouseRow offset={f * 2.1} baseY={1150} color="#3f4566" h={360} gap={430} />
        <HouseRow offset={f * 5.2} baseY={1230} color="#565d80" h={270} gap={340} />
        <Ground y={1230} color="#514236" />
        {Array.from({ length: 6 }).map((_, i) => {
          const x = ((i * 300 - f * 11) % 1800 + 1800) % 1800 - 360;
          return <rect key={i} x={x} y={1560} width={130} height={16} rx={8} fill="#d8c9a8" opacity={0.5} />;
        })}
        <Cart x={420} y={1520} s={1.02} wheelRot={f * 5.2} rock={Math.sin(f * 0.42) * 0.55} />
        <Darman x={672} y={1520} s={1.05} walk={walk} arm="push" lean={4} />
        <Steam x={573} y={1005} t={f / fps} n={5} spread={88} />
      </svg>
    </AbsoluteFill>
  );
};

// ---------- Adegan 3: rumah Mak Icih ----------
const Scene3: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const D = dur;
  const enter = ez(seg(f, 0, Math.round(D * 0.22)));
  const cartX = interpolate(enter, [0, 1], [-260, 620]);
  const walking = f < D * 0.22;
  const walkPh = (f / 15) % 1;
  // Darman: mendorong -> ambil mangkuk -> jalan ke pintu
  const grab = seg(f, Math.round(D * 0.24), Math.round(D * 0.30));
  const walkTo = ez(seg(f, Math.round(D * 0.32), Math.round(D * 0.48)));
  const darX = f < D * 0.32
    ? cartX - 415 + interpolate(grab, [0, 1], [0, 120])
    : interpolate(walkTo, [0, 1], [cartX - 295, 700]);
  const darWalk = f >= D * 0.32 && f < D * 0.48 ? (f / 15) % 1 : null;
  const atDoor = f >= D * 0.48;
  const knock = (f > D * 0.52 && f < D * 0.565) || (f > D * 0.60 && f < D * 0.645);
  const doorOpen = spring({ frame: f - Math.round(D * 0.66), fps, config: { damping: 14, stiffness: 90 } });
  const icihIn = seg(f, Math.round(D * 0.70), Math.round(D * 0.78));
  const give = ez(seg(f, Math.round(D * 0.80), Math.round(D * 0.90)));
  const bowlTaken = give >= 1;
  const darArm = knock ? 'knock' : give > 0 && !bowlTaken ? 'offer' : f < D * 0.32 ? (grab > 0 ? 'carry' : 'push') : atDoor ? 'down' : 'carry';
  const bowlHandX = 700 + 182, bowlHandY = 1500 - 326;
  const bowlHerX = 955 + 77, bowlHerY = 1500 - 240;
  const bx = interpolate(give, [0, 1], [bowlHandX, bowlHerX]);
  const by = interpolate(give, [0, 1], [bowlHandY, bowlHerY]) - Math.sin(give * Math.PI) * 26;
  const nod = bowlTaken ? Math.sin(seg(f, Math.round(D * 0.90), D) * Math.PI * 2) * 5 : 0;
  return (
    <AbsoluteFill>
      <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`}>
        <Sky top="#263354" mid="#6d5270" bot="#dd855e" sunY={470} sunX={210} />
        <HouseRow offset={300 - enter * 130} baseY={1210} color="#454b6e" h={300} />
        <Ground y={1210} color="#4c3d33" />
        {/* rumah Mak Icih */}
        <g>
          <rect x={850} y={800} width={230} height={700} fill="#6e5747" />
          <path d="M 830 806 L 965 690 L 1100 806 Z" fill="#4e3d31" />
          <rect x={872} y={880} width={78} height={110} fill="#ffd98a" opacity={0.9} />
          <rect x={872} y={880} width={78} height={110} fill="none" stroke="#4e3d31" strokeWidth={8} />
          {/* cahaya tumpah dari pintu */}
          <polygon points="900,1496 1006,1496 1052,1562 856,1562" fill="#ffca7a" opacity={doorOpen * 0.22} />
          {/* daun pintu */}
          <g transform={`translate(898 1500)`}>
            <rect x={0} y={-668} width={114} height={668} fill="#5d4630" transform={`scale(${1 - doorOpen * 0.82} 1)`} />
            <rect x={0} y={-668} width={114} height={668} fill="none" stroke="#46351f" strokeWidth={6} transform={`scale(${1 - doorOpen * 0.82} 1)`} />
          </g>
          <rect x={892} y={826} width={126} height={674} fill="none" stroke="#3f2f22" strokeWidth={10} />
        </g>
        {/* pagar + pohon */}
        <path d="M 60 1500 L 60 1230 M 150 1500 L 150 1230 M 20 1290 L 200 1290 M 20 1400 L 200 1400" stroke="#5d4630" strokeWidth={13} />
        <path d="M 120 1230 L 120 900" stroke="#4e3d31" strokeWidth={26} />
        <circle cx={120} cy={830} r={130} fill="#3d4a3a" />
        <circle cx={200} cy={890} r={95} fill="#46543f" />
        {/* gerobak (dibalik, gagang ke kiri) */}
        <g transform={`translate(${cartX} 1500) scale(-1.05 1.05)`}>
          <Cart x={0} y={0} s={1} wheelRot={walking ? f * 5.2 : 0} bowlOnBoard={false} />
        </g>
        <Steam x={cartX - 158} y={965} t={f / fps} n={4} spread={50} />
        <Darman x={darX} y={1500} s={1.15} walk={walking ? walkPh : darWalk} arm={darArm as never}
          lean={give > 0 && !bowlTaken ? 10 : 0} squash={f > D * 0.50 && f < D * 0.52 ? 0.965 : 1}
          bowlInHand={grab > 0 && f < D * 0.48} />
        {f >= D * 0.48 && give <= 0 && <Bowl x={darX + 30} y={1262} s={1.0} />}
        {give > 0 && !bowlTaken && <Bowl x={bx} y={by} s={1.05} />}
        {doorOpen > 0.15 && (
          <g opacity={icihIn} transform={`translate(${(1 - icihIn) * -26} ${nod})`}>
            <Icih x={955} y={1500} s={0.92} arm={bowlTaken ? 'hold' : 'down'} bowlInHand={bowlTaken} />
          </g>
        )}
      </svg>
    </AbsoluteFill>
  );
};

// ---------- Adegan 4: kilas balik ----------
const Scene4: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const D = dur;
  const icihWalk = ez(seg(f, Math.round(D * 0.08), Math.round(D * 0.34)));
  const icihX = interpolate(icihWalk, [0, 1], [712, 672]);
  const kneel = seg(f, Math.round(D * 0.36), Math.round(D * 0.54));
  const lift = seg(f, Math.round(D * 0.5), Math.round(D * 0.78));
  const slump = interpolate(lift, [0, 1], [1, 0.22]);
  const flick = 0.02 + 0.014 * Math.sin(f * 1.7);
  return (
    <AbsoluteFill>
      <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`}>
        <defs>
          <radialGradient id="glow4" cx="50%" cy="58%" r="55%">
            <stop offset="0%" stopColor="#ffca7a" stopOpacity={0.36} />
            <stop offset="100%" stopColor="#ffca7a" stopOpacity={0} />
          </radialGradient>
          <radialGradient id="vig4" cx="50%" cy="50%" r="72%">
            <stop offset="62%" stopColor="#000" stopOpacity={0} />
            <stop offset="100%" stopColor="#1c0f08" stopOpacity={0.55} />
          </radialGradient>
        </defs>
        <Sky top="#5a4030" mid="#a06a42" bot="#d99a5c" sunY={400} sunX={880} />
        <rect x={0} y={1150} width={W} height={770} fill="#6b4c33" />
        {/* rumah versi muda */}
        <rect x={250} y={760} width={580} height={740} fill="#7d5c3e" />
        <path d="M 220 766 L 540 640 L 860 766 Z" fill="#54391f" />
        <rect x={600} y={840} width={150} height={660} fill="#503722" />
        <rect x={360} y={900} width={110} height={130} fill="#ffd98a" opacity={0.85} />
        <circle cx={540} cy={1090} r={380} fill="url(#glow4)" />
        {/* Darman muda duduk lesu di tangga */}
        <Darman x={505} y={1565} s={1.05} young slump={slump} squash={0.86} arm={lift > 0.6 ? 'hold' : 'down'} sad={1 - lift} />
        {/* Icih muda berlutut memberi makan (dibalik, menghadap Darman) */}
        <g transform={`translate(${2 * icihX} ${Math.abs(Math.sin(f * 0.3)) * (icihWalk < 1 ? 5 : 0)}) scale(-1 1)`}>
          <Icih x={icihX} y={1565} s={1.02} young kneel={kneel} arm={icihWalk >= 1 ? 'offer' : 'down'} bowlInHand={icihWalk >= 1 && lift < 0.6} />
        </g>
        {icihWalk >= 1 && lift < 0.6 && <ellipse cx={icihX - 163} cy={1565 + kneel * 66 - 288} rx={36} ry={11} fill="#f7f2e4" />}
        {/* bangku batu menutup kaki Darman */}
        <rect x={365} y={1420} width={220} height={145} rx={16} fill="#77572f" />
        <rect x={365} y={1420} width={220} height={34} rx={16} fill="#8a683c" />
        <rect x={0} y={0} width={W} height={H} fill="url(#vig4)" />
        <rect x={0} y={0} width={W} height={H} fill="#fff" opacity={flick} />
      </svg>
    </AbsoluteFill>
  );
};

// ---------- Adegan 5: sore ini (gantungan) ----------
const Scene5: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const D = dur;
  const J = Math.round(D * 0.20); // momen berhenti mendadak
  const move = ez(seg(f, 0, J));
  const cartX = interpolate(move, [0, 1], [300, 355]);
  const darX = cartX + 300;
  const jolt = f > J ? -3.2 * Math.exp(-(f - J) * 0.07) * Math.cos((f - J) * 0.5) : 0;
  const distress = seg(f, J + 4, J + 50);
  const zoom = interpolate(f, [J, D - 66], [1, 1.13]);
  const fade = seg(f, D - 66, D - 40);
  const stars = Array.from({ length: 46 }).map((_, i) => ({ x: (i * 331 + (i % 5) * 47) % 1080, y: (i * 197 + (i % 4) * 61) % 640, r: 1.6 + (i % 3) }));
  return (
    <AbsoluteFill style={{ backgroundColor: '#0d1322' }}>
      <div style={{ width: '100%', height: '100%', transform: `scale(${zoom})`, transformOrigin: '58% 60%' }}>
        <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`}>
          <Sky top="#10182e" mid="#232f52" bot="#3c4468" sunY={-400} sunX={-400} />
          {stars.map((st, i) => <circle key={i} cx={st.x} cy={st.y} r={st.r} fill="#dfe8ff" opacity={0.7} />)}
          <circle cx={905} cy={210} r={52} fill="#e8ecf5" opacity={0.9} />
          <HouseRow offset={420} baseY={1210} color="#1d2440" h={320} />
          <Ground y={1210} color="#232030" road="#2c2942" />
          {/* lampu jalan */}
          <line x1={980} y1={1500} x2={980} y2={940} stroke="#39415e" strokeWidth={16} />
          <circle cx={980} cy={920} r={26} fill="#ffd98a" />
          <circle cx={980} cy={920} r={120} fill="#ffd98a" opacity={0.14} />
          <Cart x={cartX} y={1500} s={1.15} wheelRot={move * 300} rock={jolt} bowlOnBoard={false} />
          <Steam x={cartX + 172} y={1500 - 568} t={f / fps} n={f > J && f < J + 34 ? 9 : 5} spread={f > J && f < J + 34 ? 120 : 60} />
          <Darman x={darX} y={1500} s={1.15} walk={f < J ? (f / 15) % 1 : null}
            arm={f > J + 6 ? 'chest' : 'push'} armAlt="carry" bowlAlt
            slump={distress * 0.6} squash={1 - distress * 0.07} lean={distress * 9} sad={distress} />
        </svg>
      </div>
      <AbsoluteFill style={{ backgroundColor: '#06080f', opacity: fade }} />
      {f >= D - 62 && (
        <AbsoluteFill style={{ justifyContent: 'center', alignItems: 'center', opacity: seg(f, D - 62, D - 44) }}>
          <div style={{ fontFamily: 'Plus Jakarta Sans, sans-serif', color: '#f3ead8', fontSize: 44, letterSpacing: 6, opacity: 0.85 }}>MANGKUK TERAKHIR</div>
          <div style={{ fontFamily: 'Plus Jakarta Sans, sans-serif', color: '#ffb35c', fontSize: 96, fontWeight: 800, letterSpacing: 3, marginTop: 26 }}>BERSAMBUNG</div>
          <div style={{ fontFamily: 'Plus Jakarta Sans, sans-serif', color: '#cfd6e4', fontSize: 40, marginTop: 20 }}>Nantikan Bagian 2</div>
        </AbsoluteFill>
      )}
    </AbsoluteFill>
  );
};

// ---------- Komposisi utama ----------
const FadeWrap: React.FC<{ children: React.ReactNode; dur: number; noOut?: boolean }> = ({ children, dur, noOut }) => {
  const f = useCurrentFrame();
  const op = Math.min(seg(f, 0, 11), noOut ? 1 : 1 - seg(f, dur - 11, dur));
  return <AbsoluteFill style={{ opacity: op }}>{children}</AbsoluteFill>;
};

const Subtitle: React.FC<{ text: string }> = ({ text }) => (
  <AbsoluteFill style={{ justifyContent: 'flex-end', alignItems: 'center', paddingBottom: 120 }}>
    <div style={{
      fontFamily: 'Plus Jakarta Sans, sans-serif', fontSize: 41, fontWeight: 600, color: '#fff',
      backgroundColor: 'rgba(10,10,16,0.62)', borderRadius: 18, padding: '18px 30px',
      maxWidth: 920, textAlign: 'center', lineHeight: 1.35,
    }}>{text}</div>
  </AbsoluteFill>
);

export const Video: React.FC = () => {
  const f = useCurrentFrame();
  const { starts, durs } = sceneStarts();
  const scenes = [Scene1, Scene2, Scene3, Scene4, Scene5];
  const chipIn = spring({ frame: f - 8, fps: 30, config: { damping: 13, stiffness: 160 } });
  const titleOut = 1 - seg(f, 52, 70);
  return (
    <AbsoluteFill style={{ backgroundColor: '#14101c' }}>
      {scenes.map((S, i) => (
        <Sequence key={i} from={starts[i]} durationInFrames={durs[i]}>
          <FadeWrap dur={durs[i]} noOut={i === scenes.length - 1}>
            <S dur={durs[i]} />
          </FadeWrap>
        </Sequence>
      ))}
      {NASKAH.map((t, i) => (
        <Sequence key={`s${i}`} from={starts[i] + 4} durationInFrames={SEG_FRAMES[i] + 14}>
          <Subtitle text={t} />
        </Sequence>
      ))}
      {/* label seri */}
      <div style={{
        position: 'absolute', top: 54, left: 44, transform: `scale(${chipIn})`, transformOrigin: 'left top',
        fontFamily: 'Plus Jakarta Sans, sans-serif', fontWeight: 800, fontSize: 37, color: '#1d1503',
        backgroundColor: '#ffb35c', borderRadius: 999, padding: '12px 30px', letterSpacing: 2,
      }}>BAGIAN 1</div>
      <div style={{
        position: 'absolute', top: 60, right: 44, fontFamily: 'Plus Jakarta Sans, sans-serif',
        fontWeight: 600, fontSize: 30, color: 'rgba(255,255,255,0.85)', letterSpacing: 4,
      }}>MANGKUK TERAKHIR</div>
      {f < 72 && (
        <div style={{
          position: 'absolute', top: 330, width: '100%', textAlign: 'center', opacity: titleOut,
          fontFamily: 'Plus Jakarta Sans, sans-serif', fontWeight: 800, fontSize: 74, color: '#fdf6e9',
          letterSpacing: 5, textShadow: '0 6px 30px rgba(0,0,0,0.55)',
        }}>MANGKUK&nbsp;TERAKHIR</div>
      )}
    </AbsoluteFill>
  );
};
