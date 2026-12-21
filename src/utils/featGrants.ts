import type { FeatGrantFormData } from "../types/adminTypes";
import { validateScalingAmount } from "./scalingAmount";

// The API's limit (mod20_api utils/featGrants.ts)
export const MAX_FEAT_GRANTS = 5;

/**
 * Form check matching the API's rules for feat grants: a fixed grant names
 * a feat; a choice has a valid count and categories, feats or both. Returns
 * true, or the first problem.
 */
export const validateFeatGrants = (grants: FeatGrantFormData[]): true | string => {
  for (const [index, grant] of grants.entries()) {
    const label = `Feat grant ${index + 1}`;
    if (grant.type === "fixed") {
      if (!grant.feats.length) return `${label}: choose at least one feat`;
      continue;
    }
    const count = validateScalingAmount(grant.count, `${label}: count`);
    if (count !== true) return count;
    if (!grant.categories.length && !grant.feats.length) return `${label}: choose categories or feats to pick from`;
  }
  return true;
};
