import React, { useMemo } from "react";
import { AbsoluteFill, useVideoConfig } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import * as THREE from "three";
import { buildWorld, MonyetRefs } from "./world";
import { poseFrame } from "./story";
import { Rig } from "../../shared/Rig";
import timing from "./timing.json";

export const MONYET_FRAMES = timing.frames;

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
      <Rig<MonyetRefs>
        refs={refs}
        pose={poseFrame}
        lights={{
          fogColor: "#cfe8f5", fogNear: 40, fogFar: 120,
          hemiSky: "#cfe8ff", hemiGround: "#5d8a4a", hemiInt: 1.05,
          sunColor: "#ffe9a8", sunInt: 1.8, sunPos: [14, 18, 10],
          fillColor: "#ffe9d0", fillInt: 0.35,
        }}
      />
    </ThreeCanvas>
  );
};

export const MonyetKatak: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: "#a8d8f0" }}>
    <World />
  </AbsoluteFill>
);
