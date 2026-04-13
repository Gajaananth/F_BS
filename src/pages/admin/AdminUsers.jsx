import React, { useEffect, useState } from 'react';
import api from '../../services/api';
import DashboardLayout from '../../components/DashboardLayout';
import { motion, AnimatePresence } from 'framer-motion';
import { Users, UserPlus, Search, Trash2, Shield, User as UserIcon, X, Check, Loader2 } from 'lucide-react';

const AdminUsers = () => {
    const [users, setUsers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');
    const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);

    // Create Staff State
    const [newStaff, setNewStaff] = useState({ name: '', email: '', password: '' });
    const [creating, setCreating] = useState(false);
    const [deletingMap, setDeletingMap] = useState({});

    const fetchUsers = async () => {
        setLoading(true);
        try {
            const res = await api.get('/auth/users');
            setUsers(res.data.users || []);
        } catch (error) {
            console.error("Failed to fetch users", error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchUsers();
    }, []);

    const handleDelete = async (userId, userName) => {
        if (!window.confirm(`Are you sure you want to delete user "${userName}"?`)) return;

        setDeletingMap(prev => ({ ...prev, [userId]: true }));
        try {
            await api.delete(`/auth/users/${userId}`);
            // Success feedback could be toast here
            await fetchUsers();
        } catch (error) {
            alert(error.response?.data?.message || "Failed to delete user");
        } finally {
            setDeletingMap(prev => {
                const newMap = { ...prev };
                delete newMap[userId];
                return newMap;
            });
        }
    };

    const handleCreateStaff = async (e) => {
        e.preventDefault();
        setCreating(true);
        try {
            await api.post('/auth/create-sub-member', {
                ...newStaff,
                role: 'SUB_MEMBER' // System Staff
            });
            setIsCreateModalOpen(false);
            setNewStaff({ name: '', email: '', password: '' });
            fetchUsers();
            alert("System staff created successfully!");
        } catch (error) {
            alert(error.response?.data?.message || "Failed to create staff");
        } finally {
            setCreating(false);
        }
    };

    const filteredUsers = users.filter(u =>
        (u.name?.toLowerCase() || '').includes(searchTerm.toLowerCase()) ||
        (u.email?.toLowerCase() || '').includes(searchTerm.toLowerCase()) ||
        (u.role?.toLowerCase() || '').includes(searchTerm.toLowerCase())
    );

    return (
        <DashboardLayout title="User Management">
            <div className="space-y-8">
                {/* Header Actions */}
                <div className="flex flex-col md:flex-row gap-4 justify-between items-start md:items-center bg-white p-6 rounded-[2rem] border border-gray-100 shadow-sm">
                    <div className="relative w-full md:w-96 group">
                        <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400 group-focus-within:text-primary transition-colors" />
                        <input
                            type="text"
                            placeholder="Search users, roles, or emails..."
                            className="w-full pl-12 pr-4 py-3.5 bg-gray-50 border border-transparent rounded-2xl outline-none focus:bg-white focus:ring-4 focus:ring-primary/10 transition-all font-medium text-sm"
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                        />
                    </div>
                    <button
                        onClick={() => setIsCreateModalOpen(true)}
                        className="flex items-center gap-2 px-8 py-4 bg-primary text-white rounded-2xl font-black text-sm shadow-xl shadow-primary/20 hover:scale-[1.02] active:scale-[0.98] transition-all"
                    >
                        <UserPlus className="w-5 h-5" />
                        Add System Staff
                    </button>
                </div>

                {/* Users List */}
                <div className="bg-white rounded-[2rem] border border-gray-100 shadow-sm overflow-hidden">
                    {loading ? (
                        <div className="flex justify-center items-center py-24">
                            <Loader2 className="w-10 h-10 text-primary animate-spin" />
                        </div>
                    ) : filteredUsers.length === 0 ? (
                        <div className="py-24 text-center">
                            <div className="w-20 h-20 bg-gray-50 rounded-full flex items-center justify-center mx-auto mb-4 text-gray-300">
                                <Users className="w-10 h-10" />
                            </div>
                            <p className="text-gray-400 font-bold">No users found.</p>
                        </div>
                    ) : (
                        <div className="overflow-x-auto">
                            <table className="w-full">
                                <thead>
                                    <tr className="bg-gray-50/50 border-b border-gray-50">
                                        <th className="text-left px-8 py-5 text-[10px] font-black text-gray-400 uppercase tracking-widest">User Details</th>
                                        <th className="text-left px-8 py-5 text-[10px] font-black text-gray-400 uppercase tracking-widest">Role</th>
                                        <th className="text-left px-8 py-5 text-[10px] font-black text-gray-400 uppercase tracking-widest">Joined On</th>
                                        <th className="text-right px-8 py-5 text-[10px] font-black text-gray-400 uppercase tracking-widest">Actions</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-gray-50">
                                    {filteredUsers.map((u) => (
                                        <tr key={u.id} className="hover:bg-gray-50/30 transition-colors">
                                            <td className="px-8 py-5">
                                                <div className="flex items-center gap-4">
                                                    <div className="w-10 h-10 bg-gray-100 rounded-xl flex items-center justify-center text-gray-500 font-bold uppercase">
                                                        {u.name[0]}
                                                    </div>
                                                    <div>
                                                        <div className="font-bold text-gray-900">{u.name}</div>
                                                        <div className="text-xs text-gray-400 font-medium">{u.email}</div>
                                                    </div>
                                                </div>
                                            </td>
                                            <td className="px-8 py-5">
                                                <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest
                                                    ${u.role === 'SUPER_ADMIN' ? 'bg-red-50 text-red-600' :
                                                        u.role === 'ADMIN' ? 'bg-blue-50 text-blue-600' :
                                                            u.role === 'THEATRE_OWNER' ? 'bg-emerald-50 text-emerald-600' :
                                                                'bg-gray-100 text-gray-500'}
                                                `}>
                                                    {u.role === 'SUB_MEMBER' ? 'STAFF' : u.role.split('_').join(' ')}
                                                </span>
                                            </td>
                                            <td className="px-8 py-5 text-sm font-medium text-gray-500">
                                                {new Date(u.createdAt).toLocaleDateString()}
                                            </td>
                                            <td className="px-8 py-5 text-right">
                                                <button
                                                    disabled={u.role === 'SUPER_ADMIN' || deletingMap[u.id]}
                                                    onClick={() => handleDelete(u.id, u.name)}
                                                    className="p-3 bg-red-50 text-red-500 rounded-xl hover:bg-red-500 hover:text-white transition-all disabled:opacity-30 disabled:grayscale flex items-center justify-center ml-auto"
                                                >
                                                    {deletingMap[u.id] ? (
                                                        <Loader2 className="w-4 h-4 animate-spin" />
                                                    ) : (
                                                        <Trash2 className="w-4 h-4" />
                                                    )}
                                                </button>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    )}
                </div>
            </div>

            {/* Create Staff Modal */}
            <AnimatePresence>
                {isCreateModalOpen && (
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="fixed inset-0 bg-black/60 backdrop-blur-sm z-[100] flex items-center justify-center p-6"
                        onClick={() => setIsCreateModalOpen(false)}
                    >
                        <motion.div
                            initial={{ scale: 0.9, y: 20 }}
                            animate={{ scale: 1, y: 0 }}
                            exit={{ scale: 0.9, y: 20 }}
                            className="bg-white rounded-[3rem] p-10 max-w-lg w-full shadow-2xl relative overflow-hidden"
                            onClick={e => e.stopPropagation()}
                        >
                            <div className="absolute top-0 right-0 w-32 h-32 bg-primary/5 rounded-full -mr-16 -mt-16 blur-2xl"></div>

                            <button
                                onClick={() => setIsCreateModalOpen(false)}
                                className="absolute top-8 right-8 w-10 h-10 bg-gray-50 rounded-full flex items-center justify-center hover:bg-gray-100 transition-colors"
                            >
                                <X className="w-5 h-5 text-gray-400" />
                            </button>

                            <div className="flex items-center gap-4 mb-8">
                                <div className="w-16 h-16 bg-primary/10 text-primary rounded-[1.5rem] flex items-center justify-center shadow-lg shadow-primary/10">
                                    <Shield className="w-8 h-8" />
                                </div>
                                <div>
                                    <h3 className="text-2xl font-black text-gray-900 leading-tight">Create System Staff</h3>
                                    <p className="text-gray-400 font-medium">Add a new administrative member.</p>
                                </div>
                            </div>

                            <form onSubmit={handleCreateStaff} className="space-y-5">
                                <div className="space-y-1.5">
                                    <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-1">Full Name</label>
                                    <input
                                        type="text"
                                        required
                                        placeholder="e.g. John Doe"
                                        className="w-full p-4 bg-gray-50 border border-transparent rounded-2xl outline-none focus:bg-white focus:ring-4 focus:ring-primary/10 transition-all font-medium"
                                        value={newStaff.name}
                                        onChange={e => setNewStaff({ ...newStaff, name: e.target.value })}
                                    />
                                </div>
                                <div className="space-y-1.5">
                                    <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-1">Email Address</label>
                                    <input
                                        type="email"
                                        required
                                        placeholder="staff@pickmyshow.com"
                                        className="w-full p-4 bg-gray-50 border border-transparent rounded-2xl outline-none focus:bg-white focus:ring-4 focus:ring-primary/10 transition-all font-medium"
                                        value={newStaff.email}
                                        onChange={e => setNewStaff({ ...newStaff, email: e.target.value })}
                                    />
                                </div>
                                <div className="space-y-1.5">
                                    <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-1">Temporary Password</label>
                                    <input
                                        type="password"
                                        required
                                        placeholder="••••••••"
                                        className="w-full p-4 bg-gray-50 border border-transparent rounded-2xl outline-none focus:bg-white focus:ring-4 focus:ring-primary/10 transition-all font-medium"
                                        value={newStaff.password}
                                        onChange={e => setNewStaff({ ...newStaff, password: e.target.value })}
                                    />
                                </div>

                                <div className="pt-4">
                                    <button
                                        type="submit"
                                        disabled={creating}
                                        className="w-full py-5 bg-gray-900 text-white rounded-[1.5rem] font-black text-sm shadow-xl shadow-gray-900/20 hover:scale-[1.02] active:scale-[0.98] transition-all disabled:opacity-50 disabled:scale-100 flex items-center justify-center gap-2"
                                    >
                                        {creating ? <Loader2 className="w-5 h-5 animate-spin" /> : "Create Access Credentials"}
                                    </button>
                                </div>
                            </form>
                        </motion.div>
                    </motion.div>
                )}
            </AnimatePresence>
        </DashboardLayout>
    );
};

export default AdminUsers;
