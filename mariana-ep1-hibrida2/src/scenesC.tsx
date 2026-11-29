import React from "react";
import { AbsoluteFill, Sequence } from "remotion";
import { BigNum, Caption, Chip, countUp, CYAN, INK, Reveal, SeaFloor, seg, Snow, SOFT, SP, srand, WARM } from "./common";
import { CreditTag, FootageBg } from "./footage";

/** Amfipoda stilasi: rangkaian segmen melengkung seperti udang membungkuk */
export const Amphipod: React.FC<{ x: number; y: number; scale?: number; flip?: boolean; tint?: string }> = ({ x, y, scale = 1, flip, tint = "#e6d7b8" }) => {
  const segs = [];
  const n = 9;
  for (let i = 0; i < n; i++) {
    const p = i / (n - 1);
    const cx = Math.sin(p * 2.4) * 62;
    const cy = p * 96 - Math.cos(p * 2.4) * 18;
    const r = 21 - p * 10;
    segs.push(<circle key={i} cx={cx} cy={cy} r={r} fill={tint} opacity={0.55 + 0.45 * (1 - p)} stroke="#8a7a55" strokeWidth={1.6} />);
  }
  return (
    <svg width={200} height={220} style={{ position: "absolute", left: x, top: y, transform: `scale(${flip ? -scale : scale}, ${scale})`, overflow: "visible" }}>
      {segs}
      <path d="M-6,-16 Q-40,-52 -78,-58" stroke={tint} strokeWidth={5} fill="none" strokeLinecap="round" />
      <path d="M2,-18 Q-16,-58 -44,-78" stroke={tint} strokeWidth={5} fill="none" strokeLinecap="round" />
      <circle cx={-14} cy={-8} r={6} fill="#1a1408" />
      {Array.from({ length: 5 }).map((_, i) => (
        <line key={i} x1={-16 + i * 4} y1={26 + i * 15} x2={-44 + i * 3} y2={52 + i * 15} stroke={tint} strokeWidth={4} strokeLinecap="round" />
      ))}
    </svg>
  );
};

// ---------------- Adegan 13 — TRIESTE 1960 (177,38–206,19) ----------------
export const S13: React.FC<SP> = ({ gt, s }) => {
  const sinkY = -30 + seg(gt, s.start, s.end) * 90;
  return (
    <AbsoluteFill>
      <svg width={520} height={640} style={{ position: "absolute", left: 130, top: 250 + sinkY }}>
        {/* kapal batiskaf Trieste: pelampung + bola baja */}
        <path d="M110,40 L410,40 L370,190 L150,190 Z" fill="#46617e" stroke="#7fb2dd" strokeWidth={3} />
        <rect x={235} y={190} width={50} height={60} fill="#46617e" />
        <circle cx={260} cy={330} r={105} fill="#5b7d9e" stroke="#a8cbe8" strokeWidth={4} />
        <circle cx={260} cy={330} r={26} fill="#0b2237" stroke="#a8cbe8" strokeWidth={4} />
        <text x={260} y={140} textAnchor="middle" fill="#eaf6ff" fontSize={40} fontWeight={900}>TRIESTE</text>
      </svg>
      {Array.from({ length: 8 }).map((_, i) => {
        const bx = 620 + srand(i * 7) * 60;
        const by = 880 - ((gt * 34 + i * 130) % 620);
        return <div key={i} style={{ position: "absolute", left: bx, top: by, width: 10 + (i % 3) * 5, height: 10 + (i % 3) * 5, borderRadius: "50%", border: "2px solid rgba(160,210,245,0.55)" }} />;
      })}
      <div style={{ position: "absolute", left: 760, top: 120, width: 1050 }}>
        <Reveal gt={gt} at={177.7}><Caption size={38}>Tidak mudah mencapai tempat seperti ini.</Caption></Reveal>
        <Reveal gt={gt} at={180.8}><div style={{ fontSize: 96, fontWeight: 900, color: WARM, marginTop: 14 }}>23 JANUARI 1960</div></Reveal>
        <Reveal gt={gt} at={184.6}>
          <div style={{ fontSize: 50, fontWeight: 800, marginTop: 26, lineHeight: 1.3 }}>Jacques Piccard &amp; Letnan Don Walsh</div>
          <Caption size={36}>turun dengan kapal selam Trieste</Caption>
        </Reveal>
        <div style={{ display: "flex", gap: 30, marginTop: 44 }}>
          <Reveal gt={gt} at={190.5}>
            <div style={{ border: "2px solid rgba(110,231,255,0.5)", background: "rgba(3,16,30,0.75)", borderRadius: 20, padding: "18px 28px", fontSize: 38, fontWeight: 800 }}>turun: hampir <span style={{ color: CYAN }}>5 JAM</span></div>
          </Reveal>
          <Reveal gt={gt} at={193.4}>
            <div style={{ border: `2px solid ${WARM}`, background: "rgba(3,16,30,0.75)", borderRadius: 20, padding: "18px 28px", fontSize: 38, fontWeight: 800 }}>di dasar: hanya <span style={{ color: WARM }}>20 MENIT</span></div>
          </Reveal>
        </div>
      </div>
      <div style={{ position: "absolute", width: "100%", bottom: 84, textAlign: "center" }}>
        <Reveal gt={gt} at={198.2}><div style={{ fontSize: 52, fontWeight: 900 }}>Sesudah itu, <span style={{ color: CYAN }}>&gt;50 tahun</span> tak ada manusia yang kembali ke sana.</div></Reveal>
      </div>
      <Snow intensity={s.snow} />
    </AbsoluteFill>
  );
};

// ---------------- Adegan 14 — ERA BARU (206,19–225,91) ----------------
const EraNode: React.FC<{ gt: number; at: number; x: number; year: string; name: string; note: string; color?: string }> = ({ gt, at, x, year, name, note, color = CYAN }) => (
  <div style={{ position: "absolute", left: x - 190, top: 0, width: 380, textAlign: "center" }}>
    <Reveal gt={gt} at={at}>
      <div style={{ fontSize: 62, fontWeight: 900, color }}>{year}</div>
      <div style={{ width: 26, height: 26, borderRadius: "50%", background: color, margin: "26px auto 0", boxShadow: `0 0 22px ${color}` }} />
      <div style={{ fontSize: 40, fontWeight: 800, marginTop: 120 }}>{name}</div>
      <div style={{ fontSize: 31, color: SOFT, marginTop: 8, lineHeight: 1.35 }}>{note}</div>
    </Reveal>
  </div>
);
export const S14: React.FC<SP> = ({ gt, s }) => (
  <AbsoluteFill>
    <div style={{ position: "absolute", width: "100%", top: 110, textAlign: "center" }}>
      <Reveal gt={gt} at={206.4}><div style={{ fontSize: 58, fontWeight: 900 }}>Era baru penyelaman dalam</div></Reveal>
    </div>
    <div style={{ position: "absolute", left: 120, right: 120, top: 330, height: 4, background: "rgba(110,231,255,0.4)" }} />
    <div style={{ position: "absolute", left: 0, top: 218, width: "100%" }}>
      <EraNode gt={gt} at={206.6} x={330} year="2012" name="James Cameron" note="sutradara — turun seorang diri" />
      <EraNode gt={gt} at={210.7} x={850} year="2019" name="Victor Vescovo" note="menyelam ke titik terdalam" />
      <EraNode gt={gt} at={214} x={1400} year="KINI" name="Fendouzhe" note="kapal selam berawak Tiongkok — membawa peneliti ke dasar berulang kali" color={WARM} />
    </div>
    <div style={{ position: "absolute", width: "100%", bottom: 100, textAlign: "center" }}>
      <Reveal gt={gt} at={221.4}><div style={{ fontSize: 48, fontWeight: 800 }}>Hasilnya, pandangan kita tentang tempat ini <span style={{ color: CYAN }}>berubah total</span>.</div></Reveal>
    </div>
    <Snow intensity={s.snow} />
  </AbsoluteFill>
);

// ---------------- Adegan 15 — MIKROBA (225,91–244,87) ----------------
export const S15: React.FC<SP> = ({ gt, s }) => {
  const grow = seg(gt, 234.8, 240.5);
  return (
    <AbsoluteFill>
      <FootageBg file="f-mikroba.mp4" scrim="soft" />
      <AbsoluteFill style={{ top: 880, background: "linear-gradient(180deg, rgba(4,12,22,0) 0%, rgba(4,12,22,0.82) 55%)" }} />
      <svg width={1920} height={1080} style={{ position: "absolute" }}>
        {Array.from({ length: 150 }).map((_, i) => {
          const threshold = i / 150;
          if (threshold > grow) return null;
          const x = 90 + srand(i * 3 + 40) * 1740;
          const y = 905 + srand(i * 3 + 41) * 130;
          const r = 3 + srand(i * 3 + 42) * 8;
          const pulse = 0.6 + 0.4 * Math.sin(gt * 2 + i);
          return <circle key={i} cx={x} cy={y} r={r} fill={i % 5 === 0 ? WARM : CYAN} opacity={0.85 * pulse} />;
        })}
      </svg>
      <div style={{ position: "absolute", width: "100%", top: 130, textAlign: "center" }}>
        <Reveal gt={gt} at={226.2}>
          <div style={{ fontSize: 52, fontWeight: 800 }}>Penghuni pertama yang kita temukan, <span style={{ position: "relative" }}>bukan monster
            <span style={{ position: "absolute", left: 0, top: "55%", height: 6, background: "#ff7a7a", width: `${seg(gt, 229.4, 230.3) * 100}%` }} /></span>
          </div>
        </Reveal>
        <Reveal gt={gt} at={230.6}><Caption size={42}>tapi sesuatu yang jauh lebih kecil…</Caption></Reveal>
        <Reveal gt={gt} at={232.2}><BigNum size={170} color={CYAN}>MIKROBA</BigNum></Reveal>
      </div>
      <div style={{ position: "absolute", width: "100%", bottom: 210, textAlign: "center" }}>
        <Reveal gt={gt} at={237.5}>
          <span style={{ fontSize: 92, fontWeight: 900 }}>&gt;7.000 JENIS</span>
          <span style={{ fontSize: 38, color: SOFT, marginLeft: 20 }}>ditemukan dari sedimen dasar palung</span>
        </Reveal>
        <Reveal gt={gt} at={241.3}><Caption size={38}>Sebagian besar belum pernah dikenal sains.</Caption></Reveal>
      </div>
      <CreditTag gt={gt} at={226.7}>Rekaman: NOAA Ocean Exploration — Ekspedisi Marianas 2016</CreditTag>
      <Snow intensity={s.snow} dark />
    </AbsoluteFill>
  );
};

// ---------------- Adegan 16 — CORONG (244,87–270,45) ----------------
export const S16: React.FC<SP> = ({ gt, s }) => {
  const pile = seg(gt, 251.5, 259);
  const footIn = seg(gt, 257.3, 258.1);
  return (
    <AbsoluteFill>
      {/* Fase B (257,40–270,45): footage layar penuh — teripang ungu memakan
          sedimen dasar lalu berenang (NOAA), mulai tepat pada kalimat
          "Itulah makanan bagi seluruh komunitas ini" */}
      <Sequence from={Math.round((257.4 - s.start) * 30)} durationInFrames={Math.round((s.end - 257.4) * 30)}>
        <AbsoluteFill style={{ opacity: footIn }}>
          <FootageBg file="f-teripang.mp4" scrim="soft" />
        </AbsoluteFill>
      </Sequence>
      {/* Fase A: diagram corong V + serpihan meluncur (penjelasan utamanya;
          tidak ada klip marine-snow khusus dari sumber aman) */}
      <AbsoluteFill style={{ opacity: 1 - footIn }}>
        <svg width={1920} height={1080} style={{ position: "absolute" }}>
          <path d="M120,240 L830,900 L1090,900 L1800,240" stroke="#41688c" strokeWidth={5} fill="none" />
          <path d="M120,240 L830,900 L1090,900 L1800,240 L1800,1080 L120,1080 Z" fill="#060f1c" opacity={0.55} />
          {/* tumpukan serpihan di dasar */}
          <ellipse cx={960} cy={905} rx={90 + pile * 150} ry={16 + pile * 40} fill="#8a7a55" opacity={0.85} />
          {/* serpihan meluncur */}
          {Array.from({ length: 26 }).map((_, i) => {
            const left = i % 2 === 0;
            const p = (gt * 0.055 + srand(i * 9) * 1.7) % 1;
            const x = left ? 150 + p * 660 : 1770 - p * 660;
            const y = 260 + p * 610;
            return <circle key={i} cx={x} cy={y} r={4 + srand(i * 4) * 5} fill="#d8c491" opacity={0.9 - p * 0.25} />;
          })}
        </svg>
        <div style={{ position: "absolute", width: "100%", top: 96, textAlign: "center" }}>
          <Reveal gt={gt} at={245.1}><div style={{ fontSize: 54, fontWeight: 900 }}>Mengapa dasar palung bisa seramai itu?</div></Reveal>
          <Reveal gt={gt} at={248.2} style={{ marginTop: 18 }}><Chip size={34}>bentuk palung seperti huruf V — bekerja seperti CORONG</Chip></Reveal>
        </div>
        <div style={{ position: "absolute", width: "100%", bottom: 84, textAlign: "center" }}>
          <Reveal gt={gt} at={255.6}><Caption size={40}>Serpihan makhluk laut dari atas meluncur turun… lalu menumpuk di dasar.</Caption></Reveal>
        </div>
      </AbsoluteFill>
      {/* Keterangan fase B di atas footage */}
      <AbsoluteFill style={{ opacity: footIn }}>
        <div style={{ position: "absolute", width: "100%", bottom: 84, textAlign: "center" }}>
          <Reveal gt={gt} at={258.5}><div style={{ fontSize: 48, fontWeight: 900, textShadow: "0 4px 24px rgba(0,0,0,0.85)" }}>Itulah makanan bagi seluruh komunitas ini.</div></Reveal>
          <Reveal gt={gt} at={262.5} style={{ marginTop: 20 }}><Chip size={30} color={WARM}>bahkan ada mikroba bergen pemanfaat karbon monoksida</Chip></Reveal>
        </div>
        <CreditTag gt={gt} at={258.3}>Rekaman: NOAA Ocean Exploration — Ekspedisi Marianas 2016</CreditTag>
      </AbsoluteFill>
      <Snow intensity={s.snow} />
    </AbsoluteFill>
  );
};

// ---------------- Adegan 17 — AMFIPODA (270,45–293,05) ----------------
export const S17: React.FC<SP> = ({ gt, s }) => {
  const baitY = 180 + seg(gt, 282.2, 284.6) * 560;
  const cnt = countUp(gt, 283, 287.3, 100);
  return (
    <AbsoluteFill>
      <SeaFloor y={920} color="#0a141f" seed={21} />
      <svg width={1920} height={1080} style={{ position: "absolute" }}>
        <line x1={960} y1={0} x2={960} y2={baitY} stroke="#7fb2dd" strokeWidth={3} strokeDasharray="8 8" opacity={0.7} />
        <rect x={915} y={baitY} width={90} height={56} rx={8} fill="#8a7a55" stroke="#d8c491" strokeWidth={3} />
        <polygon points={`915,${baitY + 56} 1005,${baitY + 56} 1120,920 800,920`} fill="#ffe9a8" opacity={0.07 + seg(gt, 282.2, 284.6) * 0.08} />
      </svg>
      <Amphipod x={420 + Math.sin(gt * 0.9) * 26} y={700} scale={1.15} />
      <Amphipod x={1180 + Math.cos(gt * 0.8) * 30} y={730} scale={1.3} flip />
      <Amphipod x={820 + Math.sin(gt * 1.1 + 2) * 20} y={790} scale={0.9} />
      <Amphipod x={250 + Math.cos(gt * 0.7 + 1) * 22} y={800} scale={0.8} flip />
      <div style={{ position: "absolute", left: 110, top: 100 }}>
        <Reveal gt={gt} at={270.7}><Caption size={36}>Naik satu tingkat: hewan yang bisa dilihat dengan mata telanjang…</Caption></Reveal>
        <Reveal gt={gt} at={273.7}><div style={{ fontSize: 92, fontWeight: 900, marginTop: 10 }}>AMFIPODA</div></Reveal>
        <Reveal gt={gt} at={276.6}>
          <div style={{ fontSize: 42, fontStyle: "italic", color: CYAN }}>Hirondellea gigas</div>
          <Caption size={36}>krustasea kecil, kerabat udang</Caption>
        </Reveal>
      </div>
      <div style={{ position: "absolute", right: 120, top: 300, textAlign: "right" }}>
        <Reveal gt={gt} at={282.4}>
          <Caption size={34}>umpan diletakkan di dasar…</Caption>
          <div style={{ fontSize: 96, fontWeight: 900, color: WARM, marginTop: 8 }}>&gt;{cnt} ekor</div>
          <Caption size={36}>berdatangan dalam 3 jam</Caption>
        </Reveal>
      </div>
      <div style={{ position: "absolute", width: "100%", bottom: 60, textAlign: "center" }}>
        <Reveal gt={gt} at={288.3}><div style={{ fontSize: 44, fontWeight: 800 }}>Mereka pemulung — hidup dari apa pun yang jatuh dari atas.</div></Reveal>
      </div>
      <Snow intensity={s.snow} dark />
    </AbsoluteFill>
  );
};

// ---------------- Adegan 18 — ENZIM KAYU (293,05–308,39) ----------------
export const S18: React.FC<SP> = ({ gt, s }) => {
  const sink = seg(gt, 303.2, 306.8);
  const logY = -160 + sink * 900;
  const logRot = -14 + sink * 10;
  return (
    <AbsoluteFill>
      <SeaFloor y={920} color="#0a141f" seed={31} />
      <svg width={560} height={150} style={{ position: "absolute", left: 660, top: logY, transform: `rotate(${logRot}deg)`, overflow: "visible" }}>
        <rect x={0} y={30} width={520} height={92} rx={46} fill="#7a5230" stroke="#a4713f" strokeWidth={4} />
        <ellipse cx={520} cy={76} rx={26} ry={46} fill="#c9a06a" stroke="#a4713f" strokeWidth={4} />
        <ellipse cx={520} cy={76} rx={14} ry={26} fill="none" stroke="#a4713f" strokeWidth={3} />
        <ellipse cx={520} cy={76} rx={5} ry={10} fill="none" stroke="#a4713f" strokeWidth={3} />
        <line x1={60} y1={58} x2={440} y2={58} stroke="#5d3d22" strokeWidth={5} opacity={0.6} />
        <line x1={80} y1={96} x2={420} y2={96} stroke="#5d3d22" strokeWidth={5} opacity={0.6} />
      </svg>
      {sink > 0.9 && (<>
        <Amphipod x={560} y={800} scale={0.75} />
        <Amphipod x={1080} y={815} scale={0.7} flip />
        <Amphipod x={830} y={845} scale={0.6} />
      </>)}
      <div style={{ position: "absolute", width: "100%", top: 110, textAlign: "center" }}>
        <Reveal gt={gt} at={293.3}><Caption size={40}>Dan ini yang luar biasa…</Caption></Reveal>
        <Reveal gt={gt} at={295.4}><div style={{ fontSize: 76, fontWeight: 900, marginTop: 14 }}>mereka punya <span style={{ color: WARM }}>ENZIM PENCERNA KAYU</span></div></Reveal>
        <Reveal gt={gt} at={298.8}><Caption size={40}>Kayu — di dasar laut sedalam 11 km.</Caption></Reveal>
      </div>
      <div style={{ position: "absolute", width: "100%", bottom: 64, textAlign: "center" }}>
        <Reveal gt={gt} at={303.4}><div style={{ fontSize: 44, fontWeight: 800 }}>Potongan batang dari daratan: hanyut, tenggelam, dan menjadi makanan di sana.</div></Reveal>
      </div>
      <Snow intensity={s.snow} dark />
    </AbsoluteFill>
  );
};
