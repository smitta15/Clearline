import React, { Suspense, lazy } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './hooks/useAuth';
import { Navbar } from './components/layout/Navbar';
import { Footer } from './components/layout/Footer';
import { ProtectedRoute } from './components/layout/ProtectedRoute';

const LandingPage = lazy(() => import('./pages/LandingPage').then((m) => ({ default: m.LandingPage })));
const LoginPage = lazy(() => import('./pages/LoginPage').then((m) => ({ default: m.LoginPage })));
const StudentDashboard = lazy(() => import('./pages/StudentDashboard').then((m) => ({ default: m.StudentDashboard })));
const ClearancePage = lazy(() => import('./pages/ClearancePage').then((m) => ({ default: m.ClearancePage })));
const StudentProfile = lazy(() => import('./pages/StudentProfile').then((m) => ({ default: m.StudentProfile })));
const DepartmentDashboard = lazy(() => import('./pages/DepartmentDashboard').then((m) => ({ default: m.DepartmentDashboard })));
const AdminDashboard = lazy(() => import('./pages/AdminDashboard').then((m) => ({ default: m.AdminDashboard })));
const VerificationPage = lazy(() => import('./pages/VerificationPage').then((m) => ({ default: m.VerificationPage })));

export function App() {
  return (
    <Router>
      <AuthProvider>
        <div className="min-h-screen flex flex-col bg-stone-50 text-slate-900 selection:bg-emerald-200 selection:text-emerald-950">
          <Navbar />
          
          <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-4">
            <Suspense fallback={<div className="grid min-h-[50vh] place-items-center text-sm text-slate-500"><span className="flex items-center gap-3"><span className="h-5 w-5 animate-spin rounded-full border-2 border-emerald-700/20 border-t-emerald-700" /> Loading workspace…</span></div>}><Routes>
              {/* Public Routes */}
              <Route path="/" element={<LandingPage />} />
              <Route path="/login" element={<LoginPage />} />
              <Route path="/verify/:certificateId?" element={<VerificationPage />} />

              {/* Student Routes */}
              <Route element={<ProtectedRoute allowedRoles={['student']} />}>
                <Route path="/student/dashboard" element={<StudentDashboard />} />
                <Route path="/student/clearance" element={<ClearancePage />} />
                <Route path="/student/clearance/:id" element={<ClearancePage />} />
                <Route path="/student/profile" element={<StudentProfile />} />
                <Route path="/student/certificate/:id" element={<ClearancePage />} />
              </Route>

              {/* Department Routes */}
              <Route element={<ProtectedRoute allowedRoles={['department_staff']} />}>
                <Route path="/department/dashboard" element={<DepartmentDashboard />} />
                <Route path="/department/requests" element={<DepartmentDashboard />} />
                <Route path="/department/requests/:id" element={<DepartmentDashboard />} />
              </Route>

              {/* Admin Routes */}
              <Route element={<ProtectedRoute allowedRoles={['admin']} />}>
                <Route path="/admin/dashboard" element={<AdminDashboard />} />
                <Route path="/admin/students" element={<AdminDashboard />} />
                <Route path="/admin/requests" element={<AdminDashboard />} />
                <Route path="/admin/departments" element={<AdminDashboard />} />
                <Route path="/admin/certificates" element={<AdminDashboard />} />
                <Route path="/admin/audit-logs" element={<AdminDashboard />} />
              </Route>

              {/* Catch all */}
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes></Suspense>
          </main>

          <Footer />

        </div>
      </AuthProvider>
    </Router>
  );
}

export default App;
