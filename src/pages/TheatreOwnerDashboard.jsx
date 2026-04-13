import React, { useEffect, useState, useCallback } from 'react';
import { useSearchParams } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { getImageUrl } from '../utils/imageUtils';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import DashboardLayout from '../components/DashboardLayout';
import SeatMapEditor from '../components/SeatMapEditor';
import ReportsSection from '../components/dashboard/ReportsSection';
import CheckInConsole from '../components/dashboard/CheckInConsole';
import ShowManagement from '../components/dashboard/ShowManagement';

import DestructiveActionModal from '../components/DestructiveActionModal';


const TheatreOwnerDashboard = () => {
    const { user, logout } = useAuth();
    const [searchParams, setSearchParams] = useSearchParams();

    // Source of truth for Tab is the URL
    const activeTab = searchParams.get('tab') || 'overview';
    const setActiveTab = (tab) => {
        setSearchParams(prev => {
            prev.set('tab', tab);
            return prev;
        }, { replace: true });
    };

    const [mobileMenuOpen, setMobileMenuOpen] = useState(false); // Mobile menu state

    // Core Data
    const [theatres, setTheatres] = useState([]);
    const [selectedTheatre, setSelectedTheatre] = useState(null);
    const [screens, setScreens] = useState([]);

    // Editor State
    const [isEditingMap, setIsEditingMap] = useState(false);

    const [currentScreen, setCurrentScreen] = useState(null);
    const [initialShowScreenId, setInitialShowScreenId] = useState(null);
    const [isCreatingScreen, setIsCreatingScreen] = useState(false); // New State

    const handleNavigateToShow = (screenId) => {
        setSearchParams(prev => {
            prev.set('tab', 'shows');
            prev.set('screenId', screenId);
            return prev;
        }, { replace: true });
    };

    const handleCreateScreen = async (e) => {
        e.preventDefault();
        const data = new FormData(e.target);
        const name = data.get('name');
        if (!name) return;

        try {
            await api.post('/theatres/screen', {
                theatreId: selectedTheatre.id,
                name: name
            });
            alert("Screen created successfully!");
            setIsCreatingScreen(false);
            loadScreens(selectedTheatre);
        } catch (err) {
            console.error(err);
            alert(err.response?.data?.message || "Failed to create screen");
        }
    };

    // Deletion State
    const [deleteAction, setDeleteAction] = useState({ isOpen: false, title: '', message: '', onConfirm: null });

    const handleDeleteScreen = async (screenId, password) => {
        try {
            await api.delete(`/theatres/screens/${screenId}`, { data: { password } });
            alert("Screen deleted successfully");
            setDeleteAction({ ...deleteAction, isOpen: false });
            // Refresh
            const updatedScreens = screens.filter(s => s.id !== screenId);
            setScreens(updatedScreens);
        } catch (err) {
            console.error(err);
            alert(err.response?.data?.message || "Failed to delete screen");
        }
    };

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
                        // Priority: 1. URL ID, 2. First in list
                        const urlId = searchParams.get('theatreId');
                        const targetTheatre = (urlId && list.find(t => t.id === urlId)) || list[0];

                        setSelectedTheatre(targetTheatre);
                        // Ensure URL matches selection if not present
                        if (!urlId) {
                            setSearchParams(prev => {
                                prev.set('theatreId', targetTheatre.id);
                                return prev;
                            }, { replace: true });
                        }

                        const screensRes = await api.get(`/theatres/${targetTheatre.id}/screens`);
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
    }, []); // Run on mount only for global theatres list

    // Handle theatre selection change via URL sync
    useEffect(() => {
        const urlId = searchParams.get('theatreId');
        if (urlId && theatres.length > 0 && selectedTheatre?.id !== urlId) {
            const found = theatres.find(t => t.id === urlId);
            if (found) {
                setSelectedTheatre(found);
                loadScreens(found);
            }
        }
    }, [searchParams, theatres, selectedTheatre, loadScreens]);

    if (!user || (user.role !== 'THEATRE_OWNER' && user.role !== 'SUB_MEMBER')) {
        return <div className="p-8">Access Denied. Theatre Owners and Sub-members only.</div>;
    }

    const isSubMember = user.role === 'SUB_MEMBER';

    // Editor Rendering Logic
    if (isEditingMap && currentScreen) {
        const handleScreenSwitch = (screenId) => {
            const nextScreen = screens.find(s => s.id === screenId);
            if (nextScreen) setCurrentScreen(nextScreen);
        };



        return (
            <SeatMapEditor
                key={currentScreen.id}
                screen={currentScreen}
                onSave={() => { setIsEditingMap(false); loadScreens(selectedTheatre); }}
                onClose={() => setIsEditingMap(false)}
            />
        );
    }

    return (
        <div className="min-h-screen bg-gray-50 flex font-sans text-gray-800">
            {/* Sidebar Navigation - Desktop */}
            <aside className="w-72 bg-white border-r border-gray-200 hidden lg:flex flex-col fixed h-full z-10">
                <div className="p-6 border-b border-gray-100">
                    <h1 className="text-xl font-bold text-gray-900 flex items-center gap-2">
                        <span className="w-8 h-8 bg-emerald-600 rounded-lg flex items-center justify-center text-white text-lg">⌘</span>
                        Owner Portal
                    </h1>
                </div>

                <div className="p-6">
                    <div className="mb-6">
                        <label className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-2 block">My Theatre</label>
                        <div className="relative">
                            <select
                                onChange={(e) => {
                                    setSearchParams(prev => {
                                        prev.set('theatreId', e.target.value);
                                        return prev;
                                    }, { replace: true });
                                }}
                                value={selectedTheatre?.id || ''}
                                className="w-full p-3 bg-gray-50 border border-gray-200 rounded-xl appearance-none outline-none focus:ring-2 focus:ring-emerald-500/50 font-medium"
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
                            { id: 'overview', icon: '📊', label: 'Revenue & Reports', hidden: isSubMember },
                            { id: 'shows', icon: '🎬', label: 'Manage Shows' },
                            { id: 'check-in', icon: '🎫', label: 'Ticket Check-In' },
                            { id: 'screens', icon: '🏛️', label: 'Screens & Layouts', hidden: isSubMember }, // Restricted: Owners Only
                            { id: 'sub-members', icon: '👥', label: 'Sub-Members', hidden: isSubMember },
                            { id: 'security', icon: '🔒', label: 'Change Password' },
                        ].filter(item => !item.hidden).map(item => (
                            <button
                                key={item.id}
                                onClick={() => setActiveTab(item.id)}
                                className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all font-medium text-sm
                                    ${activeTab === item.id
                                        ? 'bg-emerald-50 text-emerald-700 font-bold shadow-sm'
                                        : 'text-gray-600 hover:bg-gray-100'
                                    }`}
                            >
                                <span className="text-lg">{item.icon}</span>
                                {item.label}
                            </button>
                        ))}

                        <button
                            onClick={() => logout()}
                            className="w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all font-medium text-sm text-red-500 hover:bg-red-50 mt-4"
                        >
                            <span className="text-lg">🚪</span>
                            Logout
                        </button>
                    </nav>
                </div>

                <div className="mt-auto p-6 border-t border-gray-100">
                    <div className="flex items-center gap-3 p-3 rounded-xl bg-gray-50 border border-gray-200">
                        <div className="w-10 h-10 rounded-full bg-linear-to-tr from-emerald-500 to-emerald-400 overflow-hidden flex items-center justify-center text-white font-bold">
                            <img
                                src={getImageUrl(user.image, 'profile')}
                                alt={user.name}
                                className="w-full h-full object-cover"
                                onError={(e) => { e.target.style.display = 'none'; }}
                            />
                            <span className="absolute">{user.name[0]}</span>
                        </div>
                        <div className="overflow-hidden">
                            <p className="text-sm font-bold truncate">{user.name}</p>
                            <p className="text-xs text-gray-500 truncate">Theatre Owner</p>
                        </div>
                    </div>
                </div>
            </aside>

            {/* Mobile Sidebar - Slide-out */}
            <AnimatePresence>
                {mobileMenuOpen && (
                    <>
                        <motion.div
                            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                            className="fixed inset-0 bg-black/50 backdrop-blur-sm z-40 lg:hidden"
                            onClick={() => setMobileMenuOpen(false)}
                        />
                        <motion.aside
                            initial={{ x: '-100%' }} animate={{ x: 0 }} exit={{ x: '-100%' }}
                            transition={{ type: "spring", stiffness: 300, damping: 30 }}
                            className="fixed top-0 left-0 h-full w-72 bg-white shadow-2xl z-50 lg:hidden flex flex-col"
                        >
                            <div className="p-6 border-b border-gray-100 flex justify-between items-center">
                                <h1 className="text-xl font-bold text-gray-900 flex items-center gap-2">
                                    <span className="w-8 h-8 bg-emerald-600 rounded-lg flex items-center justify-center text-white text-lg">⌘</span>
                                    Owner Portal
                                </h1>
                                <button
                                    onClick={() => setMobileMenuOpen(false)}
                                    className="w-8 h-8 flex items-center justify-center rounded-full hover:bg-gray-100"
                                >
                                    <span className="text-2xl text-gray-500">×</span>
                                </button>
                            </div>
                            <div className="p-6">
                                <nav className="space-y-1">
                                    {[
                                        { id: 'overview', icon: '📊', label: 'Revenue & Reports' },
                                        { id: 'shows', icon: '🎬', label: 'Manage Shows' },
                                        { id: 'check-in', icon: '🎫', label: 'Ticket Check-In' },
                                        { id: 'screens', icon: '🏛️', label: 'Screens & Layouts' },
                                    ].map(item => (
                                        <button
                                            key={item.id}
                                            onClick={() => { setActiveTab(item.id); setMobileMenuOpen(false); }}
                                            className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all font-medium text-sm
                                            ${activeTab === item.id
                                                    ? 'bg-emerald-50 text-emerald-700'
                                                    : 'text-gray-600'
                                                }`}
                                        >
                                            <span className="text-lg">{item.icon}</span>
                                            {item.label}
                                        </button>
                                    ))}
                                </nav>
                            </div>
                        </motion.aside>
                    </>
                )}
            </AnimatePresence>

            {/* Main Content Area */}
            <main className="flex-1 lg:ml-72 overflow-y-auto">
                <div className="lg:hidden sticky top-0 z-30 bg-white border-b border-gray-200 px-4 py-3 flex items-center justify-between">
                    <button onClick={() => setMobileMenuOpen(true)} className="w-11 h-11 flex items-center justify-center rounded-xl hover:bg-gray-100">
                        <span className="text-2xl">☰</span>
                    </button>
                    <h1 className="text-lg font-bold text-gray-900">Owner Portal</h1>
                    <div className="w-11" />
                </div>

                <div className={isEditingMap ? "p-0" : "p-4 sm:p-8 lg:p-12"}>
                    {!isEditingMap && (
                        <header className="flex justify-between items-center mb-10">
                            <div>
                                <h2 className="text-3xl font-black text-gray-900">
                                    {activeTab === 'overview' && 'Revenue & Insights'}
                                    {activeTab === 'shows' && 'Show Management'}
                                    {activeTab === 'check-in' && 'Ticket Check-In'}
                                    {activeTab === 'screens' && 'Theatre Screens'}
                                    {activeTab === 'sub-members' && 'Staff Management'}
                                    {activeTab === 'security' && 'Security Settings'}
                                </h2>
                                <p className="text-gray-500 font-medium mt-1">Manage screens, shows, and view your revenue performance.</p>
                            </div>
                        </header>
                    )}

                    <div className="min-h-screen">
                        {activeTab === 'overview' && !isSubMember && <ReportsSection theatreId={selectedTheatre?.id} />}
                        {activeTab === 'check-in' && <CheckInConsole />}
                        {activeTab === 'shows' && <ShowManagement screens={screens} initialScreenId={initialShowScreenId} />}
                        {activeTab === 'sub-members' && !isSubMember && (
                            <div className="glass-card p-6 md:p-10 rounded-3xl max-w-2xl shadow-sm border border-gray-50">
                                <h3 className="text-xl font-black mb-6">Manage Staff Accounts</h3>
                                <p className="text-gray-500 mb-8 text-sm font-medium leading-relaxed">Create up to 2 sub-member accounts for your staff. They can assist with ticket check-ins and basic dashbaord activities.</p>

                                <form className="space-y-6" onSubmit={async (e) => {
                                    e.preventDefault();
                                    const data = new FormData(e.target);
                                    try {
                                        await api.post('/auth/create-sub-member', Object.fromEntries(data));
                                        alert("Staff member created successfully!");
                                        e.target.reset();
                                    } catch (err) {
                                        alert(err.response?.data?.message || "Failed to create account");
                                    }
                                }}>
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                        <div className="space-y-1">
                                            <input name="name" type="text" placeholder="Name" className="w-full p-4 bg-gray-50 border border-transparent rounded-2xl outline-none focus:bg-white focus:ring-2 focus:ring-emerald-500/20" required />
                                        </div>
                                        <div className="space-y-1">
                                            <input name="email" type="email" placeholder="Email" className="w-full p-4 bg-gray-50 border border-transparent rounded-2xl outline-none focus:bg-white focus:ring-2 focus:ring-emerald-500/20" required />
                                        </div>
                                    </div>
                                    <input name="password" type="password" placeholder="Password" className="w-full p-4 bg-gray-50 border border-transparent rounded-2xl outline-none focus:bg-white focus:ring-2 focus:ring-emerald-500/20" required />
                                    <button type="submit" className="w-full bg-emerald-600 text-white py-4 rounded-2xl font-black shadow-lg shadow-emerald-600/20 hover:bg-emerald-700 transition-all">Create Staff Account</button>
                                </form>
                            </div>
                        )}
                        {activeTab === 'security' && (
                            <div className="space-y-8">
                                <div className="glass-card p-6 md:p-10 rounded-3xl max-w-md shadow-sm border border-gray-50">
                                    <h3 className="text-xl font-black mb-6">Security Update</h3>
                                    <form className="space-y-6" onSubmit={async (e) => {
                                        e.preventDefault();
                                        const data = new FormData(e.target);
                                        try {
                                            await api.post('/auth/change-password', Object.fromEntries(data));
                                            alert("Password updated successfully!");
                                            e.target.reset();
                                        } catch (err) {
                                            alert(err.response?.data?.message || "Failed to update password");
                                        }
                                    }}>
                                        <input name="currentPassword" type="password" placeholder="Current Password" className="w-full p-4 bg-gray-50 border border-transparent rounded-2xl outline-none" required />
                                        <input name="newPassword" type="password" placeholder="New Password" className="w-full p-4 bg-gray-50 border border-transparent rounded-2xl outline-none" required />
                                        <button type="submit" className="w-full bg-gray-900 text-white py-4 rounded-2xl font-black hover:bg-black transition-all">Update Secure Password</button>
                                    </form>
                                </div>

                                {/* Danger Zone */}
                                <div className="glass-card p-6 md:p-10 rounded-3xl max-w-md shadow-sm border-2 border-red-50 relative overflow-hidden">
                                    <div className="absolute top-0 right-0 p-4 opacity-5 text-red-600 text-9xl font-black">!</div>
                                    <h3 className="text-xl font-black mb-4 text-red-600">Danger Zone</h3>
                                    <p className="text-gray-500 mb-6 text-sm">Permanently delete this theatre and all its screens, shows, and data.</p>
                                    <button
                                        onClick={() => setDeleteAction({
                                            isOpen: true,
                                            title: `Delete Theatre "${selectedTheatre?.name}"?`,
                                            message: "This will permanently delete the theatre and ALL associated data (Screens, Shows, Bookings). This action is irreversible.",
                                            onConfirm: async (password) => {
                                                try {
                                                    await api.delete(`/theatres/${selectedTheatre.id}`, { data: { password } });
                                                    alert("Theatre deleted");
                                                    window.location.reload();
                                                } catch (e) {
                                                    alert(e.response?.data?.message || "Failed");
                                                }
                                            }
                                        })}
                                        className="w-full bg-red-50 text-red-600 py-4 rounded-2xl font-black hover:bg-red-600 hover:text-white transition-all border border-red-100"
                                    >
                                        Delete Theatre
                                    </button>
                                </div>
                            </div>
                        )}
                        {activeTab === 'screens' && (
                            <>
                                <div className="flex justify-between items-center mb-8">
                                    <div>
                                        <h3 className="text-xl font-bold text-gray-900">Your Screens</h3>
                                        <p className="text-gray-500 text-sm">Manage layouts and settings for each screen.</p>
                                    </div>
                                    <button
                                        onClick={() => setIsCreatingScreen(true)}
                                        className="bg-emerald-600 text-white px-6 py-3 rounded-xl font-bold shadow-lg shadow-emerald-500/20 hover:bg-emerald-700 transition-all flex items-center gap-2"
                                    >
                                        <span className="text-xl">+</span> Add New Screen
                                    </button>
                                </div>

                                <AnimatePresence>
                                    {isCreatingScreen && (
                                        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
                                            <motion.div
                                                initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                                                className="absolute inset-0 bg-black/50 backdrop-blur-sm"
                                                onClick={() => setIsCreatingScreen(false)}
                                            />
                                            <motion.div
                                                initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.9, opacity: 0 }}
                                                className="bg-white p-8 rounded-3xl shadow-xl w-full max-w-md relative z-10"
                                            >
                                                <h3 className="text-2xl font-black text-gray-900 mb-2">Add New Screen</h3>
                                                <p className="text-gray-500 mb-6">Enter a name for your new auditorium.</p>

                                                <form onSubmit={handleCreateScreen} className="space-y-4">
                                                    <div>
                                                        <label className="text-xs font-bold text-gray-400 uppercase tracking-wider block mb-2">Screen Name</label>
                                                        <input
                                                            name="name"
                                                            type="text"
                                                            placeholder="e.g. Screen 1"
                                                            className="w-full p-4 bg-gray-50 border border-gray-200 rounded-xl outline-none focus:ring-2 focus:ring-primary/50 font-bold text-lg"
                                                            autoFocus
                                                            required
                                                        />
                                                    </div>
                                                    <div className="flex gap-3 pt-4">
                                                        <button
                                                            type="button"
                                                            onClick={() => setIsCreatingScreen(false)}
                                                            className="flex-1 py-3 bg-gray-100 text-gray-600 font-bold rounded-xl hover:bg-gray-200"
                                                        >
                                                            Cancel
                                                        </button>
                                                        <button
                                                            type="submit"
                                                            className="flex-1 py-3 bg-emerald-600 text-white font-bold rounded-xl shadow-lg shadow-emerald-500/20 hover:bg-emerald-700"
                                                        >
                                                            Create Screen
                                                        </button>
                                                    </div>
                                                </form>
                                            </motion.div>
                                        </div>
                                    )}
                                </AnimatePresence>

                                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                                    {screens.map(screen => (
                                        <div key={screen.id} className="bg-white p-6 rounded-3xl shadow-sm border border-gray-50 hover:shadow-xl transition-all group relative flex flex-col h-full">
                                            {/* Header with Image */}
                                            <div className="flex items-start gap-4 mb-6">
                                                <div className="w-20 h-20 rounded-2xl overflow-hidden shadow-md border border-gray-100 shrink-0 bg-gray-50">
                                                    <img
                                                        src={getImageUrl(selectedTheatre?.image, 'theatre')}
                                                        alt={selectedTheatre?.name}
                                                        className="w-full h-full object-cover"
                                                        onError={(e) => { e.target.style.display = 'none'; e.target.parentElement.innerHTML = '<div class="w-full h-full flex items-center justify-center text-3xl">🏛️</div>'; }}
                                                    />
                                                </div>
                                                <div className="flex-1 min-w-0">
                                                    <h3 className="font-black text-xl text-gray-900 truncate" title={screen.name}>{screen.name}</h3>
                                                    <p className="text-gray-400 text-xs font-bold uppercase tracking-widest mt-1">
                                                        {(() => {
                                                            const map = screen.seatMap;
                                                            if (!map) return '0';
                                                            if (map.sections && Array.isArray(map.sections)) {
                                                                return map.sections.reduce((total, sec) =>
                                                                    total + (sec.rows || []).reduce((rowAcc, row) => rowAcc + (row.seats || []).length, 0), 0
                                                                );
                                                            }
                                                            if (map.rows && Array.isArray(map.rows)) {
                                                                return map.rows.reduce((acc, row) => acc + (row.seats || []).length, 0);
                                                            }
                                                            return '0';
                                                        })()} Seats
                                                    </p>
                                                    <div className="flex gap-2 mt-3">
                                                        {/* Quick Actions */}
                                                    </div>
                                                </div>
                                            </div>

                                            {/* Action Section */}
                                            <div className="mt-auto space-y-3">
                                                {/* Seat Map Creation Section (Private to Owner) */}
                                                <div className="p-3 bg-gray-50 rounded-2xl border border-dashed border-gray-200">
                                                    <p className="text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-2 text-center">Seat Layout Design</p>
                                                    <button
                                                        onClick={() => { setCurrentScreen(screen); setIsEditingMap(true); }}
                                                        className="w-full py-3 rounded-xl bg-gray-900 text-white font-bold hover:bg-black transition-all text-sm shadow-lg shadow-gray-200 flex items-center justify-center gap-2"
                                                    >
                                                        <span>🎨</span> Edit Seat Layout
                                                    </button>
                                                </div>

                                                <div className="grid grid-cols-2 gap-3">
                                                    <button
                                                        onClick={() => handleNavigateToShow(screen.id)}
                                                        className="col-span-2 py-3 rounded-xl bg-emerald-600 text-white font-bold hover:bg-emerald-700 transition-all text-sm shadow-lg shadow-emerald-200"
                                                    >
                                                        + Add Show
                                                    </button>

                                                    <button
                                                        onClick={() => setDeleteAction({
                                                            isOpen: true,
                                                            title: `Delete Screen "${screen.name}"?`,
                                                            message: "This will permanently remove the screen and shows. Irreversible.",
                                                            onConfirm: (password) => handleDeleteScreen(screen.id, password)
                                                        })}
                                                        className="col-span-2 py-2 text-red-400 font-bold hover:text-red-600 text-xs text-center"
                                                    >
                                                        Delete Screen
                                                    </button>
                                                </div>
                                            </div>
                                        </div>
                                    ))}
                                    {screens.length === 0 && (
                                        <div className="text-gray-400 text-center col-span-full py-20 bg-white/50 border-2 border-dashed border-gray-100 rounded-3xl">
                                            No screens found for this theatre.
                                        </div>
                                    )}
                                </div>
                            </>
                        )}
                    </div>
                </div>

                <DestructiveActionModal
                    isOpen={deleteAction.isOpen}
                    title={deleteAction.title}
                    message={deleteAction.message}
                    onClose={() => setDeleteAction({ ...deleteAction, isOpen: false })}
                    onConfirm={deleteAction.onConfirm}
                />
            </main>
        </div >
    );
};

export default TheatreOwnerDashboard;
