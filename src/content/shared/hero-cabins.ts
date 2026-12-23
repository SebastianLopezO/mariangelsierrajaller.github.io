import type { ProjectId } from "@/types/content";

export interface HeroCabin {
  readonly id: ProjectId;
  readonly color: string;
}

/** Six Metrocable cabins gliding over the Medellín Aburrá Valley, each linking to one of Mariangel's projects. */
export const HERO_CABINS: readonly HeroCabin[] = [
  { id: "netsuiteEtlPipeline", color: "#3a5cff" },
  { id: "financialBiSuite", color: "#2fc79a" },
  { id: "procurementInventoryControl", color: "#e88b3a" },
  { id: "treasuryAuditAutomation", color: "#8c74f0" },
  { id: "clinicalBioengineering", color: "#d65a7e" },
  { id: "academicEngineeringSuite", color: "#4da36a" },
];
