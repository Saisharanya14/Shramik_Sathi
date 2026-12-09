import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { Navbar } from './components/Navbar';
import { Footer } from './components/Footer';
import { ProtectedRoute } from './components/ProtectedRoute';

import { LandingPage } from './pages/LandingPage';
import { RegisterPage } from './pages/RegisterPage';
import { LoginPage } from './pages/LoginPage';
import { LabourDashboardPage } from './pages/LabourDashboardPage';
import { EmployerDashboardPage } from './pages/EmployerDashboardPage';
import { FindJobsPage } from './pages/FindJobsPage';
import { JobDetailsPage } from './pages/JobDetailsPage';
import { PostJobPage } from './pages/PostJobPage';
import { MyApplicationsPage } from './pages/MyApplicationsPage';
import { ManageJobsPage } from './pages/ManageJobsPage';
import { ProfilePage } from './pages/ProfilePage';

function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <div className="app-shell">
          <Navbar />
          <main className="main-content">
            <Routes>
              {/* Public Routes */}
              <Route path="/" element={<LandingPage />} />
              <Route path="/register" element={<RegisterPage />} />
              <Route path="/login" element={<LoginPage />} />
              <Route path="/jobs" element={<FindJobsPage />} />
              <Route path="/jobs/:id" element={<JobDetailsPage />} />

              {/* Labourer Protected Routes */}
              <Route
                path="/labour/dashboard"
                element={
                  <ProtectedRoute allowedRoles={['labour']}>
                    <LabourDashboardPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/labour/applications"
                element={
                  <ProtectedRoute allowedRoles={['labour']}>
                    <MyApplicationsPage />
                  </ProtectedRoute>
                }
              />

              {/* Employer Protected Routes */}
              <Route
                path="/employer/dashboard"
                element={
                  <ProtectedRoute allowedRoles={['employer']}>
                    <EmployerDashboardPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/employer/post-job"
                element={
                  <ProtectedRoute allowedRoles={['employer']}>
                    <PostJobPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/employer/manage-jobs"
                element={
                  <ProtectedRoute allowedRoles={['employer']}>
                    <ManageJobsPage />
                  </ProtectedRoute>
                }
              />

              {/* Shared Authenticated Profile Route */}
              <Route
                path="/profile"
                element={
                  <ProtectedRoute allowedRoles={['labour', 'employer']}>
                    <ProfilePage />
                  </ProtectedRoute>
                }
              />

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
