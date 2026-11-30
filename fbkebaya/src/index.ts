import React from "react";
import { Composition, registerRoot } from "remotion";
import { KebayaIbu, KEBAYA_FRAMES } from "./videos/kebaya/Kebaya";

const Root: React.FC = () => React.createElement(React.Fragment, null,
  React.createElement(Composition, {
    id: "KebayaIbu",
    component: KebayaIbu,
    durationInFrames: KEBAYA_FRAMES,
    fps: 30,
    width: 1080,
    height: 1920,
  }),
);
registerRoot(Root);
