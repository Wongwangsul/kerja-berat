import React, { useMemo } from "react";
import { AbsoluteFill, useVideoConfig } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import * as THREE from "three";
import { buildWorld, KanguruRefs } from "./world";
import { poseFrame } from "./story";
import { Rig } from "../../shared/Rig";
import timing from "./timing.json";

export const KANGURU_FRAMES = timing.frames;

const World: React.FC = () => {
  const { width, height } = useVideoConfig();
  const { group, refs } = useMemo(() => {
    const group = new THREE.Group();
    const refs = buildWorld(group as unknown as THREE.Scene);
    return { group, refs };
  }, []);
  return (
    <ThreeCanvas width={width} height={height} shadows="soft" gl={{ antialias: true, stencil: false, powerPreference: "high-performance" }} camera={{ fov: 42, near: 0.1, far: 300, position: [0, 2.6, 11] }}>
      <primitive object={group} />
      <Rig<KanguruRefs>
        refs={refs}
        pose={poseFrame}
        lights={{
          fogColor: "#ffe3b3", fogNear: 40, fogFar: 120,
          hemiSky: "#ffe8c0", hemiGround: "#5d8a4a", hemiInt: 1.05,
          sunColor: "#ffe9a8", sunInt: 1.8, sunPos: [-14, 18, 10],
          fillColor: "#ffe9d0", fillInt: 0.35,
        }}
      />
    </ThreeCanvas>
  );
};

export const KanguruKuraKura: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: "#ffd9a0" }}>
    <World />
  </AbsoluteFill>
);
