import React from "react";
import { Composition } from "remotion";
import { EmpireShort, EMPIRE_FRAMES } from "./videos/empire/Empire";

export const RemotionRoot: React.FC = () => (
  <Composition id="EmpireShort" component={EmpireShort} durationInFrames={EMPIRE_FRAMES} fps={30} width={1080} height={1920} />
);
