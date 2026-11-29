import React, { useMemo } from "react";
import { AbsoluteFill, useVideoConfig } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import * as THREE from "three";
import { buildWorld, PandaRefs } from "./world";
import { poseFrame } from "./story";
import { Rig } from "../../shared/Rig";
import timing from "./timing.json";

// Final dari timing.json (durasi 30–40 dtk, aturan 25 Nov).
export const PANDA_FRAMES = timing.frames;

const World: React.FC = () => {
  const { width, height } = useVideoConfig();
  const { group, refs } = useMemo(() => {
    const group = new THREE.Group();
    const refs = buildWorld(group as unknown as THREE.Scene);
    return { group, refs };
  }, []);
  return (
    <ThreeCanvas width={width} height={height} shadows="soft" gl={{ antialias: true, stencil: false, powerPreference: "high-performance" }} camera={{ fov: 42, near: 0.1, far: 300, position: [0, 2.0, 11] }}>
      <primitive object={group} />
      <Rig<PandaRefs>
        refs={refs}
        pose={poseFrame}
        lights={{
          fogColor: "#f7dfae", fogNear: 40, fogFar: 120,
          hemiSky: "#ffe8c0", hemiGround: "#5da843", hemiInt: 1.05,
          sunColor: "#ffd9a0", sunInt: 1.8, sunPos: [14, 14, 8],
          fillColor: "#ffe0b8", fillInt: 0.35,
        }}
      />
    </ThreeCanvas>
  );
};

export const PandaBeruang: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: "#f7dfae" }}>
    <World />
  </AbsoluteFill>
);
