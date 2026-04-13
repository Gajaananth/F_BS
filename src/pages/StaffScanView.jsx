import React, { useState, useEffect } from 'react';
import { Html5QrcodeScanner } from 'html5-qrcode';
import api from '../services/api';
import { Camera, CheckCircle, XCircle, LogOut, Gate } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

const StaffScanView = () => {
    const [scanResult, setScanResult] = useState(null);
    const [error, setError] = useState(null);
    const [loading, setLoading] = useState(false);
    const [gate, setGate] = useState('Main Gate');
    const navigate = useNavigate();

    useEffect(() => {
        const scanner = new Html5QrcodeScanner('reader', {
            qrbox: { width: 250, height: 250 },
            fps: 10,
        });

        scanner.render(onScanSuccess, onScanError);

        async function onScanSuccess(decodedText) {
            try {
                // Ignore if already loading
                if (loading) return;
                
                setLoading(true);
                setError(null);
                setScanResult(null);

                // Payload might be JSON or plain ID
                let ticketId = decodedText;
                try {
                    const parsed = JSON.parse(decodedText);
                    ticketId = parsed.id || parsed.ticketId || decodedText;
                } catch (e) {
                    // Not JSON, assume plain ID
                }

                const response = await api.post('/bookings/checkin', {
                    ticketId,
                    gate,
                    device: 'Staff Web Mobile'
                });

                setScanResult({
                    success: true,
                    message: response.data.message,
                    customer: response.data.customer,
                    seats: response.data.seats
                });
                
                // Beep or Vibrate?
                if (navigator.vibrate) navigator.vibrate(200);

            } catch (err) {
                setError(err.response?.data?.message || "Scan failed");
                if (navigator.vibrate) navigator.vibrate([100, 50, 100]);
            } finally {
                setLoading(false);
            }
        }

        function onScanError(err) {
            // Usually too frequent to show in UI
            // console.warn(err);
        }

        return () => {
            scanner.clear().catch(e => console.error("Scanner clear failed", e));
        };
    }, [gate]);

    const handleLogout = () => {
        localStorage.removeItem('token');
        navigate('/login');
    };

    return (
        <div className="min-h-screen bg-gray-900 text-white flex flex-col">
            {/* Header */}
            <div className="p-4 bg-gray-800 border-b border-gray-700 flex justify-between items-center shadow-lg">
                <div className="flex items-center gap-3">
                    <div className="p-2 bg-emerald-500 rounded-lg">
                        <Camera className="w-5 h-5 text-white" />
                    </div>
                    <div>
                        <h1 className="text-sm font-black tracking-tighter uppercase leading-none">PickMyShow</h1>
                        <p className="text-[10px] text-emerald-400 font-bold uppercase tracking-widest">Gate Manager</p>
                    </div>
                </div>
                <button onClick={handleLogout} className="p-2 text-gray-400 hover:text-white transition-colors">
                    <LogOut className="w-5 h-5" />
                </button>
            </div>

            {/* Content */}
            <div className="flex-1 p-6 flex flex-col gap-6 max-w-md mx-auto w-full">
                
                {/* Gate Selection */}
                <div className="bg-gray-800 p-4 rounded-2xl border border-gray-700 shadow-xl">
                    <label className="text-xs font-bold text-gray-500 uppercase flex items-center gap-2 mb-2">
                        <Gate className="w-3 h-3" /> Assigned Gate
                    </label>
                    <select 
                        value={gate}
                        onChange={(e) => setGate(e.target.value)}
                        className="w-full bg-gray-700 border border-gray-600 rounded-xl p-3 text-sm font-bold focus:ring-2 focus:ring-emerald-500 outline-none transition-all"
                    >
                        <option>Main Gate</option>
                        <option>Gate A</option>
                        <option>Gate B</option>
                        <option>VIP Entrance</option>
                    </select>
                </div>

                {/* Scanner Window */}
                <div className="relative aspect-square bg-black rounded-3xl overflow-hidden border-2 border-emerald-500/30 shadow-2xl shadow-emerald-500/5">
                    <div id="reader" className="w-full h-full"></div>
                    {loading && (
                        <div className="absolute inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center">
                            <div className="flex flex-col items-center gap-2">
                                <div className="w-8 h-8 border-4 border-emerald-500 border-t-transparent rounded-full animate-spin"></div>
                                <p className="text-xs font-bold text-emerald-400 uppercase tracking-widest">Verifying...</p>
                            </div>
                        </div>
                    )}
                </div>

                {/* Result Message */}
                {(scanResult || error) && (
                    <div className={`p-6 rounded-3xl border animate-in slide-in-from-bottom-4 fade-in duration-300 ${
                        scanResult ? 'bg-emerald-500/10 border-emerald-500/30' : 'bg-rose-500/10 border-rose-500/30'
                    }`}>
                        <div className="flex items-center gap-4">
                            {scanResult ? (
                                <CheckCircle className="w-10 h-10 text-emerald-500 flex-shrink-0" />
                            ) : (
                                <XCircle className="w-10 h-10 text-rose-500 flex-shrink-0" />
                            )}
                            <div>
                                <h3 className={`text-lg font-black ${scanResult ? 'text-emerald-400' : 'text-rose-400'}`}>
                                    {scanResult ? 'ACCESS GRANTED' : 'ACCESS DENIED'}
                                </h3>
                                <p className="text-sm text-gray-300 font-medium">
                                    {scanResult ? scanResult.message : error}
                                </p>
                            </div>
                        </div>

                        {scanResult && (
                            <div className="mt-4 pt-4 border-t border-emerald-500/20 space-y-2">
                                <div className="flex justify-between text-xs">
                                    <span className="text-gray-500 font-bold uppercase">Customer</span>
                                    <span className="font-bold">{scanResult.customer}</span>
                                </div>
                                <div className="flex justify-between text-xs">
                                    <span className="text-gray-500 font-bold uppercase">Seats</span>
                                    <span className="font-bold">{scanResult.seats?.map(s => `${s.row}${s.number}`).join(', ')}</span>
                                </div>
                            </div>
                        )}
                        
                        <button 
                            onClick={() => { setScanResult(null); setError(null); }}
                            className="w-full mt-4 py-3 bg-gray-700 hover:bg-gray-600 rounded-xl text-sm font-bold transition-colors"
                        >
                            Next Scan
                        </button>
                    </div>
                )}

                <div className="mt-auto text-center">
                    <p className="text-[10px] text-gray-500 uppercase tracking-[0.2em]">Live Validation System</p>
                </div>
            </div>
        </div>
    );
};

export default StaffScanView;
