import React from "react";
import { Composition, registerRoot } from "remotion";
import { BunglonLidah, BunglonThumb, BUNGLON_FRAMES } from "./videos/bunglon/BunglonLidah";

const Root: React.FC = () => React.createElement(React.Fragment, null,
  React.createElement(Composition, {
    id: "BunglonLidah",
    component: BunglonLidah,
    durationInFrames: BUNGLON_FRAMES,
    fps: 30,
    width: 1920,
    height: 1080,
  }),
  React.createElement(Composition, {
    id: "BunglonThumb",
    component: BunglonThumb,
    durationInFrames: BUNGLON_FRAMES,
    fps: 30,
    width: 1280,
    height: 720,
  }),
);
registerRoot(Root);
