import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import api from '../../services/api';

const ReportsSection = ({ theatreId }) => {
    const [stats, setStats] = useState([]);
    const [weeklyData, setWeeklyData] = useState([]);
    const [topMovies, setTopMovies] = useState([]);
    const [showReports, setShowReports] = useState([]);
    const [loading, setLoading] = useState(true);

    const [filters, setFilters] = useState({
        startDate: new Date(new Date().setDate(new Date().getDate() - 30)).toISOString().split('T')[0], // Last 30 days
        endDate: new Date().toISOString().split('T')[0],
        movie: ''
    });

    const fetchAnalytics = async () => {
        if (!theatreId) return;
        setLoading(true);
        try {
            const params = {
                theatreId,
                startDate: filters.startDate,
                endDate: filters.endDate
            };

            const [revRes, occRes, showsRes] = await Promise.all([
                api.get('/analytics/revenue', { params }),
                api.get('/analytics/occupancy', { params }),
                api.get('/analytics/shows', { params })
            ]);

            const revenueData = revRes.data;
            const occupancyData = occRes.data.occupancy;
            const showsData = showsRes.data.shows || [];

            // Process Stats
            const totalGross = revenueData.totals?.totalGross || 0;
            const totalNet = revenueData.totals?.totalNetTheatre || 0;
            const totalTickets = revenueData.totals?.totalTickets || 0;
            const totalPlatform = revenueData.totals?.totalPlatform || 0;

            setStats([
                { label: 'Gross Revenue', value: `Rs ${totalGross.toLocaleString()}`, color: 'text-emerald-600', bg: 'bg-emerald-100' },
                { label: 'Theatre Share', value: `Rs ${totalNet.toLocaleString()}`, color: 'text-blue-600', bg: 'bg-blue-100' },
                { label: 'Platform Comm.', value: `Rs ${totalPlatform.toLocaleString()}`, color: 'text-purple-600', bg: 'bg-purple-100' },
                { label: 'Tickets Sold', value: totalTickets, color: 'text-orange-600', bg: 'bg-orange-100' },
            ]);

            // Process Weekly Data
            setWeeklyData(revenueData.daily.map(d => ({
                day: new Date(d.date).toLocaleDateString('en-US', { weekday: 'short' }),
                value: d.grossSales,
                display: `Rs ${d.grossSales.toLocaleString()}`,
                percentage: (d.grossSales / (Math.max(...revenueData.daily.map(x => x.grossSales)) || 1)) * 100
            })));

            // Top Movies
            const movieStats = occupancyData.reduce((acc, curr) => {
                if (!acc[curr.movieTitle]) acc[curr.movieTitle] = 0;
                acc[curr.movieTitle] += parseInt(curr.totalSeatsSold);
                return acc;
            }, {});
            const sortedMovies = Object.entries(movieStats).sort(([, a], [, b]) => b - a).slice(0, 3).map(([name, seats], i, arr) => ({
                name, seats, percentage: `${(seats / (Math.max(...arr.map(x => x[1])) || 1) * 100).toFixed(0)}%`
            }));
            setTopMovies(sortedMovies);

            // Show Reports
            setShowReports(showsData);

        } catch (err) {
            console.error("Failed to fetch analytics", err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchAnalytics();
    }, [theatreId, filters.startDate, filters.endDate]);

    const handleExport = () => {
        const headers = ["Date", "Show Time", "Movie", "Screen", "Tickets", "Online Sales", "Cash Sales", "Platform Comm", "Net Payable"];
        const rows = showReports.map(s => [
            s.showDate, s.showTime, s.movieTitle, s.screenName,
            s.totalTickets, s.onlineSales, s.cashSales, s.platformCommission, s.netPayable
        ]);

        const csvContent = "data:text/csv;charset=utf-8,"
            + [headers.join(","), ...rows.map(r => r.join(","))].join("\n");

        const link = document.createElement("a");
        link.setAttribute("href", encodeURI(csvContent));
        link.setAttribute("download", `show_report_${filters.startDate}_${filters.endDate}.csv`);
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    };

    if (loading && !stats.length) return <div className="p-20 text-center">Loading Analytics...</div>;

    return (
        <div className="space-y-8 animate-fade-in pb-10">
            {/* Filters */}
            <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-100 flex flex-wrap gap-4 items-end">
                <div>
                    <label className="text-xs font-bold text-gray-500 uppercase">From</label>
                    <input type="date" value={filters.startDate} onChange={e => setFilters({ ...filters, startDate: e.target.value })} className="block w-full border rounded-lg p-2 text-sm" />
                </div>
                <div>
                    <label className="text-xs font-bold text-gray-500 uppercase">To</label>
                    <input type="date" value={filters.endDate} onChange={e => setFilters({ ...filters, endDate: e.target.value })} className="block w-full border rounded-lg p-2 text-sm" />
                </div>
                <div className="flex-1"></div>
                <button onClick={handleExport} className="bg-primary text-white px-6 py-2 rounded-lg font-bold hover:bg-primary-dark transition-colors">
                    Export CSV
                </button>
            </div>

            {/* Stats Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                {stats.map((stat, i) => (
                    <div key={i} className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
                        <div className="flex justify-between items-start mb-4">
                            <div className={`p-3 rounded-xl ${stat.bg}`}>
                                <span className={`text-xl font-bold ${stat.color}`}>Rs</span>
                            </div>
                        </div>
                        <p className="text-gray-500 text-sm font-medium">{stat.label}</p>
                        <h3 className="text-2xl font-bold text-gray-800">{stat.value}</h3>
                    </div>
                ))}
            </div>

            {/* Show Reports Table */}
            <div className="bg-white rounded-3xl shadow-sm border border-gray-100 overflow-hidden">
                <div className="p-6 border-b border-gray-100 flex justify-between items-center">
                    <h3 className="font-bold text-lg text-gray-800">Show-wise Breakdown</h3>
                </div>
                <div className="overflow-x-auto">
                    <table className="w-full text-left">
                        <thead className="bg-gray-50 text-gray-500 text-xs uppercase">
                            <tr>
                                <th className="p-4">Date</th>
                                <th className="p-4">Time</th>
                                <th className="p-4">Movie</th>
                                <th className="p-4">Screen</th>
                                <th className="p-4 text-right">Tickets</th>
                                <th className="p-4 text-right">Online (LKR)</th>
                                <th className="p-4 text-right">Cash (LKR)</th>
                                <th className="p-4 text-right">Platform Comm</th>
                                <th className="p-4 text-right font-bold text-primary">Net Payable</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-100 text-sm">
                            {showReports.filter(s => !filters.movie || s.movieTitle.toLowerCase().includes(filters.movie.toLowerCase()))
                                .map((show, i) => (
                                    <tr key={i} className="hover:bg-gray-50 transition-colors">
                                        <td className="p-4 font-medium">{show.showDate}</td>
                                        <td className="p-4">{show.showTime}</td>
                                        <td className="p-4 font-bold text-gray-800">{show.movieTitle}</td>
                                        <td className="p-4 text-gray-500">{show.screenName}</td>
                                        <td className="p-4 text-right">{show.totalTickets}</td>
                                        <td className="p-4 text-right">{parseFloat(show.onlineSales).toLocaleString()}</td>
                                        <td className="p-4 text-right text-gray-500">{parseFloat(show.cashSales).toLocaleString()}</td>
                                        <td className="p-4 text-right text-red-500">-{parseFloat(show.platformCommission).toLocaleString()}</td>
                                        <td className="p-4 text-right font-bold text-primary">{parseFloat(show.netPayable).toLocaleString()}</td>
                                    </tr>
                                ))}
                            {showReports.length === 0 && (
                                <tr>
                                    <td colSpan="9" className="p-8 text-center text-gray-400">No shows found for this period</td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </div>

            {/* Charts Area */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                {/* Main Chart */}
                <div className="lg:col-span-2 bg-white p-8 rounded-3xl shadow-sm border border-gray-100">
                    {/* ... (Keep existing chart logic or simplify) ... */}
                    <h3 className="font-bold text-lg text-gray-800 mb-6">Revenue Trend</h3>
                    <div className="flex items-end justify-between h-64 gap-4">
                        {weeklyData.map((d, i) => (
                            <div key={i} className="flex-1 flex flex-col items-center gap-2 group">
                                <motion.div
                                    initial={{ height: 0 }}
                                    animate={{ height: `${d.percentage}%` }}
                                    className="w-full max-w-[40px] rounded-t-xl bg-primary relative group-hover:opacity-80 transition-all"
                                >
                                    <div className="absolute -top-8 left-1/2 -translate-x-1/2 bg-gray-800 text-white text-xs px-2 py-1 rounded opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap">
                                        {d.display}
                                    </div>
                                </motion.div>
                                <span className="text-xs text-gray-500">{d.day}</span>
                            </div>
                        ))}
                    </div>
                </div>

                <div className="bg-gray-900 p-8 rounded-3xl shadow-lg text-white">
                    <h3 className="font-bold text-lg mb-6">Top Movies</h3>
                    <div className="space-y-4">
                        {topMovies.map((m, i) => (
                            <div key={i}>
                                <div className="flex justify-between text-sm mb-1">
                                    <span>{m.name}</span>
                                    <span className="text-primary font-bold">{m.seats}</span>
                                </div>
                                <div className="h-1 bg-gray-800 rounded-full">
                                    <div className="h-full bg-primary rounded-full" style={{ width: m.percentage }}></div>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default ReportsSection;
