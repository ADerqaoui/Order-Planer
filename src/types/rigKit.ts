export interface RigKitPart {
  variantId: string;
  quantity: number;
}

export interface RigKit {
  id: string;
  name: string;
  rigReference: string;
  parts: RigKitPart[];
  version: string;
  owner: string;
  validatedBy: string;
  notes?: string;
}
