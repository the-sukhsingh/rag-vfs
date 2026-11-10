"use client";

import React from "react";
import { GroqScoringIllustration } from "./illustrations";

export function RubricDeckCard() {
  return (
    <div className="w-full max-w-md mx-auto select-none">
      <div className="w-full h-[210px] sm:h-[230px] relative flex items-center justify-center">
        <GroqScoringIllustration />
      </div>
    </div>
  );
}
