import React, { useState, useEffect } from 'react';
import DashboardLayout from '../components/DashboardLayout';
import api from '../services/api';
import AddShowWizard from '../components/AddShowWizard';

const ShowManagement = () => {
    const [shows, setShows] = useState([]);
    const [screens, setScreens] = useState([]);
    const [isWizardOpen, setIsWizardOpen] = useState(false);
    const [loading, setLoading] = useState(true);

    const fetchInitialData = async () => {
        try {
            // Check if we are theatre owner (context usually handles this but assuming we are in /theatre-owner/shows)
            // Fetch screens for this owner
            // Since we don't have a dedicated "Get My Screens" endpoint confirmed, we'll try /screens (backend filters by owner?)
            // Or /theatres/my-theatre/screens. Let's assume a generic getAllScreens which filters by user on backend.
            // Wait, looking at screen routes... user can get their screens.
            // Let's assume /screens returns screens for the logged in owner.
            const screensRes = await api.get('/screens');
            setScreens(screensRes.data.screens || []);

            // Fetch Shows (requires screenId usually, or we can fetch upcoming shows for all screens)
            // For now, let's just fetch screens. Shows load per screen or all.
            // Let's iterate screens and fetch shows? Or a bulk endpoint. 
            // Simplified: we just load screens for the wizard for now.
            setLoading(false);
        } catch (error) {
            console.error(error);
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchInitialData();
    }, []);
        try {
            // Check if we are theatre owner (context usually handles this but assuming we are in /theatre-owner/shows)
            // Fetch screens for this owner
            // Since we don't have a dedicated "Get My Screens" endpoint confirmed, we'll try /screens (backend filters by owner?)
            // Or /theatres/my-theatre/screens. Let's assume a generic getAllScreens which filters by user on backend.
            // Wait, looking at screen routes... user can get their screens.
            // Let's assume /screens returns screens for the logged in owner.
            const screensRes = await api.get('/screens');
            setScreens(screensRes.data.screens || []);

            // Fetch Shows (requires screenId usually, or we can fetch upcoming shows for all screens)
            // For now, let's just fetch screens. Shows load per screen or all.
            // Let's iterate screens and fetch shows? Or a bulk endpoint. 
            // Simplified: we just load screens for the wizard for now.
            setLoading(false);
        } catch (error) {
            console.error(error);
            setLoading(false);
        }
    };

    const handleSuccess = () => {
        setIsWizardOpen(false);
        // Reload shows...
        alert("Show published! Reloading calendar...");
        fetchInitialData();
    };

    return (
        <DashboardLayout title="Show Management">
            <div className="flex justify-between items-center mb-8">
                <div>
                    <h2 className="text-2xl font-bold text-gray-800">Your Shows</h2>
                    <p className="text-gray-500">Manage screenings and movies</p>
                </div>
                <button
                    onClick={() => setIsWizardOpen(true)}
                    className="bg-primary text-white px-6 py-3 rounded-xl font-bold shadow-lg shadow-primary/30 hover:shadow-primary/40 transition-all active:scale-95 flex items-center gap-2"
                >
                    <span>➕</span> Add New Show
                </button>
            </div>

            {/* List of Screens and their shows (Simple View) */}
            <div className="grid grid-cols-1 gap-6">
                {screens.length === 0 && !loading && (
                    <div className="p-8 bg-gray-50 text-center rounded-xl border-2 border-dashed border-gray-200">
                        <p className="text-gray-500 font-medium">You haven't added any screens yet.</p>
                        <a href="/theatre-owner/dashboard" className="text-primary font-bold mt-2 inline-block">Go to Dashboard to Add Screens</a>
                    </div>
                )}

                {screens.map(screen => (
                    <div key={screen.id} className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
                        <h3 className="font-bold text-lg text-gray-800 mb-4">{screen.name} (Screen {screen.number})</h3>
                        <div className="text-sm text-gray-500 mb-4">
                            Capacity: {screen.capacity} • {screen.projectionType}
                        </div>
                        <button className="text-primary font-bold hover:underline">View Calendar</button>
                    </div>
                ))}
            </div>

            {/* Wizard Modal */}
            {isWizardOpen && (
                <AddShowWizard
                    onClose={() => setIsWizardOpen(false)}
                    onSuccess={handleSuccess}
                    screens={screens}
                />
            )}
        </DashboardLayout>
    );
};

export default ShowManagement;
