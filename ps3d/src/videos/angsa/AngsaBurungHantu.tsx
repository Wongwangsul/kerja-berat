import React, { useMemo } from "react";
import { AbsoluteFill, useVideoConfig } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import * as THREE from "three";
import { buildWorld, AngsaRefs } from "./world";
import { poseFrame } from "./story";
import { Rig } from "../../shared/Rig";
import timing from "./timing.json";

export const ANGSA_FRAMES = timing.frames;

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
      <Rig<AngsaRefs>
        refs={refs}
        pose={poseFrame}
        lights={{
          fogColor: "#3a2a63", fogNear: 40, fogFar: 120,
          hemiSky: "#9a7fd8", hemiGround: "#2c2140", hemiInt: 1.25,
          sunColor: "#ffb84d", sunInt: 1.6, sunPos: [-14, 9, 10],
          fillColor: "#ffd9a0", fillInt: 0.35,
        }}
      />
    </ThreeCanvas>
  );
};

export const AngsaBurungHantu: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: "#33245c" }}>
    <World />
  </AbsoluteFill>
);
