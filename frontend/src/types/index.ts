import type { Role, ProjectStatus, CertStatus } from "@/constants";

export interface User {
  id: string;
  name: string;
  email: string;
  role: Role;
  department?: string;
  rollNumber?: string;
  designation?: string;
  avatarUrl?: string;
}

export interface Technology {
  id: string;
  name: string;
  category: string;
  score: number; // weight
}

export interface ProjectFile {
  id: string;
  name: string;
  size: number;
  uploadedById: string;
  uploadedByName: string;
  uploadedAt: string;
  url: string;
}

export interface ProjectMark {
  studentId: string;
  studentName: string;
  internal: number;
  external: number;
  total: number;
}

export interface Project {
  id: string;
  title: string;
  description: string;
  status: ProjectStatus;
  staffId: string;
  staffName: string;
  leaderId: string;
  memberIds: string[];
  technologyIds: string[];
  techScore: number;
  files: ProjectFile[];
  marks: ProjectMark[];
  createdAt: string;
  deadline?: string;
}

export interface Certification {
  id: string;
  studentId: string;
  studentName: string;
  projectId: string;
  projectTitle: string;
  status: CertStatus;
  issuedAt?: string;
  endorsedById?: string;
  approvedById?: string;
}

export interface ApiResponse<T> {
  success: boolean;
  data: T;
  message?: string;
}