import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

const TicketSelectionModal = ({ isOpen, onClose, onConfirm, movieTitle }) => {
    const [count, setCount] = useState(1);

    if (!isOpen) return null;

    const handleConfirm = () => {
        onConfirm(count);
    };

    return (
        <AnimatePresence>
            <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
                <motion.div
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.9 }}
                    className="bg-white rounded-3xl p-8 max-w-sm w-full shadow-2xl border border-white/20 relative overflow-hidden"
                >
                    {/* Decorative Blob */}
                    <div className="absolute top-0 left-0 w-32 h-32 bg-primary/10 rounded-full blur-2xl -translate-x-1/2 -translate-y-1/2"></div>

                    <h3 className="text-2xl font-bold text-gray-900 mb-2 relative z-10">How many tickets?</h3>
                    <p className="text-gray-500 mb-6 text-sm relative z-10">Select seats for <span className="font-bold text-gray-800">{movieTitle}</span></p>

                    <div className="flex items-center justify-center gap-6 mb-8 relative z-10">
                        <button
                            onClick={() => setCount(Math.max(1, count - 1))}
                            className="w-12 h-12 rounded-full bg-gray-100 flex items-center justify-center text-xl font-bold text-gray-600 hover:bg-gray-200 transition-colors"
                        >
                            -
                        </button>
                        <span className="text-4xl font-bold text-primary">{count}</span>
                        <button
                            onClick={() => setCount(Math.min(10, count + 1))}
                            className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center text-xl font-bold text-primary hover:bg-primary/20 transition-colors"
                        >
                            +
                        </button>
                    </div>

                    <div className="flex gap-3 relative z-10">
                        <button
                            onClick={onClose}
                            className="flex-1 py-3 rounded-xl font-bold text-gray-500 hover:bg-gray-50 transition-colors"
                        >
                            Cancel
                        </button>
                        <button
                            onClick={handleConfirm}
                            className="flex-1 py-3 rounded-xl font-bold bg-primary text-white hover:bg-primary-hover shadow-lg shadow-primary/30 transition-all"
                        >
                            Proceed
                        </button>
                    </div>
                </motion.div>
            </div>
        </AnimatePresence>
    );
};

export default TicketSelectionModal;
