import React, { Suspense, lazy } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import ProtectedRoute from './components/ProtectedRoute';

// Lazy Load Pages
const Home = lazy(() => import('./pages/Home'));
const Login = lazy(() => import('./pages/Login'));
const SuperAdminLogin = lazy(() => import('./pages/SuperAdminLogin'));
const AdminLogin = lazy(() => import('./pages/AdminLogin'));
const TheatreOwnerLogin = lazy(() => import('./pages/TheatreOwnerLogin'));
const Register = lazy(() => import('./pages/Register'));
const JoinPartner = lazy(() => import('./pages/JoinPartner'));
const SuperAdminDashboard = lazy(() => import('./pages/SuperAdminDashboard'));
const TheatreOwnerDashboard = lazy(() => import('./pages/TheatreOwnerDashboard'));
const BookingPage = lazy(() => import('./pages/BookingPage'));
const CheckoutPage = lazy(() => import('./pages/CheckoutPage'));
const TicketPage = lazy(() => import('./pages/TicketPage'));
const TheatreShowPage = lazy(() => import('./pages/TheatreShowPage'));
const MovieShowPage = lazy(() => import('./pages/MovieShowPage'));
const ChangePassword = lazy(() => import('./pages/ChangePassword'));
const PrivacyPolicy = lazy(() => import('./pages/PrivacyPolicy'));
const TermsOfService = lazy(() => import('./pages/TermsOfService'));
const MovieManagement = lazy(() => import('./pages/MovieManagement'));
const SeatMapList = lazy(() => import('./pages/SeatMapList'));
const SeatMapBuilder = lazy(() => import('./pages/SeatMapBuilder'));
const ShowManagement = lazy(() => import('./pages/ShowManagement'));
const CinemaManagement = lazy(() => import('./pages/CinemaManagement'));
const ScreenManagement = lazy(() => import('./pages/ScreenManagement'));
const SuperAdminAnalytics = lazy(() => import('./pages/SuperAdminAnalytics'));
const AdminPartnerRequests = lazy(() => import('./pages/admin/AdminPartnerRequests'));
const AdminTheatreCreation = lazy(() => import('./pages/admin/AdminTheatreCreation'));
const AdminCinemas = lazy(() => import('./pages/admin/AdminCinemas'));
const AdminSecuritySettings = lazy(() => import('./pages/admin/AdminSecuritySettings'));
const AdminUsers = lazy(() => import('./pages/admin/AdminUsers'));
const StaffLogin = lazy(() => import('./pages/StaffLogin'));
const StaffScanView = lazy(() => import('./pages/StaffScanView'));
const BoxOffice = lazy(() => import('./pages/BoxOffice'));
const AdminSettings = lazy(() => import('./pages/admin/AdminSettings'));
const AdminAuditLogs = lazy(() => import('./pages/admin/AdminAuditLogs'));

// Loading Component
const LoadingFallback = () => (
    <div className="flex items-center justify-center min-h-screen bg-black text-white">
        <div className="text-xl font-bold animate-pulse text-amber-500">
            Loading PickMyShow...
        </div>
    </div>
);

function App() {
    return (
        <Suspense fallback={<LoadingFallback />}>
            <Routes>
                <Route path="/" element={<Home />} />
                <Route path="/login" element={<Login />} />

                {/* Login Aliases/Redirects */}
                <Route path="/login/theatre-owner" element={<Navigate to="/theatre-owner/login" replace />} />
                <Route path="/login/admin" element={<Navigate to="/admin/login" replace />} />
                <Route path="/login/super-admin" element={<Navigate to="/super-admin/login" replace />} />

                {/* Strict Role Separation Routes */}
                <Route path="/super-admin/login" element={<SuperAdminLogin />} />
                <Route path="/super-admin/dashboard" element={<SuperAdminDashboard />} />

                <Route path="/admin/login" element={<AdminLogin />} />
                <Route path="/admin/dashboard" element={<SuperAdminDashboard />} /> {/* Admin uses same dashboard as Super Admin */}
                <Route path="/admin/movies" element={<MovieManagement />} />
                <Route path="/admin/cinemas" element={<ProtectedRoute role="ADMIN"><AdminCinemas /></ProtectedRoute>} />
                <Route path="/admin/partner-requests" element={<ProtectedRoute role="ADMIN"><AdminPartnerRequests /></ProtectedRoute>} />
                <Route path="/admin/theatre/create" element={<ProtectedRoute role="ADMIN"><AdminTheatreCreation /></ProtectedRoute>} />
                <Route path="/admin/security" element={<ProtectedRoute role="ADMIN"><AdminSecuritySettings /></ProtectedRoute>} />
                <Route path="/admin/analytics" element={<SuperAdminAnalytics />} />
                <Route path="/admin/users" element={<ProtectedRoute role="ADMIN"><AdminUsers /></ProtectedRoute>} />
                <Route path="/admin/settings" element={<ProtectedRoute role="ADMIN"><AdminSettings /></ProtectedRoute>} />
                <Route path="/admin/audit-logs" element={<ProtectedRoute role="ADMIN"><AdminAuditLogs /></ProtectedRoute>} />

                {/* SUPER ADMIN Dashboard */}
                <Route path="/super-admin/dashboard" element={<ProtectedRoute role="SUPER_ADMIN"><SuperAdminDashboard /></ProtectedRoute>} />
                <Route path="/super-admin/movies" element={<MovieManagement />} />
                <Route path="/super-admin/partner-requests" element={<ProtectedRoute role="SUPER_ADMIN"><AdminPartnerRequests /></ProtectedRoute>} />
                <Route path="/super-admin/theatre/create" element={<ProtectedRoute role="SUPER_ADMIN"><AdminTheatreCreation /></ProtectedRoute>} />
                <Route path="/super-admin/security" element={<ProtectedRoute role="SUPER_ADMIN"><AdminSecuritySettings /></ProtectedRoute>} />
                <Route path="/super-admin/analytics" element={<SuperAdminAnalytics />} />
                <Route path="/super-admin/cinemas" element={<ProtectedRoute role="SUPER_ADMIN"><AdminCinemas /></ProtectedRoute>} />
                <Route path="/super-admin/users" element={<ProtectedRoute role="SUPER_ADMIN"><AdminUsers /></ProtectedRoute>} />
                <Route path="/super-admin/settings" element={<ProtectedRoute role="SUPER_ADMIN"><AdminSettings /></ProtectedRoute>} />


                <Route path="/theatre-owner/login" element={<TheatreOwnerLogin />} />
                <Route path="/theatre-owner/dashboard" element={<TheatreOwnerDashboard />} />

                {/* Theatre Owner - Administrative Flow */}
                <Route path="/theatre-owner/cinemas" element={<CinemaManagement />} />
                <Route path="/theatre/:theatreId/screens" element={<ScreenManagement />} />
                <Route path="/screen/:screenId/seat-maps" element={<SeatMapList />} />
                <Route path="/seat-map-builder" element={<SeatMapBuilder />} />

                <Route path="/theatre-owner/shows" element={<ShowManagement />} />
                <Route path="/theatre-owner/box-office" element={<ProtectedRoute role="THEATRE_OWNER"><BoxOffice /></ProtectedRoute>} />

                <Route path="/register" element={<Register />} />
                <Route path="/partner/join" element={<JoinPartner />} />
                <Route path="/change-password" element={<ChangePassword />} />
                <Route path="/booking/start" element={<BookingPage />} />
                <Route path="/booking/:screenId" element={<BookingPage />} />
                <Route path="/checkout" element={<CheckoutPage />} />
                <Route path="/ticket" element={<TicketPage />} />
                <Route path="/theatre/:id" element={<TheatreShowPage />} />
                <Route path="/movie/:movieId" element={<MovieShowPage />} />
                <Route path="/staff/login" element={<StaffLogin />} />
                <Route path="/staff/scan" element={<ProtectedRoute role="SUB_MEMBER"><StaffScanView /></ProtectedRoute>} />
                <Route path="/privacy-policy" element={<PrivacyPolicy />} />
                <Route path="/terms-of-service" element={<TermsOfService />} />
            </Routes>
        </Suspense>
    );
}

export default App;
