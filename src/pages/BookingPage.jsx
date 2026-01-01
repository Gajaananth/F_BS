import React, { useEffect, useState, useRef } from 'react';
import api from '../services/api';
import { useParams, useSearchParams, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { getMockSeatMapByScreenName } from '../utils/mockSeatMaps';
import { io } from 'socket.io-client';

const socket = io('http://localhost:5000'); // Connect to backend

const BookingPage = () => {
    const { screenId } = useParams();
    const [searchParams] = useSearchParams();
    const navigate = useNavigate(); // Hook
    const showTime = searchParams.get('time');

    const [screen, setScreen] = useState(null);
    const [loading, setLoading] = useState(true);
    const [selectedSeats, setSelectedSeats] = useState([]);
    const [scale, setScale] = useState(0.8); // Zoom State
    const [hoveredSeat, setHoveredSeat] = useState(null); // Tooltip State
    const [seatLayout, setSeatLayout] = useState({ sections: [] });

    // Mouse position for tooltip
    const [mousePos, setMousePos] = useState({ x: 0, y: 0 });

    useEffect(() => {
        const fetchScreen = async () => {
            try {
                if (screenId.startsWith('mock-')) {
                    setScreen({
                        name: 'IMAX Screen 1 (Mock)',
                        Theatre: { name: 'Grand Cinema (Mock)' },
                        seatMap: getMockSeatMapByScreenName('IMAX')
                    });
                    setSeatLayout(getMockSeatMapByScreenName('IMAX'));
                    setLoading(false);
                    return;
                }

                const res = await api.get(`/theatres/screen/${screenId}/public`);
                setScreen(res.data.screen);
                const map = res.data.screen.seatMap;

                if (map && map.sections) {
                    setSeatLayout(map);
                } else if (map && map.rows && map.rows.length > 0) {
                    setSeatLayout({ sections: [{ name: 'Standard', type: 'standard', rows: map.rows }] });
                } else {
                    setSeatLayout(getMockSeatMapByScreenName(res.data.screen.name || 'Multiplex'));
                }
            } catch (error) {
                console.error("Failed to fetch screen", error);
            } finally {
                setLoading(false);
            }
        };

        fetchScreen();

        // Socket Listener
        if (!screenId.startsWith('mock-')) {
            socket.on(`seat-update-${screenId}`, (updatedMap) => {
                if (updatedMap && (updatedMap.sections || updatedMap.rows)) {
                    console.log("Real-time Update Received", updatedMap);
                    setSeatLayout(updatedMap);
                }
            });
        }

        return () => {
            socket.off(`seat-update-${screenId}`);
        };
    }, [screenId]);

    const ticketLimit = searchParams.get('tickets') ? parseInt(searchParams.get('tickets')) : null;

    const handleSeatClick = (sectionIndex, row, seat) => {
        if (seat.status !== 'available') return;
        const seatId = `${row}-${seat.number}`;
        const isSelected = selectedSeats.find(s => s.id === seatId);

        if (isSelected) {
            setSelectedSeats(selectedSeats.filter(s => s.id !== seatId));
        } else {
            if (ticketLimit && selectedSeats.length >= ticketLimit) {
                alert(`You can only select ${ticketLimit} seats.`);
                return;
            }
            const price = seat.price || 150;
            setSelectedSeats([...selectedSeats, { id: seatId, row, number: seat.number, price, type: seat.type || 'Standard' }]);
        }
    };

    const handleMouseMove = (e) => {
        setMousePos({ x: e.clientX, y: e.clientY });
    };

    if (loading) return <div className="min-h-screen flex items-center justify-center bg-gray-50"><div className="animate-spin rounded-full h-12 w-12 border-primary border-t-2"></div></div>;
    const displayScreen = screen || { name: 'Unknown Screen', Theatre: { name: 'Unknown Theatre' } };
    const totalPrice = selectedSeats.reduce((acc, s) => acc + s.price, 0);

    return (
        <div className="h-screen bg-gray-50 text-gray-800 flex flex-col overflow-hidden" onMouseMove={handleMouseMove}>

            {/* Header */}
            <header className="px-6 py-4 bg-white shadow-sm z-30 flex justify-between items-center shrink-0">
                <div className="flex items-center gap-4">
                    <button onClick={() => window.history.back()} className="text-gray-400 hover:text-gray-600 font-medium">← Back</button>
                    <div>
                        <h1 className="text-xl font-bold text-gray-900 leading-none">{displayScreen.Theatre?.name}</h1>
                        <p className="text-sm text-gray-500 mt-1">{displayScreen.name} • <span className="text-primary font-bold">{showTime || '10:00 AM'}</span></p>
                    </div>
                </div>
            </header>

            {/* Content Area: Split View for Desktop */}
            <div className="flex-1 flex overflow-hidden relative">

                {/* Left: Seat Map Canvas */}
                <div className="flex-1 relative bg-gray-100/50 overflow-hidden cursor-grab active:cursor-grabbing">
                    {/* Zoom Controls */}
                    <div className="absolute top-6 right-6 z-20 flex flex-col gap-2 bg-white rounded-xl shadow-lg p-1">
                        <button onClick={() => setScale(Math.min(scale + 0.1, 2))} className="w-10 h-10 flex items-center justify-center text-xl font-bold text-gray-600 hover:bg-gray-50 rounded-lg">+</button>
                        <div className="h-px bg-gray-100 w-full"></div>
                        <button onClick={() => setScale(Math.max(scale - 0.1, 0.4))} className="w-10 h-10 flex items-center justify-center text-xl font-bold text-gray-600 hover:bg-gray-50 rounded-lg">-</button>
                    </div>

                    <div className="w-full h-full overflow-auto flex items-center justify-center p-20">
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

                            <div className="space-y-16">
                                {seatLayout.sections.map((section, secIdx) => (
                                    <div key={secIdx} className="relative group/section">
                                        <div className="absolute -left-16 top-1/2 -translate-y-1/2 text-xs font-bold text-gray-300 -rotate-90 origin-center whitespace-nowrap tracking-wider">
                                            {section.name.toUpperCase()}
                                        </div>

                                        <div className="flex flex-col gap-3 items-center">
                                            {section.rows.map((row, rowIdx) => (
                                                <div
                                                    key={row.rowNumber}
                                                    className="flex items-center gap-4"
                                                    style={section.type === 'curved' ? {
                                                        transform: `scale(${1 + rowIdx * 0.015}) translateY(${rowIdx * -4}px)`
                                                    } : {}}
                                                >
                                                    <span className="w-6 text-right text-[10px] font-bold text-gray-300 select-none">{row.rowNumber}</span>
                                                    <div className="flex gap-2">
                                                        {row.seats.map(seat => {
                                                            const seatId = `${row.rowNumber}-${seat.number}`;
                                                            const isSelected = selectedSeats.find(s => s.id === seatId);



                                                            let seatClass = 'bg-white shadow-sm border border-gray-100 hover:border-primary/50 text-gray-400';
                                                            if (seat.status === 'blocked' || seat.status === 'processing') seatClass = 'bg-gray-100 opacity-20 pointer-events-none';
                                                            else if (seat.status === 'booked' || seat.status === 'confirmed') seatClass = 'bg-gray-200 text-gray-300 pointer-events-none';
                                                            else if (seat.status === 'reserved') seatClass = 'bg-orange-100 border-orange-200 text-orange-500';
                                                            else if (seat.status === 'checked-in') seatClass = 'bg-blue-100 border-blue-200 text-blue-600 pointer-events-none'; // Admin View

                                                            if (isSelected) seatClass = '!bg-primary !text-white !border-primary shadow-[0_4px_10px_rgba(26,188,156,0.3)] scale-110 z-10';

                                                            // Type hints
                                                            let ringClass = '';
                                                            if (seat.type === 'Gold' && !isSelected) ringClass = 'ring-1 ring-yellow-400/50 bg-yellow-50/50';
                                                            if (seat.type === 'Platinum' && !isSelected) ringClass = 'ring-1 ring-slate-400/50 bg-slate-50/50';

                                                            return (
                                                                <motion.button
                                                                    key={seat.number}
                                                                    whileHover={{ scale: 1.2, zIndex: 50 }}
                                                                    whileTap={{ scale: 0.9 }}
                                                                    onClick={() => handleSeatClick(secIdx, row.rowNumber, seat)}
                                                                    onMouseEnter={() => setHoveredSeat({ ...seat, row: row.rowNumber })}
                                                                    onMouseLeave={() => setHoveredSeat(null)}
                                                                    className={`w-7 h-7 md:w-9 md:h-9 rounded-t-lg md:rounded-t-xl text-[9px] md:text-[10px] font-bold flex items-center justify-center transition-colors duration-200 ${seatClass} ${ringClass}`}
                                                                >
                                                                    {seat.number}
                                                                </motion.button>
                                                            );
                                                        })}
                                                    </div>
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </motion.div>
                    </div>
                </div>

                {/* Right: Booking Summary Sidebar (Desktop) / Bottom Sheet (Mobile) */}
                <div className="hidden md:flex w-96 flex-col bg-white border-l border-gray-100 shadow-xl z-20">
                    <div className="p-8 flex-1 overflow-y-auto">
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
                                            <div className="w-10 h-10 rounded-lg bg-white border border-gray-200 flex items-center justify-center font-bold text-gray-700 shadow-sm">
                                                {s.row}{s.number}
                                            </div>
                                            <div>
                                                <p className="font-bold text-sm text-gray-800">{s.type}</p>
                                                <p className="text-xs text-gray-500">{screen.name}</p>
                                            </div>
                                        </div>
                                        <div className="text-right">
                                            <p className="font-bold text-primary">Rs {s.price}</p>
                                            <button
                                                onClick={() => handleSeatClick(null, s.row, { number: s.number, status: 'available' })} // Toggle off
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

                    <div className="p-8 bg-gray-50 border-t border-gray-100">
                        <div className="flex justify-between items-end mb-6">
                            <span className="text-gray-500">Total Price</span>
                            <span className="text-3xl font-bold text-gray-900">Rs {totalPrice}</span>
                        </div>
                        <button
                            disabled={selectedSeats.length === 0}
                            onClick={() => {
                                // Navigate to Checkout with State
                                navigate('/checkout', {
                                    state: {
                                        movie: searchParams.get('movie') || 'Unknown',
                                        theatre: displayScreen.Theatre?.name,
                                        screen: displayScreen.name,
                                        time: showTime,
                                        seats: selectedSeats,
                                        price: totalPrice
                                    }
                                });
                            }}
                            className="w-full btn-primary py-4 rounded-xl font-bold shadow-lg shadow-primary/20 disabled:opacity-50 disabled:shadow-none hover:translate-y-[-2px] transition-all"
                        >
                            Proceed to Summary
                        </button>
                    </div>
                </div>

                {/* Mobile Bottom Bar (visible only on small screens) */}
                <div className="md:hidden bg-white border-t border-gray-200 p-4 flex justify-between items-center z-30 shadow-[0_-5px_20px_rgba(0,0,0,0.05)]">
                    <div>
                        <p className="text-xs text-gray-400 font-bold uppercase tracking-wider">Total</p>
                        <p className="text-2xl font-bold text-primary">Rs {totalPrice}</p>
                    </div>
                    <button
                        disabled={selectedSeats.length === 0}
                        onClick={() => { /* Same redirect logic */
                            const params = new URLSearchParams({
                                movie: searchParams.get('movie') || 'Unknown',
                                // ... same params
                                seats: selectedSeats.map(s => s.row + s.number).join(','),
                                price: totalPrice
                            }).toString();
                            window.location.href = `/ticket?${params}`;
                        }}
                        className="btn-primary px-8 py-3 rounded-xl font-bold disabled:opacity-50"
                    >
                        Checkout {selectedSeats.length > 0 && `(${selectedSeats.length})`}
                    </button>
                </div>

            </div>

            {/* Custom Cartesian Tooltip */}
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
