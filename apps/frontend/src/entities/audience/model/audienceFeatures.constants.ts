import type { Audience } from "./audience.types";
import type { AudienceFeature } from "./audienceFeatures.types";

export const AUDIENCE_FEATURES: Record<
  Audience,
  Record<AudienceFeature, boolean>
> = {
  individual: {
    individualContent: true,
    masterSession: true,
    playerCharacter: true,
    individualSessions: true,
    corporateSessions: false,
  },
  legal: {
    individualContent: false,
    masterSession: false,
    playerCharacter: false,
    individualSessions: false,
    corporateSessions: false,
  },
};
