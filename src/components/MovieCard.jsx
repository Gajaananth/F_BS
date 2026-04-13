
import React from 'react';
import { Star, Clock, Calendar } from 'lucide-react';
import { getImageUrl } from '../utils/imageUtils';

const MovieCard = ({ movie, onBook }) => {
    return (
        <div
            className="relative group rounded-xl md:rounded-3xl overflow-hidden h-[260px] sm:h-[450px] shadow-lg cursor-pointer"
        >
            {/* Background Image */}
            <img
                src={getImageUrl(movie.poster, 'movie')}
                alt={movie.title}
                className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
                onError={(e) => { e.target.src = 'https://via.placeholder.com/300x450?text=No+Poster'; }}
            />

            {/* Certificate Badge */}
            <div className="absolute top-4 right-4 z-20">
                <span className="w-8 h-8 flex items-center justify-center bg-white/90 backdrop-blur-md rounded-full text-[10px] font-black text-gray-900 border border-white shadow-lg">
                    {movie.certificate || "UA"}
                </span>
            </div>

            {/* Glass Overlay (Always visible on bottom, expands on hover) */}
            <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/40 to-transparent flex flex-col justify-end p-3 md:p-6 transition-all duration-300">

                <div className="translate-y-2 md:translate-y-4 group-hover:translate-y-0 transition-transform duration-300">
                    <h3 className="text-sm md:text-2xl font-bold text-white leading-tight mb-0.5 md:mb-1 truncate">
                        {movie?.title || "Unknown Title"}
                    </h3>

                    <div className="text-gray-300 text-xs font-medium mb-3">
                        {movie?.genre || "General"}
                    </div>

                    <div className="flex items-center gap-3 mb-4 text-xs font-semibold text-gray-300 flex-wrap">
                        <span className="bg-white/10 px-2 py-1 rounded-md text-white border border-white/10 shrink-0">
                            {movie?.language || "English"}
                        </span>
                        <span className="text-yellow-400 shrink-0">★ {movie?.rating || "N/A"}</span>
                        <span className="shrink-0">• {movie?.duration || "TBD"}</span>
                    </div>

                    <button
                        onClick={() => onBook?.(movie)}
                        className="w-full block text-center py-2 md:py-3 bg-primary hover:bg-primary-hover active:bg-primary-hover text-white font-bold rounded-lg md:rounded-xl shadow-lg shadow-primary/30 transition-all opacity-100 sm:opacity-0 sm:group-hover:opacity-100 transform translate-y-0 sm:translate-y-4 sm:group-hover:translate-y-0 text-xs md:text-base"
                    >
                        Book Now
                    </button>
                </div>
            </div>
        </div>
    );
};

export default MovieCard;
