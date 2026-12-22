import { softwareTools, type SoftwareTool } from "./softwareTools";
import { integrationTools } from "./integrationTools";

/** Every brand with a logo on the site: HR software partners and integrations. */
export const allBrands: SoftwareTool[] = [...softwareTools, ...integrationTools];

const byId = new Map(allBrands.map((brand) => [brand.id, brand]));

export const getBrand = (id: string): SoftwareTool | undefined => byId.get(id);
