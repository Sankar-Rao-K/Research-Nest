import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Route, Routes } from "react-router-dom";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import Index from "./pages/Index.tsx";
import NotFound from "./pages/NotFound.tsx";
import Login from "./pages/Login.tsx";
import Forbidden from "./pages/Forbidden.tsx";
import Profile from "./pages/Profile.tsx";
import ProjectDetail from "./pages/ProjectDetail.tsx";
import AppLayout from "./layouts/AppLayout.tsx";
import { AuthProvider } from "./context/AuthContext.tsx";
import { ProtectedRoute } from "./components/auth/ProtectedRoute.tsx";
import { ROLES } from "./constants";

import AdminDashboard from "./pages/admin/AdminDashboard.tsx";
import UserManagement from "./pages/admin/UserManagement.tsx";
import StaffRegistration from "./pages/admin/StaffRegistration.tsx";
import TechnologyManagement from "./pages/admin/TechnologyManagement.tsx";
import CertificationApproval from "./pages/admin/CertificationApproval.tsx";
import AllProjects from "./pages/admin/AllProjects.tsx";

import StaffDashboard from "./pages/staff/StaffDashboard.tsx";
import StudentRegistration from "./pages/staff/StudentRegistration.tsx";
import StaffProjects from "./pages/staff/StaffProjects.tsx";
import CreateProject from "./pages/staff/CreateProject.tsx";
import MarksAllocation from "./pages/staff/MarksAllocation.tsx";
import StaffCertifications from "./pages/staff/StaffCertifications.tsx";

import StudentDashboard from "./pages/student/StudentDashboard.tsx";
import MyProjects from "./pages/student/MyProjects.tsx";
import FileUpload from "./pages/student/FileUpload.tsx";
import MyCertificates from "./pages/student/MyCertificates.tsx";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <BrowserRouter>
        <AuthProvider>
          <Routes>
            <Route path="/" element={<Index />} />
            <Route path="/login" element={<Login />} />
            <Route path="/403" element={<Forbidden />} />

            {/* Authenticated app shell */}
            <Route element={<ProtectedRoute><AppLayout /></ProtectedRoute>}>
              <Route path="/profile" element={<Profile />} />
              <Route path="/projects/:id" element={<ProjectDetail />} />

              {/* Admin */}
              <Route element={<ProtectedRoute roles={[ROLES.ADMIN]} />}>
                <Route path="/admin" element={<AdminDashboard />} />
                <Route path="/admin/users" element={<UserManagement />} />
                <Route path="/admin/staff/register" element={<StaffRegistration />} />
                <Route path="/admin/projects" element={<AllProjects />} />
                <Route path="/admin/technologies" element={<TechnologyManagement />} />
                <Route path="/admin/certifications" element={<CertificationApproval />} />
              </Route>

              {/* Staff */}
              <Route element={<ProtectedRoute roles={[ROLES.STAFF]} />}>
                <Route path="/staff" element={<StaffDashboard />} />
                <Route path="/staff/students/register" element={<StudentRegistration />} />
                <Route path="/staff/projects" element={<StaffProjects />} />
                <Route path="/staff/projects/new" element={<CreateProject />} />
                <Route path="/staff/marks" element={<MarksAllocation />} />
                <Route path="/staff/certifications" element={<StaffCertifications />} />
              </Route>

              {/* Student */}
              <Route element={<ProtectedRoute roles={[ROLES.STUDENT]} />}>
                <Route path="/student" element={<StudentDashboard />} />
                <Route path="/student/projects" element={<MyProjects />} />
                <Route path="/student/upload" element={<FileUpload />} />
                <Route path="/student/certificates" element={<MyCertificates />} />
              </Route>
            </Route>

            <Route path="*" element={<NotFound />} />
          </Routes>
        </AuthProvider>
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
