export type { Audience } from "./model/audience.types";
export { isAudience } from "./model/audience.utils";
export type { AudienceFeature } from "./model/audienceFeatures.types";
export { hasAudienceFeature } from "./model/audienceFeatures.utils";

export {
  AUDIENCE_STORAGE_KEY,
  AUDIENCE_VALUES,
  DEFAULT_AUDIENCE,
} from "./model/audience.constants";
export { AUDIENCE_FEATURES } from "./model/audienceFeatures.constants";

export { AudienceStore, audienceStore } from "./model/audienceStore";
export { useAudience } from "./model/useAudience.hooks";
