import React from 'react';
import { motion } from 'framer-motion';
import { MapPin, Star, Ticket } from 'lucide-react';
import { getImageUrl } from '../utils/imageUtils';
import { Link } from 'react-router-dom';

const TheatreCard = ({ theatre }) => {
    // Calculate total screens if available, else default to 0
    const screenCount = theatre.Screens ? theatre.Screens.length : 0;

    return (
        <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true }}
            whileHover={{ y: -8 }}
            className="glass-card rounded-3xl overflow-hidden hover:shadow-2xl hover:shadow-primary/5 transition-all duration-300 group flex flex-col h-full"
        >
            {/* Image Section */}
            <div className="h-28 sm:h-36 md:h-48 overflow-hidden relative group">
                <img
                    src={getImageUrl(theatre.image, 'theatre')}
                    alt={theatre.name}
                    className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700"
                    onError={(e) => { e.target.src = 'https://placehold.co/400x300?text=No+Image'; }}
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-60"></div>
                <span className="text-6xl opacity-20 group-hover:scale-110 group-hover:opacity-30 transition-all duration-500 transform group-hover:-rotate-12">🎬</span>

                {/* Badge */}
                <div className="absolute top-2 right-2 md:top-4 md:right-4 bg-white/90 backdrop-blur-sm px-2 py-0.5 md:px-3 md:py-1 rounded-full text-[10px] md:text-xs font-bold text-gray-600 shadow-sm border border-gray-100">
                    {screenCount} <span className="hidden sm:inline">Screens</span><span className="sm:hidden">Scr</span>
                </div>
            </div>

            {/* Content */}
            <div className="p-3 md:p-8 flex-1 flex flex-col">
                <div className="mb-2 md:mb-4">
                    <h3 className="text-sm md:text-xl font-bold text-gray-900 group-hover:text-primary transition-colors line-clamp-1">{theatre.name}</h3>
                    <p className="text-gray-500 text-[10px] md:text-sm mt-1 md:mt-2 flex items-center gap-1 line-clamp-1">
                        <span className="w-3 h-3 md:w-4 md:h-4 flex items-center justify-center rounded-full bg-gray-100 text-gray-400 text-[8px] md:text-[10px] shrink-0">📍</span>
                        {theatre.location || 'Location not specified'}
                    </p>
                </div>

                <div className="mt-auto pt-3 md:pt-6 border-t border-gray-100">
                    <Link
                        to={`/theatre/${theatre.id}`}
                        className="w-full flex items-center justify-center py-2 md:py-3 bg-white border border-gray-200 text-gray-700 font-bold rounded-lg md:rounded-xl hover:bg-primary hover:text-white hover:border-primary transition-all shadow-sm hover:shadow-lg hover:shadow-primary/20 text-xs md:text-base"
                    >
                        View <span className="hidden sm:inline ml-1">Shows</span>
                    </Link>
                </div>
            </div>
        </motion.div>
    );
};

export default TheatreCard;
