import React from 'react';
import { Link } from 'react-router-dom';

const Footer = () => {
    return (
        <footer className="relative py-24 px-6 mt-16 group">
            {/* Real Background Layer */}
            <div className="absolute inset-0 bg-emerald-600 rounded-t-[60px] shadow-[0_-20px_50px_rgba(5,150,105,0.3)]"></div>

            {/* Glassmorphism Shine layer */}
            <div className="absolute inset-0 bg-gradient-to-br from-white/20 via-transparent to-black/10 backdrop-blur-3xl rounded-t-[60px] border-t border-white/40"></div>

            {/* Elegant Top Border Glow */}
            <div className="absolute top-0 left-1/4 right-1/4 h-px bg-gradient-to-r from-transparent via-white/70 to-transparent z-20"></div>

            <div className="max-w-7xl mx-auto relative z-10">
                <div className="flex flex-col md:flex-row justify-between items-center gap-12 border-b border-white/20 pb-16">
                    <div className="flex flex-col items-center md:items-start gap-4">
                        <div className="flex items-center gap-4">
                            <img
                                src="/assets/logos/logo5.jpg"
                                alt="Pick My Show"
                                className="h-14 w-14 rounded-2xl object-cover shadow-2xl border border-white/20"
                            />
                            <span className="font-black text-4xl tracking-tighter text-white drop-shadow-lg">
                                Pick My Show
                            </span>
                        </div>
                        <p className="text-white text-base font-bold max-w-xs text-center md:text-left leading-relaxed drop-shadow-md">
                            Sri Lanka's most advanced and premium movie ticketing platform.
                            Experience cinema like never before.
                        </p>
                    </div>

                    <nav className="flex flex-wrap justify-center gap-12">
                        <Link to="/" className="text-sm font-black text-white hover:text-emerald-100 transition-all hover:scale-110 drop-shadow-md underline decoration-white/0 hover:decoration-white underline-offset-8">Home</Link>
                        <a href="/#movies" className="text-sm font-black text-white hover:text-emerald-100 transition-all hover:scale-110 drop-shadow-md underline decoration-white/0 hover:decoration-white underline-offset-8">Movies</a>
                        <a href="/#theatres" className="text-sm font-black text-white hover:text-emerald-100 transition-all hover:scale-110 drop-shadow-md underline decoration-white/0 hover:decoration-white underline-offset-8">Theatres</a>
                        <a href="/#upcoming" className="text-sm font-black text-white hover:text-emerald-100 transition-all hover:scale-110 drop-shadow-md underline decoration-white/0 hover:decoration-white underline-offset-8">Upcoming</a>
                    </nav>

                    <div className="flex gap-6">
                        <span className="w-16 h-16 rounded-2xl bg-white/20 border border-white/30 flex items-center justify-center text-white hover:bg-white hover:text-emerald-700 transition-all cursor-pointer shadow-2xl backdrop-blur-md font-black">FB</span>
                        <span className="w-16 h-16 rounded-2xl bg-white/20 border border-white/30 flex items-center justify-center text-white hover:bg-white hover:text-emerald-700 transition-all cursor-pointer shadow-2xl backdrop-blur-md font-black">IG</span>
                    </div>
                </div>

                <div className="pt-12 flex flex-col md:flex-row justify-between items-center gap-8 text-center md:text-left">
                    <p className="text-white text-sm font-bold tracking-wide drop-shadow-md">
                        © 2026 <span className="text-white font-black">Pick My Show</span>. All rights reserved.
                    </p>
                    <div className="flex flex-wrap justify-center gap-12">
                        <Link to="/#about" className="text-xs font-black text-white uppercase tracking-[0.2em] hover:text-emerald-100 transition-colors drop-shadow-md">About Us</Link>
                        <Link to="/privacy-policy" className="text-xs font-black text-white uppercase tracking-[0.2em] hover:text-emerald-100 transition-colors drop-shadow-md">Privacy Policy</Link>
                        <Link to="/terms-of-service" className="text-xs font-black text-white uppercase tracking-[0.2em] hover:text-emerald-100 transition-colors drop-shadow-md">Terms of Service</Link>
                    </div>
                </div>
            </div>
        </footer>
    );
};



export default Footer;
