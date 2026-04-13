import React, { useEffect, useState, useRef } from 'react';
import api from '../services/api';
import TermsModal from '../components/TermsModal';
import QuickSearchBar from '../components/QuickSearchBar';
import { useParams, useSearchParams, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { useBooking } from '../context/BookingContext';
// removed mock utility
import { io } from 'socket.io-client';
import { useAuth } from '../context/AuthContext';

const socket = io(import.meta.env.VITE_SOCKET_URL || 'http://localhost:5001'); // Connect to backend

const BookingPage = () => {
    const { screenId } = useParams();
    const [searchParams, setSearchParams] = useSearchParams();
    const navigate = useNavigate(); // Hook
    const showTime = searchParams.get('time');
    const showDate = searchParams.get('date'); // Read date from URL

    const {
        user,
        setSelectedCity,
        setSelectedTheatre,
        setSelectedMovie,
        setSelectedDate,
        setSelectedTime
    } = { ...useBooking(), ...useAuth() };

    const [screen, setScreen] = useState(null);
    const [currentShow, setCurrentShow] = useState(null);
    const [loading, setLoading] = useState(screenId !== 'start');
    const [selectedSeats, setSelectedSeats] = useState([]);
    const [scale, setScale] = useState(0.8); // Zoom State
    const [hoveredSeat, setHoveredSeat] = useState(null); // Tooltip State
    const [seatLayout, setSeatLayout] = useState({ sections: [] });

    const [mousePos, setMousePos] = useState({ x: 0, y: 0 });
    const [lockTimer, setLockTimer] = useState(null);
    const [isLocking, setIsLocking] = useState(false);

    const [bookingStep, setBookingStep] = useState('terms'); // terms, selection, count, split, seats
    const [termsAccepted, setTermsAccepted] = useState(false);
    const [totalTickets, setTotalTickets] = useState(1);
    const [bookingCounts, setBookingCounts] = useState({ adults: 1, children: 0 });

    // Payment and Contact States (Consolidated from CheckoutPage)
    const [contact, setContact] = useState({ name: '', nic: '', email: '', phone: '' });
    const [bookingType, setBookingType] = useState('ONLINE'); // ONLINE or CASH
    const [isProcessing, setIsProcessing] = useState(false);
    const [errors, setErrors] = useState({});

    useEffect(() => {
        if (!screenId || screenId === 'start') {
            setLoading(false);
            return;
        }

        const fetchScreen = async () => {
            setLoading(true);
            try {
                // Ensure we pass showId (from searchParams) to get real-time price list data
                const urlParams = new URLSearchParams(window.location.search);
                const showIdParam = urlParams.get('showId'); // Many routes use this
                const res = await api.get(`/theatres/screen/${screenId}/public?showId=${showIdParam || ''}`);
                const screenData = res.data.screen;
                setScreen(screenData);

                // Find specific show for this time/date with robust time normalization
                const normalizeTime = (t) => {
                    if (!t) return "";
                    let timePart = t.split(" ")[0];
                    let modifier = t.split(" ")[1];
                    let [hours, minutes] = timePart.split(":");
                    if (modifier === "PM" && hours !== "12") hours = parseInt(hours, 10) + 12;
                    if (modifier === "AM" && hours === "12") hours = "00";
                    return `${String(hours).padStart(2, "0")}:${minutes}`;
                };

                const targetTime24 = showTime && (showTime.includes("AM") || showTime.includes("PM")) ? normalizeTime(showTime) : (showTime || "").slice(0, 5);

                console.log("[BOOKING] Searching for show:", { showIdParam, targetTime24, showDate });

                const foundShow = (screenData.Shows || []).find(s => {
                    // Try ID match first
                    if (showIdParam && s.id === showIdParam) return true;
                    // Fallback to time/date match
                    const sTime24 = s.startTime.slice(0, 5);
                    return sTime24 === targetTime24 && s.showDate === showDate;
                }) || (screenData.Shows?.[0]);

                console.log("[BOOKING] Identified Show:", foundShow);
                if (!foundShow && screenData.Shows?.length > 0) {
                    console.log("[BOOKING] Show identification failed. Available shows:", screenData.Shows.map(s => ({ id: s.id, time: s.startTime, date: s.showDate })));
                } else if (!screenData.Shows || screenData.Shows.length === 0) {
                    console.warn("[BOOKING] No active shows found for this screen.");
                }

                setCurrentShow(foundShow);

                const map = screenData.seatMap;
                if (map && map.sections) {
                    setSeatLayout(map);
                } else if (map && map.rows && map.rows.length > 0) {
                    setSeatLayout({ sections: [{ name: 'Standard', type: 'standard', rows: map.rows }] });
                }
            } catch (error) {
                console.error("Failed to fetch screen", error);
            } finally {
                setLoading(false);
            }
        };

        fetchScreen();
    }, [screenId, showTime, showDate]);

    // Relational Seat Update Switch
    useEffect(() => {
        if (!currentShow?.id) return;

        console.log("Connecting to Show Socket:", currentShow.id);
        socket.on(`seat-update-${currentShow.id}`, (updatedMap) => {
            console.log("Show-Specific Update Received", updatedMap);
            setSeatLayout(updatedMap);
        });

        return () => {
            socket.off(`seat-update-${currentShow.id}`);
        };
    }, [currentShow?.id]);

    // Timer Logic - Strict 7 Minutes (420s)
    useEffect(() => {
        if (lockTimer > 0) {
            const interval = setInterval(() => setLockTimer(prev => prev - 1), 1000);
            return () => clearInterval(interval);
        } else if (lockTimer === 0) {
            alert("Your 7-minute booking window has expired. The page will now reload so you can select your seats again.");
            setSelectedSeats([]);
            setLockTimer(null);
            window.location.reload(); // Full reload to clear backend locks and state
        }
    }, [lockTimer]);

    const ticketLimitFromURL = searchParams.get('tickets') ? parseInt(searchParams.get('tickets')) : null;
    const MAX_TICKETS = Math.min(ticketLimitFromURL || 10, 10);
    const totalAllowedTickets = bookingCounts.adults + bookingCounts.children;

    const handleSeatClick = async (sectionIndex, row, seat) => {
        if (bookingStep !== 'seats') return;
        if (seat.status !== 'available') return;

        // Use database UUID (seat.id) for unique identification
        const seatId = seat.id || `${row}-${seat.number}`;
        const isSelected = selectedSeats.find(s => s.id === seatId);

        let newSelection = [];
        if (isSelected) {
            newSelection = selectedSeats.filter(s => s.id !== seatId);
        } else {
            if (selectedSeats.length >= totalAllowedTickets) {
                alert(`You already selected ${totalAllowedTickets} seats (Adults: ${bookingCounts.adults}, Children: ${bookingCounts.children}). Update your selection to book more.`);
                return;
            }
            if (selectedSeats.length >= MAX_TICKETS) {
                alert(`Maximum ${MAX_TICKETS} tickets allowed per booking.`);
                return;
            }
            const price = seat.price || 0;
            newSelection = [...selectedSeats, {
                id: seatId,
                row,
                number: seat.number,
                price,
                type: seat.type || 'Standard',
                color: seat.color || '#3b82f6',
                sectionPrefix: seat.sectionPrefix,
                sectionName: seat.sectionName
            }];
        }

        setSelectedSeats(newSelection);
    };

    const handleProceed = () => {
        if (selectedSeats.length === 0) {
            alert("Please select at least one seat.");
            return;
        }
        if (selectedSeats.length !== totalAllowedTickets) {
            alert(`Please select exactly ${totalAllowedTickets} seats or update your ticket count.`);
            return;
        }

        // Navigate to checkout page with selected seats data
        navigate('/checkout', {
            state: {
                seats: selectedSeats,
                movie: searchParams.get('movie') || 'Unknown Movie',
                theatre: screen?.theatre?.name || 'Unknown Theatre',
                screen: screen?.name || 'Unknown Screen',
                time: showTime,
                date: showDate,
                additionalCharge,
                bookingFee: screen?.bookingFee || 100.00,
                showId: currentShow?.id,
                screenId,
                bookingCounts,
                termsAcceptedAt: new Date().toISOString()
            }
        });
    };

    const handleMouseMove = (e) => {
        setMousePos({ x: e.clientX, y: e.clientY });
    };

    if (loading) return <div className="min-h-screen flex items-center justify-center bg-gray-50"><div className="animate-spin rounded-full h-12 w-12 border-primary border-t-2"></div></div>;

    // Logic to find current show details (Legacy fallback or derived info)
    // Logic to find current show details (Legacy fallback or derived info)
    const activeShow = currentShow || (screen?.showTimes || []).find(s => {
        const t = typeof s === 'string' ? s : s.time;
        // Normalize for comparison
        const normalize = (val) => val.includes(" ") ? val.split(" ")[0] : val.slice(0, 5);
        return normalize(t) === normalize(showTime);
    });

    const is3D = typeof activeShow === 'object' && activeShow.format === '3D';
    const additionalCharge = parseFloat((typeof activeShow === 'object' ? activeShow.additionalCharge : 0) || 0);
    console.log("[BOOKING] Active Show Data:", activeShow);
    console.log("[BOOKING] Detected Additional Charge:", additionalCharge);

    const basePrice = selectedSeats.reduce((acc, s) => acc + Number(s.price || 0), 0);
    const totalAdditionalCharge = Number(selectedSeats.length * Number(additionalCharge || 0)) || 0;
    const totalPrice = Number(basePrice) + Number(totalAdditionalCharge);

    const displayScreen = screen || { name: 'Unknown Screen', Theatre: { name: 'Unknown Theatre' } };
    const formatTime = (seconds) => `${Math.floor(seconds / 60)}:${(seconds % 60).toString().padStart(2, '0')}`;

    // Format Date for display (e.g., 2024-01-01 -> Mon, Jan 01)
    const formattedDate = showDate ? (function () {
        try {
            const d = new Date(showDate);
            if (isNaN(d.getTime())) return 'Today';
            return d.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: '2-digit' });
        } catch (e) { return 'Today'; }
    })() : 'Today';

    const handleBack = () => {
        if (bookingStep === 'selection') setBookingStep('terms');
        else if (bookingStep === 'count') {
            if (screenId === 'start') setBookingStep('selection');
            else setBookingStep('terms');
        }
        else if (bookingStep === 'split') setBookingStep('count');
        else if (bookingStep === 'seats') setBookingStep('split');
        else navigate(-1);
    };

    return (
        <div className="h-screen bg-gray-50 text-gray-800 flex flex-col overflow-hidden" onMouseMove={handleMouseMove}>

            <AnimatePresence mode='wait'>
                {bookingStep === 'terms' && (
                    <TermsModal
                        key="terms"
                        isOpen={true}
                        onAccept={() => {
                            setTermsAccepted(true);
                            if (screenId === 'start') {
                                setBookingStep('selection');
                            } else {
                                setBookingStep('count');
                            }
                        }}
                        onCancel={() => navigate(-1)}
                    />
                )}

                {bookingStep === 'selection' && (
                    <div key="selection" className="fixed inset-0 z-[100] flex items-start justify-center p-0 bg-black/60 backdrop-blur-sm overflow-y-auto">
                        <motion.div
                            initial={{ y: '-100%' }}
                            animate={{ y: 0 }}
                            exit={{ y: '-100%' }}
                            transition={{ type: 'spring', damping: 25, stiffness: 200 }}
                            className="bg-transparent max-w-xl w-full mt-0"
                        >
                            <QuickSearchBar
                                className="shadow-none"
                                onComplete={(id, time, movie, date) => {
                                    setSearchParams({ time, movie, date });
                                    // navigate is slightly better to update the ID in URL
                                    navigate(`/booking/${id}?time=${time}&movie=${encodeURIComponent(movie)}&date=${date}`, { replace: true });
                                    setBookingStep('count');
                                }}
                            />
                        </motion.div>
                    </div>
                )}

                {bookingStep === 'count' && (
                    <div key="count" className="fixed inset-0 z-[100] flex items-start justify-center p-0 bg-black/60 backdrop-blur-sm">
                        <motion.div
                            initial={{ y: '-100%' }}
                            animate={{ y: 0 }}
                            exit={{ y: '-100%' }}
                            transition={{ type: 'spring', damping: 25, stiffness: 200 }}
                            className="bg-white rounded-b-[40px] p-10 max-w-lg w-full shadow-2xl relative overflow-hidden"
                        >
                            <h3 className="text-3xl font-black text-gray-900 mb-2">How many tickets?</h3>
                            <p className="text-gray-500 mb-10 text-sm font-medium">Select total number of tickets (Max 10)</p>

                            <div className="grid grid-cols-5 gap-3 mb-10">
                                {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map(n => (
                                    <button
                                        key={n}
                                        onClick={() => setTotalTickets(n)}
                                        className={`w-12 h-12 rounded-xl font-black transition-all ${totalTickets === n ? 'bg-primary text-white scale-110 shadow-lg shadow-primary/30' : 'bg-gray-100 text-gray-500 hover:bg-gray-200'}`}
                                    >
                                        {n}
                                    </button>
                                ))}
                            </div>

                            <button
                                onClick={() => {
                                    setBookingCounts({ adults: totalTickets, children: 0 });
                                    setBookingStep('split');
                                }}
                                className="w-full py-4 bg-primary text-white rounded-2xl font-black text-lg shadow-xl shadow-primary/20 hover:scale-[1.02] active:scale-95 transition-all"
                            >
                                Continue →
                            </button>
                        </motion.div>
                    </div>
                )}

                {bookingStep === 'split' && (
                    <div key="split" className="fixed inset-0 z-[100] flex items-start justify-center p-0 bg-black/60 backdrop-blur-sm">
                        <motion.div
                            initial={{ y: '-100%' }}
                            animate={{ y: 0 }}
                            exit={{ y: '-100%' }}
                            transition={{ type: 'spring', damping: 25, stiffness: 200 }}
                            className="bg-white rounded-b-[40px] p-10 max-w-lg w-full shadow-2xl relative overflow-hidden"
                        >
                            <h3 className="text-2xl font-black text-gray-900 mb-6">Adult / Child Split</h3>

                            <div className="space-y-8 mb-10">
                                <div className="flex justify-between items-center">
                                    <div>
                                        <p className="font-black text-gray-900">Adults</p>
                                        <p className="text-xs text-gray-400 font-bold uppercase">Standard Price</p>
                                    </div>
                                    <div className="flex items-center gap-4">
                                        <button
                                            onClick={() => setBookingCounts(prev => {
                                                if (prev.adults > 0) return { ...prev, adults: prev.adults - 1, children: prev.children + 1 };
                                                return prev;
                                            })}
                                            className="w-10 h-10 rounded-xl bg-gray-100 text-gray-500 font-black"
                                        >-</button>
                                        <span className="w-4 text-center font-black text-xl">{bookingCounts.adults}</span>
                                        <button
                                            onClick={() => setBookingCounts(prev => {
                                                if (prev.children > 0) return { ...prev, adults: prev.adults + 1, children: prev.children - 1 };
                                                return prev;
                                            })}
                                            className="w-10 h-10 rounded-xl bg-gray-100 text-gray-500 font-black"
                                        >+</button>
                                    </div>
                                </div>

                                <div className="flex justify-between items-center">
                                    <div>
                                        <p className="font-black text-gray-900">Children</p>
                                        <p className="text-xs text-gray-400 font-bold uppercase underline decoration-primary/30">Ages 3 - 12</p>
                                    </div>
                                    <div className="flex items-center gap-4">
                                        <button
                                            onClick={() => setBookingCounts(prev => {
                                                if (prev.children > 0) return { ...prev, adults: prev.adults + 1, children: prev.children - 1 };
                                                return prev;
                                            })}
                                            className="w-10 h-10 rounded-xl bg-gray-100 text-gray-500 font-black"
                                        >-</button>
                                        <span className="w-4 text-center font-black text-xl">{bookingCounts.children}</span>
                                        <button
                                            onClick={() => setBookingCounts(prev => {
                                                if (prev.adults > 0) return { ...prev, adults: prev.adults - 1, children: prev.children + 1 };
                                                return prev;
                                            })}
                                            className="w-10 h-10 rounded-xl bg-gray-100 text-gray-500 font-black"
                                        >+</button>
                                    </div>
                                </div>
                            </div>

                            <p className="text-center text-xs text-gray-400 font-bold mb-8 italic">
                                Total selected: {totalTickets} Tickets
                            </p>

                            <button
                                onClick={() => setBookingStep('seats')}
                                className="w-full py-4 bg-primary text-white rounded-2xl font-black text-lg shadow-xl shadow-primary/20 hover:scale-[1.02] active:scale-95 transition-all"
                            >
                                Select Seats →
                            </button>
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>

            {/* Header */}
            <header className="px-6 py-4 bg-white shadow-sm z-30 flex justify-between items-center shrink-0">
                <div className="flex items-center gap-4">
                    <button onClick={handleBack} className="text-gray-400 hover:text-gray-600 font-medium">← Back</button>
                    <div>
                        <h1 className="text-xl font-bold text-gray-900 leading-none flex items-center gap-2">
                            {displayScreen.Theatre?.name}
                            {is3D && <span className="px-2 py-0.5 bg-primary/10 text-primary text-[10px] rounded border border-primary/20">3D</span>}
                        </h1>
                        <p className="text-sm text-gray-500 mt-1">
                            {displayScreen.name} • <span className="font-bold text-gray-800">{formattedDate}</span> • <span className="text-primary font-bold">{showTime || '10:00 AM'}</span>
                        </p>
                    </div>
                </div>
            </header>

            {/* Content Area: Split View for Desktop / Stacked for Mobile */}
            <div className="flex-1 flex flex-col md:flex-row h-full overflow-hidden relative">

                {/* Left: Seat Map Canvas */}
                <div className="flex-1 relative bg-gray-100/50 overflow-hidden cursor-grab active:cursor-grabbing min-h-[60vh] md:min-h-0">
                    {/* Zoom Controls */}
                    <div className="absolute top-4 right-4 md:top-6 md:right-6 z-20 flex flex-col gap-2 bg-white rounded-xl shadow-lg p-1">
                        <button onClick={() => setScale(Math.min(scale + 0.1, 2))} className="w-10 h-10 flex items-center justify-center text-xl font-bold text-gray-600 hover:bg-gray-50 rounded-lg">+</button>
                        <div className="h-px bg-gray-100 w-full"></div>
                        <button onClick={() => setScale(Math.max(scale - 0.1, 0.4))} className="w-10 h-10 flex items-center justify-center text-xl font-bold text-gray-600 hover:bg-gray-50 rounded-lg">-</button>
                    </div>

                    <div className="w-full h-full overflow-auto flex items-center justify-center p-8 md:p-20">
                        <motion.div
                            style={{ scale }}
                            drag
                            dragConstraints={{ left: -1000, right: 1000, top: -1000, bottom: 1000 }}
                            className="bg-white/40 backdrop-blur-xl border border-white/50 p-16 rounded-[3rem] shadow-2xl relative"
                        >
                            {/* Curved Screen Effect */}
                            <div className="mb-24 text-center relative">
                                <div className="absolute -top-12 left-1/4 right-1/4 h-8 bg-primary/20 blur-2xl rounded-full"></div>
                                <div className="w-2/3 h-3 bg-gradient-to-r from-transparent via-primary/80 to-transparent mx-auto rounded-[100%] shadow-[0_0_20px_rgba(26,188,156,0.4)]"></div>
                                <p className="text-[10px] text-gray-400 tracking-[0.6em] mt-4 font-bold uppercase">Screen</p>
                            </div>

                            <div className="relative" style={{
                                width: Math.max(...(seatLayout.sections || []).map(s => (s.x || 0) + (s.width || 0)), 800),
                                height: Math.max(...(seatLayout.sections || []).map(s => (s.y || 0) + (s.height || 0)), 600)
                            }}>
                                {seatLayout.sections.map((section, secIdx) => (
                                    <div
                                        key={secIdx}
                                        className="absolute group/section"
                                        style={{
                                            left: section.x,
                                            top: section.y,
                                            width: section.width,
                                            height: section.height,
                                            transform: `rotate(${section.rotation || 0}deg)`,
                                            transformOrigin: 'center center'
                                        }}
                                    >
                                        <div className="absolute -left-16 top-1/2 -translate-y-1/2 text-xs font-bold text-gray-300 -rotate-90 origin-center whitespace-nowrap tracking-wider">
                                            {section.name.toUpperCase()}
                                        </div>

                                        <div className="relative w-full h-full">
                                            {section.rows.map((row) => (
                                                <div key={row.rowNumber}>
                                                    {/* Row Label - Positioned near the first seat of the row */}
                                                    {row.seats.length > 0 && (
                                                        <span
                                                            className="absolute w-6 text-right text-[10px] font-bold text-gray-300 select-none -translate-x-8"
                                                            style={{
                                                                left: row.seats[0].x || 0,
                                                                top: (row.seats[0].y || 0) + 12
                                                            }}
                                                        >
                                                            {row.rowNumber}
                                                        </span>
                                                    )}
                                                    {row.seats.map((seat, seatIdx) => {
                                                        const seatId = seat.id || `${row.rowNumber}-${seat.number}`;
                                                        const isSelected = selectedSeats.find(s => s.id === seatId);

                                                        let seatClass = 'bg-white shadow-sm border border-gray-100 hover:border-primary/50 text-gray-400';
                                                        if (seat.status === 'spacer') {
                                                            seatClass = 'bg-transparent border-none opacity-0 pointer-events-none';
                                                        } else if (seat.status === 'processing' || isSelected) {
                                                            seatClass = '!bg-[#10b981] !text-white !border-[#10b981] shadow-[0_4px_10px_rgba(16,185,129,0.3)]';
                                                            if (isSelected) seatClass += ' scale-110 z-10';
                                                        } else if (['booked', 'confirmed', 'reserved'].includes(seat.status)) {
                                                            seatClass = '!bg-[#f97316] !text-white !border-[#f97316] !cursor-not-allowed';
                                                        } else if (['blocked', 'maintenance'].includes(seat.status)) {
                                                            seatClass = 'bg-gray-100 opacity-20 pointer-events-none';
                                                        }

                                                        const leftPos = seat.x !== undefined ? seat.x : (seatIdx * 45);
                                                        const topPos = seat.y !== undefined ? seat.y : (row.rowNumber.charCodeAt(0) - 65) * 50;

                                                        let ringClass = '';
                                                        let customStyle = {
                                                            left: leftPos,
                                                            top: topPos,
                                                        };

                                                        // Dynamic Category Colors from Backend
                                                        if (!isSelected && seat.color && seat.status === 'available') {
                                                            customStyle.borderColor = seat.color;
                                                            customStyle.color = seat.color;
                                                        }

                                                        return (
                                                            <motion.button
                                                                key={seat.id || `${row.rowNumber}-${seat.number}`}
                                                                whileHover={{ scale: 1.2, zIndex: 50 }}
                                                                whileTap={{ scale: 0.9 }}
                                                                onClick={() => handleSeatClick(secIdx, row.rowNumber, seat)}
                                                                className={`absolute w-9 h-9 rounded-t-xl text-[10px] font-bold flex items-center justify-center transition-colors duration-200 ${seatClass} ${ringClass}`}
                                                                style={customStyle}
                                                            >
                                                                {seat.status !== 'spacer' && seat.number}
                                                            </motion.button>
                                                        );
                                                    })}
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                ))}
                            </div>

                            {/* Category Legend */}
                            <div className="mt-20 flex flex-wrap justify-center gap-8 border-t border-gray-100 pt-10">
                                {Array.from(new Set((seatLayout.sections || []).flatMap(s => (s.rows || []).flatMap(r => (r.seats || []).map(st => JSON.stringify({ name: st.type, price: st.price, color: st.color }))))))
                                    .map(str => {
                                        try { return JSON.parse(str); } catch (e) { return null; }
                                    })
                                    .filter(c => c && c.name && c.name !== 'spacer')
                                    .map((cat, idx) => (
                                        <div key={idx} className="flex items-center gap-3">
                                            <div className="w-4 h-4 rounded-t-lg border-2" style={{ borderColor: cat.color }}></div>
                                            <div>
                                                <p className="text-[10px] font-black text-gray-900 uppercase leading-none">{cat.name}</p>
                                                <p className="text-xs font-bold text-primary">Rs {cat.price}</p>
                                            </div>
                                        </div>
                                    ))}
                                <div className="flex items-center gap-3">
                                    <div className="w-4 h-4 rounded-t-lg bg-[#10b981]"></div>
                                    <p className="text-[10px] font-black text-[#10b981] uppercase leading-none">Processing / Selected</p>
                                </div>
                                <div className="flex items-center gap-3">
                                    <div className="w-4 h-4 rounded-t-lg bg-[#f97316]"></div>
                                    <p className="text-[10px] font-black text-[#f97316] uppercase leading-none">Booked</p>
                                </div>
                            </div>
                        </motion.div>
                    </div>
                </div>

                {/* Right: Booking Summary / Sticky Bottom for Mobile */}
                <div className="flex w-full md:w-96 flex-col bg-white border-t md:border-t-0 md:border-l border-gray-100 shadow-xl z-20 shrink-0 h-auto max-h-[40vh] md:max-h-full">

                    {/* Ticket Count Selection */}
                    {/* Ticket Summary */}
                    <div className="p-6 border-b border-gray-100 bg-gray-50/50 shrink-0">
                        <div className="flex justify-between items-center mb-2">
                            <h3 className="text-sm font-bold text-gray-400 uppercase tracking-widest">Selected Tickets</h3>
                            <button onClick={() => setBookingStep('count')} className="text-[10px] text-primary font-bold hover:underline">Change</button>
                        </div>
                        <div className="flex justify-between items-center">
                            <p className="font-bold text-gray-800">{totalTickets} Tickets</p>
                            <p className="text-xs text-gray-500">
                                {bookingCounts.adults} Adults, {bookingCounts.children} Children
                            </p>
                        </div>
                    </div>

                    <div className="p-6 md:p-8 flex-1 overflow-y-auto hidden md:block">
                        <h2 className="text-2xl font-bold mb-6">Your Seats</h2>

                        {selectedSeats.length === 0 ? (
                            <div className="text-center py-10 opacity-50">
                                <span className="text-4xl block mb-2">🎟️</span>
                                <p>Select seats from the map</p>
                            </div>
                        ) : (
                            <div className="space-y-3">
                                {selectedSeats.map((s, i) => (
                                    <motion.div
                                        initial={{ opacity: 0, x: 20 }}
                                        animate={{ opacity: 1, x: 0 }}
                                        key={s.id}
                                        className="flex justify-between items-center bg-gray-50 border border-gray-100 p-4 rounded-xl"
                                    >
                                        <div className="flex items-center gap-3">
                                            <div
                                                className="w-10 h-10 rounded-xl flex items-center justify-center text-[10px] font-black border-2"
                                                style={{ borderColor: s.color || '#eee', color: s.color || '#666' }}
                                            >
                                                {s.sectionPrefix ? `${s.sectionPrefix}-${s.row}${s.number}` : `${s.row}${s.number}`}
                                            </div>
                                            <div className="flex flex-col">
                                                <span className="text-[10px] font-black text-gray-900 uppercase tracking-tighter line-clamp-1">{s.sectionName || 'Seat'}</span>
                                                <span className="text-[10px] text-gray-400 font-bold tracking-widest">{s.type}</span>
                                            </div>
                                        </div>
                                        <div className="text-right">
                                            <p className="font-bold text-primary">Rs {Number(s.price || 0) + additionalCharge}</p>
                                            <button
                                                onClick={() => handleSeatClick(null, s.row, { id: s.id, number: s.number, status: 'available' })}
                                                className="text-[10px] text-red-400 hover:text-red-600 underline"
                                            >
                                                Remove
                                            </button>
                                        </div>
                                    </motion.div>
                                ))}
                            </div>
                        )}


                    </div>

                    {/* Mobile View Summary */}
                    <div className="block md:hidden px-6 py-2 bg-gray-50 border-b border-gray-100 text-xs text-center text-gray-500 font-bold">
                        {selectedSeats.length > 0 ? `${selectedSeats.map(s => `${s.row}${s.number}`).join(', ')} selected • Rs ${totalPrice.toFixed(2)}` : 'Select seats to proceed'}
                    </div>

                    {/* Final Action Bar */}
                    <div className="p-6 md:p-8 bg-gray-50 border-t border-gray-100 sticky bottom-0 safe-area-bottom">
                        {lockTimer !== null && (
                            <div className="flex justify-between items-center mb-4 text-orange-600 font-bold bg-orange-50 p-3 rounded-lg border border-orange-100">
                                <span>🔒 Seats Locked</span>
                                <span>{formatTime(lockTimer)}</span>
                            </div>
                        )}
                        <div className="flex justify-between items-end mb-4 md:mb-6">
                            <span className="text-gray-500 font-bold">Total Price</span>
                            <div className="text-right">
                                <span className="text-3xl font-black text-gray-900">Rs {totalPrice.toFixed(2)}</span>
                                {totalAdditionalCharge > 0 && <p className="text-[10px] text-gray-400 font-bold uppercase tracking-tight">(Includes Rs {totalAdditionalCharge.toFixed(2)} extra fees)</p>}
                            </div>
                        </div>
                        <button
                            disabled={selectedSeats.length === 0 || isProcessing}
                            onClick={handleProceed}
                            className={`w-full py-4 rounded-xl font-black text-lg shadow-xl transition-all ${isProcessing ? 'bg-gray-400 cursor-not-allowed text-white/50' : 'bg-primary text-white shadow-primary/30 hover:translate-y-[-2px] hover:shadow-primary/40 active:scale-95'}`}
                        >
                            {isProcessing ? (
                                <div className="flex items-center justify-center gap-3">
                                    <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                                    <span>Processing...</span>
                                </div>
                            ) : (
                                `Check out • Rs ${totalPrice.toFixed(2)}`
                            )}
                        </button>
                    </div>
                </div>
            </div>

            <AnimatePresence>
                {hoveredSeat && (
                    <motion.div
                        initial={{ opacity: 0, scale: 0.8 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0, scale: 0.8 }}
                        className="fixed z-50 pointer-events-none bg-gray-900/90 text-white backdrop-blur-md px-4 py-2 rounded-lg shadow-xl border border-white/10"
                        style={{
                            left: mousePos.x + 20,
                            top: mousePos.y - 40
                        }}
                    >
                        <div className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-1">{hoveredSeat.type} Line</div>
                        <div className="text-lg font-bold flex items-center gap-2">
                            <span>{hoveredSeat.row}{hoveredSeat.number}</span>
                            <span className="text-primary text-sm">Rs {hoveredSeat.price}</span>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
};

export default BookingPage;
