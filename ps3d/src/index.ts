import React from "react";
import { Composition, registerRoot } from "remotion";
import { PenguinAnjingLautBola, PENGUIN_FRAMES } from "./videos/penguin/PenguinAnjingLautBola";

const Root: React.FC = () => React.createElement(React.Fragment, null,
  React.createElement(Composition, {
    id: "PenguinAnjingLautBola",
    component: PenguinAnjingLautBola,
    durationInFrames: PENGUIN_FRAMES,
    fps: 30,
    width: 1920,
    height: 1080,
  }),
);
registerRoot(Root);
