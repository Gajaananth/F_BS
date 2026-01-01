import React, { useState } from 'react';

const ShowManagement = ({ screens }) => {
    // Mock List of available movies to schedule
    const movies = [
        { id: 1, title: 'Avatar: Way of Water', duration: '3h 12m' },
        { id: 2, title: 'Oppenheimer', duration: '3h 0m' },
        { id: 3, title: 'Barbie', duration: '1h 54m' },
        { id: 4, title: 'Mission Impossible 7', duration: '2h 43m' }
    ];

    const [selectedScreen, setSelectedScreen] = useState(screens[0]?.id || '');
    const [selectedMovie, setSelectedMovie] = useState('');
    const [showTime, setShowTime] = useState('');

    const handleAddShow = (e) => {
        e.preventDefault();
        alert(`Adding show: ${selectedMovie} at ${showTime} for Screen ID ${selectedScreen}`);
        // In real app: POST /shows
    };

    if (!screens || screens.length === 0) return <div className="text-center p-10 text-gray-500">No screens available to manage shows.</div>;

    return (
        <div className="space-y-8">
            <div className="bg-white p-8 rounded-3xl shadow-sm border border-gray-100">
                <h2 className="text-xl font-bold text-gray-800 mb-6">Schedule New Show</h2>

                <form onSubmit={handleAddShow} className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="space-y-2">
                        <label className="text-sm font-bold text-gray-700">Select Screen</label>
                        <select
                            value={selectedScreen}
                            onChange={(e) => setSelectedScreen(e.target.value)}
                            className="w-full p-3 bg-gray-50 border border-gray-200 rounded-xl outline-none focus:ring-2 focus:ring-primary/50"
                        >
                            {screens.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
                        </select>
                    </div>

                    <div className="space-y-2">
                        <label className="text-sm font-bold text-gray-700">Select Movie</label>
                        <select
                            value={selectedMovie}
                            onChange={(e) => setSelectedMovie(e.target.value)}
                            className="w-full p-3 bg-gray-50 border border-gray-200 rounded-xl outline-none focus:ring-2 focus:ring-primary/50"
                        >
                            <option value="">-- Choose Movie --</option>
                            {movies.map(m => <option key={m.id} value={m.title}>{m.title} ({m.duration})</option>)}
                        </select>
                    </div>

                    <div className="space-y-2">
                        <label className="text-sm font-bold text-gray-700">Show Time</label>
                        <input
                            type="time"
                            value={showTime}
                            onChange={(e) => setShowTime(e.target.value)}
                            className="w-full p-3 bg-gray-50 border border-gray-200 rounded-xl outline-none focus:ring-2 focus:ring-primary/50"
                        />
                    </div>

                    <div className="flex items-end">
                        <button className="w-full btn-primary py-3 rounded-xl font-bold shadow-lg shadow-primary/20 hover:-translate-y-1 transition-transform">
                            + Add to Schedule
                        </button>
                    </div>
                </form>
            </div>

            {/* Current Schedule View (Mock) */}
            <div>
                <h3 className="text-gray-500 font-bold text-xs uppercase tracking-wider mb-4">Current Schedule</h3>
                <div className="grid gap-4">
                    {screens.map(screen => (
                        <div key={screen.id} className="bg-white p-6 rounded-2xl border border-gray-100">
                            <div className="flex justify-between items-center mb-4">
                                <h4 className="font-bold text-lg">{screen.name}</h4>
                                <span className="text-xs bg-gray-100 px-2 py-1 rounded text-gray-500">{screen.showTimes.length} Shows</span>
                            </div>
                            <div className="flex flex-wrap gap-3">
                                {screen.showTimes.map((time, i) => (
                                    <div key={i} className="flex items-center gap-3 bg-gray-50 p-2 pr-4 rounded-lg border border-gray-200">
                                        <div className="w-10 h-10 bg-primary/10 rounded flex items-center justify-center text-primary font-bold text-xs">{time}</div>
                                        <div>
                                            <p className="font-bold text-gray-800 text-sm">Avatar 2</p>
                                            <p className="text-xs text-gray-400">Standard</p>
                                        </div>
                                    </div>
                                ))}
                                {screen.showTimes.length === 0 && <p className="text-sm text-gray-400 italic">No shows scheduled</p>}
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
};

export default ShowManagement;
