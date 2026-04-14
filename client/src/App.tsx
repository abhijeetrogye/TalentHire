import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Route, Routes } from "react-router-dom";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { AuthProvider } from "@/context/AuthContext";
import { NotificationProvider } from "@/context/NotificationContext";
import { ChatProvider } from "@/context/ChatContext";
import Navbar from "@/components/Navbar";
import ProtectedRoute from "@/components/ProtectedRoute";
import Landing from "@/pages/Landing";
import Login from "@/pages/Login";
import Register from "@/pages/Register";
import StudentDashboard from "@/pages/student/Dashboard";
import StudentProfile from "@/pages/student/Profile";
import BrowseJobs from "@/pages/student/BrowseJobs";
import Applications from "@/pages/student/Applications";
import CompanyDashboard from "@/pages/company/Dashboard";
import PostJob from "@/pages/company/PostJob";
import Applicants from "@/pages/company/Applicants";
import Interviews from "@/pages/Interviews";
import CompanyProfile from "@/pages/company/Profile";
import AdminDashboard from "@/pages/admin/Dashboard";
import Notifications from "@/pages/Notifications";
import ChatPage from "@/pages/ChatPage";
import Settings from "@/pages/Settings";
import ActivityLogPage from "@/pages/ActivityLog";
import NotFound from "./pages/NotFound";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <AuthProvider>
        <NotificationProvider>
          <ChatProvider>
            <BrowserRouter>
              <Navbar />
              <Routes>
                <Route path="/" element={<Landing />} />
                <Route path="/login" element={<Login />} />
                <Route path="/register" element={<Register />} />
                <Route path="/notifications" element={<ProtectedRoute allowedRoles={["student", "company", "admin"]}><Notifications /></ProtectedRoute>} />
                <Route path="/chat" element={<ProtectedRoute allowedRoles={["student", "company"]}><ChatPage /></ProtectedRoute>} />
                <Route path="/student/dashboard" element={<ProtectedRoute allowedRoles={["student"]}><StudentDashboard /></ProtectedRoute>} />
                <Route path="/student/profile" element={<ProtectedRoute allowedRoles={["student"]}><StudentProfile /></ProtectedRoute>} />
                <Route path="/student/jobs" element={<ProtectedRoute allowedRoles={["student"]}><BrowseJobs /></ProtectedRoute>} />
                <Route path="/student/applications" element={<ProtectedRoute allowedRoles={["student"]}><Applications /></ProtectedRoute>} />
                <Route path="/student/interviews" element={<ProtectedRoute allowedRoles={["student"]}><Interviews /></ProtectedRoute>} />
                <Route path="/company/dashboard" element={<ProtectedRoute allowedRoles={["company"]}><CompanyDashboard /></ProtectedRoute>} />
                <Route path="/company/post-job" element={<ProtectedRoute allowedRoles={["company"]}><PostJob /></ProtectedRoute>} />
                <Route path="/company/applicants" element={<ProtectedRoute allowedRoles={["company"]}><Applicants /></ProtectedRoute>} />
                <Route path="/company/interviews" element={<ProtectedRoute allowedRoles={["company"]}><Interviews /></ProtectedRoute>} />
                <Route path="/company/profile" element={<ProtectedRoute allowedRoles={["company"]}><CompanyProfile /></ProtectedRoute>} />
                <Route path="/admin/dashboard" element={<ProtectedRoute allowedRoles={["admin"]}><AdminDashboard /></ProtectedRoute>} />
                <Route path="/settings" element={<ProtectedRoute allowedRoles={["student", "company", "admin"]}><Settings /></ProtectedRoute>} />
                <Route path="/activity" element={<ProtectedRoute allowedRoles={["student", "company", "admin"]}><ActivityLogPage /></ProtectedRoute>} />
                <Route path="*" element={<NotFound />} />
              </Routes>
            </BrowserRouter>
          </ChatProvider>
        </NotificationProvider>
      </AuthProvider>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
