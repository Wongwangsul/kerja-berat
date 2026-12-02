import React, { useMemo } from "react";
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import * as THREE from "three";
import { buildWorld, LionRefs } from "./world";
import { poseFrame, TOTAL_FRAMES } from "./story";
import { Rig } from "../../shared/Rig";
import { sstep } from "../../shared/kit";

export const SINGA_FRAMES = TOTAL_FRAMES;

/** Storm shift: fog + scene background lerp blue sky → storm grey
 *  across s3–s5 (frames 7303–15002), clearing again after line 55
 *  (frames 16144–17378, "langit sudah terang"). Runs inside the canvas. */
function Atmosphere() {
  const frame = useCurrentFrame();
  const scene = useThree((s) => s.scene);
  const { blueBg, stormBg, blueFog, stormFog } = useMemo(() => ({
    blueBg: new THREE.Color("#8ec9ee"),
    stormBg: new THREE.Color("#77828f"),
    blueFog: new THREE.Color("#d7ecfa"),
    stormFog: new THREE.Color("#93a0ad"),
  }), []);
  const w = sstep(7303, 15002, frame) * (1 - sstep(16144, 17378, frame) * 0.85);
  const bg = new THREE.Color().lerpColors(blueBg, stormBg, w);
  const fog = new THREE.Color().lerpColors(blueFog, stormFog, w);
  if (scene.background instanceof THREE.Color) scene.background.copy(bg);
  else scene.background = bg;
  if (scene.fog) (scene.fog as THREE.Fog).color.copy(fog);
  return null;
}

const World: React.FC = () => {
  const { width, height } = useVideoConfig();
  const { group, refs } = useMemo(() => {
    const group = new THREE.Group();
    const refs = buildWorld(group as unknown as THREE.Scene);
    return { group, refs };
  }, []);
  return (
    <ThreeCanvas width={width} height={height} shadows="soft" gl={{ antialias: true, stencil: false, powerPreference: "high-performance" }} camera={{ fov: 42, near: 0.1, far: 300, position: [0, 1.35, 11.5] }}>
      <primitive object={group} />
      <Rig<LionRefs>
        refs={refs}
        pose={poseFrame}
        lights={{
          fogColor: "#d7ecfa", fogNear: 38, fogFar: 115,
          hemiSky: "#cfe6ff", hemiGround: "#c8b98a", hemiInt: 1.05,
          sunColor: "#fff1d6", sunInt: 1.7, sunPos: [-14, 22, 10],
          fillColor: "#d8ecff", fillInt: 0.35,
        }}
      />
      <Atmosphere />
    </ThreeCanvas>
  );
};

export const SingaKanguruBeruang: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: "#8ec9ee" }}>
    <World />
  </AbsoluteFill>
);
