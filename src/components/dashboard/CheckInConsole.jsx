import { Html5QrcodeScanner } from 'html5-qrcode';
import React, { useEffect, useState, useCallback } from 'react';
import api from '../../services/api';

const CheckInConsole = () => {
    const [ticketId, setTicketId] = useState('');
    const [status, setStatus] = useState(null);
    const [result, setResult] = useState(null);

    const verifyTicket = useCallback(async (id) => {
        setStatus('loading');
        setResult(null);
        try {
            const res = await api.post('/bookings/checkin', { ticketId: id });
            setStatus('success');
            setResult(res.data);
            new Audio('https://codeskulptor-demos.commondatastorage.googleapis.com/GalaxyInvaders/alien_shoot.wav').play().catch(e => { }); // Beep
        } catch (error) {
            setStatus('error');
            setResult(error.response?.data?.message || 'Check-in failed');
        }
    }, []);

    useEffect(() => {
        let scanner = null;
        try {
            scanner = new Html5QrcodeScanner(
                "reader",
                { fps: 10, qrbox: { width: 250, height: 250 } },
                false
            );

            const onScanSuccess = (decodedText) => {
                setTicketId(decodedText);
                // Auto-submit if needed, or let user click check-in
                // Attempt checkin directly? Let's just set ID and maybe call handleCheckIn if we can refactor.
                // For now, let's just populate. User can verify and click.
                // Or better: trigger check-in.
                // I'll populate and play a buzz/beep if possible? No, just populate.
                // Actually, user expects flow: Scan -> Success.
                // I can't call handleCheckIn easily unless it's extracted or I simulate submit.
                // I'll trigger the API call directly here or use a separate effect.
                verifyTicket(decodedText);
            };

            scanner.render(onScanSuccess, (err) => { /* ignore errors */ });
        } catch (e) {
            console.error("Scanner init error", e);
        }

        return () => {
            if (scanner) {
                scanner.clear().catch(e => console.error(e));
            }
        };
    }, [verifyTicket]);

    // Wrap existing handleCheckIn to use verifyTicket
    const onFormSubmit = (e) => {
        e.preventDefault();
        verifyTicket(ticketId);
    };

    return (
        <div className="max-w-xl mx-auto space-y-8">
            {/* Header */}
            <div className="text-center space-y-2">
                <h2 className="text-2xl font-black text-gray-900">Ticket Check-In</h2>
                <p className="text-gray-500">Scan QR code or enter ticket ID manually</p>
            </div>

            {/* Status Messages */}
            {status && (
                <div className={`p-4 rounded-2xl flex items-center gap-3 shadow-sm animate-in fade-in slide-in-from-top-2 ${status === 'success' ? 'bg-green-50 text-green-700 border border-green-100' :
                        status === 'error' ? 'bg-red-50 text-red-700 border border-red-100' : 'bg-gray-50'
                    }`}>
                    <div className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 ${status === 'success' ? 'bg-green-100' : 'bg-red-100'
                        }`}>
                        {status === 'success' ? '✓' : '✕'}
                    </div>
                    <div>
                        <p className="font-bold text-lg">{status === 'success' ? 'Access Granted' : 'Access Denied'}</p>
                        <p className="text-sm opacity-90">{typeof result === 'string' ? result : (result?.ticketId || 'Verification Failed')}</p>
                        {status === 'success' && result?.seats && (
                            <p className="text-xs font-bold mt-1 uppercase tracking-wider">
                                Seats: {result.seats.map(s => `${s.row}${s.number}`).join(', ')}
                            </p>
                        )}
                    </div>
                </div>
            )}

            {/* Scanner Section */}
            <div className="bg-white p-6 rounded-3xl shadow-sm border border-gray-100 overflow-hidden">
                <div className="bg-black rounded-xl overflow-hidden relative">
                    <div id="reader" className="w-full h-full min-h-[300px]"></div>
                </div>
                <p className="text-center text-xs text-gray-400 mt-4 font-medium uppercase tracking-wider">Position QR Code within frame</p>
            </div>

            <div className="relative flex items-center py-2">
                <div className="grow border-t border-gray-200"></div>
                <span className="shrink-0 mx-4 text-gray-400 text-sm font-bold uppercase tracking-widest">Or enter manually</span>
                <div className="grow border-t border-gray-200"></div>
            </div>

            {/* Manual Input Section */}
            <form onSubmit={onFormSubmit} className="bg-white p-6 rounded-3xl shadow-sm border border-gray-100">
                <div className="space-y-4">
                    <div>
                        <label className="text-xs font-bold text-gray-500 uppercase block mb-2">Ticket ID</label>
                        <div className="flex gap-3">
                            <input
                                type="text"
                                value={ticketId}
                                onChange={(e) => setTicketId(e.target.value)}
                                placeholder="e.g. TICKET-123456"
                                className="w-full p-4 bg-gray-50 border border-transparent rounded-2xl focus:bg-white focus:ring-2 focus:ring-primary/20 outline-none font-mono text-lg transition-all text-center uppercase placeholder:normal-case"
                            />
                        </div>
                    </div>
                    <button
                        type="submit"
                        disabled={status === 'loading' || !ticketId}
                        className="w-full py-4 bg-gray-900 text-white font-bold rounded-2xl shadow-lg shadow-gray-900/20 hover:bg-black hover:scale-[1.02] active:scale-[0.98] transition-all disabled:opacity-50 disabled:hover:scale-100"
                    >
                        {status === 'loading' ? 'Verifying...' : 'Check In Ticket'}
                    </button>
                    <button
                        type="button"
                        onClick={() => { setStatus(null); setTicketId(''); setResult(null); }}
                        className="w-full py-2 text-sm text-gray-400 font-bold hover:text-gray-600"
                    >
                        Reset / Clear
                    </button>
                </div>
            </form>
        </div>
    );
};

export default CheckInConsole;
