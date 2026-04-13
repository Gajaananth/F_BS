import React, { useEffect, useState } from 'react';
import DashboardLayout from '../components/DashboardLayout';
import api from '../services/api';

const SuperAdminAnalytics = () => {
    const [stats, setStats] = useState([]);
    const [topTheatres, setTopTheatres] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchStats = async () => {
            try {
                const res = await api.get('/analytics/dashboard');
                setStats(res.data.stats || []);
                setTopTheatres(res.data.topTheatres || []);
            } catch (error) {
                console.error("Analytics load failed", error);
            } finally {
                setLoading(false);
            }
        };

        fetchStats();
    }, []);

    if (loading) {
        return (
            <DashboardLayout title="Platform Analytics">
                <div className="flex h-64 items-center justify-center">
                    <p className="text-gray-400">Loading live data...</p>
                </div>
            </DashboardLayout>
        );
    }

    return (
        <DashboardLayout title="Platform Analytics">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
                {stats.map((stat, index) => (
                    <div key={index} className={`bg-gradient-to-br ${stat.color} rounded-2xl p-6 text-white shadow-lg`}>
                        <p className="text-white/80 font-medium mb-1">{stat.label}</p>
                        <h3 className="text-3xl font-bold">{stat.value}</h3>
                        <p className="text-white/60 text-sm mt-2 font-mono">Real-time Data</p>
                    </div>
                ))}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Revenue Split Card */}
                <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 lg:col-span-2">
                    <h3 className="text-lg font-bold text-gray-800 mb-6 flex items-center gap-2">
                        💰 Financial Breakdown
                    </h3>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div className="p-4 bg-emerald-50 rounded-xl border border-emerald-100 text-center">
                            <p className="text-emerald-600 text-xs font-bold uppercase mb-1">Company Revenue</p>
                            <h4 className="text-2xl font-black text-emerald-700">{stats.find(s => s.label === 'Total Revenue')?.platformValue || 'N/A'}</h4>
                            <p className="text-[10px] text-emerald-500 mt-1">Platform Commissions</p>
                        </div>
                        <div className="p-4 bg-blue-50 rounded-xl border border-blue-100 text-center">
                            <p className="text-blue-600 text-xs font-bold uppercase mb-1">Theatre Payouts</p>
                            <h4 className="text-2xl font-black text-blue-700">{stats.find(s => s.label === 'Total Revenue')?.theatreValue || 'N/A'}</h4>
                            <p className="text-[10px] text-blue-500 mt-1">Net Earnings for Owners</p>
                        </div>
                    </div>
                </div>

                <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
                    <h3 className="text-lg font-bold text-gray-800 mb-4">Top Theatres</h3>
                    {topTheatres.length > 0 ? (
                        <ul className="space-y-3">
                            {topTheatres.map((t, i) => (
                                <li key={t.id} className="flex justify-between items-center p-3 hover:bg-gray-50 rounded-lg transition-colors">
                                    <span className="font-medium text-gray-700">{i + 1}. {t.name}</span>
                                    <div className="text-right">
                                        <p className="text-xs font-bold text-emerald-600">LKR {t.revenue?.toLocaleString() || 0}</p>
                                        <p className="text-[10px] text-gray-400">{t.location}</p>
                                    </div>
                                </li>
                            ))}
                        </ul>
                    ) : (
                        <p className="text-gray-400">No active theatres found.</p>
                    )}
                </div>
            </div>
        </DashboardLayout>
    );
};

export default SuperAdminAnalytics;
