import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from '@/features/auth/AuthContext';
import { Navbar } from '@/components/layout/Navbar';
import { Footer } from '@/components/layout/Footer';
import { ProtectedRoute } from '@/components/layout/ProtectedRoute';

// Pages
import { LandingPage } from '@/pages/LandingPage';
import { LoginPage } from '@/features/auth/LoginPage';
import { RegisterPage } from '@/features/auth/RegisterPage';
import { JobSearchPage } from '@/features/jobs/JobSearchPage';
import { JobDetailsPage } from '@/features/jobs/JobDetailsPage';
import { ResumeManagerPage } from '@/features/resumes/ResumeManagerPage';
import { MyApplicationsPage } from '@/features/applications/MyApplicationsPage';
import { CandidateDashboard } from '@/features/dashboard/CandidateDashboard';
import { RecruiterDashboard } from '@/features/dashboard/RecruiterDashboard';
import { ManageJobsPage } from '@/features/jobs/ManageJobsPage';
import { PostJobPage } from '@/features/jobs/PostJobPage';
import { RecruiterApplicantsPage } from '@/features/applications/RecruiterApplicantsPage';

export function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900 selection:bg-indigo-500 selection:text-white font-sans">
          <Navbar />
          <main className="flex-1">
            <Routes>
              {/* Public Routes */}
              <Route path="/" element={<LandingPage />} />
              <Route path="/login" element={<LoginPage />} />
              <Route path="/register" element={<RegisterPage />} />
              <Route path="/jobs" element={<JobSearchPage />} />
              <Route path="/jobs/:id" element={<JobDetailsPage />} />

              {/* Candidate Protected Routes */}
              <Route element={<ProtectedRoute allowedRole="candidate" />}>
                <Route path="/dashboard" element={<CandidateDashboard />} />
                <Route path="/resumes" element={<ResumeManagerPage />} />
                <Route path="/applications" element={<MyApplicationsPage />} />
              </Route>

              {/* Recruiter Protected Routes */}
              <Route element={<ProtectedRoute allowedRole="recruiter" />}>
                <Route path="/recruiter/dashboard" element={<RecruiterDashboard />} />
                <Route path="/recruiter/manage-jobs" element={<ManageJobsPage />} />
                <Route path="/recruiter/post-job" element={<PostJobPage />} />
                <Route path="/recruiter/applicants/:jobId" element={<RecruiterApplicantsPage />} />
              </Route>

              {/* Fallback */}
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </main>
          <Footer />
        </div>
      </BrowserRouter>
    </AuthProvider>
  );
}

export default App;
