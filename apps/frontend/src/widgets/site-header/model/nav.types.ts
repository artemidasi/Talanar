import type { AudienceFeature } from "@/entities/audience";

export type NavItem = {
  to: string;
  labelKey: string;
  end?: boolean;
  feature?: AudienceFeature;
  requiresAuth?: boolean;
};
