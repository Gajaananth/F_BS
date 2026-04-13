import React, { useState, useEffect } from 'react';
import { motion, useScroll, useTransform, AnimatePresence } from 'framer-motion';
import QuickSearchBar from './QuickSearchBar';

// Asset Imports
import scifiPoster from '../assets/hero-posters/scifi.png';
import cyberpunkPoster from '../assets/hero-posters/cyberpunk.png';
import fantasyPoster from '../assets/hero-posters/fantasy.png';
import thrillerPoster from '../assets/hero-posters/thriller.png';

const HeroSection = () => {
    const [isMobile, setIsMobile] = useState(false);

    // Responsive Detection
    useEffect(() => {
        const checkMobile = () => setIsMobile(window.innerWidth < 768);
        checkMobile();
        window.addEventListener('resize', checkMobile);
        return () => window.removeEventListener('resize', checkMobile);
    }, []);

    const posters = [
        {
            src: scifiPoster,
            initial: { x: -50, y: 50, rotate: -15, opacity: 0 },
            animate: { x: isMobile ? -140 : -280, y: isMobile ? 60 : 40, rotate: -6, opacity: 0.6 },
            drift: { y: isMobile ? [60, 75, 60] : [40, 60, 40], rotate: [-6, -4, -6] },
            duration: 22,
            zIndex: 1,
            hideOnMobile: false
        },
        {
            src: cyberpunkPoster,
            initial: { x: 50, y: 100, rotate: 15, opacity: 0 },
            animate: { x: isMobile ? 120 : 260, y: isMobile ? -120 : -80, rotate: 4, opacity: 0.5 },
            drift: { y: isMobile ? [-120, -135, -120] : [-80, -100, -80], rotate: [4, 6, 4] },
            duration: 28,
            zIndex: 2,
            hideOnMobile: false
        },
        {
            src: fantasyPoster,
            initial: { x: -80, y: -50, rotate: -10, opacity: 0 },
            animate: { x: isMobile ? -160 : -320, y: isMobile ? -180 : -180, rotate: -3, opacity: 0.4 },
            drift: { y: [-180, -160, -180], rotate: [-3, -1, -3] },
            duration: 25,
            zIndex: 0,
            hideOnMobile: true
        },
        {
            src: thrillerPoster,
            initial: { x: 80, y: 30, rotate: 12, opacity: 0 },
            animate: { x: isMobile ? 180 : 340, y: isMobile ? 120 : 120, rotate: 5, opacity: 0.5 },
            drift: { y: [120, 140, 120], rotate: [5, 7, 5] },
            duration: 30,
            zIndex: 1,
            hideOnMobile: true
        }
    ];

    return (
        <section className="relative w-full min-h-[700px] md:min-h-[850px] bg-[#020617] flex flex-col items-center justify-center pt-24 md:pt-32 pb-16 md:pb-24 overflow-hidden">

            {/* Base Cinematic Background */}
            <div className="absolute inset-0 bg-gradient-to-b from-transparent via-[#020617]/40 to-[#020617] z-0"></div>

            {/* Floating Poster Stack */}
            <div className="absolute inset-0 flex items-center justify-center pointer-events-none overflow-hidden h-[120%] -top-[10%]">
                <AnimatePresence>
                    {posters.map((poster, index) => (
                        (!isMobile || !poster.hideOnMobile) && (
                            <motion.div
                                key={index}
                                initial={poster.initial}
                                animate={{
                                    ...poster.animate,
                                    ...poster.drift
                                }}
                                transition={{
                                    x: { duration: 1.2, ease: "easeOut", delay: index * 0.15 },
                                    y: { duration: poster.duration, repeat: Infinity, ease: "easeInOut" },
                                    rotate: { duration: poster.duration * 0.8, repeat: Infinity, ease: "easeInOut" },
                                    opacity: { duration: 1.5, delay: index * 0.15 }
                                }}
                                className="absolute w-[180px] md:w-[320px] aspect-[2/3] rounded-2xl overflow-hidden shadow-[0_20px_50px_rgba(0,0,0,0.5)] border border-white/5"
                                style={{
                                    zIndex: poster.zIndex,
                                    filter: isMobile ? 'blur(1.5px) contrast(1.1) brightness(0.7)' : 'blur(1px) contrast(1.1) brightness(0.8)',
                                    backgroundImage: 'linear-gradient(rgba(0,0,0,0.2), rgba(0,0,0,0.2))'
                                }}
                            >
                                <img
                                    src={poster.src}
                                    alt="Cinema Theme"
                                    className="w-full h-full object-cover"
                                />
                            </motion.div>
                        )
                    ))}
                </AnimatePresence>
            </div>

            {/* Glassmorphism Overlay */}
            <div className="absolute inset-x-0 top-1/2 -translate-y-1/2 h-[450px] md:h-[600px] z-10 pointer-events-none">
                <div className="absolute inset-0 bg-[#020617]/40 backdrop-blur-[6px] md:backdrop-blur-[7px] border-y border-white/5 opacity-90 md:opacity-80"></div>
            </div>

            {/* Hero Content */}
            <div className="relative z-20 w-full max-w-7xl mx-auto px-4 md:px-6 flex flex-col items-center text-center">

                <motion.div
                    initial={{ opacity: 0, y: isMobile ? 20 : 40 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.8, ease: "easeOut" }}
                    className="space-y-6 md:space-y-8"
                >
                    <div className="inline-flex items-center gap-2 px-3 py-1.5 md:px-4 md:py-2 rounded-full bg-white/5 border border-white/10 backdrop-blur-md mb-2 md:mb-4 group cursor-default">
                        <span className="w-1.5 h-1.5 md:w-2 md:h-2 rounded-full bg-primary animate-pulse"></span>
                        <span className="text-[10px] md:text-xs font-bold text-gray-400 uppercase tracking-[0.2em]">Premium Cinema Booking</span>
                    </div>

                    <h1 className="text-4xl sm:text-6xl md:text-8xl lg:text-[100px] font-black text-white leading-[1.1] md:leading-[0.9] tracking-tighter">
                        Book Your <br />
                        <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary via-emerald-400 to-teal-400 drop-shadow-[0_10px_30px_rgba(5,150,105,0.3)]">
                            Perfect Moment
                        </span>
                    </h1>

                    <p className="text-base md:text-2xl text-gray-400 max-w-2xl mx-auto leading-relaxed font-semibold px-4">
                        Experience magic in ultra-high definition. <br className="hidden md:block" />
                        Find the best seats in premium theaters.
                    </p>
                </motion.div>

                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.6, delay: 0.4, ease: "easeOut" }}
                    className="w-full max-w-4xl mt-10 md:mt-16"
                >
                    <div className="relative p-1.5 md:p-2 rounded-[28px] md:rounded-[32px] bg-white/5 backdrop-blur-xl border border-white/10 shadow-2xl">
                        <QuickSearchBar />
                    </div>

                    <div className="mt-6 md:mt-8 flex flex-wrap justify-center gap-4 md:gap-16 opacity-30 px-4">
                        {['4K UHD', 'Dolby Atmos', 'VIP Lounges', 'Instant Booking'].map((feat) => (
                            <span key={feat} className="text-[9px] md:text-xs font-black text-white uppercase tracking-widest">{feat}</span>
                        ))}
                    </div>
                </motion.div>
            </div>

            {/* Decorative Edge Glow */}
            <div className="absolute top-0 left-1/4 w-[300px] md:w-[600px] h-[300px] md:h-[600px] bg-primary/20 rounded-full blur-[100px] md:blur-[160px] -translate-y-1/2 pointer-events-none opacity-40"></div>
            <div className="absolute bottom-0 right-1/4 w-[300px] md:w-[600px] h-[300px] md:h-[600px] bg-teal-500/10 rounded-full blur-[100px] md:blur-[160px] translate-y-1/2 pointer-events-none opacity-30"></div>

        </section>
    );
};

export default HeroSection;
