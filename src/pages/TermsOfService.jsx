import React from 'react';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import { motion } from 'framer-motion';

const TermsOfService = () => {
    return (
        <div className="min-h-screen flex flex-col bg-gray-50">
            <Navbar />
            <main className="flex-1 pt-32 pb-20 px-6">
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="max-w-4xl mx-auto bg-white rounded-[40px] p-8 md:p-16 shadow-xl shadow-gray-200/50"
                >
                    <h1 className="text-4xl font-black text-gray-900 mb-8">Terms of Service</h1>
                    <div className="prose prose-lg text-gray-600 max-w-none space-y-8 leading-relaxed">
                        <section>
                            <h2 className="text-2xl font-black text-gray-900 mb-4">Acceptance of Terms</h2>
                            <p>
                                By using Pick My Show, you agree to our ticketing policies and general terms of service. Our platform serves as a bridge between movie theatres and audiences.
                            </p>
                        </section>

                        <section className="bg-gray-50 p-8 rounded-3xl border border-gray-100">
                            <h2 className="text-xl font-bold text-gray-900 mb-4">Ticketing Policies</h2>
                            <ul className="list-disc pl-6 space-y-3 font-medium">
                                <li>Tickets are non-transferable and single-use only.</li>
                                <li>Sharing QR codes or booking information is prohibited and may result in legal action or voiding of the ticket.</li>
                                <li>Patrons must comply with theatre rules and regulations at all times.</li>
                                <li>Our platform charges a small service fee per booking for maintenance and operational costs.</li>
                                <li>Refunds and cancellations are subject to theatre and platform policies.</li>
                            </ul>
                        </section>

                        <section>
                            <h2 className="text-2xl font-black text-gray-900 mb-4">User Conduct</h2>
                            <p>
                                Users are expected to provide accurate information during the booking process. Any attempt to manipulate the system, exploit vulnerabilities, or use automated bots for ticket purchasing is strictly prohibited.
                            </p>
                        </section>

                        <section>
                            <h2 className="text-2xl font-black text-gray-900 mb-4">Governing Law</h2>
                            <p>
                                All disputes and legal matters will be handled under Sri Lankan law. Pick My Show reserves the right to modify these terms at any time.
                            </p>
                        </section>

                        <div className="pt-8 border-t border-gray-100">
                            <p className="text-sm font-bold text-gray-400 uppercase tracking-widest">Last Updated: January 2026</p>
                        </div>
                    </div>
                </motion.div>
            </main>
            <Footer />
        </div>
    );
};

export default TermsOfService;
