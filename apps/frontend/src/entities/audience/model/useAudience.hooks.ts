import { audienceStore } from "./audienceStore";
import type { AudienceStore } from "./audienceStore";

export const useAudience = (): AudienceStore => audienceStore;
