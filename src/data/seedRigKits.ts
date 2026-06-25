import type { RigKit } from "../types/rigKit";
import { importedExcelRigKits } from "./importedExcelRigKits";

export const seedRigKits: RigKit[] = [
  ...importedExcelRigKits,
  {
    id: "kit-v45",
    name: "V45 rig kit",
    rigReference: "V45-HIL-ADAS-02",
    version: "1.3",
    owner: "Rig Lab",
    validatedBy: "M. Andersson",
    notes: "Baseline HFM and H-MTD set for V45 refresh benches.",
    parts: [
      { variantId: "var-hfm-jj-600", quantity: 4 },
      { variantId: "var-hfm-pp-500", quantity: 2 },
      { variantId: "var-hmtd-500", quantity: 4 },
      { variantId: "var-hmtd-housing-4p", quantity: 8 },
    ],
  },
  {
    id: "kit-camera-bench",
    name: "Camera bench rig kit",
    rigReference: "CAM-BENCH-12",
    version: "2.1",
    owner: "Vision Verification",
    validatedBy: "S. Holm",
    notes: "Camera bring-up kit with Fakra adapters and Ethernet bench assembly.",
    parts: [
      { variantId: "var-fakra-z-300", quantity: 6 },
      { variantId: "var-fakra-b-600", quantity: 4 },
      { variantId: "var-eth-bench-basic", quantity: 1 },
      { variantId: "var-hfm-jj-300", quantity: 4 },
    ],
  },
  {
    id: "kit-diagnostics-rack",
    name: "Diagnostics rack rig kit",
    rigReference: "DIAG-RACK-07",
    version: "1.0",
    owner: "Diagnostics",
    validatedBy: "L. Berg",
    notes: "Rack-level diagnostics kit for recurring lab builds.",
    parts: [
      { variantId: "var-eth-bench-rack", quantity: 2 },
      { variantId: "var-hmtd-1200", quantity: 6 },
      { variantId: "var-hmtd-housing-8p", quantity: 6 },
      { variantId: "var-hfm-pp-150", quantity: 4 },
    ],
  },
];
