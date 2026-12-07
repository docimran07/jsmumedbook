import React from "react";
import { Composition } from "remotion";
import { EmpireShort, EMPIRE_FRAMES } from "./videos/empire/Empire";
import { JarReel, JAR_FRAMES } from "./videos/jar/Jar";
import { OrthoReel, ORTHO_FRAMES } from "./videos/ortho/Ortho";

export const RemotionRoot: React.FC = () => (
  <>
    <Composition id="EmpireShort" component={EmpireShort} durationInFrames={EMPIRE_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="OrthoReel" component={OrthoReel} durationInFrames={ORTHO_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="JarReel" component={JarReel} durationInFrames={JAR_FRAMES} fps={30} width={1080} height={1920} />
  </>
);
