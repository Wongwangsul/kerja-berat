import React from "react";
import { Composition } from "remotion";
import { MarianaEP1Hibrida } from "./Mariana";
import { TOTAL_FRAMES } from "./data";

export const Root: React.FC = () => {
  return (
    <Composition
      id="MarianaEP1Hibrida"
      component={MarianaEP1Hibrida}
      durationInFrames={TOTAL_FRAMES}
      fps={30}
      width={1920}
      height={1080}
    />
  );
};
