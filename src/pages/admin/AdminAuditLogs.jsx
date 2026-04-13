import React, { useEffect, useState } from 'react';
import DashboardLayout from '../../components/DashboardLayout';
import api from '../../services/api';
import { ShieldAlert, Info, User, Clock, Activity } from 'lucide-react';

const AdminAuditLogs = () => {
    const [logs, setLogs] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchLogs = async () => {
            try {
                const res = await api.get('/analytics/audit-logs');
                setLogs(res.data.logs || []);
            } catch (error) {
                console.error("Failed to load audit logs", error);
            } finally {
                setLoading(false);
            }
        };

        fetchLogs();
    }, []);

    const getActionIcon = (action) => {
        if (action.includes('UNAUTHORIZED') || action.includes('FAILED')) {
            return <ShieldAlert className="w-4 h-4 text-rose-500" />;
        }
        if (action.includes('LOGIN')) return <User className="w-4 h-4 text-blue-500" />;
        return <Activity className="w-4 h-4 text-emerald-500" />;
    };

    if (loading) {
        return (
            <DashboardLayout title="System Audit Logs">
                <div className="flex h-64 items-center justify-center">
                    <p className="text-gray-400">Fetching security logs...</p>
                </div>
            </DashboardLayout>
        );
    }

    return (
        <DashboardLayout title="System Audit Logs">
            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
                <div className="p-6 border-b border-gray-50 bg-gray-50/50">
                    <h3 className="text-gray-800 font-bold flex items-center gap-2">
                        <Clock className="w-5 h-5 text-gray-500" />
                        Live Security & Activity Feed
                    </h3>
                </div>
                
                <div className="overflow-x-auto">
                    <table className="w-full text-left">
                        <thead className="bg-gray-50 text-gray-500 text-xs font-bold uppercase tracking-wider">
                            <tr>
                                <th className="px-6 py-4">Timestamp</th>
                                <th className="px-6 py-4">User</th>
                                <th className="px-6 py-4">Action</th>
                                <th className="px-6 py-4">Details</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-100">
                            {logs.map((log) => (
                                <tr key={log.id} className="hover:bg-gray-50/50 transition-colors group">
                                    <td className="px-6 py-4 text-sm text-gray-500 whitespace-nowrap">
                                        {new Date(log.createdAt).toLocaleString()}
                                    </td>
                                    <td className="px-6 py-4">
                                        <div className="flex flex-col">
                                            <span className="text-sm font-semibold text-gray-900">{log.User?.name || 'SYSTEM'}</span>
                                            <span className="text-xs text-gray-400">{log.User?.email || 'Automated Task'}</span>
                                        </div>
                                    </td>
                                    <td className="px-6 py-4">
                                        <div className="flex items-center gap-2">
                                            {getActionIcon(log.action)}
                                            <span className={`text-xs font-bold px-2 py-0.5 rounded-full ${
                                                log.action.includes('UNAUTHORIZED') 
                                                ? 'bg-rose-100 text-rose-700' 
                                                : 'bg-gray-100 text-gray-600'
                                            }`}>
                                                {log.action}
                                            </span>
                                        </div>
                                    </td>
                                    <td className="px-6 py-4">
                                        <div className="flex items-center gap-2 text-xs text-gray-500 bg-gray-50 p-2 rounded border border-gray-100">
                                            <Info className="w-3 h-3 flex-shrink-0" />
                                            <pre className="font-mono truncate max-w-xs">{JSON.stringify(log.details)}</pre>
                                        </div>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
                
                {logs.length === 0 && (
                    <div className="p-12 text-center">
                        <p className="text-gray-400">No logs found in the system registry.</p>
                    </div>
                )}
            </div>
        </DashboardLayout>
    );
};

export default AdminAuditLogs;
