import React from "react";
import { AbsoluteFill } from "remotion";
import { BigNum, Caption, Chip, countUp, CYAN, DANGER, PINK, Reveal, seg, Snow, SOFT, SP, WARM } from "./common";
import { CreditTag, FootageBg, FootagePanel } from "./footage";
import { Snailfish } from "./scenesD";
import { Amphipod } from "./scenesC";

// ---------------- Adegan 17 HIBRIDA v2 — AMFIPODA (270,45–293,05) ----------------
// LAYAR PENUH: rekaman asli H. gigas di perangkap umpan, Challenger Deep 10.898 m
// (Kobayashi dkk. 2012, CC BY, via Wikimedia Commons; asli 320×240 diperbesar
// 1920×1080 + denoise + unsharp — kelembutan gambar = sifat rekaman arsip)
export const S17H: React.FC<SP> = ({ gt, s }) => {
  const cnt = countUp(gt, 283, 287.3, 100);
  return (
    <AbsoluteFill>
      <FootageBg file="f-amfipoda.mp4" scrim="soft" />
      <div style={{ position: "absolute", left: 110, top: 84 }}>
        <Reveal gt={gt} at={270.7}><Caption size={34}>Naik satu tingkat: hewan yang bisa dilihat dengan mata telanjang…</Caption></Reveal>
        <Reveal gt={gt} at={273.7}>
          <div style={{ fontSize: 80, fontWeight: 900, marginTop: 8, textShadow: "0 6px 30px rgba(0,0,0,0.75)" }}>AMFIPODA
            <span style={{ fontSize: 40, fontStyle: "italic", fontWeight: 700, color: CYAN, marginLeft: 26 }}>Hirondellea gigas</span>
          </div>
        </Reveal>
        <Reveal gt={gt} at={276.6} style={{ marginTop: 16 }}>
          <Chip size={28}>rekaman asli: perangkap umpan di Challenger Deep • 10.898 m — titik terdalam di Bumi</Chip>
        </Reveal>
      </div>
      <div style={{ position: "absolute", left: 110, bottom: 118 }}>
        <Reveal gt={gt} at={282.4}>
          <div style={{ background: "rgba(2,10,20,0.55)", borderRadius: 18, padding: "20px 28px" }}>
            <Caption size={32}>umpan diletakkan di dasar…</Caption>
            <div style={{ fontSize: 88, fontWeight: 900, color: WARM, marginTop: 4 }}>&gt;{cnt} ekor</div>
            <Caption size={32}>berdatangan dalam 3 jam</Caption>
          </div>
        </Reveal>
      </div>
      <div style={{ position: "absolute", width: "100%", bottom: 60, textAlign: "center" }}>
        <Reveal gt={gt} at={288.3}><div style={{ fontSize: 44, fontWeight: 800, textShadow: "0 4px 24px rgba(0,0,0,0.85)" }}>Mereka pemulung — hidup dari apa pun yang jatuh dari atas.</div></Reveal>
      </div>
      <CreditTag gt={gt} at={271.4} side="right">Video: Kobayashi dkk. 2012 (CC BY) — via Wikimedia Commons</CreditTag>
      <Snow intensity={s.snow} dark />
    </AbsoluteFill>
  );
};

// ---------------- Adegan 19 HIBRIDA v2 — IKAN KEONG MARIANA (308,39–353,23) ----------------
// Fase A (s.d. ±322,4): rekaman ikan keong asli (Liparidae, NOAA) LAYAR PENUH.
// Fase B: animasi penuh (ikan gambar + skala kedalaman + kartu TMAO + batas ikan).
export const S19H: React.FC<SP> = ({ gt, s }) => {
  const fishX = 240 + Math.sin(gt * 0.45) * 36;
  const fishY = 400 + Math.sin(gt * 0.8) * 16;
  const scaleTop = 150, scaleBot = 950;
  const y8200 = scaleTop + (8200 / 10900) * (scaleBot - scaleTop);
  const feedP = seg(gt, 329.9, 331.8);
  const linePulse = 0.65 + 0.35 * Math.sin(gt * 2.4);
  const animIn = seg(gt, 322.4, 323.4); // animasi mengambil alih sesudah panel pergi
  return (
    <AbsoluteFill>
      <div style={{ opacity: animIn }}>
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
      </div>
      <AbsoluteFill style={{ opacity: 1 - animIn }}>
        <FootageBg file="f-ikan.mp4" scrim="soft" />
        <CreditTag gt={gt} at={309.2}>Rekaman: ikan keong (famili Liparidae) — NOAA Ocean Exploration</CreditTag>
      </AbsoluteFill>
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

// ---------------- Adegan 21 HIBRIDA v2 — SAMPAH MANUSIA (399,51–431,09) ----------------
// Latar: montase rekaman sampah asli NOAA di dinding Palung Mariana
// (640×360 diperbesar; v2: montase DITERANGKAN gamma 1,30 + scrim diturunkan ke "soft")
export const S21H: React.FC<SP> = ({ gt, s }) => (
  <AbsoluteFill>
    <FootageBg file="f-sampah.mp4" scrim="soft" />
    <div style={{ position: "absolute", width: "100%", top: 100, textAlign: "center" }}>
      <Reveal gt={gt} at={399.8}><Caption size={40}>Namun kehidupan bukan satu-satunya yang kita temukan di sana.</Caption></Reveal>
      <Reveal gt={gt} at={404.4} style={{ marginTop: 20 }}><Chip size={34} color={DANGER}>EKSPEDISI 2021</Chip></Reveal>
      <Reveal gt={gt} at={412.3}><div style={{ fontSize: 56, fontWeight: 900, marginTop: 24, textShadow: "0 4px 30px rgba(0,0,0,0.8)" }}>Sampah manusia — di salah satu tempat terjauh di Bumi.</div></Reveal>
    </div>
    <div style={{ position: "absolute", right: 130, top: 430, width: 620 }}>
      <Reveal gt={gt} at={416.2}>
        <div style={{ border: `2px solid ${DANGER}`, background: "rgba(20,4,4,0.78)", borderRadius: 22, padding: "22px 28px" }}>
          <div style={{ fontSize: 38, fontWeight: 900, color: DANGER }}>MIKROPLASTIK DI TUBUH AMFIPODA</div>
          <div style={{ fontSize: 32, color: SOFT, marginTop: 8, lineHeight: 1.35 }}>Ilmuwan menemukan polutan buatan manusia dan serpihan mikroplastik di tubuh amfipoda Mariana.</div>
        </div>
      </Reveal>
    </div>
    <div style={{ position: "absolute", width: "100%", bottom: 150, textAlign: "center" }}>
      <Reveal gt={gt} at={425.9}><div style={{ fontSize: 50, fontWeight: 900, textShadow: "0 4px 30px rgba(0,0,0,0.85)" }}>Tak ada lagi tempat yang benar-benar jauh dari kita.</div></Reveal>
    </div>
    <CreditTag gt={gt} at={400.4}>Rekaman: NOAA Ocean Exploration — Ekspedisi Marianas 2016</CreditTag>
    <Snow intensity={s.snow} dark />
  </AbsoluteFill>
);

// ---------------- Adegan 23 HIBRIDA v2 — PENUTUP + KREDIT SUMBER (457,65–471,44) ----------------
// Latar layar penuh: ikan hantu Aphyonidae menatap kamera (NOAA, 1 Jul 2016)
export const S23H: React.FC<SP> = ({ gt, s }) => (
  <AbsoluteFill>
    <FootageBg file="f-hantu.mp4" scrim="soft" />
    <div style={{ position: "absolute", width: "100%", top: 240, textAlign: "center" }}>
      <Reveal gt={gt} at={457.9}><Caption size={46}>Di bawah sana…</Caption></Reveal>
      <Reveal gt={gt} at={459.5}><div style={{ fontSize: 84, fontWeight: 900, marginTop: 14, textShadow: "0 6px 34px rgba(0,0,0,0.8)" }}>masih ada yang menunggu.</div></Reveal>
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
    <div style={{ position: "absolute", width: "100%", bottom: 44, textAlign: "center", opacity: seg(gt, 466.2, 467.2) }}>
      <div style={{ fontSize: 23, color: SOFT, letterSpacing: 0.3, textShadow: "0 2px 12px rgba(0,0,0,0.9)" }}>
        Footage: NOAA Ocean Exploration (domain publik) • Kobayashi dkk. 2012, PLOS ONE (CC BY — creativecommons.org/licenses/by/3.0) via Wikimedia Commons
      </div>
    </div>
    <Snow intensity={s.snow} dark />
  </AbsoluteFill>
);
