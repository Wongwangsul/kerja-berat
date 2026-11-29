import React from "react";
import { AbsoluteFill } from "remotion";
import { BigNum, Caption, Chip, CYAN, ease, easeOut, INK, PINK, Reveal, SeaFloor, seg, Snow, SOFT, SP, WARM } from "./common";
import { CreditTag, FootageBg } from "./footage";

// ---------------- Adegan 1 — PEMBUKA (0–8,04) ----------------
export const S01: React.FC<SP> = ({ gt, s }) => {
  const dip = ease(seg(gt, 0.6, 4.6)) * 560; // dasar runtuh ke bawah
  const push = 1 + seg(gt, s.start, s.end) * 0.05;
  const midY = 690;
  return (
    <AbsoluteFill style={{ transform: `scale(${push})` }}>
      <svg width={1920} height={1080} style={{ position: "absolute" }}>
        {/* permukaan laut */}
        <path d="M0,238 Q240,224 480,238 T960,238 T1440,238 T1920,238" stroke="#7fd4ff" strokeWidth={4} fill="none" opacity={0.85} />
        {/* dasar yang runtuh membentuk palung */}
        <path d={`M0,${midY} L620,${midY} L830,${midY + dip} L1010,${midY + dip} L1240,${midY} L1920,${midY} L1920,1080 L0,1080 Z`} fill="#081426" />
        <path d={`M620,${midY} L830,${midY + dip} L1010,${midY + dip} L1240,${midY}`} stroke={CYAN} strokeWidth={3} fill="none" opacity={0.7} />
      </svg>
      <div style={{ position: "absolute", top: 84, left: 110 }}>
        <Reveal gt={gt} at={0.4}><Caption size={34} color={SOFT}>SAMUDRA PASIFIK</Caption></Reveal>
        <Reveal gt={gt} at={1.0}><div style={{ fontSize: 52, fontWeight: 800, marginTop: 8 }}>Dasar laut runtuh ke bawah…</div></Reveal>
      </div>
      <div style={{ position: "absolute", right: 120, top: 330, textAlign: "right" }}>
        <Reveal gt={gt} at={4.3} dy={40}>
          <div style={{ fontSize: 44, fontWeight: 700, color: SOFT }}>hampir</div>
          <BigNum size={230}>11 km</BigNum>
          <Caption size={36}>ke bawah permukaan laut</Caption>
        </Reveal>
      </div>
      <Snow intensity={s.snow} />
    </AbsoluteFill>
  );
};

// ---------------- Adegan 2 — EVEREST (8,04–15,76) ----------------
export const S02: React.FC<SP> = ({ gt, s }) => {
  const drop = easeInOut(seg(gt, 8.7, 13.8));
  const peakY = -40 + drop * 330; // puncak berakhir 290 → 160px di bawah garis permukaan (240)
  const surfY = 240, floorY = 980;
  const mx = 700, mw = 620, mh = 600;
  const baseY = peakY + mh;
  return (
    <AbsoluteFill>
      <svg width={1920} height={1080} style={{ position: "absolute" }}>
        <line x1={90} y1={surfY} x2={1830} y2={surfY} stroke="#7fd4ff" strokeWidth={3} strokeDasharray="14 10" opacity={0.8} />
        <line x1={90} y1={floorY} x2={1830} y2={floorY} stroke={CYAN} strokeWidth={3} strokeDasharray="14 10" opacity={0.55} />
        {/* Gunung Everest */}
        <polygon points={`${mx},${baseY} ${mx + mw / 2},${peakY} ${mx + mw},${baseY}`} fill="#31587e" stroke="#7fb2dd" strokeWidth={3} />
        <polygon points={`${mx + mw / 2 - 78},${peakY + 128} ${mx + mw / 2},${peakY} ${mx + mw / 2 + 78},${peakY + 128} ${mx + mw / 2 + 30},${peakY + 96} ${mx + mw / 2},${peakY + 138} ${mx + mw / 2 - 30},${peakY + 96}`} fill="#eaf6ff" />
        {/* braket 2 km */}
        {drop > 0.95 && (
          <g>
            <line x1={1470} y1={surfY} x2={1470} y2={peakY} stroke={WARM} strokeWidth={4} />
            <line x1={1440} y1={surfY} x2={1500} y2={surfY} stroke={WARM} strokeWidth={4} />
            <line x1={1440} y1={peakY} x2={1500} y2={peakY} stroke={WARM} strokeWidth={4} />
          </g>
        )}
      </svg>
      <div style={{ position: "absolute", left: 110, top: surfY - 64 }}><Caption size={32}>permukaan laut</Caption></div>
      <div style={{ position: "absolute", left: 110, top: floorY + 18 }}><Caption size={32} color={CYAN}>dasar palung • −10.900 m</Caption></div>
      <div style={{ position: "absolute", left: mx + 40, top: baseY - 120 }}>
        <Reveal gt={gt} at={9.2}><Chip size={30}>GUNUNG EVEREST • 8.849 m</Chip></Reveal>
      </div>
      <div style={{ position: "absolute", right: 130, top: 330, textAlign: "right", width: 560 }}>
        <Reveal gt={gt} at={13.9}>
          <div style={{ fontSize: 40, fontWeight: 700, color: SOFT }}>diletakkan di dasarnya, puncaknya masih terkubur</div>
          <BigNum size={170} color={WARM}>2 km</BigNum>
          <Caption size={36}>di bawah permukaan laut</Caption>
        </Reveal>
      </div>
      <Snow intensity={s.snow} />
    </AbsoluteFill>
  );
};
const easeInOut = (p: number) => (p < 0.5 ? 2 * p * p : 1 - Math.pow(-2 * p + 2, 2) / 2);

// ---------------- Adegan 3 — TIGA FAKTA EKSTREM (15,76–27,54) ----------------
const FactCard: React.FC<{ gt: number; at: number; icon: React.ReactNode; title: string; sub: string }> = ({ gt, at, icon, title, sub }) => (
  <Reveal gt={gt} at={at} style={{ width: 520 }}>
    <div style={{ border: "2px solid rgba(110,231,255,0.5)", background: "rgba(3,16,30,0.72)", borderRadius: 28, padding: "44px 34px", height: 430, textAlign: "center" }}>
      <div style={{ height: 150, display: "flex", alignItems: "center", justifyContent: "center" }}>{icon}</div>
      <div style={{ fontSize: 47, fontWeight: 900, lineHeight: 1.15, marginTop: 16 }}>{title}</div>
      <div style={{ fontSize: 31, color: SOFT, marginTop: 14, lineHeight: 1.3 }}>{sub}</div>
    </div>
  </Reveal>
);
export const S03: React.FC<SP> = ({ gt, s }) => (
  <AbsoluteFill>
    <div style={{ position: "absolute", top: 110, width: "100%", textAlign: "center" }}>
      <Reveal gt={gt} at={15.9}><Caption size={38}>Di sana…</Caption></Reveal>
    </div>
    <div style={{ position: "absolute", top: 300, left: 0, width: "100%", display: "flex", justifyContent: "center", gap: 44 }}>
      <FactCard gt={gt} at={16.4} title="TIDAK ADA CAHAYA" sub="gelap total, tanpa matahari"
        icon={<svg width={130} height={130}><circle cx={65} cy={65} r={30} fill={WARM} />{Array.from({ length: 8 }).map((_, i) => { const a = (i / 8) * Math.PI * 2; return <line key={i} x1={65 + Math.cos(a) * 40} y1={65 + Math.sin(a) * 40} x2={65 + Math.cos(a) * 54} y2={65 + Math.sin(a) * 54} stroke={WARM} strokeWidth={7} strokeLinecap="round" />; })}<line x1={22} y1={108} x2={108} y2={22} stroke="#ff7a7a" strokeWidth={11} strokeLinecap="round" /></svg>} />
      <FactCard gt={gt} at={20.1} title="SUHU NYARIS MEMBEKU" sub="dingin yang menusuk"
        icon={<svg width={130} height={130}><g stroke="#aee3ff" strokeWidth={8} strokeLinecap="round">{[0, 60, 120].map((r) => (<g key={r} transform={`rotate(${r} 65 65)`}><line x1={65} y1={14} x2={65} y2={116} /><line x1={65} y1={14} x2={50} y2={30} /><line x1={65} y1={14} x2={80} y2={30} /><line x1={65} y1={116} x2={50} y2={100} /><line x1={65} y1={116} x2={80} y2={100} /></g>))}</g></svg>} />
      <FactCard gt={gt} at={23.4} title="TEKANAN >1.000×" sub="dari tekanan udara yang kamu rasakan sekarang"
        icon={<svg width={150} height={130}>{[0, 1, 2].map((i) => (<g key={i}><line x1={28 + i * 48} y1={8} x2={28 + i * 48} y2={72} stroke={PINK} strokeWidth={9} strokeLinecap="round" /><polygon points={`${28 + i * 48 - 14},66 ${28 + i * 48 + 14},66 ${28 + i * 48},92`} fill={PINK} /></g>))}<rect x={8} y={102} width={134} height={14} rx={7} fill={PINK} opacity={0.7} /></svg>} />
    </div>
    <Snow intensity={s.snow} />
  </AbsoluteFill>
);

// ---------------- Adegan 4 — SALAH BESAR (27,54–37,22) ----------------
export const S04: React.FC<SP> = ({ gt, s }) => {
  const flip = seg(gt, 33.56, 34.1);
  const punch = 0.7 + easeOut(seg(gt, 33.56, 34.5)) * 0.3;
  return (
    <AbsoluteFill>
      {flip < 1 && (
        <div style={{ position: "absolute", width: "100%", top: 360, textAlign: "center", opacity: 1 - flip }}>
          <Caption size={40}>Dulu, banyak orang percaya…</Caption>
          <div style={{ fontSize: 66, fontWeight: 800, marginTop: 30, color: SOFT }}>
            tempat seperti ini <span style={{ position: "relative", color: INK }}>tak mungkin dihuni
              <span style={{ position: "absolute", left: 0, top: "55%", height: 6, background: "#ff7a7a", width: `${seg(gt, 31.9, 33.2) * 100}%` }} /></span>
          </div>
        </div>
      )}
      {flip > 0 && (
        <div style={{ position: "absolute", width: "100%", top: 300, textAlign: "center", transform: `scale(${punch})`, opacity: flip }}>
          <BigNum size={120} color={SOFT}>TERNYATA</BigNum>
          <BigNum size={215} color={WARM}>SALAH BESAR.</BigNum>
          <div style={{ marginTop: 36, display: "flex", justifyContent: "center", gap: 26 }}>
            {Array.from({ length: 7 }).map((_, i) => (
              <div key={i} style={{ width: 12, height: 12, borderRadius: "50%", background: CYAN, opacity: 0.35 + (i % 3) * 0.25, boxShadow: `0 0 18px ${CYAN}` }} />
            ))}
          </div>
        </div>
      )}
      <Snow intensity={s.snow} />
    </AbsoluteFill>
  );
};

// ---------------- Adegan 5 — JUDUL (37,22–43,00) ----------------
// v2: latar footage asli layar penuh — ubur-ubur Crossota jarak dekat (NOAA)
export const S05: React.FC<SP> = ({ gt, s }) => {
  return (
    <AbsoluteFill>
      <FootageBg file="f-judul.mp4" scrim="soft" />
      <div style={{ position: "absolute", width: "100%", top: 300, textAlign: "center" }}>
        <Reveal gt={gt} at={37.5}><Chip>EPISODE 1</Chip></Reveal>
        <Reveal gt={gt} at={37.9}>
          <div style={{ fontSize: 148, fontWeight: 900, letterSpacing: 2, marginTop: 34, textShadow: "0 10px 50px rgba(0,0,0,0.7)" }}>PALUNG MARIANA</div>
        </Reveal>
        <Reveal gt={gt} at={38.9}>
          <div style={{ width: 420, height: 3, background: CYAN, margin: "30px auto", opacity: 0.8 }} />
          <div style={{ fontSize: 56, fontWeight: 700, color: SOFT, textShadow: "0 4px 24px rgba(0,0,0,0.8)" }}>Apa yang Sebenarnya Hidup di Sana?</div>
        </Reveal>
      </div>
      <CreditTag gt={gt} at={37.7} side="right">Rekaman: NOAA Ocean Exploration — Ekspedisi Marianas 2016</CreditTag>
      <Snow intensity={s.snow} dark />
    </AbsoluteFill>
  );
};

// ---------------- Adegan 6 — PETA (43,00–62,18) ----------------
export const S06: React.FC<SP> = ({ gt, s }) => (
  <AbsoluteFill>
    <svg width={1920} height={1080} style={{ position: "absolute" }}>
      {/* daratan Filipina (stilasi) */}
      <g fill="#174a73" stroke="#2f74ab" strokeWidth={3}>
        <ellipse cx={330} cy={300} rx={95} ry={150} transform="rotate(18 330 300)" />
        <ellipse cx={290} cy={520} rx={70} ry={110} transform="rotate(-8 290 520)" />
        <ellipse cx={420} cy={640} rx={85} ry={120} transform="rotate(12 420 640)" />
        <ellipse cx={350} cy={830} rx={95} ry={80} />
      </g>
      {/* Guam */}
      <circle cx={1305} cy={330} r={15} fill="#2f74ab" stroke="#7fb2dd" strokeWidth={3} />
      {/* busur Palung Mariana */}
      <path d="M1150,170 Q1420,540 1215,905" stroke={CYAN} strokeWidth={10} fill="none" opacity={0.28} strokeLinecap="round" />
      <path d="M1150,170 Q1420,540 1215,905" stroke={CYAN} strokeWidth={4} fill="none" strokeLinecap="round" />
      {Array.from({ length: 9 }).map((_, i) => {
        const p = i / 8;
        const x = (1 - p) * (1 - p) * 1150 + 2 * (1 - p) * p * 1420 + p * p * 1215;
        const y = (1 - p) * (1 - p) * 170 + 2 * (1 - p) * p * 540 + p * p * 905;
        return <circle key={i} cx={x} cy={y} r={7} fill={CYAN} opacity={0.9} />;
      })}
    </svg>
    <div style={{ position: "absolute", left: 110, top: 88 }}>
      <Reveal gt={gt} at={43.3}><div style={{ fontSize: 58, fontWeight: 900 }}>PASIFIK BARAT</div></Reveal>
      <Reveal gt={gt} at={44.2}><Caption size={36}>bentuknya seperti bulan sabit raksasa</Caption></Reveal>
    </div>
    <div style={{ position: "absolute", left: 215, top: 420, fontSize: 36, fontWeight: 800, color: "#bfe0f7" }}>FILIPINA</div>
    <div style={{ position: "absolute", left: 1345, top: 300, fontSize: 36, fontWeight: 800, color: "#bfe0f7" }}>GUAM</div>
    <div style={{ position: "absolute", left: 1300, top: 560, fontSize: 34, fontWeight: 800, color: CYAN, transform: "rotate(72deg)" }}>PALUNG MARIANA</div>
    <div style={{ position: "absolute", left: 110, bottom: 90, display: "flex", gap: 30 }}>
      <Reveal gt={gt} at={50.3}>
        <div style={{ border: "2px solid rgba(110,231,255,0.55)", background: "rgba(3,16,30,0.75)", borderRadius: 22, padding: "22px 30px" }}>
          <div style={{ fontSize: 58, fontWeight: 900 }}>±2.500 km</div>
          <div style={{ fontSize: 31, color: SOFT, marginTop: 6 }}>panjangnya — ±2,5× panjang Pulau Jawa</div>
        </div>
      </Reveal>
      <Reveal gt={gt} at={57.5}>
        <div style={{ border: "2px solid rgba(110,231,255,0.55)", background: "rgba(3,16,30,0.75)", borderRadius: 22, padding: "22px 30px" }}>
          <div style={{ fontSize: 58, fontWeight: 900 }}>69 km</div>
          <div style={{ fontSize: 31, color: SOFT, marginTop: 6 }}>lebar rata-ratanya saja</div>
        </div>
      </Reveal>
    </div>
    <Snow intensity={s.snow} />
  </AbsoluteFill>
);
