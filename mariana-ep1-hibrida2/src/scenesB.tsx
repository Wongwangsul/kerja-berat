import React from "react";
import { AbsoluteFill, Sequence } from "remotion";
import { BigNum, Caption, Chip, countUp, CYAN, DANGER, ease, fmtID, INK, Reveal, seg, Snow, SOFT, SP, srand, WARM } from "./common";
import { CreditTag, FootageBg } from "./footage";

// ---------------- Adegan 7 — SUBDUKSI (62,18–78,70) ----------------
export const S07: React.FC<SP> = ({ gt, s }) => {
  const dive = ease(seg(gt, 65.8, 76.5));
  const tipY = 470 + dive * 300;
  const notch = dive * 240;
  const arrowPulse = 0.45 + 0.4 * Math.sin(gt * 2.2);
  return (
    <AbsoluteFill>
      <svg width={1920} height={1080} style={{ position: "absolute" }}>
        {/* mantel */}
        <rect x={0} y={560} width={1920} height={520} fill="#0a1220" />
        {/* Lempeng Laut Filipina (kanan, diam) */}
        <polygon points={`1010,470 1840,470 1840,560 1010,560`} fill="#3d6a94" stroke="#7fb2dd" strokeWidth={3} />
        {/* Lempeng Pasifik (kiri) menyusup ke bawah */}
        <polygon points={`80,470 1010,470 ${1010 + dive * 260},${tipY} ${1010 + dive * 260 - 60},${tipY + 64} 80,560`} fill="#274b6b" stroke="#5b8ab5" strokeWidth={3} />
        {/* lekukan palung di permukaan */}
        <path d={`M880,470 L990,${470 + notch} L1100,470`} stroke={CYAN} strokeWidth={4} fill="none" />
        {/* panah gerak */}
        <g opacity={arrowPulse}>
          <line x1={420} y1={515} x2={760} y2={515} stroke={WARM} strokeWidth={8} />
          <polygon points="760,498 806,515 760,532" fill={WARM} />
          <line x1={880} y1={600} x2={1080} y2={700} stroke={WARM} strokeWidth={8} />
          <polygon points="1058,664 1112,712 1044,716" fill={WARM} />
        </g>
        {/* permukaan laut */}
        <line x1={0} y1={430} x2={1920} y2={430} stroke="#7fd4ff" strokeWidth={3} strokeDasharray="14 10" opacity={0.6} />
      </svg>
      <div style={{ position: "absolute", left: 130, top: 350 }}><Chip size={30}>LEMPENG PASIFIK — tua &amp; berat</Chip></div>
      <div style={{ position: "absolute", right: 130, top: 350 }}><Chip size={30} color={SOFT}>LEMPENG LAUT FILIPINA</Chip></div>
      <div style={{ position: "absolute", left: 110, top: 96 }}>
        <Reveal gt={gt} at={62.5}><div style={{ fontSize: 54, fontWeight: 900 }}>Lahir dari tabrakan yang sangat lambat</div></Reveal>
        <Reveal gt={gt} at={71.6}><Caption size={38}>Selama jutaan tahun, dasar laut tertekuk ke bawah — membentuk lekukan terdalam di permukaan bumi.</Caption></Reveal>
      </div>
      <Snow intensity={s.snow} />
    </AbsoluteFill>
  );
};

// ---------------- Adegan 8 — CHALLENGER DEEP (78,70–98,60) ----------------
export const S08: React.FC<SP> = ({ gt, s }) => {
  const pulse = 1 + 0.25 * Math.sin(gt * 3);
  return (
    <AbsoluteFill>
      <svg width={1920} height={1080} style={{ position: "absolute" }}>
        <path d="M330,180 Q520,520 400,880" stroke={CYAN} strokeWidth={5} fill="none" opacity={0.65} strokeLinecap="round" />
        <circle cx={400} cy={880} r={16 * pulse} fill={WARM} />
        <circle cx={400} cy={880} r={34 * pulse} fill="none" stroke={WARM} strokeWidth={3} opacity={0.6} />
        <circle cx={400} cy={880} r={58 * pulse} fill="none" stroke={WARM} strokeWidth={2} opacity={0.3} />
      </svg>
      <div style={{ position: "absolute", left: 470, top: 800 }}>
        <Reveal gt={gt} at={78.9}><Caption size={34}>titik terdalam — di ujung selatan</Caption></Reveal>
        <Reveal gt={gt} at={81.8}><div style={{ fontSize: 74, fontWeight: 900, color: WARM }}>CHALLENGER DEEP</div></Reveal>
      </div>
      <div style={{ position: "absolute", right: 120, top: 130, width: 760 }}>
        <Reveal gt={gt} at={84.3}>
          <div style={{ border: "2px solid rgba(110,231,255,0.5)", background: "rgba(3,16,30,0.75)", borderRadius: 26, padding: "30px 36px" }}>
            <svg width={300} height={110}>
              <path d="M20,78 L280,78 L248,104 L52,104 Z" fill="#7fb2dd" />
              <rect x={140} y={30} width={10} height={48} fill="#7fb2dd" />
              <path d="M150,34 L205,74 L150,74 Z" fill="#cfeaff" opacity={0.85} />
              <rect x={96} y={52} width={34} height={26} fill="#7fb2dd" />
            </svg>
            <div style={{ fontSize: 50, fontWeight: 900, marginTop: 10 }}>HMS CHALLENGER • 1875</div>
            <div style={{ fontSize: 33, color: SOFT, marginTop: 8, lineHeight: 1.35 }}>Kapal ekspedisi Inggris yang pertama kali mengukur kedalaman palung ini.</div>
          </div>
        </Reveal>
        <Reveal gt={gt} at={93.9} style={{ marginTop: 44, textAlign: "right" }}>
          <Caption size={36}>kedalamannya sekitar</Caption>
          <div style={{ fontSize: 158, fontWeight: 900, lineHeight: 1.05, whiteSpace: "nowrap", textShadow: "0 6px 40px rgba(0,0,0,0.6)" }}>10.900 m</div>
        </Reveal>
      </div>
      <Snow intensity={s.snow} />
    </AbsoluteFill>
  );
};

// ---------------- Adegan 9 — LIMA WILAYAH (98,60–114,58) ----------------
// v2: diagram 5 wilayah sampai ±107,7; ekor adegan = footage layar penuh
// lereng "Basket Star City" (NOAA) pada kalimat "bagai pulau-pulau di bawah laut".
export const S09: React.FC<SP> = ({ gt, s }) => {
  const animOut = 1 - seg(gt, 107.6, 108.4);
  const footIn = seg(gt, 107.6, 108.4);
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{ opacity: footIn }}>
        <Sequence from={Math.round((107.7 - s.start) * 30)} durationInFrames={Math.round((s.end - 107.7) * 30)}>
          <FootageBg file="f-komunitas.mp4" scrim="soft" />
        </Sequence>
        <div style={{ position: "absolute", width: "100%", top: 96, textAlign: "center" }}>
          <Reveal gt={gt} at={107.9}><Caption size={38}>terpisah — bagai pulau-pulau di bawah laut</Caption></Reveal>
        </div>
        <div style={{ position: "absolute", width: "100%", bottom: 56, textAlign: "center" }}>
          <Reveal gt={gt} at={110.5}><div style={{ fontSize: 42, fontWeight: 800, textShadow: "0 4px 24px rgba(0,0,0,0.85)" }}>Penghuninya terkurung di wilayah masing-masing.</div></Reveal>
        </div>
        <CreditTag gt={gt} at={108.6}>Rekaman: NOAA Ocean Exploration — Ekspedisi Marianas 2016</CreditTag>
      </AbsoluteFill>
      <AbsoluteFill style={{ opacity: animOut }}>
        <div style={{ position: "absolute", width: "100%", top: 120, textAlign: "center" }}>
          <Reveal gt={gt} at={98.9}><Caption size={38}>Palung ini ternyata bukan satu ruang yang utuh…</Caption></Reveal>
          <Reveal gt={gt} at={102.5}><div style={{ fontSize: 84, fontWeight: 900, marginTop: 16 }}>terbagi menjadi <span style={{ color: CYAN }}>5 WILAYAH HADAL</span></div></Reveal>
        </div>
        <svg width={1920} height={1080} style={{ position: "absolute" }}>
          {Array.from({ length: 5 }).map((_, i) => {
            const cx = 250 + i * 355;
            const appear = seg(gt, 101.5 + i * 0.9, 102.3 + i * 0.9);
            return (
              <g key={i} opacity={appear}>
                <ellipse cx={cx} cy={760} rx={150} ry={105} fill="#0a2036" stroke={CYAN} strokeWidth={3} />
                {Array.from({ length: 6 }).map((_, j) => {
                  const dx = (srand(i * 20 + j * 3) - 0.5) * 190 + Math.sin(gt * 1.3 + j * 2 + i) * 9;
                  const dy = (srand(i * 20 + j * 3 + 1) - 0.5) * 110 + Math.cos(gt * 1.1 + j + i) * 7;
                  return <circle key={j} cx={cx + dx} cy={760 + dy} r={8} fill={WARM} opacity={0.9} />;
                })}
                <text x={cx} y={935} textAnchor="middle" fill={SOFT} fontSize={34} fontWeight={700}>WILAYAH {i + 1}</text>
              </g>
            );
          })}
        </svg>
      </AbsoluteFill>
      <Snow intensity={s.snow} />
    </AbsoluteFill>
  );
};

// ---------------- Adegan 10 — TURUN (114,58–137,84) ----------------
const depthAt = (gt: number) => {
  const keys: Array<[number, number]> = [[114.58, 0], [117.72, 100], [121.82, 200], [125.94, 1000], [137.84, 1000]];
  for (let i = 0; i < keys.length - 1; i++) {
    const [t0, d0] = keys[i]; const [t1, d1] = keys[i + 1];
    if (gt <= t1) return d0 + (d1 - d0) * seg(gt, t0, t1);
  }
  return 1000;
};
const gaugeY = (d: number) => 215 + (Math.log10(d + 1) / Math.log10(10901)) * 715;
export const S10: React.FC<SP> = ({ gt, s }) => {
  const depth = depthAt(gt);
  const phaseB = seg(gt, 121.7, 122.3);
  const capChip: React.CSSProperties = { background: "rgba(2,10,20,0.5)", padding: "10px 20px", borderRadius: 12, display: "inline-block" };
  return (
    <AbsoluteFill>
      {/* Fase A (114,58–121,80): peluncuran ROV dari kapal Okeanos Explorer */}
      <Sequence from={0} durationInFrames={Math.round((121.8 - s.start) * 30)}>
        <AbsoluteFill style={{ opacity: 1 - phaseB }}>
          <FootageBg file="f-luncur.mp4" scrim="soft" />
        </AbsoluteFill>
      </Sequence>
      {/* Fase B (121,80–137,84): ubur-ubur Crossota di kolom air — layar penuh terang,
          TANPA lapisan penggelap hitam v1; keterangan jadi baris kecil di bawah.
          Dua potongan: B1 (121,8–126,3) tampak dari bawah; B2 (126,3–137,84) tampak
          samping besar — potongan jatuh tepat pada kalimat "GELAP TOTAL" */}
      <Sequence from={Math.round((121.8 - s.start) * 30)} durationInFrames={Math.round((s.end - 121.8) * 30)}>
        <AbsoluteFill style={{ opacity: phaseB }}>
          <Sequence from={0} durationInFrames={Math.round((126.3 - 121.8) * 30)}>
            <FootageBg file="f-turun.mp4" scrim="soft" />
          </Sequence>
          <Sequence from={Math.round((126.3 - 121.8) * 30)} durationInFrames={Math.round((s.end - 126.3) * 30)}>
            <FootageBg file="f-turun2.mp4" scrim="soft" />
          </Sequence>
          <svg width={1920} height={1080} style={{ position: "absolute" }}>
            {/* pengukur kedalaman — overlay tipis di kanan */}
            <line x1={1640} y1={215} x2={1640} y2={930} stroke="#41688c" strokeWidth={4} />
            {[0, 100, 200, 1000, 6000, 10900].map((d) => (
              <g key={d}>
                <line x1={1612} y1={gaugeY(d)} x2={1640} y2={gaugeY(d)} stroke="#41688c" strokeWidth={3} />
                <text x={1596} y={gaugeY(d) + 10} textAnchor="end" fill={SOFT} fontSize={28}>{fmtID(d)} m</text>
              </g>
            ))}
            <circle cx={1640} cy={gaugeY(depth)} r={15} fill={WARM} />
            <circle cx={1640} cy={gaugeY(depth)} r={30} fill="none" stroke={WARM} strokeWidth={2} opacity={0.5} />
          </svg>
          <div style={{ position: "absolute", right: 110, top: 60, textAlign: "right" }}>
            <div style={{ fontSize: 30, color: SOFT, fontWeight: 700 }}>KEDALAMAN</div>
            <div style={{ fontSize: 74, fontWeight: 900, color: WARM, textShadow: "0 4px 24px rgba(0,0,0,0.7)" }}>{fmtID(Math.round(depth))} m</div>
          </div>
        </AbsoluteFill>
      </Sequence>
      <div style={{ position: "absolute", left: 120, top: 96 }}>
        <Reveal gt={gt} at={114.8}><div style={{ fontSize: 58, fontWeight: 900, textShadow: "0 6px 30px rgba(0,0,0,0.75)" }}>Sekarang, mari turun.</div></Reveal>
      </div>
      <div style={{ position: "absolute", left: 120, bottom: 120, display: "flex", flexDirection: "column", gap: 20, alignItems: "flex-start" }}>
        <Reveal gt={gt} at={117.9}><div style={{ ...capChip, fontSize: 40, fontWeight: 800 }}>100 m — <span style={{ color: SOFT }}>masih terang</span></div></Reveal>
        <Reveal gt={gt} at={122.1}><div style={{ ...capChip, fontSize: 40, fontWeight: 800 }}>200 m — <span style={{ color: SOFT }}>cahaya mulai meredup</span></div></Reveal>
        <Reveal gt={gt} at={126.2}><div style={{ ...capChip, fontSize: 52, fontWeight: 900, color: CYAN }}>1.000 m — GELAP TOTAL</div></Reveal>
        <Reveal gt={gt} at={131.9}><div style={{ ...capChip, maxWidth: 1060 }}><Caption size={34}>Dari sini sampai ke dasar, tak ada setitik pun cahaya matahari yang sampai.</Caption></div></Reveal>
      </div>
      <CreditTag gt={gt} at={115.4}>Rekaman: NOAA Ocean Exploration — Ekspedisi Marianas 2016</CreditTag>
      <Snow intensity={s.snow} dark />
    </AbsoluteFill>
  );
};

// ---------------- Adegan 11 — ZONA HADAL (137,84–156,64) ----------------
// v2: latar footage layar penuh — cusk eel berenang di atas sedimen (NOAA)
export const S11: React.FC<SP> = ({ gt, s }) => (
  <AbsoluteFill>
    <FootageBg file="f-cuskeel.mp4" scrim="soft" />
    <svg width={1920} height={1080} style={{ position: "absolute" }}>
      <line x1={0} y1={430} x2={1920} y2={430} stroke={DANGER} strokeWidth={4} strokeDasharray="18 12" opacity={0.85 * seg(gt, 139.6, 140.4)} />
    </svg>
    <div style={{ position: "absolute", left: 110, top: 330 }}>
      <Reveal gt={gt} at={139.8}><Caption size={38} color={DANGER}>melewati batas 6.000 m…</Caption></Reveal>
      <Reveal gt={gt} at={140.6}><BigNum size={150}>ZONA HADAL</BigNum></Reveal>
      <Reveal gt={gt} at={144.4}><Caption size={40}>Diambil dari <b style={{ color: INK }}>Hades</b> — penguasa dunia bawah dalam mitologi Yunani.</Caption></Reveal>
    </div>
    <div style={{ position: "absolute", left: 110, bottom: 110, display: "flex", gap: 34, alignItems: "flex-end" }}>
      <Reveal gt={gt} at={149.2}>
        <div style={{ border: "2px solid rgba(110,231,255,0.5)", background: "rgba(3,16,30,0.75)", borderRadius: 22, padding: "20px 30px" }}>
          <span style={{ fontSize: 76, fontWeight: 900 }}>27</span>
          <span style={{ fontSize: 34, color: SOFT, marginLeft: 16 }}>palung hadal di seluruh dunia</span>
        </div>
      </Reveal>
      <Reveal gt={gt} at={152.7}><Chip size={36} color={WARM}>MARIANA — YANG TERDALAM</Chip></Reveal>
    </div>
    <CreditTag gt={gt} at={138.6} side="right">Rekaman: NOAA Ocean Exploration — Ekspedisi Marianas 2016</CreditTag>
    <Snow intensity={s.snow} dark />
  </AbsoluteFill>
);

// ---------------- Adegan 12 — TEKANAN & SUHU (156,64–177,38) ----------------
export const S12: React.FC<SP> = ({ gt, s }) => {
  const atm = countUp(gt, 157, 164.5, 1100);
  return (
    <AbsoluteFill>
      <FootageBg file="f-cerobong.mp4" scrim="soft" />
      <div style={{ position: "absolute", left: 110, top: 110, width: 900 }}>
        <Reveal gt={gt} at={156.9}><Caption size={40}>Setiap 10 meter turun…</Caption></Reveal>
        <Reveal gt={gt} at={157.6}><div style={{ fontSize: 56, fontWeight: 900 }}>tekanan bertambah <span style={{ color: CYAN }}>1 atmosfer</span></div></Reveal>
        <Reveal gt={gt} at={160.5}>
          <div style={{ marginTop: 52 }}>
            <Caption size={36}>Di dasar Challenger Deep:</Caption>
            <BigNum size={168} color={WARM}>{fmtID(atm)}</BigNum>
            <div style={{ fontSize: 54, fontWeight: 900, letterSpacing: 3 }}>ATMOSFER</div>
          </div>
        </Reveal>
        <Reveal gt={gt} at={165}>
          <div style={{ marginTop: 46, display: "flex", alignItems: "center", gap: 26 }}>
            <svg width={120} height={120}>
              <rect x={18} y={8} width={84} height={52} rx={8} fill="#5b8ab5" />
              <polygon points="60,86 38,60 82,60" fill="#5b8ab5" />
              <rect x={44} y={88} width={32} height={32} fill="none" stroke={DANGER} strokeWidth={4} />
            </svg>
            <div style={{ fontSize: 50, fontWeight: 900, color: DANGER }}>&gt;1 ton <span style={{ fontSize: 38, color: INK }}>pada setiap cm²</span></div>
          </div>
        </Reveal>
      </div>
      <div style={{ position: "absolute", right: 120, top: 200, width: 560, textAlign: "center" }}>
        <Reveal gt={gt} at={170.1}>
          <svg width={120} height={260} style={{ margin: "0 auto" }}>
            <rect x={48} y={10} width={24} height={180} rx={12} fill="none" stroke="#7fb2dd" strokeWidth={5} />
            <rect x={53} y={140} width={14} height={50} fill="#6ee7ff" />
            <circle cx={60} cy={215} r={32} fill="#6ee7ff" />
          </svg>
          <Caption size={36}>suhunya hanya</Caption>
          <BigNum size={140}>1–4 °C</BigNum>
        </Reveal>
        <Reveal gt={gt} at={174.9}><Caption size={38}>nyaris sedingin isi kulkasmu</Caption></Reveal>
      </div>
      <CreditTag gt={gt} at={157.4}>Rekaman: NOAA Ocean Exploration — Ekspedisi Marianas 2016</CreditTag>
      <Snow intensity={s.snow} dark />
    </AbsoluteFill>
  );
};
