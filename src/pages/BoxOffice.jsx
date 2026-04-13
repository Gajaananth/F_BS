import React, { useState, useEffect } from 'react';
import DashboardLayout from '../components/DashboardLayout';
import api from '../services/api';
import { ShoppingCart, User, Ticket, CheckCircle, CreditCard, Search } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

const BoxOffice = () => {
    const [movies, setMovies] = useState([]);
    const [selectedMovie, setSelectedMovie] = useState(null);
    const [shows, setShows] = useState([]);
    const [selectedShow, setSelectedShow] = useState(null);
    const [selectedSeats, setSelectedSeats] = useState([]);
    const [customer, setCustomer] = useState({ name: '', nic: '', email: '', phone: '' });
    const [loading, setLoading] = useState(false);
    const [success, setSuccess] = useState(null);
    const navigate = useNavigate();

    useEffect(() => {
        const fetchMovies = async () => {
            const res = await api.get('/movies');
            setMovies(res.data.movies || []);
        };
        fetchMovies();
    }, []);

    const fetchShows = async (movieId) => {
        setLoading(true);
        try {
            const res = await api.get(`/shows/movie/${movieId}`);
            setShows(res.data.shows || []);
            setSelectedShow(null);
        } finally {
            setLoading(false);
        }
    };

    const handleBooking = async () => {
        if (!selectedShow || selectedSeats.length === 0 || !customer.nic) {
            alert("Please select a show, seats, and enter customer NIC.");
            return;
        }

        setLoading(true);
        try {
            const res = await api.post('/bookings/box-office', {
                showId: selectedShow.id,
                screenId: selectedShow.screenId,
                showTime: selectedShow.startTime,
                showDate: selectedShow.showDate,
                selectedSeats: selectedSeats.map(s => ({ id: s.id, row: s.rowLabel, number: s.seatNumber })),
                customerName: customer.name || 'Walk-in Customer',
                customerNic: customer.nic,
                customerEmail: customer.email,
                customerPhone: customer.phone,
                movieTitle: selectedMovie.title
            });

            setSuccess(res.data.booking);
        } catch (err) {
            alert(err.response?.data?.message || "Booking failed");
        } finally {
            setLoading(false);
        }
    };

    if (success) {
        return (
            <DashboardLayout title="Ticket Issued">
                <div className="max-w-md mx-auto bg-white p-8 rounded-3xl border border-emerald-100 shadow-xl text-center">
                    <CheckCircle className="w-16 h-16 text-emerald-500 mx-auto mb-4" />
                    <h2 className="text-2xl font-black text-gray-900 mb-2">SUCCESSFUL!</h2>
                    <p className="text-gray-500 mb-6 font-medium">Ticket ID: <span className="text-emerald-600 font-bold">{success.ticketId}</span></p>
                    
                    <div className="flex gap-4">
                        <button 
                            onClick={() => window.open(`/ticket?bookingId=${success.id}`, '_blank')}
                            className="flex-1 py-3 bg-gray-900 text-white rounded-xl font-bold flex items-center justify-center gap-2"
                        >
                            <Ticket className="w-4 h-4" /> View Ticket
                        </button>
                        <button 
                            onClick={() => window.location.reload()}
                            className="flex-1 py-3 bg-emerald-500 text-white rounded-xl font-bold"
                        >
                            New Booking
                        </button>
                    </div>
                </div>
            </DashboardLayout>
        );
    }

    return (
        <DashboardLayout title="Box Office (Cash Sales)">
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                
                {/* Step 1: Movie & Show Selection */}
                <div className="lg:col-span-2 space-y-6">
                    <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
                        <h3 className="text-sm font-bold text-gray-400 uppercase tracking-widest mb-4 flex items-center gap-2">
                            <Search className="w-4 h-4" /> 1. Select Movie & Show
                        </h3>
                        
                        <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 mb-6">
                            {movies.map(movie => (
                                <button 
                                    key={movie.id}
                                    onClick={() => { setSelectedMovie(movie); fetchShows(movie.id); }}
                                    className={`p-3 rounded-xl border-2 transition-all text-left ${
                                        selectedMovie?.id === movie.id 
                                        ? 'border-emerald-500 bg-emerald-50' 
                                        : 'border-gray-100 hover:border-gray-200'
                                    }`}
                                >
                                    <p className="font-bold text-gray-800 truncate text-sm">{movie.title}</p>
                                    <p className="text-[10px] text-gray-500 uppercase">{movie.genre}</p>
                                </button>
                            ))}
                        </div>

                        {selectedMovie && (
                            <div className="space-y-3">
                                <p className="text-xs font-bold text-gray-500">Available Shows:</p>
                                <div className="flex flex-wrap gap-2">
                                    {shows.map(show => (
                                        <button 
                                            key={show.id}
                                            onClick={() => setSelectedShow(show)}
                                            className={`px-4 py-2 rounded-lg text-sm font-bold transition-all ${
                                                selectedShow?.id === show.id 
                                                ? 'bg-gray-900 text-white' 
                                                : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                                            }`}
                                        >
                                            {show.startTime} | {new Date(show.showDate).toLocaleDateString()}
                                        </button>
                                    ))}
                                    {shows.length === 0 && !loading && <p className="text-xs text-rose-500 italic">No future shows scheduled for this movie.</p>}
                                </div>
                            </div>
                        )}
                    </div>

                    {/* Step 2: Customer Details */}
                    <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
                        <h3 className="text-sm font-bold text-gray-400 uppercase tracking-widest mb-4 flex items-center gap-2">
                            <User className="w-4 h-4" /> 2. Customer Information
                        </h3>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                            <input 
                                placeholder="Full Name (Optional)"
                                value={customer.name}
                                onChange={(e) => setCustomer({...customer, name: e.target.value})}
                                className="bg-gray-50 border border-gray-100 rounded-xl p-3 text-sm"
                            />
                            <input 
                                placeholder="NIC / Passport (Required)"
                                value={customer.nic}
                                onChange={(e) => setCustomer({...customer, nic: e.target.value})}
                                className="bg-gray-50 border border-emerald-100 rounded-xl p-3 text-sm focus:ring-2 focus:ring-emerald-500 outline-none"
                            />
                            <input 
                                placeholder="Email (for E-Ticket)"
                                value={customer.email}
                                onChange={(e) => setCustomer({...customer, email: e.target.value})}
                                className="bg-gray-50 border border-gray-100 rounded-xl p-3 text-sm"
                            />
                            <input 
                                placeholder="Phone (for SMS)"
                                value={customer.phone}
                                onChange={(e) => setCustomer({...customer, phone: e.target.value})}
                                className="bg-gray-50 border border-gray-100 rounded-xl p-3 text-sm"
                            />
                        </div>
                    </div>
                </div>

                {/* Sidebar: Summary & Action */}
                <div className="space-y-6">
                    <div className="bg-gray-900 text-white p-6 rounded-3xl shadow-xl shadow-gray-200/50">
                        <h3 className="text-sm font-bold text-emerald-400 uppercase tracking-widest mb-6 flex items-center gap-2">
                            <ShoppingCart className="w-4 h-4" /> Summary
                        </h3>
                        
                        <div className="space-y-4 mb-8">
                            <div className="flex justify-between border-b border-white/10 pb-2">
                                <span className="text-white/60 text-xs">Movie</span>
                                <span className="text-xs font-bold">{selectedMovie?.title || '-'}</span>
                            </div>
                            <div className="flex justify-between border-b border-white/10 pb-2">
                                <span className="text-white/60 text-xs">Show</span>
                                <span className="text-xs font-bold">{selectedShow?.startTime || '-'}</span>
                            </div>
                            <div className="flex justify-between border-b border-white/10 pb-2">
                                <span className="text-white/60 text-xs">Payment</span>
                                <span className="text-xs font-bold flex items-center gap-1"><CreditCard className="w-3 h-3"/> CASH</span>
                            </div>
                        </div>

                        <button 
                            disabled={loading || !selectedShow || !customer.nic}
                            onClick={handleBooking}
                            className="w-full py-4 bg-emerald-500 hover:bg-emerald-400 disabled:opacity-50 disabled:hover:bg-emerald-500 text-white rounded-2xl font-black text-sm tracking-widest uppercase transition-all shadow-lg shadow-emerald-500/30"
                        >
                            {loading ? 'Processing...' : 'Issue Ticket'}
                        </button>
                    </div>

                    <div className="p-4 bg-amber-50 rounded-2xl border border-amber-100 text-amber-800 text-[10px] leading-relaxed">
                        ⚠️ <strong>Important:</strong> Box office bookings are confirmed immediately. Ensure cash has been received before issuing the ticket.
                    </div>
                </div>
            </div>
        </DashboardLayout>
    );
};

export default BoxOffice;
