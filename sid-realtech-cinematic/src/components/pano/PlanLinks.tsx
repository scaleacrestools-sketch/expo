"use client";

import { ROOMS } from "@/scene/content";
import { NavigationDiagram } from "./NavigationDiagram";

/** The navigation diagram on an information page: each room links into the 360° tour. */
export function PlanLinks() {
  return <NavigationDiagram current={null} onSelect={(i) => window.location.assign(`/#tour-${ROOMS[i].id}`)} />;
}
