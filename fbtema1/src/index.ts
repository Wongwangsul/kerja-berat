import React from "react";
import { Composition, registerRoot } from "remotion";
import { BisyrDoa, BISYR_FRAMES } from "./videos/bisyr/Bisyr";

const Root: React.FC = () => React.createElement(React.Fragment, null,
  React.createElement(Composition, {
    id: "BisyrDoa",
    component: BisyrDoa,
    durationInFrames: BISYR_FRAMES,
    fps: 30,
    width: 1080,
    height: 1920,
  }),
);
registerRoot(Root);
