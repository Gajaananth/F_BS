import React, { useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';

const CheckoutPage = () => {
    const location = useLocation();
    const navigate = useNavigate();
    const { movie, theatre, screen, time, seats: initialSeats, price: initialPrice } = location.state || {};

    const [seats, setSeats] = useState(initialSeats || []);
    const [isProcessing, setIsProcessing] = useState(false);

    // Form State
    const [contact, setContact] = useState({ email: '', phone: '' });
    const [payment, setPayment] = useState({ cardNumber: '', expiry: '', cvv: '', name: '' });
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

    const seatTotal = seats.reduce((acc, s) => acc + s.price, 0);
    const bookingFee = seats.length * 100.00;
    const grossTotal = seatTotal + bookingFee;

    const handleRemoveSeat = (seatId) => {
        setSeats(seats.filter(s => s.id !== seatId));
    };

    const validateForm = () => {
        const newErrors = {};
        if (!contact.email) newErrors.email = 'Email is required for tickets';
        if (!contact.phone) newErrors.phone = 'Mobile is required for SMS';
        if (!payment.cardNumber) newErrors.cardNumber = 'Card Number is required';
        if (!payment.expiry) newErrors.expiry = 'Required';
        if (!payment.cvv) newErrors.cvv = 'Required';

        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    const handlePayment = async () => {
        if (!validateForm()) return;
        if (seats.length === 0) {
            alert("Please select at least one seat.");
            return;
        }

        setIsProcessing(true);
        // Mock Payment Gateway Delay
        await new Promise(resolve => setTimeout(resolve, 2000));

        const params = new URLSearchParams({
            movie: movie,
            theatre: theatre,
            screen: screen,
            time: time,
            seats: seats.map(s => s.row + s.number).join(','),
            price: grossTotal.toFixed(2), // Correct Total
            bookingId: 'BK-' + Math.random().toString(36).substr(2, 9).toUpperCase(),
            email: contact.email,
            phone: contact.phone
        }).toString();

        navigate(`/ticket?${params}`);
    };

    return (
        <div className="min-h-screen bg-gray-50 text-gray-800 font-sans pb-12">
            {/* Header */}
            <header className="bg-white/80 backdrop-blur-lg shadow-sm sticky top-0 z-10 border-b border-gray-100">
                <div className="max-w-5xl mx-auto px-6 py-4 flex items-center justify-between">
                    <button onClick={() => navigate(-1)} className="text-gray-500 hover:text-gray-800 font-medium flex items-center gap-1">← <span className="hidden sm:inline">Back</span></button>
                    <h1 className="text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-primary to-emerald-600">Secure Checkout</h1>
                    <div className="w-12"></div>
                </div>
            </header>

            <main className="max-w-6xl mx-auto px-4 sm:px-6 py-8">
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">

                    {/* Left: Booking Summary (Review) */}
                    <div className="lg:col-span-1 space-y-6 order-2 lg:order-1">
                        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 sticky top-24">
                            <h3 className="text-lg font-bold mb-6 text-gray-800">Booking Summary</h3>

                            {/* Movie Details */}
                            <div className="flex gap-4 mb-6 pb-6 border-b border-gray-100">
                                <div className="w-16 h-24 bg-gray-900 rounded-lg shrink-0 overflow-hidden shadow-md relative">
                                    <div className="absolute inset-0 bg-gradient-to-br from-gray-800 to-black flex items-center justify-center text-2xl">🎬</div>
                                </div>
                                <div>
                                    <h2 className="text-lg font-bold text-gray-900 leading-tight mb-1">{movie}</h2>
                                    <p className="text-sm text-gray-500 font-medium mb-2">{theatre}</p>
                                    <span className="text-xs font-bold text-primary bg-primary/10 px-2 py-1 rounded inline-block">{time} • {screen}</span>
                                </div>
                            </div>

                            {/* Seats List */}
                            <div className="mb-6 max-h-60 overflow-y-auto pr-2 custom-scrollbar">
                                <div className="flex justify-between items-center mb-3">
                                    <span className="text-xs font-bold text-gray-400 uppercase">Seats ({seats.length})</span>
                                    <span className="text-xs text-primary font-bold cursor-pointer hover:underline" onClick={() => navigate(-1)}>Edit</span>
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
                                                <div className="w-8 h-8 rounded-lg bg-gray-50 flex items-center justify-center text-xs font-bold text-gray-700 border border-gray-200">
                                                    {seat.row}{seat.number}
                                                </div>
                                                <div className="flex flex-col">
                                                    <span className="text-xs font-bold text-gray-600">{seat.type}</span>
                                                </div>
                                            </div>
                                            <div className="flex items-center gap-3">
                                                <span className="text-sm font-bold text-gray-800">Rs {seat.price}</span>
                                                <button onClick={() => handleRemoveSeat(seat.id)} className="text-gray-300 hover:text-red-500 transition-colors" title="Remove">×</button>
                                            </div>
                                        </motion.div>
                                    ))}
                                </AnimatePresence>
                                {seats.length === 0 && <p className="text-sm text-red-500 font-medium text-center py-4">No seats selected.</p>}
                            </div>

                            {/* Price Breakdown */}
                            <div className="space-y-3 bg-gray-50/50 p-4 rounded-xl border border-gray-100/50">
                                <div className="flex justify-between text-gray-600 text-sm font-medium">
                                    <span>Subtotal (Seats)</span>
                                    <span>Rs {seatTotal.toFixed(2)}</span>
                                </div>
                                <div className="flex justify-between text-gray-600 text-sm font-medium relative group cursor-help">
                                    <span className="flex items-center gap-1 border-b border-dotted border-gray-400">
                                        Booking Fee ({seats.length} × 100)
                                        <span className="w-4 h-4 bg-gray-200 rounded-full flex items-center justify-center text-[10px] text-gray-500">?</span>
                                    </span>
                                    <span>Rs {bookingFee.toFixed(2)}</span>
                                    <div className="absolute bottom-6 left-0 bg-gray-900 text-white p-3 rounded-lg shadow-xl text-xs w-64 z-20 pointer-events-none opacity-0 group-hover:opacity-100 transition-opacity">
                                        <div className="font-bold mb-2 text-gray-300 uppercase tracking-wider text-[10px]">Fee Logic</div>
                                        <div className="flex justify-between mb-1"><span>Gateway (5% of Fee)</span><span>-Rs {(bookingFee * 0.05).toFixed(2)}</span></div>
                                        <div className="flex justify-between text-emerald-400"><span>Company Revenue</span><span>Rs {(bookingFee * 0.95).toFixed(2)}</span></div>
                                        <p className="mt-2 pt-2 border-t border-gray-700 text-[10px] text-gray-400">100% of ticket price goes to the theatre owner.</p>
                                    </div>
                                </div>
                                <div className="h-px bg-gray-200 my-2"></div>
                                <div className="flex justify-between items-end">
                                    <span className="text-gray-900 font-bold">Total</span>
                                    <span className="text-2xl font-black text-gray-900">Rs {grossTotal.toFixed(2)}</span>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Right: Payment Form (Action) */}
                    <div className="lg:col-span-2 space-y-6 order-1 lg:order-2">
                        {/* Contact Info */}
                        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
                            <h3 className="text-lg font-bold mb-6 flex items-center gap-3">
                                <span className="w-8 h-8 bg-blue-100 text-blue-600 rounded-full flex items-center justify-center text-sm font-bold">1</span>
                                Contact Details
                            </h3>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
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
                                        placeholder="+1 234 567 890"
                                        value={contact.phone}
                                        onChange={e => setContact({ ...contact, phone: e.target.value })}
                                        className={`w-full p-3 bg-gray-50 border rounded-xl focus:ring-2 focus:ring-primary/20 outline-none transition-all ${errors.phone ? 'border-red-300 bg-red-50' : 'border-gray-200'}`}
                                    />
                                    {errors.phone && <p className="text-red-500 text-xs mt-1">{errors.phone}</p>}
                                </div>
                            </div>
                        </div>

                        {/* Payment Details */}
                        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
                            <h3 className="text-lg font-bold mb-6 flex items-center gap-3">
                                <span className="w-8 h-8 bg-purple-100 text-purple-600 rounded-full flex items-center justify-center text-sm font-bold">2</span>
                                Payment Method
                            </h3>

                            <div className="flex gap-3 mb-8">
                                <button className="flex-1 py-3 px-4 bg-gray-900 text-white rounded-xl shadow-lg ring-2 ring-gray-900 ring-offset-2 font-medium text-sm flex justify-center items-center gap-2">
                                    <span>💳</span> Card
                                </button>
                                <button className="flex-1 py-3 px-4 bg-white border border-gray-200 text-gray-600 rounded-xl hover:bg-gray-50 font-medium text-sm flex justify-center items-center gap-2">
                                    <span>🏦</span> Net Banking
                                </button>
                                <button className="flex-1 py-3 px-4 bg-white border border-gray-200 text-gray-600 rounded-xl hover:bg-gray-50 font-medium text-sm flex justify-center items-center gap-2">
                                    <span>📱</span> UPI
                                </button>
                            </div>

                            <div className="space-y-6 max-w-lg">
                                <div>
                                    <label className="block text-xs font-bold text-gray-500 uppercase mb-2">Card Number</label>
                                    <div className="relative">
                                        <input
                                            type="text"
                                            placeholder="0000 0000 0000 0000"
                                            maxLength="19"
                                            value={payment.cardNumber}
                                            onChange={e => setPayment({ ...payment, cardNumber: e.target.value })}
                                            className={`w-full pl-12 p-3 bg-gray-50 border rounded-xl focus:ring-2 focus:ring-primary/20 outline-none font-mono text-lg ${errors.cardNumber ? 'border-red-300' : 'border-gray-200'}`}
                                        />
                                        <span className="absolute left-4 top-1/2 -translate-y-1/2 text-xl opacity-40">💳</span>
                                    </div>
                                    {errors.cardNumber && <p className="text-red-500 text-xs mt-1">{errors.cardNumber}</p>}
                                </div>
                                <div className="grid grid-cols-2 gap-6">
                                    <div>
                                        <label className="block text-xs font-bold text-gray-500 uppercase mb-2">Expiry Date</label>
                                        <input
                                            type="text"
                                            placeholder="MM / YY"
                                            maxLength="5"
                                            value={payment.expiry}
                                            onChange={e => setPayment({ ...payment, expiry: e.target.value })}
                                            className={`w-full p-3 bg-gray-50 border rounded-xl focus:ring-2 focus:ring-primary/20 outline-none text-center ${errors.expiry ? 'border-red-300' : 'border-gray-200'}`}
                                        />
                                        {errors.expiry && <p className="text-red-500 text-xs mt-1">{errors.expiry}</p>}
                                    </div>
                                    <div>
                                        <label className="block text-xs font-bold text-gray-500 uppercase mb-2">CVV</label>
                                        <input
                                            type="password"
                                            placeholder="123"
                                            maxLength="3"
                                            value={payment.cvv}
                                            onChange={e => setPayment({ ...payment, cvv: e.target.value })}
                                            className={`w-full p-3 bg-gray-50 border rounded-xl focus:ring-2 focus:ring-primary/20 outline-none text-center ${errors.cvv ? 'border-red-300' : 'border-gray-200'}`}
                                        />
                                        {errors.cvv && <p className="text-red-500 text-xs mt-1">{errors.cvv}</p>}
                                    </div>
                                </div>
                                <div>
                                    <label className="block text-xs font-bold text-gray-500 uppercase mb-2">Card Holder Name</label>
                                    <input
                                        type="text"
                                        placeholder="Name on Card"
                                        value={payment.name}
                                        onChange={e => setPayment({ ...payment, name: e.target.value })}
                                        className="w-full p-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-primary/20 outline-none"
                                    />
                                </div>
                            </div>

                            <div className="mt-8 pt-8 border-t border-gray-100">
                                <button
                                    onClick={handlePayment}
                                    disabled={seats.length === 0 || isProcessing}
                                    className="w-full bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-400 hover:to-teal-500 text-white py-4 rounded-xl font-bold text-lg shadow-lg shadow-emerald-500/30 hover:scale-[1.01] active:scale-95 transition-all flex items-center justify-center gap-3 disabled:opacity-70 disabled:grayscale"
                                >
                                    {isProcessing ? (
                                        <>
                                            <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                                            Processing...
                                        </>
                                    ) : (
                                        <>
                                            <span>Pay Rs {grossTotal.toFixed(2)}</span>
                                            <span className="bg-white/20 text-xs py-1 px-2 rounded-lg">Secure</span>
                                        </>
                                    )}
                                </button>
                                <p className="text-center text-xs text-gray-400 mt-4 flex items-center justify-center gap-2">
                                    <span>🔒 256-bit SSL Encrypted</span>
                                    <span>•</span>
                                    <span>Safe Payment</span>
                                </p>
                            </div>
                        </div>
                    </div>

                </div>
            </main>
        </div>
    );
};

export default CheckoutPage;
