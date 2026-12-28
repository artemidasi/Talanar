import type { Audience } from "./audience.types";
import { AUDIENCE_FEATURES } from "./audienceFeatures.constants";
import type { AudienceFeature } from "./audienceFeatures.types";

export const hasAudienceFeature = (
  audience: Audience,
  feature: AudienceFeature,
): boolean => {
  return AUDIENCE_FEATURES[audience][feature];
};
