import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider } from './context/AuthContext';
import { ProtectedRoute, PublicOnlyRoute } from './components/common/ProtectedRoute';
import Navbar from './components/common/Navbar';
import BottomNav from './components/common/BottomNav';

// Pages
import HomePage from './pages/HomePage';
import LoginPage from './pages/LoginPage';
import RoleSelectPage from './pages/RoleSelectPage';
import FarmerDashboard from './pages/FarmerDashboard';
import LaborDashboard from './pages/LaborDashboard';
import JobsPage from './pages/JobsPage';
import CreateJobPage from './pages/CreateJobPage';
import MyJobsPage from './pages/MyJobsPage';
import LaborersPage from './pages/LaborersPage';
import AttendancePage from './pages/AttendancePage';
import CropPricesPage from './pages/CropPricesPage';
import CropRecommendPage from './pages/CropRecommendPage';
import VideosPage from './pages/VideosPage';
import NearbyPage from './pages/NearbyPage';
import MarketDemandPage from './pages/MarketDemandPage';
import ProfilePage from './pages/ProfilePage';
import NotFoundPage from './pages/NotFoundPage';

const Layout = ({ children }) => (
  <div className="min-h-screen bg-gray-50">
    <Navbar />
    <main className="max-w-lg mx-auto">
      {children}
    </main>
    <BottomNav />
  </div>
);

const App = () => {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Toaster
          position="top-center"
          toastOptions={{
            duration: 3000,
            style: {
              background: '#1a2e1c',
              color: '#fff',
              fontWeight: 600,
              fontSize: '14px',
              borderRadius: '12px',
              padding: '12px 16px',
              maxWidth: '320px',
            },
            success: { iconTheme: { primary: '#47b269', secondary: '#fff' } },
            error: { iconTheme: { primary: '#ef4444', secondary: '#fff' } },
          }}
        />

        <Routes>
          {/* Public */}
          <Route path="/" element={<Layout><HomePage /></Layout>} />

          {/* Auth */}
          <Route path="/login" element={
            <PublicOnlyRoute><LoginPage /></PublicOnlyRoute>
          } />

          {/* Role Select — authenticated but no role yet */}
          <Route path="/role-select" element={
            <ProtectedRoute skipRoleCheck><RoleSelectPage /></ProtectedRoute>
          } />

          {/* Profile */}
          <Route path="/profile" element={
            <ProtectedRoute><Layout><ProfilePage /></Layout></ProtectedRoute>
          } />

          {/* ── FARMER ROUTES ── */}
          <Route path="/farmer" element={
            <ProtectedRoute requiredRole="farmer"><Layout><FarmerDashboard /></Layout></ProtectedRoute>
          } />
          <Route path="/farmer/jobs" element={
            <ProtectedRoute requiredRole="farmer"><Layout><MyJobsPage /></Layout></ProtectedRoute>
          } />
          <Route path="/farmer/jobs/create" element={
            <ProtectedRoute requiredRole="farmer"><Layout><CreateJobPage /></Layout></ProtectedRoute>
          } />
          <Route path="/farmer/laborers" element={
            <ProtectedRoute requiredRole="farmer"><Layout><LaborersPage /></Layout></ProtectedRoute>
          } />
          <Route path="/farmer/attendance" element={
            <ProtectedRoute requiredRole="farmer"><Layout><AttendancePage /></Layout></ProtectedRoute>
          } />
          <Route path="/farmer/prices" element={
            <ProtectedRoute requiredRole="farmer"><Layout><CropPricesPage /></Layout></ProtectedRoute>
          } />
          <Route path="/farmer/crops" element={
            <ProtectedRoute requiredRole="farmer"><Layout><CropRecommendPage /></Layout></ProtectedRoute>
          } />
          <Route path="/farmer/videos" element={
            <ProtectedRoute requiredRole="farmer"><Layout><VideosPage /></Layout></ProtectedRoute>
          } />
          <Route path="/farmer/centers" element={
            <ProtectedRoute requiredRole="farmer"><Layout><NearbyPage /></Layout></ProtectedRoute>
          } />
          <Route path="/farmer/advanced" element={
            <ProtectedRoute requiredRole="farmer"><Layout><VideosPage /></Layout></ProtectedRoute>
          } />

          {/* ── LABOR ROUTES ── */}
          <Route path="/labor" element={
            <ProtectedRoute requiredRole="labor"><Layout><LaborDashboard /></Layout></ProtectedRoute>
          } />
          <Route path="/labor/jobs" element={
            <ProtectedRoute requiredRole="labor"><Layout><JobsPage /></Layout></ProtectedRoute>
          } />
          <Route path="/labor/attendance" element={
            <ProtectedRoute requiredRole="labor"><Layout><AttendancePage /></Layout></ProtectedRoute>
          } />
          <Route path="/labor/videos" element={
            <ProtectedRoute requiredRole="labor"><Layout><VideosPage /></Layout></ProtectedRoute>
          } />
          <Route path="/labor/market" element={
            <ProtectedRoute requiredRole="labor"><Layout><MarketDemandPage /></Layout></ProtectedRoute>
          } />
          <Route path="/labor/centers" element={
            <ProtectedRoute requiredRole="labor"><Layout><NearbyPage /></Layout></ProtectedRoute>
          } />

          {/* Catch-all */}
          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  );
};

export default App;
