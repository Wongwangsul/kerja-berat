import React from "react";
import { AbsoluteFill, OffthreadVideo, staticFile } from "remotion";
import { seg, SOFT } from "./common";

/** Latar footage layar penuh + scrim agar teks tetap terbaca */
export const FootageBg: React.FC<{
  file: string;
  scrim?: "left" | "top" | "full" | "soft";
}> = ({ file, scrim = "soft" }) => (
  <AbsoluteFill>
    <OffthreadVideo
      src={staticFile(`footage/${file}`)}
      muted
      style={{ width: "100%", height: "100%", objectFit: "cover" }}
    />
    {scrim === "left" && (
      <AbsoluteFill style={{ background: "linear-gradient(90deg, rgba(2,8,18,0.74) 0%, rgba(2,8,18,0.38) 46%, rgba(2,8,18,0.05) 78%)" }} />
    )}
    {scrim === "top" && (
      <>
        <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(2,8,18,0.66) 0%, rgba(2,8,18,0) 42%)" }} />
        <AbsoluteFill style={{ background: "linear-gradient(0deg, rgba(2,8,18,0.5) 0%, rgba(2,8,18,0) 30%)" }} />
      </>
    )}
    {scrim === "full" && (
      <>
        <AbsoluteFill style={{ background: "rgba(2,8,18,0.42)" }} />
        <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(2,8,18,0.55) 0%, rgba(2,8,18,0) 34%, rgba(2,8,18,0) 62%, rgba(2,8,18,0.6) 100%)" }} />
      </>
    )}
    {scrim === "soft" && (
      <>
        <AbsoluteFill style={{ background: "rgba(2,8,18,0.22)" }} />
        <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(2,8,18,0.6) 0%, rgba(2,8,18,0) 36%, rgba(2,8,18,0) 58%, rgba(2,8,18,0.72) 100%)" }} />
      </>
    )}
  </AbsoluteFill>
);

/** Kredit kecil sudut bawah untuk ketukan footage */
export const CreditTag: React.FC<{
  gt: number; at: number; children: React.ReactNode; side?: "left" | "right";
}> = ({ gt, at, children, side = "left" }) => (
  <div style={{
    position: "absolute", bottom: 24, [side]: 30, zIndex: 50,
    opacity: seg(gt, at, at + 0.8),
    fontSize: 22, color: "rgba(234,246,255,0.85)",
    background: "rgba(2,10,20,0.55)", padding: "7px 14px", borderRadius: 9,
    letterSpacing: 0.4,
  }}>
    {children}
  </div>
);

/** Panel footage berbingkai (untuk klip resolusi rendah / fokus subjek) */
export const FootagePanel: React.FC<{
  gt: number; at: number;
  file: string; x: number; y: number; w: number; h: number;
  credit: string; fadeOutAt?: number;
}> = ({ gt, at, file, x, y, w, h, credit, fadeOutAt }) => {
  const pin = seg(gt, at, at + 0.7);
  const pout = fadeOutAt ? 1 - seg(gt, fadeOutAt - 0.5, fadeOutAt) : 1;
  const op = Math.min(pin, pout);
  return (
    <div style={{ position: "absolute", left: x, top: y, width: w, opacity: op, transform: `translateY(${(1 - pin) * 24}px)` }}>
      <div style={{
        width: w, height: h, borderRadius: 18, overflow: "hidden",
        border: "3px solid rgba(110,231,255,0.65)",
        boxShadow: "0 24px 70px rgba(0,0,0,0.65)",
        background: "#000",
      }}>
        <OffthreadVideo
          src={staticFile(`footage/${file}`)}
          muted
          style={{ width: "100%", height: "100%", objectFit: "cover" }}
        />
      </div>
      <div style={{ marginTop: 12, fontSize: 23, color: SOFT, textAlign: "center", letterSpacing: 0.3 }}>
        {credit}
      </div>
    </div>
  );
};
