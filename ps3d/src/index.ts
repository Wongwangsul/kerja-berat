import React from "react";
import { Composition, registerRoot } from "remotion";
import { SingaKanguruBeruang, SINGA_FRAMES } from "./videos/singa/SingaKanguruBeruang";

const Root: React.FC = () => React.createElement(React.Fragment, null,
  React.createElement(Composition, {
    id: "SingaKanguruBeruang",
    component: SingaKanguruBeruang,
    durationInFrames: SINGA_FRAMES,
    fps: 30,
    width: 1920,
    height: 1080,
  }),
);
registerRoot(Root);
