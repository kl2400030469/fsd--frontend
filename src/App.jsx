import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider } from './context/AuthContext';
import { ThemeProvider } from './context/ThemeContext';
import ProtectedRoute from './components/layout/ProtectedRoute';

// Pages
import Login from './pages/Login';
import Signup from './pages/Signup';
import AdminDashboard from './pages/AdminDashboard';
import StudentDashboard from './pages/StudentDashboard';
import CourseManagement from './pages/CourseManagement';
import FeedbackForm from './pages/FeedbackForm';
import AllFeedbacks from './pages/AllFeedbacks';
import MyFeedbacks from './pages/MyFeedbacks';
import CreateForm from './pages/CreateForm';
import ManageForms from './pages/ManageForms';
import Analytics from './pages/Analytics';

function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <Router>
          <Toaster 
            position="top-right" 
            toastOptions={{
              className: 'dark:bg-slate-800 dark:text-white',
              style: {
                borderRadius: '10px',
                background: '#333',
                color: '#fff',
              },
            }}
          />
          <Routes>
            {/* Public Routes */}
            <Route path="/login" element={<Login />} />
            <Route path="/signup" element={<Signup />} />
            
            {/* Protected Shared Routes */}
            <Route element={<ProtectedRoute allowedRoles={['ROLE_ADMIN', 'ROLE_STUDENT']} />}>
              <Route path="/courses" element={<CourseManagement />} />
            </Route>

            {/* Protected Admin Routes */}
            <Route element={<ProtectedRoute allowedRoles={['ROLE_ADMIN']} />}>
              <Route path="/admin-dashboard" element={<AdminDashboard />} />
              <Route path="/all-feedbacks" element={<AllFeedbacks />} />
              <Route path="/admin/create-form" element={<CreateForm />} />
              <Route path="/admin/manage-forms" element={<ManageForms />} />
              <Route path="/admin/analytics" element={<Analytics />} />
            </Route>

            {/* Protected Student Routes */}
            <Route element={<ProtectedRoute allowedRoles={['ROLE_STUDENT']} />}>
              <Route path="/student-dashboard" element={<StudentDashboard />} />
              <Route path="/submit-feedback/:courseId" element={<FeedbackForm />} />
              <Route path="/my-feedbacks" element={<MyFeedbacks />} />
            </Route>

            {/* Default Redirect */}
            <Route path="/" element={<Navigate to="/login" replace />} />
            <Route path="*" element={<Navigate to="/login" replace />} />
          </Routes>
        </Router>
      </AuthProvider>
    </ThemeProvider>
  );
}

export default App;
