import React, { useEffect, useState, useCallback } from 'react';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import DashboardLayout from '../components/DashboardLayout';
import SeatMapEditor from '../components/SeatMapEditor';
import ReportsSection from '../components/dashboard/ReportsSection';
import CheckInConsole from '../components/dashboard/CheckInConsole';
import ShowManagement from '../components/dashboard/ShowManagement';
import AutoSeatMapGenerator from '../components/dashboard/AutoSeatMapGenerator';

const TheatreAdminDashboard = () => {
    const { user } = useAuth();
    const [activeTab, setActiveTab] = useState('overview'); // overview, shows, check-in, movies
    const [mobileMenuOpen, setMobileMenuOpen] = useState(false); // Mobile menu state

    // Core Data
    const [theatres, setTheatres] = useState([]);
    const [selectedTheatre, setSelectedTheatre] = useState(null);
    const [screens, setScreens] = useState([]);

    // Editor State
    const [isEditingMap, setIsEditingMap] = useState(false);
    const [isAutoGenerating, setIsAutoGenerating] = useState(false);
    const [currentScreen, setCurrentScreen] = useState(null);

    // Data Fetching Logic
    const loadScreens = useCallback(async (theatre) => {
        if (!theatre) return;
        setSelectedTheatre(theatre);
        try {
            const res = await api.get(`/theatres/${theatre.id}/screens`);
            setScreens(res.data.screens || []);
        } catch (err) {
            console.error("Failed to fetch screens", err);
        }
    }, []);

    useEffect(() => {
        let isMounted = true;

        const initializeDashboard = async () => {
            try {
                const res = await api.get('/theatres');
                const list = res.data.theatres || [];

                if (isMounted) {
                    setTheatres(list);
                    if (list.length > 0) {
                        const firstTheatre = list[0];
                        setSelectedTheatre(firstTheatre);

                        const screensRes = await api.get(`/theatres/${firstTheatre.id}/screens`);
                        if (isMounted) {
                            setScreens(screensRes.data.screens || []);
                        }
                    }
                }
            } catch (err) {
                console.error("Failed to initialize dashboard", err);
            }
        };

        initializeDashboard();

        return () => {
            isMounted = false;
        };
    }, []);

    if (!user || (user.role !== 'THEATRE_OWNER' && user.role !== 'SUB_MEMBER')) {
        return <div className="p-8">Access Denied. Theatre Owners and Sub-members only.</div>;
    }

    const isSubMember = user.role === 'SUB_MEMBER';

    // --- RENDER MODES ---

    // 1.5 Mode Selection (If editing map but mode not chosen yet, strictly speaking we can simplify by adding a toggle in the Editor or a pre-step)
    // Let's modify the flow: "Edit Map" -> Shows a choice dialog OR defaults to Manual with a button to switch.
    // Better User Experience: Default to DashboardLayout, but if isEditingMap is true:

    if (isEditingMap && currentScreen) {
        // Shared Screen Switcher Handler
        const handleScreenSwitch = (screenId) => {
            const nextScreen = screens.find(s => s.id === screenId);
            if (nextScreen) setCurrentScreen(nextScreen);
        };

        if (isAutoGenerating) {
            return (
                <DashboardLayout
                    title={
                        <div className="flex items-center gap-3">
                            <span>Auto-Generate:</span>
                            <select
                                value={currentScreen.id}
                                onChange={(e) => handleScreenSwitch(e.target.value)}
                                className="text-lg font-bold bg-transparent border-b border-gray-300 focus:border-primary outline-none py-1 text-primary cursor-pointer"
                            >
                                {screens.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
                            </select>
                        </div>
                    }
                    actions={<button onClick={() => setIsAutoGenerating(false)} className="text-gray-500 hover:text-gray-800">Switch to Manual</button>}
                >
                    <AutoSeatMapGenerator
                        key={currentScreen.id} // Force re-mount on switch
                        onSave={async (map) => {
                            try {
                                await api.put(`/theatres/screen/${currentScreen.id}/seat-map`, { seatMap: map });
                                alert(`Seat Map Saved for ${currentScreen.name}!`);
                                // Optional: Don't close, just notify. Or close. Let's keep it open for flow.
                                loadScreens(selectedTheatre);
                            } catch (err) {
                                console.error(err);
                                alert('Failed to save map');
                            }
                        }}
                        onCancel={() => setIsAutoGenerating(false)}
                    />
                </DashboardLayout>
            );
        }

        return (
            <DashboardLayout
                title={
                    <div className="flex items-center gap-3">
                        <span>Edit Layout:</span>
                        <select
                            value={currentScreen.id}
                            onChange={(e) => handleScreenSwitch(e.target.value)}
                            className="text-lg font-bold bg-transparent border-b border-gray-300 focus:border-primary outline-none py-1 text-primary cursor-pointer"
                        >
                            {screens.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
                        </select>
                    </div>
                }
                actions={
                    <div className="flex gap-3">
                        <button
                            onClick={() => setIsAutoGenerating(true)}
                            className="px-4 py-2 bg-purple-50 text-purple-700 border border-purple-200 rounded-lg hover:bg-purple-100 font-medium"
                        >
                            ✨ Auto-Generate
                        </button>
                        <button onClick={() => setIsEditingMap(false)} className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50">Back to Dashboard</button>
                    </div>
                }
            >
                <SeatMapEditor
                    key={currentScreen.id}
                    screen={currentScreen}
                    onSave={() => { setIsEditingMap(false); loadScreens(selectedTheatre); }}
                />
            </DashboardLayout>
        );
    }

    // 2. Main Dashboard Mode
    return (
        <div className="min-h-screen bg-gray-50 flex font-sans text-gray-800">
            {/* Sidebar Navigation - Desktop */}
            <aside className="w-72 bg-white border-r border-gray-200 hidden lg:flex flex-col fixed h-full z-10">
                <div className="p-6 border-b border-gray-100">
                    <h1 className="text-xl font-bold text-gray-900 flex items-center gap-2">
                        <span className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center text-white text-lg">⌘</span>
                        Partner Portal
                    </h1>
                </div>

                <div className="p-6">
                    <div className="mb-6">
                        <label className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-2 block">Selected Theatre</label>
                        <div className="relative">
                            <select
                                onChange={(e) => {
                                    const t = theatres.find(x => x.id === e.target.value);
                                    loadScreens(t);
                                }}
                                value={selectedTheatre?.id || ''}
                                className="w-full p-3 bg-gray-50 border border-gray-200 rounded-xl appearance-none outline-none focus:ring-2 focus:ring-primary/50 font-medium"
                            >
                                {theatres.map(th => (
                                    <option key={th.id} value={th.id}>{th.name}</option>
                                ))}
                                {theatres.length === 0 && <option>No Theatres</option>}
                            </select>
                            <div className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none">▼</div>
                        </div>
                    </div>

                    <nav className="space-y-1">
                        {[
                            { id: 'overview', icon: '📊', label: 'Reports & Overview', hidden: isSubMember },
                            { id: 'shows', icon: '🎬', label: 'Show Management', hidden: isSubMember },
                            { id: 'check-in', icon: '🎫', label: 'Ticket Check-In' },
                            { id: 'screens', icon: '🏛️', label: 'Screens & Layouts', hidden: isSubMember },
                            { id: 'sub-members', icon: '👥', label: 'Sub-Members', hidden: isSubMember },
                            { id: 'security', icon: '🔒', label: 'Security' },
                        ].filter(item => !item.hidden).map(item => (
                            <button
                                key={item.id}
                                onClick={() => setActiveTab(item.id)}
                                className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all font-medium text-sm
                                    ${activeTab === item.id
                                        ? 'bg-primary/10 text-primary font-bold shadow-sm'
                                        : 'text-gray-600 hover:bg-gray-100'
                                    }`}
                            >
                                <span className="text-lg">{item.icon}</span>
                                {item.label}
                            </button>
                        ))}
                    </nav>
                </div>

                <div className="mt-auto p-6 border-t border-gray-100">
                    <div className="flex items-center gap-3 p-3 rounded-xl bg-gray-50 border border-gray-200">
                        <div className="w-10 h-10 rounded-full bg-linear-to-tr from-primary to-emerald-400 flex items-center justify-center text-white font-bold">
                            {user.name[0]}
                        </div>
                        <div className="overflow-hidden">
                            <p className="text-sm font-bold truncate">{user.name}</p>
                            <p className="text-xs text-gray-500 truncate">{user.email}</p>
                        </div>
                    </div>
                </div>
            </aside>

            {/* Mobile Sidebar - Slide-out */}
            {mobileMenuOpen && (
                <>
                    {/* Backdrop */}
                    <div
                        className="fixed inset-0 bg-black/50 backdrop-blur-sm z-40 lg:hidden"
                        onClick={() => setMobileMenuOpen(false)}
                    />

                    {/* Slide-out Menu */}
                    <aside className="fixed top-0 left-0 h-full w-72 bg-white shadow-2xl z-50 lg:hidden flex flex-col">
                        <div className="p-6 border-b border-gray-100 flex justify-between items-center">
                            <h1 className="text-xl font-bold text-gray-900 flex items-center gap-2">
                                <span className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center text-white text-lg">⌘</span>
                                Partner Portal
                            </h1>
                            <button
                                onClick={() => setMobileMenuOpen(false)}
                                className="w-8 h-8 flex items-center justify-center rounded-full hover:bg-gray-100"
                            >
                                <span className="text-2xl text-gray-500">×</span>
                            </button>
                        </div>

                        <div className="p-6">
                            <div className="mb-6">
                                <label className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-2 block">Selected Theatre</label>
                                <div className="relative">
                                    <select
                                        onChange={(e) => {
                                            const t = theatres.find(x => x.id === e.target.value);
                                            loadScreens(t);
                                        }}
                                        value={selectedTheatre?.id || ''}
                                        className="w-full p-3 bg-gray-50 border border-gray-200 rounded-xl appearance-none outline-none focus:ring-2 focus:ring-primary/50 font-medium"
                                    >
                                        {theatres.map(th => (
                                            <option key={th.id} value={th.id}>{th.name}</option>
                                        ))}
                                        {theatres.length === 0 && <option>No Theatres</option>}
                                    </select>
                                    <div className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none">▼</div>
                                </div>
                            </div>

                            <nav className="space-y-1">
                                {[
                                    { id: 'overview', icon: '📊', label: 'Reports & Overview' },
                                    { id: 'shows', icon: '🎬', label: 'Show Management' },
                                    { id: 'check-in', icon: '🎫', label: 'Ticket Check-In' },
                                    { id: 'screens', icon: '🏛️', label: 'Screens & Layouts' },
                                ].map(item => (
                                    <button
                                        key={item.id}
                                        onClick={() => { setActiveTab(item.id); setMobileMenuOpen(false); }}
                                        className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all font-medium text-sm
                                            ${activeTab === item.id
                                                ? 'bg-primary/10 text-primary font-bold shadow-sm'
                                                : 'text-gray-600 hover:bg-gray-100'
                                            }`}
                                    >
                                        <span className="text-lg">{item.icon}</span>
                                        {item.label}
                                    </button>
                                ))}
                            </nav>
                        </div>

                        <div className="mt-auto p-6 border-t border-gray-100">
                            <div className="flex items-center gap-3 p-3 rounded-xl bg-gray-50 border border-gray-200">
                                <div className="w-10 h-10 rounded-full bg-linear-to-tr from-primary to-emerald-400 flex items-center justify-center text-white font-bold">
                                    {user.name[0]}
                                </div>
                                <div className="overflow-hidden">
                                    <p className="text-sm font-bold truncate">{user.name}</p>
                                    <p className="text-xs text-gray-500 truncate">{user.email}</p>
                                </div>
                            </div>
                        </div>
                    </aside>
                </>
            )}

            {/* Main Content Area */}
            <main className="flex-1 lg:ml-72 overflow-y-auto">
                {/* Mobile Header */}
                <div className="lg:hidden sticky top-0 z-30 bg-white border-b border-gray-200 px-4 py-3 flex items-center justify-between">
                    <button
                        onClick={() => setMobileMenuOpen(true)}
                        className="w-11 h-11 flex items-center justify-center rounded-xl hover:bg-gray-100"
                    >
                        <span className="text-2xl">☰</span>
                    </button>
                    <h1 className="text-lg font-bold text-gray-900">Partner Portal</h1>
                    <div className="w-11" />
                </div>

                <div className="p-4 sm:p-8 lg:p-12">
                    <header className="flex justify-between items-center mb-10">
                        <div>
                            <h2 className="text-3xl font-bold text-gray-900">
                                {activeTab === 'overview' && 'Dashboard Overview'}
                                {activeTab === 'shows' && 'Manage Shows'}
                                {activeTab === 'check-in' && 'Ticket Check-In'}
                                {activeTab === 'screens' && 'My Screens'}
                            </h2>
                            <p className="text-gray-500 mt-1">Manage everything provided by PickMyShow from here.</p>
                        </div>
                        {/* Context Specific Actions */}
                        {activeTab === 'screens' && (
                            <button className="btn-primary px-6 py-2 rounded-xl font-bold shadow-lg shadow-primary/20">+ Add Screen</button>
                        )}
                    </header>

                    <div className="min-h-125">
                        {/* Render Tab Content */}
                        {activeTab === 'overview' && !isSubMember && <ReportsSection />}
                        {activeTab === 'check-in' && <CheckInConsole />}
                        {activeTab === 'shows' && !isSubMember && <ShowManagement screens={screens} />}
                        {activeTab === 'sub-members' && !isSubMember && (
                            <div className="glass-card p-8 rounded-2xl max-w-2xl">
                                <h3 className="text-xl font-bold mb-6">Manage Sub-Members</h3>
                                <p className="text-gray-500 mb-6 text-sm">Create up to 2 sub-members who can help with ticket check-ins and viewing bookings.</p>

                                <form className="space-y-4 mb-10" onSubmit={async (e) => {
                                    e.preventDefault();
                                    const data = new FormData(e.target);
                                    try {
                                        await api.post('/auth/create-sub-member', Object.fromEntries(data));
                                        alert("Sub-member created successfully!");
                                        e.target.reset();
                                    } catch (err) {
                                        alert(err.response?.data?.message || "Failed to create sub-member");
                                    }
                                }}>
                                    <div className="grid grid-cols-2 gap-4">
                                        <input name="name" type="text" placeholder="Member Name" className="p-3 bg-gray-50 border border-gray-100 rounded-xl outline-none" required />
                                        <input name="email" type="email" placeholder="Email" className="p-3 bg-gray-50 border border-gray-100 rounded-xl outline-none" required />
                                    </div>
                                    <input name="password" type="password" placeholder="Password" className="w-full p-3 bg-gray-50 border border-gray-100 rounded-xl outline-none" required />
                                    <button type="submit" className="w-full btn-primary py-3 rounded-xl font-bold">Create Sub-Member</button>
                                </form>
                            </div>
                        )}
                        {activeTab === 'security' && (
                            <div className="glass-card p-8 rounded-2xl max-w-md">
                                <h3 className="text-xl font-bold mb-6">Change Password</h3>
                                <form className="space-y-4" onSubmit={async (e) => {
                                    e.preventDefault();
                                    const data = new FormData(e.target);
                                    try {
                                        await api.post('/auth/change-password', Object.fromEntries(data));
                                        alert("Password changed successfully!");
                                        e.target.reset();
                                    } catch (err) {
                                        alert(err.response?.data?.message || "Failed to change password");
                                    }
                                }}>
                                    <input name="currentPassword" type="password" placeholder="Current Password" className="w-full p-3 bg-gray-50 border border-gray-100 rounded-xl outline-none" required />
                                    <input name="newPassword" type="password" placeholder="New Password" className="w-full p-3 bg-gray-50 border border-gray-100 rounded-xl outline-none" required />
                                    <button type="submit" className="w-full bg-gray-800 text-white py-3 rounded-xl font-bold">Update Password</button>
                                </form>
                            </div>
                        )}

                        {activeTab === 'screens' && (
                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                                {screens.map(screen => (
                                    <div key={screen.id} className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 hover:shadow-md transition-shadow group">
                                        <div className="flex justify-between items-start mb-4">
                                            <div className="p-3 bg-blue-50 text-blue-600 rounded-xl text-xl">🖥️</div>
                                            <button
                                                onClick={() => { setCurrentScreen(screen); setIsEditingMap(true); }}
                                                className="text-xs font-bold px-3 py-1.5 rounded-lg border border-gray-200 hover:border-primary hover:text-primary transition-colors"
                                            >
                                                Edit Map
                                            </button>
                                        </div>
                                        <h3 className="font-bold text-lg mb-1">{screen.name}</h3>
                                        <p className="text-gray-500 text-sm mb-4">Capacity: {screen.seatMap?.rows?.reduce((acc, row) => acc + row.seats.length, 0) || '0'} Seats</p>

                                        <div className="flex flex-col gap-2">
                                            {Object.entries(
                                                (screen.showTimes || []).reduce((acc, show) => {
                                                    const movieTitle = typeof show === 'string' ? "Unknown Movie" : (show.movie || "Unknown Movie");
                                                    const timeStr = typeof show === 'string' ? show : show.time;

                                                    if (!acc[movieTitle]) acc[movieTitle] = [];
                                                    acc[movieTitle].push(timeStr);
                                                    return acc;
                                                }, {})
                                            ).map(([movieTitle, times]) => (
                                                <div key={movieTitle} className="flex flex-col">
                                                    <p className="text-xs font-semibold text-gray-700">{movieTitle}:</p>
                                                    <div className="flex gap-1 flex-wrap">
                                                        {times.map((time, idx) => (
                                                            <span key={idx} className="text-xs bg-gray-100 px-2 py-1 rounded text-gray-600">
                                                                {time}
                                                            </span>
                                                        ))}
                                                    </div>
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                ))}
                                {screens.length === 0 && (
                                    <div className="text-gray-400 text-center col-span-full py-10 bg-white/50 border-2 border-dashed border-gray-200 rounded-2xl">
                                        No screens found. Add one to get started.
                                    </div>
                                )}
                            </div>
                        )}
                    </div>
                </div>
            </main>
        </div>
    );
};

export default TheatreAdminDashboard;
