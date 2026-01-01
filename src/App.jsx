import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Home from './pages/Home';
import Login from './pages/Login';
import Register from './pages/Register';
import JoinPartner from './pages/JoinPartner';
import AdminDashboard from './pages/AdminDashboard';
import OwnerDashboard from './pages/OwnerDashboard';
import BookingPage from './pages/BookingPage';
import CheckoutPage from './pages/CheckoutPage';
import TicketPage from './pages/TicketPage';
import TheatreShowPage from './pages/TheatreShowPage';

function App() {
    return (
        <Router>
            <Routes>
                <Route path="/" element={<Home />} />
                <Route path="/login" element={<Login />} />
                <Route path="/register" element={<Register />} />
                <Route path="/partner/join" element={<JoinPartner />} />
                <Route path="/admin/dashboard" element={<AdminDashboard />} />
                <Route path="/owner/dashboard" element={<OwnerDashboard />} />
                <Route path="/booking/:screenId" element={<BookingPage />} />
                <Route path="/checkout" element={<CheckoutPage />} />
                <Route path="/ticket" element={<TicketPage />} />
                <Route path="/theatre/:id" element={<TheatreShowPage />} />
            </Routes>
        </Router>
    );
}

export default App;
