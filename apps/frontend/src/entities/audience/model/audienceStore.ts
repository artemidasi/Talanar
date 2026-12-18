import { makeAutoObservable } from "mobx";

import type { Audience } from "./audience.types";
import {
  applyDocumentAudience,
  isAudience,
  persistAudience,
  readStoredAudience,
} from "./audience.utils";
import type { AudienceFeature } from "./audienceFeatures.types";
import { hasAudienceFeature } from "./audienceFeatures.utils";

export class AudienceStore {
  audience: Audience = readStoredAudience();

  constructor() {
    makeAutoObservable(this);
    applyDocumentAudience(this.audience);
  }

  setAudience(audience: Audience): void {
    if (!isAudience(audience) || audience === this.audience) {
      return;
    }

    this.audience = audience;
    applyDocumentAudience(audience);
    persistAudience(audience);
  }

  isFeatureEnabled(feature: AudienceFeature): boolean {
    return hasAudienceFeature(this.audience, feature);
  }
}

export const audienceStore = new AudienceStore();
