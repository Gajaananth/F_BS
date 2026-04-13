import React from 'react';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import { motion } from 'framer-motion';

const PrivacyPolicy = () => {
    return (
        <div className="min-h-screen flex flex-col bg-gray-50">
            <Navbar />
            <main className="flex-1 pt-32 pb-20 px-6">
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="max-w-4xl mx-auto bg-white rounded-[40px] p-8 md:p-16 shadow-xl shadow-gray-200/50"
                >
                    <h1 className="text-4xl font-black text-gray-900 mb-8">Privacy Policy</h1>
                    <div className="prose prose-lg text-gray-600 max-w-none space-y-6 leading-relaxed">
                        <p className="font-medium text-gray-900 text-xl">
                            Pick My Show is committed to protecting your personal information.
                        </p>
                        <p>
                            We collect only necessary data to process bookings, send notifications, and improve your experience. This includes information such as your name, email address, and mobile number.
                        </p>
                        <p>
                            We do not share your information with third parties without consent, except as required by law or to provide our services (e.g., sharing your booking details with the respective theatre).
                        </p>
                        <p>
                            Payment data is securely handled via trusted payment gateways. We do not store your credit card or sensitive payment information on our servers.
                        </p>
                        <p>
                            You may request deletion of your personal data anytime by contacting our support team. We also use cookies to enhance your browsing experience and analyze site traffic.
                        </p>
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

export default PrivacyPolicy;
