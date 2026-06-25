export type UserRole = "user" | "manager" | "admin" | "owner";

export interface UserProfile {
  uid: string;
  email: string;
  displayName: string;
  role: UserRole;
  createdAt: any;
  username?: string;
}

export interface ServerSubmission {
  id: string;
  title: string;
  description: string;
  tags: string[];
  ip: string;
  iconUrl: string;
  status: "pending" | "approved" | "denied";
  submittedBy: string;
  submittedByEmail: string;
  createdAt: any;
}

