export type ContentState = "draft" | "review" | "published" | "archived";

export type EnquiryStatus =
  | "new"
  | "reviewing"
  | "qualified"
  | "converted"
  | "declined"
  | "spam"
  | "archived";

export type ProjectStatus =
  | "planned"
  | "active"
  | "on_hold"
  | "completed"
  | "cancelled";

export type StaffStatus = "invited" | "active" | "suspended";

export interface AdminEnquiry {
  id: string;
  name: string;
  email: string;
  company: string;
  phone: string;
  services: string[];
  budgetBand: string;
  timeline: string;
  brief: string;
  source: "start-a-project" | "contact";
  status: EnquiryStatus;
  assignedTo: string | null;
  convertedProjectId: string | null;
  createdAt: string;
  version: number;
  notes: { id: string; author: string; body: string; createdAt: string }[];
}

export interface AdminClient {
  id: string;
  name: string;
  company: string;
  primaryEmail: string;
  primaryPhone: string;
  status: "active" | "inactive" | "archived";
  projectCount: number;
  consentNotes: string;
  privateNotes: string;
  version: number;
}

export interface AdminProject {
  id: string;
  clientId: string;
  clientName: string;
  enquiryId: string | null;
  title: string;
  brief: string;
  status: ProjectStatus;
  services: string[];
  assignedTeam: string[];
  startDate: string;
  dueDate: string;
  linkedCaseStudySlug: string | null;
  milestones: { id: string; title: string; dueDate: string; done: boolean }[];
  notes: { id: string; author: string; body: string; createdAt: string }[];
  version: number;
}

export interface AdminCategory {
  id: string;
  slug: string;
  name: string;
  description: string;
  sortOrder: number;
  activeServiceCount: number;
  state: ContentState;
  version: number;
}

export interface AdminContentItem {
  id: string;
  slug: string;
  title: string;
  subtitle: string;
  state: ContentState;
  updatedAt: string;
  author: string;
  version: number;
  meta?: Record<string, string>;
}

export interface AdminMediaItem {
  id: string;
  filename: string;
  mime: string;
  bytes: number;
  dimensions: string;
  alt: string;
  visibility: "public" | "private";
  scanStatus: "validated" | "quarantined";
  usageCount: number;
  usedIn: string[];
  previewUrl: string;
}

export interface AdminStaffUser {
  id: string;
  displayName: string;
  email: string;
  roleKey: string;
  roleLabel: string;
  status: StaffStatus;
  mfaEnrolled: boolean;
  lastSeenAt: string;
  isLastMasterAdmin?: boolean;
  version: number;
}

export interface AdminRole {
  id: string;
  key: string;
  label: string;
  description: string;
  isProtected: boolean;
  permissions: string[];
}

export interface AdminRedirect {
  id: string;
  sourcePath: string;
  destinationPath: string;
  statusCode: 301 | 308;
  enabled: boolean;
}

export interface AdminAuditLog {
  id: string;
  actor: string;
  action: string;
  resourceType: string;
  resourceId: string;
  redactedSummary: string;
  requestId: string;
  occurredAt: string;
}

export interface AdminNotification {
  id: string;
  type: "enquiry" | "review" | "security" | "project";
  title: string;
  detail: string;
  href: string;
  read: boolean;
  createdAt: string;
}
