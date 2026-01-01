import React, { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

const HeroSection = ({ searchTerm, setSearchTerm, district, setDistrict }) => {

    // Mock Poster Data (Static or passed prop if needed)
    const posters = Array.from({ length: 12 }).map((_, i) => ({
        id: i,
        color: `hsl(${Math.random() * 360}, 70%, 60%)`,
        title: `Movie ${i + 1}`,
        yOffset: Math.random() * 20,
        duration: 3 + Math.random() * 2
    }));

    const [isOpen, setIsOpen] = useState(false);
    const [searchQuery, setSearchQuery] = useState(district || '');

    const districts = [
        'Ampara', 'Anuradhapura', 'Badulla', 'Batticaloa', 'Colombo',
        'Galle', 'Gampaha', 'Hambantota', 'Jaffna', 'Kalutara',
        'Kandy', 'Kegalle', 'Kilinochchi', 'Kurunegala', 'Mannar',
        'Matale', 'Matara', 'Moneragala', 'Mullaitivu', 'Nuwara Eliya',
        'Polonnaruwa', 'Puttalam', 'Ratnapura', 'Trincomalee', 'Vavuniya'
    ];

    const filteredDistricts = useMemo(() => {
        if (!searchQuery) return districts;
        return districts.filter(d =>
            d.toLowerCase().includes(searchQuery.toLowerCase())
        ).sort((a, b) => {
            const aStarts = a.toLowerCase().startsWith(searchQuery.toLowerCase());
            const bStarts = b.toLowerCase().startsWith(searchQuery.toLowerCase());
            if (aStarts && !bStarts) return -1;
            if (!aStarts && bStarts) return 1;
            return a.localeCompare(b);
        });
    }, [searchQuery, districts]);

    return (
        <div className="relative w-full min-h-[600px] flex items-center justify-center overflow-hidden px-6 pt-32 pb-12">

            <div className="max-w-7xl w-full grid grid-cols-1 lg:grid-cols-2 gap-12 items-center z-10">

                {/* Left Column: Search & Action */}
                <motion.div
                    initial={{ opacity: 0, x: -50 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ duration: 0.8 }}
                    className="space-y-8"
                >
                    <h1 className="text-5xl md:text-7xl font-extrabold text-gray-900 leading-tight">
                        Find Your <br />
                        <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary to-emerald-500">
                            Perfect Seat
                        </span>
                    </h1>
                    <p className="text-lg text-gray-500 max-w-lg">
                        Discover top-rated movies and exclusive screenings near you. Book tickets effortlessly.
                    </p>

                    <div className="glass-panel p-4 rounded-3xl shadow-2xl max-w-xl">
                        <div className="flex flex-col gap-4">
                            <div className="relative">
                                <span className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400">🔍</span>
                                <input
                                    type="text"
                                    placeholder="Search Movies or Theaters"
                                    className="w-full pl-12 pr-4 py-4 bg-white/50 border border-gray-100 rounded-xl focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none text-gray-700 font-medium transition-all"
                                    value={searchTerm}
                                    onChange={(e) => setSearchTerm(e.target.value)}
                                />
                            </div>

                            <div className="flex gap-4">
                                <div className="relative flex-1 group">
                                    <span className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 z-10 transition-colors group-focus-within:text-primary">📍</span>
                                    <div className="relative">
                                        <input
                                            type="text"
                                            placeholder="Select District"
                                            className="w-full pl-12 pr-10 py-4 bg-white/50 border border-gray-100 rounded-xl focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none text-gray-700 font-medium transition-all"
                                            value={searchQuery}
                                            onChange={(e) => {
                                                setSearchQuery(e.target.value);
                                                setIsOpen(true);
                                                if (!e.target.value) setDistrict('');
                                            }}
                                            onFocus={() => setIsOpen(true)}
                                        />
                                        {district && (
                                            <button
                                                onClick={() => { setDistrict(''); setSearchQuery(''); }}
                                                className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-red-500 p-1"
                                            >
                                                ✕
                                            </button>
                                        )}
                                    </div>

                                    <AnimatePresence>
                                        {isOpen && (
                                            <>
                                                {/* Hidden Backdrop for closing */}
                                                <div
                                                    className="fixed inset-0 z-20"
                                                    onClick={() => setIsOpen(false)}
                                                />

                                                <motion.div
                                                    initial={{ opacity: 0, y: 10, scale: 0.95 }}
                                                    animate={{ opacity: 1, y: 0, scale: 1 }}
                                                    exit={{ opacity: 0, y: 10, scale: 0.95 }}
                                                    className="absolute top-full left-0 right-0 mt-2 bg-white/90 backdrop-blur-xl border border-white/50 rounded-2xl shadow-2xl z-30 overflow-hidden max-h-[300px] flex flex-col"
                                                >
                                                    <div className="overflow-y-auto custom-scrollbar p-2">
                                                        {filteredDistricts.length > 0 ? (
                                                            filteredDistricts.map(d => (
                                                                <button
                                                                    key={d}
                                                                    onClick={() => {
                                                                        setDistrict(d);
                                                                        setSearchQuery(d);
                                                                        setIsOpen(false);
                                                                    }}
                                                                    className={`w-full text-left px-4 py-3 rounded-xl transition-all flex items-center justify-between group/item ${district === d
                                                                        ? 'bg-primary text-white shadow-lg shadow-primary/20'
                                                                        : 'hover:bg-primary/5 text-gray-700 hover:text-primary'
                                                                        }`}
                                                                >
                                                                    <span className="font-medium">{d}</span>
                                                                    {district === d && (
                                                                        <motion.span
                                                                            initial={{ scale: 0 }}
                                                                            animate={{ scale: 1 }}
                                                                            className="text-white"
                                                                        >
                                                                            ✓
                                                                        </motion.span>
                                                                    )}
                                                                </button>
                                                            ))
                                                        ) : (
                                                            <div className="py-8 text-center">
                                                                <span className="text-3xl block mb-2">🏝️</span>
                                                                <p className="text-gray-400 text-sm">No district found</p>
                                                            </div>
                                                        )}
                                                    </div>
                                                </motion.div>
                                            </>
                                        )}
                                    </AnimatePresence>
                                </div>
                                <button className="btn-primary px-8 py-4 rounded-xl font-bold flex items-center justify-center shadow-lg shadow-primary/30 hover:shadow-primary/50 transition-all">
                                    Search
                                </button>
                            </div>
                        </div>
                        {/* Interactive hint if typing */}
                        {searchTerm && (
                            <p className="text-xs text-gray-500 mt-2 ml-2">Searching for "{searchTerm}"...</p>
                        )}
                    </div>
                </motion.div>


                {/* Right Column: Animated Poster Wall */}
                <div className="relative h-[500px] w-full hidden lg:block mask-image-gradient">
                    {/* Gradient Overlays to fade edges */}
                    <div className="absolute inset-0 bg-gradient-to-t from-white via-transparent to-white z-20 pointer-events-none"></div>
                    <div className="absolute inset-0 bg-gradient-to-r from-white via-transparent to-transparent z-20 pointer-events-none"></div>

                    <div className="grid grid-cols-3 gap-4 transform rotate-6 scale-110 opacity-80 hover:opacity-100 transition-opacity duration-500">
                        {posters.map((poster) => (
                            <motion.div
                                key={poster.id}
                                animate={{ y: [0, -20, 0] }}
                                transition={{
                                    repeat: Infinity,
                                    duration: poster.duration,
                                    ease: "easeInOut",
                                    delay: Math.random()
                                }}
                                className="rounded-xl overflow-hidden shadow-lg h-60 relative group"
                                style={{ backgroundColor: poster.color }}
                            >
                                <div className="absolute inset-0 flex items-center justify-center bg-black/10 group-hover:bg-black/0 transition-colors">
                                    <span className="text-white font-bold opacity-50 group-hover:opacity-100 text-2xl">🎬</span>
                                </div>
                                <div className="absolute bottom-0 left-0 right-0 p-2 bg-gradient-to-t from-black/50 to-transparent">
                                    <p className="text-white text-xs font-bold text-center">{poster.title}</p>
                                </div>
                            </motion.div>
                        ))}
                    </div>
                </div>
            </div>

            {/* Background Blob */}
            <div className="absolute top-0 right-0 w-[800px] h-[800px] bg-gradient-to-b from-green-50 to-transparent rounded-full blur-3xl -translate-y-1/2 translate-x-1/2 pointer-events-none z-0"></div>
        </div>
    );
};

export default HeroSection;
