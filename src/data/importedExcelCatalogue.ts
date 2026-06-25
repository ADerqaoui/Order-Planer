import type { CatalogueItem } from "../types/catalogue";
import importedCatalogue from "./importedExcelCatalogue.json";

// Imported from D:/Electronics_Parts_Catalogue001.xlsx, first sheet: Parts Catalogue.
// Missing Excel values are intentionally kept blank/null so order validation can catch them before export.
export const importedExcelCatalogue = importedCatalogue as CatalogueItem[];
