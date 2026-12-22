"use client";

import type { ComponentType } from "react";
import { DispenserFigure } from "./dispenser";
import { SafeZoneFigure } from "./safe-zone";
import { SosFigure } from "./sos";

/** Something to try, by project. Projects without one lead with a picture. */
export const figures: Record<string, ComponentType> = {
  safetrack: SafeZoneFigure,
  "safetrack-watch": SosFigure,
  restocksense: DispenserFigure,
};
