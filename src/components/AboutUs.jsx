import React from 'react';
import { motion } from 'framer-motion';

const AboutUs = () => {
    return (
        <section id="about" className="py-24 bg-white relative overflow-hidden">
            {/* Subtle background elements */}
            <div className="absolute top-0 right-0 w-1/3 h-full bg-gray-50/50 skew-x-[-12deg] translate-x-1/2 -z-0"></div>

            <div className="max-w-7xl mx-auto px-6 relative z-10">
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
                    <motion.div
                        initial={{ opacity: 0, x: -30 }}
                        whileInView={{ opacity: 1, x: 0 }}
                        viewport={{ once: true }}
                        transition={{ duration: 0.8 }}
                    >
                        <span className="text-primary font-black uppercase tracking-[0.3em] text-sm mb-6 block">Our Story</span>
                        <h2 className="text-4xl md:text-5xl font-black text-gray-900 mb-8 leading-tight">
                            Experience Cinema <br />
                            <span className="text-gray-400">Like Never Before</span>
                        </h2>

                        <div className="space-y-6 text-gray-600 text-lg leading-relaxed">
                            <p>
                                <span className="text-primary font-bold">Pick My Show</span> is Sri Lanka's most advanced and premium movie ticket booking platform.
                                We bring theatres and audiences closer with a seamless, secure, and user-friendly booking experience.
                            </p>
                            <p>
                                Our platform allows easy online ticketing, instant seat selection, and trusted cash and online payment options.
                                We are committed to revolutionizing how you experience movies, making every step from selection to screening effortless.
                            </p>
                            <p className="font-medium text-gray-900">
                                Partner with us to expand your theatre's reach and offer a convenient booking experience for your customers.
                            </p>
                        </div>

                        <div className="mt-12 flex flex-wrap gap-8">
                            <div className="flex flex-col">
                                <span className="text-4xl font-black text-primary">100%</span>
                                <span className="text-xs font-bold text-gray-400 uppercase tracking-widest mt-1">Secure Payments</span>
                            </div>
                            <div className="w-px h-12 bg-gray-100 hidden sm:block"></div>
                            <div className="flex flex-col">
                                <span className="text-4xl font-black text-primary">24/7</span>
                                <span className="text-xs font-bold text-gray-400 uppercase tracking-widest mt-1">Instant Booking</span>
                            </div>
                            <div className="w-px h-12 bg-gray-100 hidden sm:block"></div>
                            <div className="flex flex-col">
                                <span className="text-4xl font-black text-primary">SL</span>
                                <span className="text-xs font-bold text-gray-400 uppercase tracking-widest mt-1">Local Support</span>
                            </div>
                        </div>
                    </motion.div>

                    <motion.div
                        initial={{ opacity: 0, scale: 0.9 }}
                        whileInView={{ opacity: 1, scale: 1 }}
                        viewport={{ once: true }}
                        transition={{ duration: 0.8 }}
                        className="relative"
                    >
                        <div className="relative z-10 rounded-[40px] overflow-hidden shadow-2xl shadow-gray-200">
                            <div className="aspect-[4/5] bg-gray-50 flex items-center justify-center transition-all duration-700">
                                <img
                                    src="/assets/logos/logo5.jpg"
                                    alt="Pick My Show"
                                    className="w-full h-full object-cover"
                                />
                            </div>
                        </div>
                        {/* Decorative elements */}
                        <div className="absolute -bottom-10 -left-10 w-40 h-40 bg-primary/10 rounded-full blur-3xl -z-10"></div>
                        <div className="absolute -top-10 -right-10 w-40 h-40 bg-emerald-100 rounded-full blur-3xl -z-10"></div>
                        <div className="absolute top-1/2 right-0 w-24 h-24 border border-gray-100 rounded-full -translate-y-1/2 translate-x-1/2"></div>
                    </motion.div>
                </div>
            </div>
        </section>
    );
};

export default AboutUs;
