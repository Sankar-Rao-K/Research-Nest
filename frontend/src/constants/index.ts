export const ROLES = {
  ADMIN: "ADMIN",
  STAFF: "STAFF",
  STUDENT: "STUDENT",
} as const;

export type Role = (typeof ROLES)[keyof typeof ROLES];

export const PROJECT_STATUSES = [
  "Proposed",
  "Active",
  "Under Review",
  "Completed",
  "Archived",
] as const;
export type ProjectStatus = (typeof PROJECT_STATUSES)[number];

export const CERT_STATUSES = ["Pending", "Endorsed", "Approved", "Rejected"] as const;
export type CertStatus = (typeof CERT_STATUSES)[number];

export const STORAGE_KEYS = {
  TOKEN: "rn_token",
  USER: "rn_user",
};