import React from "react";
import { Composition } from "remotion";
import { MarianaEP1Hibrida2 } from "./Mariana";
import { TOTAL_FRAMES } from "./data";

export const Root: React.FC = () => {
  return (
    <Composition
      id="MarianaEP1Hibrida2"
      component={MarianaEP1Hibrida2}
      durationInFrames={TOTAL_FRAMES}
      fps={30}
      width={1920}
      height={1080}
    />
  );
};
