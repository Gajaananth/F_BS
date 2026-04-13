import React, { useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';

const CheckoutPage = () => {
    const { user } = useAuth();
    const location = useLocation();
    const navigate = useNavigate();
    /*
     #### 16. Seat Selection & Pricing Integrity ✅
    Resolved critical issues with seat identification and dynamic pricing for a more reliable user experience.

    - **Collision-Free Selection**: Migrated from "Row-Number" identification (e.g., A3) to **Unique UUID-based locking**. This eliminates the bug where selecting a seat in one section would erroneously select its namesake in another.
    - **Section Prefixes (L-A3, R-A3)**: Added smart prefixes based on section names (e.g., L for Left, V for VIP) to seat labels. This gives users a clear "clue" where their seat is located on the map and in their summary.
    - **Dynamic Category Pricing**: Integrated `PriceEntry` logic to ensure that prices correctly reflect the show-specific settings (Silver, Gold, VIP, etc.). Correctly passing `showId` context fixed the previous Rs 150 default issue.
    - **Category Transparency**: Added a visual **Category Legend** to the booking page, displaying prices and professional color-coding for each seat type.
    - **Backend Enforcement**: Updated both `lockSeats` and `confirmBooking` to use strict UUID lookups, preventing any ambiguity during the payment phase.
    */
    // Logging for debugging the "empty page" issue
    console.log("[CHECKOUT] Rendered with state:", location.state);
    console.log("[CHECKOUT] User:", user);

    const {
        movie = 'Unknown Movie',
        theatre = 'Unknown Theatre',
        screen = 'Unknown Screen',
        time = '',
        date = '',
        seats: initialSeats = [],
        additionalCharge: rawAdditionalCharge = 0,
        termsAcceptedAt
    } = location.state || {};

    // Format Date for display
    const formattedDate = date ? (function () {
        try {
            const d = new Date(date);
            if (isNaN(d.getTime())) return 'Today';
            return d.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: '2-digit' });
        } catch (e) { return 'Today'; }
    })() : 'Today';

    const [seats, setSeats] = useState(initialSeats || []);
    const [isProcessing, setIsProcessing] = useState(false);
    const [showMockSimulation, setShowMockSimulation] = useState(false);
    const [bookingType, setBookingType] = useState('ONLINE'); // ONLINE or CASH

    const additionalCharge = Number(rawAdditionalCharge) || 0;

    // Form State
    const [contact, setContact] = useState({ name: '', nic: '', email: '', phone: '' });
    const [isThirdParty, setIsThirdParty] = useState(false);
    const [errors, setErrors] = useState({});

    // Redirect if no state (direct access)
    if (!location.state) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-gray-50">
                <div className="text-center">
                    <h2 className="text-2xl font-bold text-gray-800 mb-2">Session Expired</h2>
                    <button onClick={() => navigate('/')} className="text-primary hover:underline">Return Home</button>
                </div>
            </div>
        );
    }

    const perSeatBookingFee = Number(location.state.bookingFee) || 100.00;
    const seatBaseTotal = Array.isArray(seats) ? seats.reduce((acc, s) => acc + Number(s.price || 0), 0) : 0;
    const extraChargesTotal = (Array.isArray(seats) ? seats.length : 0) * additionalCharge;
    const bookingFee = (Array.isArray(seats) ? seats.length : 0) * perSeatBookingFee;
    const grossTotal = Number(seatBaseTotal) + Number(extraChargesTotal) + Number(bookingFee);

    const handleRemoveSeat = (seatId) => {
        setSeats(seats.filter(s => s.id !== seatId));
    };

    const validateForm = () => {
        const newErrors = {};
        if (!contact.email) newErrors.email = 'Email is required for tickets';
        if (!contact.nic) newErrors.nic = 'NIC/Passport is required';
        if (!contact.phone) newErrors.phone = 'Mobile is required for SMS';
        // Removed card validation since we use PayHere redirect
        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    const handlePayment = async () => {
        if (!contact.email || !contact.phone) {
            setErrors({
                email: !contact.email ? 'Email is required' : '',
                nic: !contact.nic ? 'NIC is required' : '',
                phone: !contact.phone ? 'Phone is required' : ''
            });
            return;
        }

        if (seats.length === 0) {
            alert("Please select at least one seat.");
            return;
        }

        setIsProcessing(true);
        try {
            // Include total price verification if needed by backend, 
            // but for now relying on backend to recalculate or trust inputs (MVP).
            // NOTE: Backend typically recalculates price to avoid tampering.
            // We'll proceed with frontend values for now as per instructions.

            if (bookingType === 'CASH') {
                const res = await api.post('/bookings/box-office', {
                    screenId: location.state.screenId,
                    showId: location.state.showId,
                    showTime: location.state.time,
                    selectedSeats: seats.map(s => ({ id: s.id, row: s.row, number: s.number })),
                    customerName: contact.name || 'Anonymous',
                    customerNic: contact.nic,
                    customerEmail: contact.email,
                    customerPhone: contact.phone,
                    movieTitle: movie,
                    termsAcceptedAt
                });
                alert("Cash booking successful!");
                navigate(`/ticket?bookingId=${res.data.booking.id}`);
                return;
            }

            const res = await api.post('/bookings/confirm', {
                screenId: location.state.screenId,
                showId: location.state.showId,
                showTime: location.state.time,
                selectedSeats: seats.map(s => ({ id: s.id, row: s.row, number: s.number })),
                customerName: contact.name || 'Anonymous',
                customerNic: contact.nic,
                customerEmail: contact.email,
                customerPhone: contact.phone,
                movieTitle: movie,
                termsAcceptedAt
            });

            // HANDLE MOCK PAYMENT (Admin Sandbox Mode)
            if (res.data.mockPayment) {
                setShowMockSimulation(true);
                // Simulate gateway processing delay
                setTimeout(async () => {
                    try {
                        await api.post('/bookings/mock-success', { bookingId: res.data.bookingId });
                        navigate(`/ticket?bookingId=${res.data.bookingId}`);
                    } catch (err) {
                        alert("Mock payment failed to finalize");
                        setIsProcessing(false);
                        setShowMockSimulation(false);
                    }
                }, 3000);
                return;
            }

            const { payhereParams } = res.data;

            // PayHere Integration - Redirect via hidden form
            const form = document.createElement('form');
            form.method = 'POST';
            form.action = payhereParams.sandbox
                ? 'https://sandbox.payhere.lk/pay/checkout'
                : 'https://www.payhere.lk/pay/checkout';

            Object.entries(payhereParams).forEach(([key, value]) => {
                const input = document.createElement('input');
                input.type = 'hidden';
                input.name = key;
                input.value = value;
                form.appendChild(input);
            });

            document.body.appendChild(form);
            form.submit();
        } catch (err) {
            console.error(err);
            alert(err.response?.data?.message || "Booking failed. Seats may have expired.");
            setIsProcessing(false);
        }
    };

    return (
        <div className="min-h-screen bg-gray-50 text-gray-800 font-sans pb-12">
            {/* Header */}
            <header className="bg-white/80 backdrop-blur-lg shadow-sm sticky top-0 z-10 border-b border-gray-100">
                <div className="max-w-5xl mx-auto px-4 sm:px-6 py-4 flex items-center justify-between">
                    <button onClick={() => navigate(-1)} className="text-gray-500 hover:text-gray-800 font-medium flex items-center gap-1">← <span className="hidden sm:inline">Back</span></button>
                    <h1 className="text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-primary to-emerald-600">Secure Checkout</h1>
                    <div className="w-12"></div>
                </div>
            </header>

            <main className="max-w-6xl mx-auto px-4 sm:px-6 py-8">
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">

                    {/* Left: Booking Summary */}
                    <div className="lg:col-span-1 space-y-6 order-1">
                        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 lg:sticky lg:top-24">
                            <h3 className="text-lg font-bold mb-6 text-gray-800">Booking Summary</h3>

                            <div className="flex gap-4 mb-6 pb-6 border-b border-gray-100">
                                <div className="w-16 h-24 bg-gray-900 rounded-lg shrink-0 overflow-hidden shadow-md relative">
                                    <div className="absolute inset-0 bg-gradient-to-br from-gray-800 to-black flex items-center justify-center text-2xl">🎬</div>
                                </div>
                                <div>
                                    <h2 className="text-lg font-bold text-gray-900 leading-tight mb-1">{movie}</h2>
                                    <p className="text-sm text-gray-500 font-medium mb-2">{theatre}</p>
                                    <span className="text-xs font-bold text-primary bg-primary/10 px-2 py-1 rounded inline-block">{formattedDate} • {time} • {screen}</span>
                                </div>
                            </div>

                            <div className="mb-6 max-h-60 overflow-y-auto pr-2 custom-scrollbar">
                                <div className="flex justify-between items-center mb-3">
                                    <span className="text-xs font-bold text-gray-400 uppercase">Seats ({seats.length})</span>
                                </div>
                                <AnimatePresence>
                                    {seats.map((seat) => (
                                        <motion.div
                                            key={seat.id}
                                            initial={{ opacity: 0, height: 0 }}
                                            animate={{ opacity: 1, height: 'auto' }}
                                            exit={{ opacity: 0, height: 0 }}
                                            className="flex justify-between items-center py-3 border-b border-dashed border-gray-100 last:border-0"
                                        >
                                            <div className="flex items-center gap-3">
                                                <div className="w-10 h-10 rounded-xl bg-white border-2 flex items-center justify-center text-[10px] font-black shadow-sm" style={{ borderColor: seat.color || '#eee', color: seat.color || '#666' }}>
                                                    {seat.sectionPrefix ? `${seat.sectionPrefix}-${seat.row}${seat.number}` : `${seat.row}${seat.number}`}
                                                </div>
                                                <div className="flex flex-col">
                                                    <span className="text-xs font-bold text-gray-600">{seat.type || 'Standard'}</span>
                                                    {additionalCharge > 0 && <span className="text-[10px] text-gray-400">Includes 3D fees</span>}
                                                </div>
                                            </div>
                                            <span className="text-sm font-bold text-gray-800">Rs {Number(seat.price || 0) + additionalCharge}</span>
                                        </motion.div>
                                    ))}
                                </AnimatePresence>
                            </div>

                            <div className="space-y-3 bg-gray-50/50 p-4 rounded-xl border border-gray-100/50">
                                <div className="flex justify-between text-gray-600 text-sm font-medium">
                                    <span>Subtotal (Seats)</span>
                                    <span>Rs {seatBaseTotal.toFixed(2)}</span>
                                </div>
                                {extraChargesTotal > 0 && (
                                    <div className="flex justify-between text-gray-600 text-sm font-medium">
                                        <span>Additional Charges (Rs {additionalCharge.toFixed(2)} x {seats.length})</span>
                                        <span>Rs {extraChargesTotal.toFixed(2)}</span>
                                    </div>
                                )}
                                <div className="flex justify-between text-gray-600 text-sm font-medium">
                                    <span>Booking Fee (Rs {perSeatBookingFee.toFixed(2)} x {seats.length})</span>
                                    <span>Rs {bookingFee.toFixed(2)}</span>
                                </div>
                                <div className="h-px bg-gray-200 my-2"></div>
                                <div className="flex justify-between items-end">
                                    <span className="text-gray-900 font-bold">Total</span>
                                    <span className="text-2xl font-black text-gray-900">Rs {grossTotal.toFixed(2)}</span>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Right: Payment Details */}
                    <div className="lg:col-span-2 space-y-6 order-2">
                        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
                            <h3 className="text-lg font-bold mb-6 flex items-center gap-3">
                                <span className="w-8 h-8 bg-blue-100 text-blue-600 rounded-full flex items-center justify-center text-sm font-bold">1</span>
                                Final Details
                            </h3>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
                                <div>
                                    <label className="block text-xs font-bold text-gray-500 uppercase mb-2">Name</label>
                                    <input
                                        type="text"
                                        placeholder="Your Name"
                                        value={contact.name}
                                        onChange={e => setContact({ ...contact, name: e.target.value })}
                                        className="w-full p-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-primary/20 outline-none"
                                    />
                                </div>
                                <div>
                                    <label className="block text-xs font-bold text-gray-500 uppercase mb-2">NIC / Passport Number</label>
                                    <input
                                        type="text"
                                        placeholder="NIC / Passport / DL"
                                        value={contact.nic}
                                        onChange={e => setContact({ ...contact, nic: e.target.value })}
                                        className={`w-full p-3 bg-gray-50 border rounded-xl focus:ring-2 focus:ring-primary/20 outline-none transition-all ${errors.nic ? 'border-red-300 bg-red-50' : 'border-gray-200'}`}
                                    />
                                    {errors.nic && <p className="text-red-500 text-xs mt-1">{errors.nic}</p>}
                                </div>
                                <div className="md:col-span-2">
                                    <label className="flex items-center gap-3 p-4 bg-gray-50 rounded-xl border border-gray-100 cursor-pointer hover:bg-gray-100 transition-colors">
                                        <input
                                            type="checkbox"
                                            className="w-5 h-5 accent-primary"
                                            checked={isThirdParty}
                                            onChange={(e) => setIsThirdParty(e.target.checked)}
                                        />
                                        <div>
                                            <p className="text-sm font-bold text-gray-800">Booking for someone else?</p>
                                            <p className="text-[10px] text-gray-500 uppercase font-bold tracking-tight">Requires their NIC number for verification</p>
                                        </div>
                                    </label>
                                </div>
                                {isThirdParty && (
                                    <motion.div
                                        initial={{ opacity: 0, height: 0 }}
                                        animate={{ opacity: 1, height: 'auto' }}
                                        className="md:col-span-2 p-4 bg-blue-50 border border-blue-100 rounded-xl"
                                    >
                                        <p className="text-xs text-blue-700 font-medium">
                                            ℹ️ Please ensure the NIC number provided matches the person who will be attending the show.
                                        </p>
                                    </motion.div>
                                )}
                                <div>
                                    <label className="block text-xs font-bold text-gray-500 uppercase mb-2">Email Address</label>
                                    <input
                                        type="email"
                                        placeholder="tickets@example.com"
                                        value={contact.email}
                                        onChange={e => setContact({ ...contact, email: e.target.value })}
                                        className={`w-full p-3 bg-gray-50 border rounded-xl focus:ring-2 focus:ring-primary/20 outline-none transition-all ${errors.email ? 'border-red-300 bg-red-50' : 'border-gray-200'}`}
                                    />
                                    {errors.email && <p className="text-red-500 text-xs mt-1">{errors.email}</p>}
                                </div>
                                <div>
                                    <label className="block text-xs font-bold text-gray-500 uppercase mb-2">Mobile Number</label>
                                    <input
                                        type="tel"
                                        placeholder="+94 77 123 4567"
                                        value={contact.phone}
                                        onChange={e => setContact({ ...contact, phone: e.target.value })}
                                        className={`w-full p-3 bg-gray-50 border rounded-xl focus:ring-2 focus:ring-primary/20 outline-none transition-all ${errors.phone ? 'border-red-300 bg-red-50' : 'border-gray-200'}`}
                                    />
                                    {errors.phone && <p className="text-red-500 text-xs mt-1">{errors.phone}</p>}
                                </div>
                            </div>

                            <div className="mb-8 p-4 bg-red-50 border border-red-100 rounded-2xl flex items-start gap-4">
                                <span className="text-2xl mt-1">⚠️</span>
                                <div>
                                    <h4 className="text-sm font-black text-red-700 uppercase tracking-wider">Prohibited: Sharing QR / Ticket ID</h4>
                                    <p className="text-xs text-red-600 font-medium">
                                        Distributing your ticket QR or ID to unauthorized parties is strictly prohibited. Your entrance is tied to this security token.
                                    </p>
                                </div>
                            </div>

                            <div className="pt-8 border-t border-gray-100">
                                <div className="mb-6">
                                    {user && (user.role === 'THEATRE_OWNER' || user.role === 'SUB_MEMBER') && (
                                        <div className="mb-8 p-4 bg-primary/5 rounded-2xl border border-primary/10">
                                            <p className="text-xs font-bold text-primary uppercase mb-4 tracking-widest text-center">Payment Method (Staff Only)</p>
                                            <div className="grid grid-cols-2 gap-4">
                                                <button
                                                    onClick={() => setBookingType('ONLINE')}
                                                    className={`py-3 rounded-xl font-bold text-sm transition-all ${bookingType === 'ONLINE' ? 'bg-primary text-white shadow-lg' : 'bg-white text-gray-400 hover:text-gray-600'}`}
                                                >
                                                    Online Payment
                                                </button>
                                                <button
                                                    onClick={() => setBookingType('CASH')}
                                                    className={`py-3 rounded-xl font-bold text-sm transition-all ${bookingType === 'CASH' ? 'bg-primary text-white shadow-lg' : 'bg-white text-gray-400 hover:text-gray-600'}`}
                                                >
                                                    Box Office (Cash)
                                                </button>
                                            </div>
                                        </div>
                                    )}

                                    <p className="text-sm text-gray-500 mb-4 text-center">
                                        {bookingType === 'ONLINE' ? 'You will be redirected to PayHere Secure Gateway.' : 'Verify cash payment received before confirmation.'}
                                    </p>
                                    <div className="flex gap-4 grayscale opacity-50 justify-center">
                                        {bookingType === 'ONLINE' ? (
                                            <img src="https://www.payhere.lk/downloads/images/payhere_long_banner.png" alt="PayHere" className="h-8 shadow-sm rounded" />
                                        ) : (
                                            <span className="text-2xl">💵 Cash Payment</span>
                                        )}
                                    </div>
                                </div>

                                <button
                                    onClick={handlePayment}
                                    disabled={seats.length === 0 || isProcessing}
                                    className="w-full bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-400 hover:to-teal-500 text-white py-4 rounded-xl font-bold text-lg shadow-lg shadow-emerald-500/30 hover:scale-[1.01] active:scale-95 transition-all flex items-center justify-center gap-3 disabled:opacity-70 disabled:grayscale"
                                >
                                    {isProcessing ? (
                                        <>
                                            <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                                            {bookingType === 'ONLINE' ? 'Preparing Gateway...' : 'Recording Booking...'}
                                        </>
                                    ) : (
                                        <>
                                            <span>{bookingType === 'ONLINE' ? 'Proceed to Payment' : 'Confirm Cash Booking'}</span>
                                            <span className="bg-white/20 text-xs py-1 px-2 rounded-lg">Rs {grossTotal.toFixed(2)}</span>
                                        </>
                                    )}
                                </button>

                                <p className="text-center text-xs text-gray-400 mt-6 flex items-center justify-center gap-2">
                                    <span>🔒 Secure SSL Encrypted Connection</span>
                                    <span>•</span>
                                    <span>PayHere Sandbox</span>
                                </p>
                            </div>
                        </div>
                    </div>
                </div>
            </main>
 
            {/* Mock Payment Simulation Overlay */}
            <AnimatePresence>
                {showMockSimulation && (
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="fixed inset-0 bg-gray-900/90 backdrop-blur-md z-[100] flex items-center justify-center p-6 text-center"
                    >
                        <motion.div
                            initial={{ scale: 0.9, opacity: 0 }}
                            animate={{ scale: 1, opacity: 1 }}
                            exit={{ scale: 0.9, opacity: 0 }}
                            className="bg-white rounded-[2.5rem] p-12 max-w-md w-full shadow-2xl space-y-8"
                        >
                            <div className="relative">
                                <div className="w-24 h-24 bg-emerald-100 rounded-full flex items-center justify-center mx-auto relative z-10">
                                    <div className="w-12 h-12 border-4 border-emerald-500 border-t-transparent rounded-full animate-spin"></div>
                                </div>
                                <div className="absolute top-0 left-1/2 -translate-x-1/2 w-24 h-24 bg-emerald-500/20 rounded-full animate-ping opacity-20"></div>
                            </div>
 
                            <div className="space-y-2">
                                <h2 className="text-2xl font-black text-gray-900">Secure Payment Simulation</h2>
                                <p className="text-gray-500 font-medium">Communicating with Sandbox Gateway...</p>
                            </div>
 
                            <div className="p-6 bg-gray-50 rounded-2xl border border-gray-100 text-left space-y-3">
                                <div className="flex justify-between text-xs font-bold text-gray-400 uppercase tracking-widest">
                                    <span>Merchant</span>
                                    <span className="text-gray-900">PICK MY SHOW</span>
                                </div>
                                <div className="flex justify-between text-xs font-bold text-gray-400 uppercase tracking-widest">
                                    <span>Amount</span>
                                    <span className="text-emerald-600">LKR {grossTotal.toFixed(2)}</span>
                                </div>
                                <div className="flex justify-between text-xs font-bold text-gray-400 uppercase tracking-widest">
                                    <span>Status</span>
                                    <span className="flex items-center gap-1.5 text-blue-600">
                                        <div className="w-1.5 h-1.5 bg-blue-600 rounded-full animate-pulse"></div> Processing
                                    </span>
                                </div>
                            </div>
 
                            <p className="text-[10px] text-gray-400 font-bold uppercase tracking-widest">Do not close this window</p>
                        </motion.div>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
};

export default CheckoutPage;
