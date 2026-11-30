import React from "react";
import { Composition } from "remotion";
import { DURATION, Short01 } from "./Short01";
import { FPS } from "./theme";

export const RemotionRoot: React.FC = () => (
  <Composition
    id="Short01"
    component={Short01}
    durationInFrames={DURATION}
    fps={FPS}
    width={1080}
    height={1920}
  />
);
