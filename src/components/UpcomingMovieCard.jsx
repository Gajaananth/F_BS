import React, { useState } from 'react';
import { motion } from 'framer-motion';

const UpcomingMovieCard = ({ movie }) => {
    const [notified, setNotified] = useState(false);

    const handleNotify = (e) => {
        e.stopPropagation();
        e.preventDefault();
        setNotified(true);
        // Mock API call or just local state
        setTimeout(() => setNotified(false), 3000);
    };

    return (
        <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true }}
            whileHover={{ y: -8, scale: 1.02 }}
            className="relative group rounded-3xl overflow-hidden h-[400px] shadow-md hover:shadow-2xl hover:shadow-primary/10 transition-all duration-300 cursor-pointer"
        >
            {/* Poster Image - Lower Opacity initially */}
            <img
                src={movie.image}
                alt={movie.title}
                className="w-full h-full object-cover opacity-80 group-hover:opacity-100 transition-opacity duration-500 grayscale group-hover:grayscale-0"
            />

            {/* Release Date Badge */}
            <div className="absolute top-4 left-4 bg-black/60 backdrop-blur-md px-3 py-1 rounded-lg border border-white/10">
                <p className="text-white text-xs font-bold uppercase tracking-wider">{movie.releaseDate}</p>
            </div>

            {/* Overlay */}
            <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/20 to-transparent flex flex-col justify-end p-6">
                <div className="transform translate-y-2 group-hover:translate-y-0 transition-transform duration-300">
                    <span className="text-primary font-bold text-xs uppercase tracking-widest mb-1 block">Coming Soon</span>
                    <h3 className="text-xl font-bold text-white mb-4 line-clamp-2">{movie.title}</h3>

                    <button
                        onClick={handleNotify}
                        className={`w-full py-3 rounded-xl font-bold text-sm transition-all flex items-center justify-center gap-2 ${notified
                                ? 'bg-green-500 text-white'
                                : 'bg-white/10 hover:bg-primary hover:text-white backdrop-blur-md border border-white/20 text-white'
                            }`}
                    >
                        {notified ? (
                            <>
                                <span>✓</span> Notified
                            </>
                        ) : (
                            <>
                                <span>🔔</span> Notify Me
                            </>
                        )}
                    </button>
                </div>
            </div>
        </motion.div>
    );
};

export default UpcomingMovieCard;
