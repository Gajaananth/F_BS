import React, { useEffect, useState } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { QRCodeSVG } from 'qrcode.react';
import { motion } from 'framer-motion';
import api from '../services/api';

const TicketPage = () => {
    const [searchParams] = useSearchParams();
    const navigate = useNavigate();
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [ticket, setTicket] = useState(null);

    useEffect(() => {
        const fetchTicket = async () => {
            const bookingId = searchParams.get('bookingId');
            if (!bookingId) {
                setError("No booking ID found.");
                setLoading(false);
                return;
            }

            try {
                const res = await api.get(`/bookings/${bookingId}`);
                const b = res.data.booking;
                const seats = b.BookingSeats || [];

                setTicket({
                    id: b.ticketId,
                    movie: b.movieTitle || "Movie",
                    theatre: b.theatreName || "Theatre",
                    screen: b.screenName || "Screen",
                    time: b.showTime,
                    seats: seats.map(s => s.rowLabel + s.seatNumber),
                    price: b.totalPrice,
                    date: b.showDate ? new Date(b.showDate).toLocaleDateString() : new Date().toLocaleDateString(),
                    purchaseTime: new Date(b.createdAt).toLocaleTimeString(),
                    seatDetails: seats.map(s => ({
                        id: s.rowLabel + s.seatNumber,
                        category: s.categoryAtBooking || 'Standard',
                        price: s.priceAtBooking
                    }))
                });
            } catch (err) {
                console.error(err);
                setError("Failed to verify ticket.");
            } finally {
                setLoading(false);
            }
        };

        fetchTicket();
    }, [searchParams]);

    const handleDownloadPDF = async () => {
        try {
            const bookingId = searchParams.get('bookingId');
            const response = await api.get(`/bookings/ticket/pdf/${bookingId}`, {
                responseType: 'blob' // Important for binary data
            });

            // Create a blob URL and trigger download
            const url = window.URL.createObjectURL(new Blob([response.data]));
            const link = document.createElement('a');
            link.href = url;
            link.setAttribute('download', `Ticket-${ticket.id}.pdf`);
            document.body.appendChild(link);
            link.click();
            link.remove();
        } catch (err) {
            console.error("Download failed:", err);
            alert("Failed to download PDF ticket. Please try again.");
        }
    };

    if (loading) return (
        <div className="min-h-screen flex items-center justify-center bg-gray-900 text-white">
            <div className="animate-pulse">Verifying Secure Ticket...</div>
        </div>
    );

    if (error) return (
        <div className="min-h-screen flex items-center justify-center bg-gray-900 text-white">
            <div className="text-center">
                <h2 className="text-2xl font-bold mb-4">{error}</h2>
                <button onClick={() => navigate('/')} className="text-primary hover:underline">Return Home</button>
            </div>
        </div>
    );

    const qrData = JSON.stringify({
        id: ticket.id,
        movie: ticket.movie,
        theatre: ticket.theatre,
        screen: ticket.screen,
        seats: ticket.seats,
        timestamp: new Date().toISOString()
    });

    return (
        <div className="min-h-screen bg-gradient-to-br from-gray-900 via-gray-800 to-black flex flex-col items-center justify-center p-4 sm:p-6 print:bg-white print:p-0">

            <motion.div
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                className="relative group"
            >
                {/* Glow Effect behind Ticket */}
                <div className="absolute -inset-1 bg-gradient-to-r from-emerald-500 to-teal-500 rounded-3xl blur opacity-20 group-hover:opacity-40 transition duration-1000 group-hover:duration-200 print:hidden"></div>

                {/* Ticket Container */}
                <div className="relative bg-white/10 backdrop-blur-xl border border-white/10 rounded-3xl overflow-hidden shadow-2xl max-w-sm w-full print:shadow-none print:max-w-none print:w-[80mm] print:rounded-none print:bg-white print:border-none print:text-black">

                    {/* Header */}
                    <div className="bg-gradient-to-r from-emerald-600 to-teal-700 p-8 text-white text-center relative overflow-hidden print:bg-none print:text-black print:p-4 print:border-b print:border-black">
                        <div className="absolute top-0 left-0 w-full h-full opacity-10 bg-[radial-gradient(circle,_white_1px,_transparent_1px)] bg-[length:12px_12px] print:hidden"></div>
                        <h1 className="text-xl font-bold tracking-widest uppercase mb-1 opacity-90">{ticket.theatre}</h1>
                        <p className="text-sm font-medium opacity-75">{ticket.screen}</p>
                    </div>

                    {/* Body */}
                    <div className="p-8 space-y-6 print:p-2 print:space-y-4">
                        <div className="text-center">
                            <h2 className="text-2xl font-black text-white mb-2 leading-tight print:text-black">{ticket.movie}</h2>
                            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 border border-white/10 text-xs font-bold text-gray-300 print:bg-transparent print:border-black print:text-black">
                                <span>📅 {ticket.date}</span>
                                <span className="w-1 h-1 rounded-full bg-gray-500"></span>
                                <span>⏰ {ticket.time}</span>
                            </div>
                        </div>

                        <div className="border-t border-b border-dashed border-white/10 py-6 space-y-4 print:border-black print:py-4">
                            <div className="flex justify-between items-start">
                                <span className="text-xs font-bold text-gray-400 uppercase tracking-wider print:text-black">Seats</span>
                                <div className="text-right">
                                    <div className="flex flex-wrap justify-end gap-2">
                                        {ticket.seatDetails.map((seat, i) => (
                                            <div key={i} className="group/tooltip relative cursor-default">
                                                <span className="bg-emerald-500/20 text-emerald-300 px-2 py-1 rounded text-sm font-bold border border-emerald-500/30 print:bg-transparent print:text-black print:border-black">
                                                    {seat.id}
                                                </span>
                                                {/* Tooltip */}
                                                <div className="absolute bottom-full mb-2 right-0 w-32 bg-gray-900 text-white text-[10px] p-2 rounded shadow-lg opacity-0 group-hover/tooltip:opacity-100 transition-opacity pointer-events-none print:hidden">
                                                    <p>Category: {seat.category}</p>
                                                    <p>Rs {seat.price}</p>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                    <p className="text-[10px] text-gray-500 mt-1 print:text-black">{ticket.seatDetails.length} Ticket(s)</p>
                                </div>
                            </div>

                            <div className="flex justify-between items-center">
                                <span className="text-xs font-bold text-gray-400 uppercase tracking-wider print:text-black">Total Paid</span>
                                <span className="font-bold text-xl text-emerald-400 print:text-black">Rs {ticket.price}</span>
                            </div>

                            <div className="flex justify-between items-center">
                                <span className="text-xs font-bold text-gray-400 uppercase tracking-wider print:text-black">Ticket ID</span>
                                <span className="font-mono text-xs text-gray-300 print:text-black">{ticket.id}</span>
                            </div>
                        </div>

                        <div className="flex flex-col items-center gap-2">
                            <div className="bg-white p-2 rounded-xl print:rounded-none">
                                <QRCodeSVG value={qrData} size={120} className="sm:w-[140px] sm:h-[140px]" level="M" />
                            </div>
                            <p className="text-[9px] text-gray-500 uppercase tracking-widest mt-2 print:text-black">Scan at Entry</p>
                        </div>
                    </div>

                    {/* Footer */}
                    <div className="bg-black/20 p-4 text-center backdrop-blur-md border-t border-white/5 print:hidden">
                        <p className="text-[10px] text-gray-500">Purchased on {ticket.date} at {ticket.purchaseTime}</p>
                        <div className="flex justify-center gap-4 mt-4">
                            <button onClick={() => window.print()} className="flex items-center gap-2 px-4 py-2 bg-white text-black rounded-lg text-xs font-bold hover:bg-gray-200 transition-colors">
                                🖨️ Print
                            </button>
                            <button onClick={handleDownloadPDF} className="flex items-center gap-2 px-4 py-2 bg-emerald-500 text-white rounded-lg text-xs font-bold hover:bg-emerald-400 transition-colors shadow-lg shadow-emerald-500/20">
                                📄 PDF
                            </button>
                            <button onClick={() => navigate('/')} className="flex items-center gap-2 px-4 py-2 border border-white/10 text-white rounded-lg text-xs font-bold hover:bg-white/5 transition-colors">
                                🏠 Home
                            </button>
                        </div>
                    </div>

                    {/* Print Footer */}
                    <div className="hidden print:block text-center mt-4 border-t border-black pt-2">
                        <p className="text-[10px] font-bold">Thank you for choosing {ticket.theatre}!</p>
                        <p className="text-[8px]">Powered by PickMyShow</p>
                    </div>
                </div>
            </motion.div>
        </div>
    );
};

export default TicketPage;
