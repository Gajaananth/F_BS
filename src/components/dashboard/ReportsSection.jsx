import React from 'react';
import { motion } from 'framer-motion';

const ReportsSection = () => {
    // Mock Data for charts/stats
    const stats = [
        { label: 'Total Revenue', value: 'Rs 12,450', change: '+12%', color: 'text-emerald-600', bg: 'bg-emerald-100' },
        { label: 'Tickets Sold', value: '450', change: '+5%', color: 'text-blue-600', bg: 'bg-blue-100' },
        { label: 'Avg. Occupancy', value: '78%', change: '-2%', color: 'text-orange-600', bg: 'bg-orange-100' },
        { label: 'Shows Screened', value: '24', change: '0%', color: 'text-purple-600', bg: 'bg-purple-100' },
    ];

    const weeklyData = [
        { day: 'Mon', value: 40 },
        { day: 'Tue', value: 35 },
        { day: 'Wed', value: 50 },
        { day: 'Thu', value: 45 },
        { day: 'Fri', value: 80, peak: true },
        { day: 'Sat', value: 95, peak: true },
        { day: 'Sun', value: 85, peak: true },
    ];

    return (
        <div className="space-y-8 animate-fade-in">
            {/* Stats Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                {stats.map((stat, i) => (
                    <div key={i} className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 hover:shadow-md transition-shadow">
                        <div className="flex justify-between items-start mb-4">
                            <div className={`p-3 rounded-xl ${stat.bg}`}>
                                <span className={`text-xl font-bold ${stat.color}`}>Rs</span>
                            </div>
                            <span className={`text-xs font-bold px-2 py-1 rounded-full ${stat.change.startsWith('+') ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                                {stat.change}
                            </span>
                        </div>
                        <p className="text-gray-500 text-sm font-medium">{stat.label}</p>
                        <h3 className="text-2xl font-bold text-gray-800">{stat.value}</h3>
                    </div>
                ))}
            </div>

            {/* Charts Area */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                {/* Main Chart */}
                <div className="lg:col-span-2 bg-white p-8 rounded-3xl shadow-sm border border-gray-100">
                    <div className="flex justify-between items-center mb-8">
                        <h3 className="font-bold text-lg text-gray-800">Weekly Sales Overview</h3>
                        <select className="bg-gray-50 border border-gray-200 rounded-lg px-3 py-1 text-sm text-gray-600 outline-none hover:bg-gray-100">
                            <option>This Week</option>
                            <option>Last Week</option>
                        </select>
                    </div>

                    <div className="flex items-end justify-between h-64 gap-4">
                        {weeklyData.map((d, i) => (
                            <div key={i} className="flex-1 flex flex-col items-center gap-2 group cursor-pointer">
                                <div className="relative w-full flex justify-center">
                                    <motion.div
                                        initial={{ height: 0 }}
                                        animate={{ height: `${d.value}%` }}
                                        className={`w-full max-w-[40px] rounded-t-xl transition-all duration-300 relative group-hover:opacity-80
                                            ${d.peak ? 'bg-primary shadow-[0_4px_15px_rgba(26,188,156,0.3)]' : 'bg-gray-200'}
                                        `}
                                    >
                                        <div className="absolute -top-10 left-1/2 -translate-x-1/2 bg-gray-900 text-white text-xs py-1 px-2 rounded opacity-0 group-hover:opacity-100 transition-opacity">
                                            {d.value}%
                                        </div>
                                    </motion.div>
                                </div>
                                <span className="text-xs font-medium text-gray-400 group-hover:text-primary transition-colors">{d.day}</span>
                            </div>
                        ))}
                    </div>
                </div>

                {/* Side Stats */}
                <div className="bg-gradient-to-br from-gray-900 to-gray-800 p-8 rounded-3xl shadow-lg text-white relative overflow-hidden">
                    <div className="absolute top-0 right-0 w-32 h-32 bg-primary/20 rounded-full blur-2xl -translate-y-1/2 translate-x-1/2"></div>

                    <h3 className="font-bold text-lg mb-6 relative z-10">Top Performing Movies</h3>
                    <div className="space-y-6 relative z-10">
                        {[
                            { name: 'Avatar: Way of Water', sales: '85%' },
                            { name: 'Oppenheimer', sales: '72%' },
                            { name: 'Barbie', sales: '68%' }
                        ].map((movie, i) => (
                            <div key={i}>
                                <div className="flex justify-between text-sm mb-2">
                                    <span className="font-medium opacity-90">{movie.name}</span>
                                    <span className="font-bold text-primary">{movie.sales}</span>
                                </div>
                                <div className="h-2 bg-gray-700 rounded-full overflow-hidden">
                                    <div className="h-full bg-primary rounded-full" style={{ width: movie.sales }}></div>
                                </div>
                            </div>
                        ))}
                    </div>

                    <div className="mt-8 pt-6 border-t border-gray-700">
                        <p className="text-gray-400 text-xs mb-1">Total Bookings Today</p>
                        <p className="text-3xl font-bold">142 <span className="text-sm font-normal text-green-400 ml-2">↑ 12%</span></p>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default ReportsSection;
