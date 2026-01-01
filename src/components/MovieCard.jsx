import React from 'react';
import { motion } from 'framer-motion';

const MovieCard = ({ movie, onBook }) => {
    return (
        <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true }}
            whileHover={{ y: -10, scale: 1.02 }}
            className="relative group rounded-3xl overflow-hidden h-[450px] shadow-lg cursor-pointer"
        >
            {/* Background Image */}
            <img
                src={movie.image}
                alt={movie.title}
                className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
            />

            {/* Glass Overlay (Always visible on bottom, expands on hover) */}
            <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/40 to-transparent flex flex-col justify-end p-6 transition-all duration-300">

                <div className="translate-y-4 group-hover:translate-y-0 transition-transform duration-300">
                    <span className="inline-block px-3 py-1 bg-white/20 backdrop-blur-md border border-white/10 rounded-full text-[10px] font-bold text-white mb-2 uppercase tracking-wider">
                        {movie.genre}
                    </span>

                    <h3 className="text-2xl font-bold text-white leading-tight mb-1">{movie.title}</h3>

                    <div className="flex items-center gap-2 mb-4">
                        <span className="text-yellow-400 text-sm">★ {movie.rating}</span>
                        <span className="text-gray-400 text-xs">• {movie.duration}</span>
                    </div>

                    <button
                        onClick={() => onBook(movie)}
                        className="w-full block text-center py-3 bg-primary hover:bg-primary-hover text-white font-bold rounded-xl shadow-lg shadow-primary/30 transition-all opacity-0 group-hover:opacity-100 transform translate-y-4 group-hover:translate-y-0"
                    >
                        Book Now
                    </button>
                </div>
            </div>
        </motion.div>
    );
};

export default MovieCard;
