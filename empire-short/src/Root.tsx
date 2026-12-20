import React from "react";
import { MetReel, MET_FRAMES } from "./videos/met/Met";
import { UblReel, UblThumb, UBL_FRAMES } from "./videos/ubl/Ubl";
import { ShutdownReel, ShutdownThumb, SHUTDOWN_FRAMES } from "./videos/shutdown/Shutdown";
import { KhokhliReel, KHOKHLI_FRAMES } from "./videos/khokhli/Khokhli";
import { Composition } from "remotion";
import { EmpireShort, EMPIRE_FRAMES } from "./videos/empire/Empire";
import { JarReel, JAR_FRAMES } from "./videos/jar/Jar";
import { OrthoReel, ORTHO_FRAMES } from "./videos/ortho/Ortho";
import { BoneLab, BONELAB_FRAMES } from "./videos/ortho/BoneLab";
import { CharnleyReel, CHARNLEY_FRAMES } from "./videos/charnley/Charnley";

export const RemotionRoot: React.FC = () => (
  <>
    <Composition id="EmpireShort" component={EmpireShort} durationInFrames={EMPIRE_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="OrthoReel" component={OrthoReel} durationInFrames={ORTHO_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="CharnleyReel" component={CharnleyReel} durationInFrames={CHARNLEY_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="BoneLab" component={BoneLab} durationInFrames={BONELAB_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="KhokhliReel" component={KhokhliReel} durationInFrames={KHOKHLI_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="MetReel" component={MetReel} durationInFrames={MET_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="UblReel" component={UblReel} durationInFrames={UBL_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="UblThumbYT" component={UblThumb} defaultProps={{ v: "yt" as const }} durationInFrames={1} fps={30} width={1280} height={720} />
    <Composition id="UblThumbReel" component={UblThumb} defaultProps={{ v: "reel" as const }} durationInFrames={1} fps={30} width={1080} height={1920} />
    <Composition id="ShutdownReel" component={ShutdownReel} durationInFrames={SHUTDOWN_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="ShutdownThumbYT" component={ShutdownThumb} defaultProps={{ v: "yt" as const }} durationInFrames={1} fps={30} width={1280} height={720} />
    <Composition id="ShutdownThumbReel" component={ShutdownThumb} defaultProps={{ v: "reel" as const }} durationInFrames={1} fps={30} width={1080} height={1920} />
    <Composition id="JarReel" component={JarReel} durationInFrames={JAR_FRAMES} fps={30} width={1080} height={1920} />
  </>
);
