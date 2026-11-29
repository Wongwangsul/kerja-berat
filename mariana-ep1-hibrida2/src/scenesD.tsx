import React from "react";
import { AbsoluteFill } from "remotion";
import { BigNum, Caption, Chip, CYAN, DANGER, INK, PINK, Reveal, SeaFloor, seg, Snow, SOFT, SP, srand, WARM } from "./common";
import { Amphipod } from "./scenesC";
import { CreditTag, FootageBg } from "./footage";

/** Ikan keong Mariana: merah muda, tembus cahaya, tanpa sisik */
export const Snailfish: React.FC<{ x: number; y: number; scale?: number }> = ({ x, y, scale = 1 }) => (
  <svg width={480} height={240} style={{ position: "absolute", left: x, top: y, transform: `scale(${scale})`, overflow: "visible" }}>
    <path d="M28,120 Q90,38 250,34 Q380,36 428,86 Q452,110 428,136 Q380,190 240,192 Q100,192 28,120 Z" fill="rgba(255,183,201,0.72)" stroke="#ff8fab" strokeWidth={4} />
    <path d="M428,86 Q486,66 492,110 Q486,156 428,136 Q446,110 428,86 Z" fill="rgba(255,183,201,0.5)" stroke="#ff8fab" strokeWidth={3} />
    <path d="M180,180 Q220,226 286,206 Q236,168 180,180 Z" fill="rgba(255,183,201,0.45)" stroke="#ff8fab" strokeWidth={3} />
    <circle cx={96} cy={102} r={11} fill="#40222c" />
    <path d="M52,140 Q110,158 190,150" stroke="#ff8fab" strokeWidth={4} fill="none" opacity={0.7} />
  </svg>
);

// ---------------- Adegan 19 — IKAN KEONG MARIANA (308,39–353,23) ----------------
export const S19: React.FC<SP> = ({ gt, s }) => {
  const fishX = 240 + Math.sin(gt * 0.45) * 36;
  const fishY = 400 + Math.sin(gt * 0.8) * 16;
  const scaleTop = 150, scaleBot = 950;
  const y8200 = scaleTop + (8200 / 10900) * (scaleBot - scaleTop);
  const feedP = seg(gt, 329.9, 331.8);
  const linePulse = 0.65 + 0.35 * Math.sin(gt * 2.4);
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{ top: y8200, background: "rgba(0,0,0,0.45)" }} />
      <svg width={1920} height={1080} style={{ position: "absolute" }}>
        <line x1={1560} y1={scaleTop} x2={1560} y2={scaleBot} stroke="#41688c" strokeWidth={4} />
        {[0, 2000, 4000, 6000, 8200, 10900].map((d) => {
          const y = scaleTop + (d / 10900) * (scaleBot - scaleTop);
          return (<g key={d}>
            <line x1={1532} y1={y} x2={1560} y2={y} stroke="#41688c" strokeWidth={3} />
            <text x={1516} y={y + 9} textAnchor="end" fill={d === 8200 ? DANGER : SOFT} fontSize={27} fontWeight={d === 8200 ? 800 : 400}>{d.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ".")} m</text>
          </g>);
        })}
        <line x1={1010} y1={y8200} x2={1830} y2={y8200} stroke={DANGER} strokeWidth={4} strokeDasharray="16 10" opacity={linePulse * seg(gt, 322.4, 323.4)} />
      </svg>
      <div style={{ position: "absolute", left: 1690, top: y8200 - 58, color: DANGER, fontSize: 30, fontWeight: 800 }}>BATAS IKAN</div>
      <Snailfish x={fishX} y={fishY} />
      {feedP < 1 && gt > 329.5 && (
        <div style={{ transform: `scale(${1 - feedP * 0.9})`, opacity: 1 - feedP * 0.6 }}>
          <Amphipod x={fishX + 560 - feedP * 420} y={fishY + 130} scale={0.42} flip />
        </div>
      )}
      <div style={{ position: "absolute", left: 110, top: 92 }}>
        <Reveal gt={gt} at={308.6}><Caption size={38}>Lalu ada ikan.</Caption></Reveal>
        <Reveal gt={gt} at={311.5}><div style={{ fontSize: 40, fontWeight: 700, color: SOFT }}>Bukan ikan bertaring seperti di film — namanya</div></Reveal>
        <Reveal gt={gt} at={313.2}><div style={{ fontSize: 78, fontWeight: 900, color: PINK, marginTop: 8 }}>IKAN KEONG MARIANA</div></Reveal>
        <Reveal gt={gt} at={316.2}>
          <span style={{ fontSize: 40, fontStyle: "italic", color: CYAN }}>Pseudoliparis swirei</span>
          <span style={{ fontSize: 36, color: SOFT, marginLeft: 22 }}>kecil, merah muda, dan rapuh</span>
        </Reveal>
      </div>
      <div style={{ position: "absolute", left: 110, top: 700 }}>
        <Reveal gt={gt} at={322.6}>
          <div style={{ fontSize: 44, fontWeight: 800 }}>Hidup sampai kedalaman <span style={{ color: WARM }}>8.200 m</span></div>
          <Caption size={34}>hampir 3 km di atas dasar palung • makanannya amfipoda</Caption>
        </Reveal>
        <Reveal gt={gt} at={333.8}>
          <div style={{ marginTop: 30, border: "2px solid rgba(255,183,201,0.55)", background: "rgba(10,4,10,0.6)", borderRadius: 20, padding: "18px 26px", width: 860 }}>
            <span style={{ fontSize: 40, fontWeight: 900, color: PINK }}>TMAO</span>
            <span style={{ fontSize: 32, color: SOFT, marginLeft: 16 }}>molekul yang menjaga protein tetap stabil di bawah tekanan</span>
            <div style={{ marginTop: 14, height: 20, borderRadius: 10, background: "rgba(255,255,255,0.12)", overflow: "hidden" }}>
              <div style={{ height: "100%", width: `${30 + seg(gt, 341.2, 343.2) * 70}%`, background: PINK }} />
            </div>
            <div style={{ fontSize: 29, color: SOFT, marginTop: 8 }}>makin dalam → TMAO makin banyak</div>
          </div>
        </Reveal>
      </div>
      <div style={{ position: "absolute", right: 130, bottom: 70, textAlign: "right", width: 700 }}>
        <Reveal gt={gt} at={344.6}><div style={{ fontSize: 44, fontWeight: 900, color: DANGER }}>Tapi ada batasnya.</div></Reveal>
        <Reveal gt={gt} at={346.9}><Caption size={33}>Para peneliti menduga, di sekitar kedalaman inilah batas yang bisa ditempuh seekor ikan.</Caption></Reveal>
      </div>
      <Snow intensity={s.snow} dark />
    </AbsoluteFill>
  );
};

// ---------------- Adegan 20 — DARI BATU (353,23–399,51) ----------------
export const S20: React.FC<SP> = ({ gt, s }) => {
  return (
    <AbsoluteFill>
      <FootageBg file="f-batu.mp4" scrim="top" />
      <svg width={1920} height={1080} style={{ position: "absolute" }}>
        {/* v2: siluet batu gambar DIHAPUS — footage lava asli kini murni;
            foraminifera benang digambar tipis langsung di atas footage */}
        {/* foraminifera benang menempel di batu */}
        {Array.from({ length: 16 }).map((_, i) => {
          if (seg(gt, 381.4, 382.4) <= 0) return null;
          const bx = 130 + srand(i * 13) * 1660;
          const by = 830 + srand(i * 13 + 1) * 90;
          const h = 40 + srand(i * 13 + 2) * 55;
          const wob = Math.sin(gt * 1.2 + i * 2) * 5;
          return <path key={i} d={`M${bx},${by} q${wob},${-h * 0.5} ${wob * 1.6},${-h}`} stroke="#aee3ff" strokeWidth={3.4} fill="none" opacity={0.9} strokeLinecap="round" />;
        })}
      </svg>
      <div style={{ position: "absolute", left: 110, top: 96 }}>
        <Reveal gt={gt} at={353.5}><Caption size={38}>Lebih dalam dari itu, wilayah makhluk lain.</Caption></Reveal>
        <Reveal gt={gt} at={358.3}><div style={{ fontSize: 60, fontWeight: 900, marginTop: 10 }}>Yang paling baru… datang dari <span style={{ color: CYAN }}>BATU</span></div></Reveal>
        <div style={{ display: "flex", gap: 22, marginTop: 26 }}>
          <Reveal gt={gt} at={362.2}><Chip size={30}>FENDOUZHE — memeriksa permukaan batu</Chip></Reveal>
          <Reveal gt={gt} at={365}><Chip size={30} color={WARM}>kedalaman 9.000 – 11.000 m</Chip></Reveal>
        </div>
      </div>
      <div style={{ position: "absolute", left: 110, top: 400 }}>
        <Reveal gt={gt} at={371.5}>
          <BigNum size={150}>32 SPESIES</BigNum>
          <Caption size={38}>dari 6 kelompok besar makhluk hidup</Caption>
        </Reveal>
        <Reveal gt={gt} at={376.6}><Caption size={36}>sebagian besar berukuran milimeter — dan baru bagi sains</Caption></Reveal>
      </div>
      <div style={{ position: "absolute", right: 110, bottom: 170, width: 720, textAlign: "right" }}>
        <Reveal gt={gt} at={381.6}>
          <div style={{ background: "rgba(2,10,20,0.55)", borderRadius: 18, padding: "20px 26px" }}>
            <div style={{ fontSize: 46, fontWeight: 900, color: "#aee3ff" }}>FORAMINIFERA berbentuk benang</div>
            <Caption size={33}>organisme bersel satu — menempel diam di batu, memakan bahan organik yang jatuh dari atas</Caption>
          </div>
        </Reveal>
      </div>
      <div style={{ position: "absolute", width: "100%", bottom: 58, textAlign: "center" }}>
        <Reveal gt={gt} at={393.2}><div style={{ fontSize: 46, fontWeight: 800 }}>Kecil, sunyi — tapi justru mereka penghuni dasar palung.</div></Reveal>
      </div>
      <CreditTag gt={gt} at={354.0}>Rekaman: NOAA Ocean Exploration — Ekspedisi Marianas 2016</CreditTag>
      <Snow intensity={s.snow} dark />
    </AbsoluteFill>
  );
};

// ---------------- Adegan 21 — SAMPAH MANUSIA (399,51–431,09) ----------------
export const S21: React.FC<SP> = ({ gt, s }) => (
  <AbsoluteFill>
    <SeaFloor y={930} color="#0d1622" seed={41} />
    <svg width={1920} height={1080} style={{ position: "absolute" }}>
      {/* kantong plastik */}
      <g opacity={seg(gt, 407.3, 408.1)}>
        <path d="M330,880 Q300,790 360,760 Q400,720 450,758 Q520,742 505,830 Q530,905 450,918 Q360,935 330,880 Z" fill="rgba(230,242,250,0.34)" stroke="rgba(230,242,250,0.75)" strokeWidth={3} />
        <path d="M395,762 Q420,716 452,758" stroke="rgba(230,242,250,0.75)" strokeWidth={5} fill="none" />
      </g>
      {/* botol */}
      <g opacity={seg(gt, 409.4, 410.2)} transform="rotate(24 760 880)">
        <rect x={716} y={806} width={88} height={150} rx={20} fill="rgba(120,220,170,0.3)" stroke="rgba(120,220,170,0.8)" strokeWidth={3} />
        <rect x={742} y={778} width={36} height={34} fill="rgba(120,220,170,0.3)" stroke="rgba(120,220,170,0.8)" strokeWidth={3} />
      </g>
      {/* kaleng */}
      <g opacity={seg(gt, 411.2, 412)}>
        <rect x={920} y={852} width={86} height={104} rx={10} fill="rgba(200,208,216,0.4)" stroke="rgba(220,228,236,0.85)" strokeWidth={3} />
        <line x1={920} y1={884} x2={1006} y2={884} stroke="rgba(220,228,236,0.6)" strokeWidth={3} />
        <line x1={920} y1={924} x2={1006} y2={924} stroke="rgba(220,228,236,0.6)" strokeWidth={3} />
      </g>
    </svg>
    <div style={{ position: "absolute", left: 300, top: 972, fontSize: 30, color: SOFT }}><Reveal gt={gt} at={407.6}>kantong plastik</Reveal></div>
    <div style={{ position: "absolute", left: 700, top: 972, fontSize: 30, color: SOFT }}><Reveal gt={gt} at={409.7}>botol</Reveal></div>
    <div style={{ position: "absolute", left: 905, top: 972, fontSize: 30, color: SOFT }}><Reveal gt={gt} at={411.5}>kaleng minuman</Reveal></div>
    <div style={{ position: "absolute", width: "100%", top: 100, textAlign: "center" }}>
      <Reveal gt={gt} at={399.8}><Caption size={40}>Namun kehidupan bukan satu-satunya yang kita temukan di sana.</Caption></Reveal>
      <Reveal gt={gt} at={404.4} style={{ marginTop: 20 }}><Chip size={34} color={DANGER}>EKSPEDISI 2021</Chip></Reveal>
      <Reveal gt={gt} at={412.3}><div style={{ fontSize: 56, fontWeight: 900, marginTop: 24 }}>Sampah manusia — di salah satu tempat terjauh di Bumi.</div></Reveal>
    </div>
    <div style={{ position: "absolute", right: 130, top: 430, width: 620 }}>
      <Reveal gt={gt} at={416.2}>
        <div style={{ border: `2px solid ${DANGER}`, background: "rgba(20,4,4,0.6)", borderRadius: 22, padding: "22px 28px" }}>
          <div style={{ fontSize: 38, fontWeight: 900, color: DANGER }}>MIKROPLASTIK DI TUBUH AMFIPODA</div>
          <div style={{ fontSize: 32, color: SOFT, marginTop: 8, lineHeight: 1.35 }}>Ilmuwan menemukan polutan buatan manusia dan serpihan mikroplastik di tubuh amfipoda Mariana.</div>
        </div>
      </Reveal>
    </div>
    <div style={{ position: "absolute", left: 1180, top: 700 }}>
      <Amphipod x={0} y={0} scale={0.85} />
      {Array.from({ length: 7 }).map((_, i) => (
        <div key={i} style={{ position: "absolute", left: 26 + srand(i * 5) * 60, top: 20 + srand(i * 5 + 1) * 90, width: 8, height: 8, borderRadius: "50%", background: DANGER, opacity: seg(gt, 417, 418.5) }} />
      ))}
    </div>
    <div style={{ position: "absolute", width: "100%", bottom: 150, textAlign: "center" }}>
      <Reveal gt={gt} at={425.9}><div style={{ fontSize: 50, fontWeight: 900 }}>Tak ada lagi tempat yang benar-benar jauh dari kita.</div></Reveal>
    </div>
    <Snow intensity={s.snow} dark />
  </AbsoluteFill>
);

// ---------------- Adegan 22 — RANGKUMAN (431,09–457,65) ----------------
const RecapCard: React.FC<{ gt: number; at: number; icon: React.ReactNode; title: string; sub: string }> = ({ gt, at, icon, title, sub }) => (
  <Reveal gt={gt} at={at} style={{ width: 400 }}>
    <div style={{ border: "2px solid rgba(110,231,255,0.5)", background: "rgba(3,16,30,0.75)", borderRadius: 24, padding: "30px 24px", height: 330, textAlign: "center" }}>
      <div style={{ height: 110, display: "flex", alignItems: "center", justifyContent: "center" }}>{icon}</div>
      <div style={{ fontSize: 38, fontWeight: 900, lineHeight: 1.2, marginTop: 12 }}>{title}</div>
      <div style={{ fontSize: 30, color: SOFT, marginTop: 8 }}>{sub}</div>
    </div>
  </Reveal>
);
export const S22: React.FC<SP> = ({ gt, s }) => (
  <AbsoluteFill>
    <FootageBg file="f-taman.mp4" scrim="full" />
    <div style={{ position: "absolute", width: "100%", top: 92, textAlign: "center" }}>
      <Reveal gt={gt} at={431.4}><div style={{ fontSize: 56, fontWeight: 900, textShadow: "0 6px 30px rgba(0,0,0,0.8)" }}>Jadi, apa yang sebenarnya hidup di Palung Mariana?</div></Reveal>
    </div>
    <div style={{ position: "absolute", top: 240, width: "100%", display: "flex", justifyContent: "center", gap: 30 }}>
      <RecapCard gt={gt} at={435.6} title="MIKROBA" sub="dengan ribuan jenis"
        icon={<svg width={110} height={90}>{Array.from({ length: 12 }).map((_, i) => (<circle key={i} cx={12 + srand(i * 3) * 86} cy={10 + srand(i * 3 + 1) * 70} r={5 + srand(i * 3 + 2) * 6} fill={i % 4 === 0 ? WARM : CYAN} />))}</svg>} />
      <RecapCard gt={gt} at={438.5} title="PEMULUNG" sub="yang bisa mencerna kayu"
        icon={<svg width={150} height={80}><rect x={6} y={22} width={138} height={38} rx={19} fill="#7a5230" stroke="#a4713f" strokeWidth={3} /><ellipse cx={144} cy={41} rx={9} ry={19} fill="#c9a06a" /></svg>} />
      <RecapCard gt={gt} at={441} title="IKAN MERAH MUDA" sub="yang rapuh"
        icon={<svg width={150} height={90}><path d="M8,45 Q40,8 92,10 Q132,12 142,38 Q146,45 142,52 Q130,80 88,82 Q38,82 8,45 Z" fill="rgba(255,183,201,0.75)" stroke="#ff8fab" strokeWidth={3} /><circle cx={36} cy={40} r={5} fill="#40222c" /></svg>} />
      <RecapCard gt={gt} at={443.5} title="ORGANISME BATU" sub="yang belum bernama"
        icon={<svg width={130} height={90}><path d="M6,84 L30,52 L62,66 L92,44 L124,84 Z" fill="#2c4258" />{Array.from({ length: 6 }).map((_, i) => (<path key={i} d={`M${24 + i * 17},62 q4,-20 9,-30`} stroke="#aee3ff" strokeWidth={3} fill="none" />))}</svg>} />
    </div>
    <div style={{ position: "absolute", width: "100%", bottom: 92, textAlign: "center" }}>
      <Reveal gt={gt} at={447.9}><Caption size={40}>…dan ini baru permulaan.</Caption></Reveal>
      <Reveal gt={gt} at={449.2}>
        <span style={{ fontSize: 110, fontWeight: 900, color: WARM }}>80%</span>
        <span style={{ fontSize: 42, fontWeight: 800, marginLeft: 22 }}>zona hadal dunia masih menjadi misteri</span>
      </Reveal>
    </div>
    <CreditTag gt={gt} at={431.8}>Rekaman: NOAA Ocean Exploration — Ekspedisi Marianas 2016</CreditTag>
    <Snow intensity={s.snow} />
  </AbsoluteFill>
);

// ---------------- Adegan 23 — PENUTUP (457,65–471,44) ----------------
export const S23: React.FC<SP> = ({ gt, s }) => (
  <AbsoluteFill>
    <div style={{ position: "absolute", width: "100%", top: 240, textAlign: "center" }}>
      <Reveal gt={gt} at={457.9}><Caption size={46}>Di bawah sana…</Caption></Reveal>
      <Reveal gt={gt} at={459.5}><div style={{ fontSize: 84, fontWeight: 900, marginTop: 14 }}>masih ada yang menunggu.</div></Reveal>
    </div>
    <div style={{ position: "absolute", width: "100%", bottom: 130, display: "flex", justifyContent: "center" }}>
      <Reveal gt={gt} at={463}>
        <div style={{ border: `2px solid ${CYAN}`, background: "rgba(3,16,30,0.8)", borderRadius: 26, padding: "34px 44px", width: 1240, textAlign: "center" }}>
          <Chip size={28}>EPISODE BERIKUTNYA</Chip>
          <div style={{ fontSize: 50, fontWeight: 800, lineHeight: 1.35, marginTop: 22 }}>
            Bagaimana makhluk-makhluk ini bertahan di tekanan yang seharusnya meremukkan mereka?
          </div>
        </div>
      </Reveal>
    </div>
    <Snow intensity={s.snow} dark />
  </AbsoluteFill>
);
