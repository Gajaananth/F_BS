import React, { useState, useEffect } from 'react';
import DashboardLayout from '../../components/DashboardLayout';
import api from '../../services/api';
import { Settings, ShieldAlert, BadgeCheck, Power, Info, Save, RefreshCw } from 'lucide-react';

const AdminSettings = () => {
    const [configs, setConfigs] = useState([]);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);

    useEffect(() => {
        fetchConfigs();
    }, []);

    const fetchConfigs = async () => {
        try {
            const res = await api.get('/admin/configs');
            setConfigs(res.data.configs || []);
        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    const handleToggle = async (key, currentValue) => {
        setSaving(true);
        try {
            const newValue = !currentValue;
            await api.post('/admin/configs', { key, value: newValue });
            
            // Optimistic Update
            setConfigs(prev => prev.map(c => c.key === key ? { ...c, value: newValue } : c));
        } catch (err) {
            alert("Failed to update setting");
        } finally {
            setSaving(false);
        }
    };

    const handleInitDefaults = async () => {
        if (!window.confirm("Initialize default settings? This won't overwrite existing ones.")) return;
        setLoading(true);
        try {
            await api.post('/admin/configs/init');
            fetchConfigs();
        } finally {
            setLoading(false);
        }
    };

    return (
        <DashboardLayout title="System Configuration">
            <div className="max-w-4xl space-y-8">
                
                {/* Header Stats / Status */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    <div className="bg-emerald-500 p-6 rounded-3xl text-white shadow-xl shadow-emerald-500/20">
                        <BadgeCheck className="w-8 h-8 mb-4 opacity-80" />
                        <h3 className="text-sm font-bold opacity-80 uppercase tracking-widest">System Health</h3>
                        <p className="text-2xl font-black">All Operational</p>
                    </div>
                </div>

                {/* Main Settings List */}
                <div className="bg-white rounded-3xl border border-gray-100 shadow-sm overflow-hidden">
                    <div className="p-6 border-b border-gray-50 flex justify-between items-center bg-gray-50/50">
                        <div className="flex items-center gap-3">
                            <Settings className="w-5 h-5 text-gray-400" />
                            <h2 className="font-black text-gray-800 uppercase tracking-tight">Global Flags</h2>
                        </div>
                        <button 
                            onClick={handleInitDefaults}
                            className="text-[10px] font-black uppercase text-emerald-600 hover:text-emerald-700 flex items-center gap-1 transition-colors"
                        >
                            <RefreshCw className="w-3 h-3" /> Fix/Init Defaults
                        </button>
                    </div>

                    <div className="divide-y divide-gray-50">
                        {loading ? (
                            <div className="p-12 text-center text-gray-400 font-bold uppercase tracking-widest animate-pulse">
                                Loading configurations...
                            </div>
                        ) : configs.length === 0 ? (
                            <div className="p-12 text-center text-gray-400">
                                <ShieldAlert className="w-12 h-12 mx-auto mb-4 opacity-20" />
                                <p className="font-bold">No settings found. Click Init Defaults.</p>
                            </div>
                        ) : configs.map(config => (
                            <div key={config.id} className="p-6 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 hover:bg-gray-50/50 transition-colors">
                                <div className="space-y-1">
                                    <div className="flex items-center gap-2">
                                        <h3 className="font-black text-gray-900 tracking-tight">{config.key.replace(/_/g, ' ')}</h3>
                                        {config.key === 'MAINTENANCE_MODE' && config.value === true && (
                                            <span className="px-2 py-0.5 bg-rose-500 text-white text-[8px] font-black rounded-full animate-pulse uppercase tracking-widest">System Locked</span>
                                        )}
                                    </div>
                                    <p className="text-xs text-gray-500 font-medium max-w-sm">
                                        {config.description || 'No description provided.'}
                                    </p>
                                </div>

                                <div className="flex items-center gap-4">
                                    {typeof config.value === 'boolean' ? (
                                        <button 
                                            disabled={saving}
                                            onClick={() => handleToggle(config.key, config.value)}
                                            className={`relative w-14 h-7 rounded-full transition-all duration-300 flex items-center shadow-inner ${
                                                config.value ? 'bg-emerald-500' : 'bg-gray-200'
                                            }`}
                                        >
                                            <div className={`absolute w-5 h-5 bg-white rounded-full shadow-md transition-all duration-300 transform ${
                                                config.value ? 'translate-x-8' : 'translate-x-1'
                                            }`} />
                                            <Power className={`w-3 h-3 absolute ${config.value ? 'left-2 text-white/50' : 'right-2 text-gray-400'}`} />
                                        </button>
                                    ) : (
                                        <div className="flex items-center gap-2">
                                            <input 
                                                value={config.value}
                                                className="bg-gray-100 border-none rounded-lg p-2 text-xs font-bold w-40"
                                                readOnly
                                            />
                                            <button className="p-2 text-gray-400 hover:text-emerald-500 transition-colors">
                                                <Save className="w-4 h-4" />
                                            </button>
                                        </div>
                                    )}
                                </div>
                            </div>
                        ))}
                    </div>
                </div>

                {/* Information Notice */}
                <div className="p-8 bg-gradient-to-br from-amber-50 to-orange-50 rounded-[2.5rem] border border-amber-100 flex gap-6 shadow-sm">
                    <div className="w-14 h-14 bg-amber-500 text-white rounded-2xl flex items-center justify-center shadow-lg shadow-amber-500/20 shrink-0">
                        <Info className="w-8 h-8" />
                    </div>
                    <div className="space-y-2">
                        <h4 className="text-lg font-black text-amber-900 uppercase tracking-tight">System Integrity Warning</h4>
                        <p className="text-sm text-amber-800/80 leading-relaxed font-medium">
                            Setting changes impact live sessions **instantly**. Maintenance mode prevents all new seat locks while allowing existing users to checkout.
                        </p>
                    </div>
                </div>

            </div>
        </DashboardLayout>
    );
};

export default AdminSettings;
