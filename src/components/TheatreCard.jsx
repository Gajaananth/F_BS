import React from 'react';
import { motion } from 'framer-motion';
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
            {/* Visual Header */}
            <div className="h-48 bg-gray-100 flex items-center justify-center relative overflow-hidden">
                <div className="absolute inset-0 bg-gradient-to-tr from-gray-200 to-gray-50 opacity-100 group-hover:scale-105 transition-transform duration-700"></div>
                <div className="absolute inset-0 bg-primary/0 group-hover:bg-primary/5 transition-colors duration-300"></div>
                <span className="text-6xl opacity-20 group-hover:scale-110 group-hover:opacity-30 transition-all duration-500 transform group-hover:-rotate-12">🎬</span>

                {/* Badge */}
                <div className="absolute top-4 right-4 bg-white/90 backdrop-blur-sm px-3 py-1 rounded-full text-xs font-bold text-gray-600 shadow-sm border border-gray-100">
                    {screenCount} Screens
                </div>
            </div>

            {/* Content */}
            <div className="p-8 flex-1 flex flex-col">
                <div className="mb-4">
                    <h3 className="text-xl font-bold text-gray-900 group-hover:text-primary transition-colors line-clamp-1">{theatre.name}</h3>
                    <p className="text-gray-500 text-sm mt-2 flex items-center gap-1">
                        <span className="w-4 h-4 flex items-center justify-center rounded-full bg-gray-100 text-gray-400 text-[10px]">📍</span>
                        {theatre.location || 'Location not specified'}
                    </p>
                </div>

                <div className="mt-auto pt-6 border-t border-gray-100">
                    <Link
                        to={`/theatre/${theatre.id}`}
                        className="w-full flex items-center justify-center py-3 bg-white border border-gray-200 text-gray-700 font-bold rounded-xl hover:bg-primary hover:text-white hover:border-primary transition-all shadow-sm hover:shadow-lg hover:shadow-primary/20"
                    >
                        View Shows
                    </Link>
                </div>
            </div>
        </motion.div>
    );
};

export default TheatreCard;
