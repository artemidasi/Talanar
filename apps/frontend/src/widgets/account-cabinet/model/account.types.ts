import type { AudienceFeature } from "@/entities/audience";

export type AccountSectionId =
  "settings" | "my-adventures" | "characters" | "my-games";

export type AccountSection = {
  id: AccountSectionId;
  labelKey: string;
  feature?: AudienceFeature;
};
