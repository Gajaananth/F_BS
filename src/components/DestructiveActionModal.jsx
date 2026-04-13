import React, { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

const DestructiveActionModal = ({ isOpen, onClose, onConfirm, title, message, confirmText = "Yes, Delete It", requirePassword = true }) => {
    const [password, setPassword] = useState('');
    const audioContextRef = useRef(null);

    const playBeep = () => {
        try {
            if (!audioContextRef.current) {
                audioContextRef.current = new (window.AudioContext || window.webkitAudioContext)();
            }
            const ctx = audioContextRef.current;
            const osc = ctx.createOscillator();
            const gain = ctx.createGain();

            osc.type = 'sawtooth';
            osc.frequency.setValueAtTime(440, ctx.currentTime);
            osc.frequency.exponentialRampToValueAtTime(100, ctx.currentTime + 0.5);

            gain.gain.setValueAtTime(0.3, ctx.currentTime);
            gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.5);

            osc.connect(gain);
            gain.connect(ctx.destination);

            osc.start();
            osc.stop(ctx.currentTime + 0.5);
        } catch (e) {
            console.error("Audio playback failed", e);
        }
    };

    useEffect(() => {
        if (isOpen) {
            // Play 400Hz Beep
            try {
                const AudioContext = window.AudioContext || window.webkitAudioContext;
                if (AudioContext) {
                    const ctx = new AudioContext();
                    const osc = ctx.createOscillator();
                    const gain = ctx.createGain();

                    osc.type = 'sine';
                    osc.frequency.setValueAtTime(400, ctx.currentTime); // 400Hz
                    gain.gain.setValueAtTime(0.1, ctx.currentTime); // Low volume

                    osc.connect(gain);
                    gain.connect(ctx.destination);

                    osc.start();
                    osc.stop(ctx.currentTime + 0.3); // 300ms beep
                }
            } catch (e) {
                console.error("Audio error", e);
            }
            setPassword('');
        }
    }, [isOpen]);

    if (!isOpen) return null;

    const handleConfirm = () => {
        if (requirePassword && !password) {
            alert("Please enter your password to confirm.");
            return;
        }
        playBeep();
        onConfirm(password); // Pass password back to parent
    };

    return (
        <AnimatePresence>
            <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
                <motion.div
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.9 }}
                    className="bg-white rounded-2xl shadow-2xl max-w-md w-full overflow-hidden border-2 border-red-500"
                >
                    <div className="bg-red-500 p-4 flex items-center gap-3">
                        <div className="bg-white/20 p-2 rounded-full">
                            <span className="text-2xl">⚠️</span>
                        </div>
                        <h3 className="text-white text-xl font-bold uppercase tracking-wider">Security Check</h3>
                    </div>

                    <div className="p-8 text-center">
                        <h4 className="text-xl font-bold text-gray-900 mb-2">{title}</h4>
                        <p className="text-gray-600 mb-6">{message}</p>

                        {requirePassword && (
                            <div className="mb-6 text-left">
                                <label className="text-xs font-bold text-gray-500 uppercase tracking-wide mb-1 block">Password Verification</label>
                                <input
                                    type="password"
                                    autoFocus
                                    className="w-full p-3 border-2 border-red-100 rounded-xl focus:border-red-500 focus:ring-4 focus:ring-red-500/10 outline-none transition-all"
                                    placeholder="Enter your password"
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                />
                            </div>
                        )}

                        <div className="flex gap-4 justify-center">
                            <button
                                onClick={onClose}
                                className="px-6 py-3 bg-gray-100 text-gray-700 font-bold rounded-xl hover:bg-gray-200 transition-colors"
                            >
                                Cancel
                            </button>
                            <button
                                onClick={handleConfirm}
                                className="px-6 py-3 bg-red-600 text-white font-bold rounded-xl hover:bg-red-700 shadow-lg shadow-red-500/30 transition-all transform hover:scale-105"
                            >
                                {confirmText}
                            </button>
                        </div>
                    </div>
                </motion.div>
            </div>
        </AnimatePresence>
    );
};

export default DestructiveActionModal;
