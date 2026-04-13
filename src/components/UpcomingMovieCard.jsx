import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Bell, Calendar } from 'lucide-react';
import { getImageUrl } from '../utils/imageUtils';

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
            className="relative w-full aspect-[2/3] rounded-xl md:rounded-3xl overflow-hidden group shadow-md hover:shadow-2xl hover:shadow-primary/10 transition-all duration-300 cursor-pointer"
        >
            {/* Poster Image - Full Cover */}
            <div className="absolute inset-0 w-full h-full">
                <img
                    src={getImageUrl(movie.poster, 'movie')}
                    alt={movie.title}
                    className="w-full h-full object-cover transition-all duration-700 group-hover:scale-110"
                    onError={(e) => { e.target.src = 'https://via.placeholder.com/300x450?text=No+Poster'; }}
                />
                <div className="absolute inset-0 bg-black/20 group-hover:bg-transparent transition-colors"></div>
            </div>

            {/* Release Date Badge */}
            <div className="absolute top-4 left-4 bg-black/60 backdrop-blur-md px-3 py-1 rounded-lg border border-white/10 z-20">
                <p className="text-white text-xs font-bold uppercase tracking-wider">{movie.releaseDate}</p>
            </div>

            {/* Certificate Badge */}
            <div className="absolute top-4 right-4 z-20">
                <span className="w-8 h-8 flex items-center justify-center bg-white/90 backdrop-blur-md rounded-full text-[10px] font-black text-gray-900 border border-white shadow-lg">
                    {movie.certificate || "UA"}
                </span>
            </div>

            {/* Content Overlay */}
            <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/40 to-transparent flex flex-col justify-end p-3 md:p-6 z-10">
                <div className="transform translate-y-2 group-hover:translate-y-0 transition-transform duration-300">
                    <span className="text-primary font-bold text-[10px] md:text-xs uppercase tracking-widest mb-0.5 md:mb-1 block">Coming Soon</span>
                    <h3 className="text-sm md:text-xl font-bold text-white mb-0.5 md:mb-1 line-clamp-2 leading-tight">{movie.title}</h3>

                    {/* Genre below title */}
                    <div className="text-gray-300 text-xs font-medium mb-3">
                        {movie.genre}
                    </div>

                    <div className="flex items-center gap-2 text-xs text-gray-400">
                        <span className="bg-white/10 px-2 py-1 rounded-md text-white border border-white/10">
                            {movie.language || "English"}
                        </span>
                        <span>• {movie.duration || "TBA"}</span>
                    </div>
                </div>
            </div>
        </motion.div>
    );
};

export default UpcomingMovieCard;
