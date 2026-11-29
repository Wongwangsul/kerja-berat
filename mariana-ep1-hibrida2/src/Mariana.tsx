import React from "react";
import { AbsoluteFill, Audio, Sequence, staticFile } from "remotion";
import { SCENES } from "./data";
import { SceneShell, useSP } from "./common";
import type { SceneDef } from "./data";
import { S01, S02, S03, S04, S05, S06 } from "./scenesA";
import { S07, S08, S09, S10, S11, S12 } from "./scenesB";
import { S13, S14, S15, S16, S17, S18 } from "./scenesC";
import { S19, S20, S21, S22, S23 } from "./scenesD";
import { S17H, S19H, S21H, S23H } from "./scenesH";

const COMPONENTS: Record<number, React.FC<{ gt: number; s: SceneDef; frame: number }>> = {
  1: S01, 2: S02, 3: S03, 4: S04, 5: S05, 6: S06,
  7: S07, 8: S08, 9: S09, 10: S10, 11: S11, 12: S12,
  13: S13, 14: S14, 15: S15, 16: S16, 17: S17H, 18: S18,
  19: S19H, 20: S20, 21: S21H, 22: S22, 23: S23H,
};

const SceneWrap: React.FC<{ def: SceneDef }> = ({ def }) => {
  const sp = useSP(def);
  const C = COMPONENTS[def.id];
  return (
    <SceneShell s={def} gt={sp.gt}>
      <C {...sp} />
    </SceneShell>
  );
};

export const MarianaEP1Hibrida2: React.FC = () => {
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      {SCENES.map((def) => {
        const from = Math.round(def.start * 30);
        const dur = Math.round((def.end - def.start) * 30);
        return (
          <Sequence key={def.id} from={from} durationInFrames={dur} name={`S${def.id}-${def.key}`}>
            <SceneWrap def={def} />
          </Sequence>
        );
      })}
      <Audio src={staticFile("narasi-ep1.mp3")} />
    </AbsoluteFill>
  );
};
