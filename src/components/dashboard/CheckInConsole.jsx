import React, { useState } from 'react';
import api from '../../services/api';

const CheckInConsole = () => {
    const [ticketId, setTicketId] = useState('');
    const [status, setStatus] = useState(null); // 'success', 'error', 'loading'
    const [result, setResult] = useState(null);

    const handleCheckIn = async (e) => {
        e.preventDefault();
        setStatus('loading');
        setResult(null);

        try {
            const res = await api.post('/checkin', { ticketId });
            setStatus('success');
            setResult(res.data);
        } catch (error) {
            setStatus('error');
            setResult(error.response?.data?.message || 'Check-in failed');
        }
    };

    return (
        <div className="max-w-2xl mx-auto py-10">
            <div className="text-center mb-10">
                <h2 className="text-3xl font-bold text-gray-800 mb-2">Ticket Check-In</h2>
                <p className="text-gray-500">Scan QR or enter Ticket ID manually to verify entry.</p>
            </div>

            <div className="bg-white p-8 rounded-3xl shadow-sm border border-gray-100">
                <form onSubmit={handleCheckIn} className="flex gap-4">
                    <input
                        type="text"
                        placeholder="Enter Ticket ID (e.g., TKT-12345)"
                        value={ticketId}
                        onChange={(e) => setTicketId(e.target.value)}
                        className="flex-1 bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 text-lg focus:ring-2 focus:ring-primary focus:border-transparent outline-none transition-all placeholder:text-gray-400"
                        required
                    />
                    <button
                        type="submit"
                        disabled={status === 'loading'}
                        className="btn-primary px-8 py-3 rounded-xl font-bold shadow-lg shadow-primary/20 disabled:opacity-50"
                    >
                        {status === 'loading' ? 'Verifying...' : 'Check In'}
                    </button>
                </form>

                {/* Result Display */}
                {status && (
                    <div className={`mt-8 p-6 rounded-2xl border-l-4 animate-fade-in ${status === 'success' ? 'bg-green-50 border-green-500 text-green-800' :
                            status === 'error' ? 'bg-red-50 border-red-500 text-red-800' : 'bg-gray-50'
                        }`}>
                        {status === 'success' ? (
                            <div className="flex items-center gap-4">
                                <div className="w-12 h-12 bg-green-100 text-green-600 rounded-full flex items-center justify-center text-2xl">✓</div>
                                <div>
                                    <h3 className="font-bold text-lg">Check-In Successful</h3>
                                    <p className="opacity-80 text-sm">Seats: {result.seats.map(s => `${s.row}${s.number}`).join(', ')}</p>
                                    <p className="text-xs text-gray-500 mt-1">ID: {result.ticketId}</p>
                                </div>
                            </div>
                        ) : status === 'error' ? (
                            <div className="flex items-center gap-4">
                                <div className="w-12 h-12 bg-red-100 text-red-600 rounded-full flex items-center justify-center text-2xl">✖</div>
                                <div>
                                    <h3 className="font-bold text-lg">Check-In Failed</h3>
                                    <p className="opacity-80">{result}</p>
                                </div>
                            </div>
                        ) : null}
                    </div>
                )}
            </div>

            {/* Recent Activity Mock */}
            <div className="mt-12">
                <h3 className="text-gray-400 font-bold text-xs uppercase tracking-wider mb-4">Recent Scans</h3>
                <div className="space-y-3">
                    {[1, 2, 3].map((_, i) => (
                        <div key={i} className="flex justify-between items-center p-4 bg-white/50 rounded-xl border border-gray-100 opacity-60">
                            <span className="text-gray-600 font-medium">TKT-8821{i}</span>
                            <span className="text-xs bg-green-100 text-green-700 px-2 py-1 rounded-full">Scanned 12m ago</span>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
};

export default CheckInConsole;
