import type { User, Project, Technology, Certification } from "@/types";

export const mockUsers: User[] = [
  { id: "u1", name: "Dr. Anita Rao", email: "admin@researchnest.com", role: "ADMIN", department: "Administration" },
  { id: "u2", name: "Prof. Ramesh Kumar", email: "staff@researchnest.com", role: "STAFF", department: "Computer Science", designation: "Associate Professor" },
  { id: "u3", name: "Prof. Lakshmi Iyer", email: "lakshmi@researchnest.com", role: "STAFF", department: "Information Technology", designation: "Professor" },
  { id: "u4", name: "Aditya Sharma", email: "student@researchnest.com", role: "STUDENT", department: "Computer Science", rollNumber: "CS21B001" },
  { id: "u5", name: "Priya Menon", email: "priya@researchnest.com", role: "STUDENT", department: "Computer Science", rollNumber: "CS21B002" },
  { id: "u6", name: "Rahul Verma", email: "rahul@researchnest.com", role: "STUDENT", department: "Computer Science", rollNumber: "CS21B003" },
  { id: "u7", name: "Sneha Pillai", email: "sneha@researchnest.com", role: "STUDENT", department: "IT", rollNumber: "IT21B011" },
];

export const mockTechnologies: Technology[] = [
  { id: "t1", name: "React", category: "Frontend", score: 8 },
  { id: "t2", name: "Spring Boot", category: "Backend", score: 9 },
  { id: "t3", name: "MySQL", category: "Database", score: 7 },
  { id: "t4", name: "TensorFlow", category: "ML", score: 10 },
  { id: "t5", name: "Docker", category: "DevOps", score: 8 },
  { id: "t6", name: "AWS", category: "Cloud", score: 9 },
  { id: "t7", name: "Node.js", category: "Backend", score: 7 },
  { id: "t8", name: "PyTorch", category: "ML", score: 10 },
];

export const mockProjects: Project[] = [
  {
    id: "p1",
    title: "AI-Powered Crop Disease Detection",
    description:
      "A computer-vision based mobile system that uses CNNs to identify crop diseases from leaf images and recommends treatment.",
    status: "Active",
    staffId: "u2",
    staffName: "Prof. Ramesh Kumar",
    leaderId: "u4",
    memberIds: ["u4", "u5", "u6"],
    technologyIds: ["t1", "t4", "t8"],
    techScore: 28,
    createdAt: "2025-01-12",
    deadline: "2025-06-30",
    files: [
      { id: "f1", name: "abstract.pdf", size: 184320, uploadedById: "u4", uploadedByName: "Aditya Sharma", uploadedAt: "2025-01-15", url: "#" },
      { id: "f2", name: "dataset_v1.zip", size: 5242880, uploadedById: "u5", uploadedByName: "Priya Menon", uploadedAt: "2025-02-02", url: "#" },
    ],
    marks: [
      { studentId: "u4", studentName: "Aditya Sharma", internal: 38, external: 42, total: 80 },
      { studentId: "u5", studentName: "Priya Menon", internal: 36, external: 40, total: 76 },
      { studentId: "u6", studentName: "Rahul Verma", internal: 34, external: 38, total: 72 },
    ],
  },
  {
    id: "p2",
    title: "Smart Campus Energy Monitor",
    description: "IoT dashboard tracking campus-wide energy usage with anomaly detection.",
    status: "Under Review",
    staffId: "u2",
    staffName: "Prof. Ramesh Kumar",
    leaderId: "u5",
    memberIds: ["u4", "u5"],
    technologyIds: ["t1", "t2", "t3", "t6"],
    techScore: 33,
    createdAt: "2024-11-04",
    deadline: "2025-05-15",
    files: [],
    marks: [],
  },
  {
    id: "p3",
    title: "Decentralized Academic Records",
    description: "Blockchain-based system for tamper-proof student transcripts.",
    status: "Proposed",
    staffId: "u3",
    staffName: "Prof. Lakshmi Iyer",
    leaderId: "u7",
    memberIds: ["u7", "u6"],
    technologyIds: ["t2", "t5"],
    techScore: 17,
    createdAt: "2025-03-01",
    files: [],
    marks: [],
  },
  {
    id: "p4",
    title: "Cloud-Native Library System",
    description: "Microservices-based library management for multi-campus deployment.",
    status: "Completed",
    staffId: "u3",
    staffName: "Prof. Lakshmi Iyer",
    leaderId: "u6",
    memberIds: ["u6", "u7"],
    technologyIds: ["t2", "t3", "t5", "t6"],
    techScore: 33,
    createdAt: "2024-08-10",
    files: [],
    marks: [],
  },
];

export const mockCertifications: Certification[] = [
  { id: "c1", studentId: "u4", studentName: "Aditya Sharma", projectId: "p1", projectTitle: "AI-Powered Crop Disease Detection", status: "Endorsed" },
  { id: "c2", studentId: "u5", studentName: "Priya Menon", projectId: "p1", projectTitle: "AI-Powered Crop Disease Detection", status: "Approved", issuedAt: "2025-03-12" },
  { id: "c3", studentId: "u6", studentName: "Rahul Verma", projectId: "p4", projectTitle: "Cloud-Native Library System", status: "Pending" },
  { id: "c4", studentId: "u7", studentName: "Sneha Pillai", projectId: "p4", projectTitle: "Cloud-Native Library System", status: "Approved", issuedAt: "2025-02-20" },
];

// Updated to match Spring Boot backend credentials (admin@researchnest.com)
export const demoCredentials = [
  { role: "Admin", email: "admin@researchnest.com", password: "Admin@123" },
  // Add staff and student credentials here after creating them via Admin panel
];
