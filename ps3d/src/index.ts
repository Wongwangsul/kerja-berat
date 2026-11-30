import React from "react";
import { Composition, registerRoot } from "remotion";
import { KucingAnjingBenang, KUCING_FRAMES } from "./videos/kucing/KucingAnjingBenang";

const Root: React.FC = () => React.createElement(React.Fragment, null,
  React.createElement(Composition, {
    id: "KucingAnjingBenang",
    component: KucingAnjingBenang,
    durationInFrames: KUCING_FRAMES,
    fps: 30,
    width: 1920,
    height: 1080,
  }),
);
registerRoot(Root);
