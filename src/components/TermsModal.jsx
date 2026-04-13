import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

const TermsModal = ({ isOpen, onAccept, onCancel }) => {
    const [hasScrolledToBottom, setHasScrolledToBottom] = useState(false);
    const scrollRef = useRef(null);

    const handleScroll = () => {
        if (scrollRef.current) {
            const { scrollHeight, scrollTop } = scrollRef.current;
            const clientHeight = scrollRef.current.clientHeight;
            // Use a small buffer (5px) to account for rounding errors
            if (scrollHeight - scrollTop <= clientHeight + 5) {
                setHasScrolledToBottom(true);
            }
        }
    };

    useEffect(() => {
        if (isOpen) {
            const timer = setTimeout(() => {
                setHasScrolledToBottom(false);
            }, 0);
            // Check if content is already small enough to not scroll
            const scrollTimer = setTimeout(() => {
                if (scrollRef.current) {
                    const { scrollHeight, clientHeight } = scrollRef.current;
                    if (scrollHeight <= clientHeight) {
                        setHasScrolledToBottom(true);
                    }
                }
            }, 100);
            return () => {
                clearTimeout(timer);
                clearTimeout(scrollTimer);
            };
        }
    }, [isOpen]);

    if (!isOpen) return null;

    return (
        <AnimatePresence>
            <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
                <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="absolute inset-0 bg-gray-900/60 backdrop-blur-sm"
                    onClick={onCancel}
                />

                <motion.div
                    initial={{ y: '-100%' }}
                    animate={{ y: 0 }}
                    exit={{ y: '-100%' }}
                    transition={{ type: 'spring', damping: 25, stiffness: 200 }}
                    className="relative bg-white w-full max-w-2xl rounded-b-[40px] shadow-2xl overflow-hidden flex flex-col max-h-[95vh]"
                >
                    {/* Header */}
                    <div className="px-8 py-6 border-b border-gray-100 flex justify-between items-center shrink-0">
                        <div>
                            <h2 className="text-2xl font-black text-gray-900">Terms & Conditions</h2>
                            <p className="text-gray-500 text-sm">Please read carefully before booking.</p>
                        </div>
                        <button onClick={onCancel} className="text-gray-400 hover:text-gray-600 text-2xl">&times;</button>
                    </div>

                    {/* Content */}
                    <div
                        ref={scrollRef}
                        onScroll={handleScroll}
                        className="flex-1 overflow-y-auto p-8 space-y-6 text-gray-600 leading-relaxed custom-scrollbar"
                    >
                        <section className="space-y-3">
                            <h3 className="font-bold text-gray-900">1. Booking Restrictions</h3>
                            <p>Each user is limited to a maximum of 10 tickets per booking session to ensure fair access for all cinema-goers.</p>
                        </section>

                        <section className="space-y-3 p-4 bg-red-50 border border-red-100 rounded-2xl">
                            <h3 className="font-bold text-red-600 flex items-center gap-2">
                                ⚠️ CRITICAL WARNING
                            </h3>
                            <p className="text-red-700 font-bold">
                                NEVER share your QR Code or Ticket ID with anyone. This information confirms your entrance. Unauthorized sharing may lead to ticket cancellation or theft.
                            </p>
                        </section>

                        <section className="space-y-3">
                            <h3 className="font-bold text-gray-900">2. Age Policy</h3>
                            <ul className="list-disc pl-5 space-y-2">
                                <li>Children aged 3 and above must have a valid ticket.</li>
                                <li>Movies rated <b>A (Adults Only)</b> are strictly restricted to viewers aged 18 and above. Identification (NIC/Passport) will be verified at the premises.</li>
                            </ul>
                        </section>

                        <section className="space-y-3">
                            <h3 className="font-bold text-gray-900">3. NIC Requirement</h3>
                            <p>If you are booking for another individual, you <b>must</b> provide their valid National Identity Card (NIC) number. Tickets are non-transferable once issued.</p>
                        </section>

                        <section className="space-y-3">
                            <h3 className="font-bold text-gray-900">4. Refund & Cancellation</h3>
                            <p>Cancellations and refunds are subject to the theatre operator's policy. Convenience fees are non-refundable in most cases.</p>
                        </section>

                        <div className="pt-4 text-center">
                            <p className="text-xs text-gray-400 font-medium uppercase tracking-widest">Keep scrolling to accept</p>
                        </div>
                    </div>

                    {/* Footer */}
                    <div className="px-8 py-6 bg-gray-50 border-t border-gray-100 flex flex-col sm:flex-row gap-4 shrink-0">
                        <button
                            onClick={onCancel}
                            className="flex-1 px-6 py-3 rounded-xl font-bold text-gray-500 hover:bg-gray-100 transition-colors"
                        >
                            Decline
                        </button>
                        <button
                            disabled={!hasScrolledToBottom}
                            onClick={onAccept}
                            className={`flex-1 px-6 py-3 rounded-xl font-bold transition-all shadow-lg
                                ${hasScrolledToBottom
                                    ? 'bg-primary text-white shadow-primary/20 hover:scale-[1.02]'
                                    : 'bg-gray-200 text-gray-400 cursor-not-allowed shadow-none'}`}
                        >
                            {hasScrolledToBottom ? 'Accept & Continue' : 'Read Full Terms'}
                        </button>
                    </div>
                </motion.div>
            </div>
        </AnimatePresence>
    );
};

export default TermsModal;
