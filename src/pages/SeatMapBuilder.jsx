import React, { useState, useEffect } from 'react';
import DashboardLayout from '../components/DashboardLayout';
import api from '../services/api';
import { useLocation, useNavigate } from 'react-router-dom';

const SeatMapBuilder = () => {
    const location = useLocation();
    const navigate = useNavigate();
    // Helper to get query param if we are editing? For now assumed Create New.

    const [theatres, setTheatres] = useState([]);
    const [selectedTheatreId, setSelectedTheatreId] = useState('');
    const [screens, setScreens] = useState([]);
    const [selectedScreenId, setSelectedScreenId] = useState(new URLSearchParams(location.search).get('screenId') || '');

    // Grid Config
    const [rows, setRows] = useState(10);
    const [cols, setCols] = useState(15);
    const [seatMap, setSeatMap] = useState([]); // 2D Array or Object

    // Tools: 'standard', 'premium', 'vip', 'blocked', 'erase'
    const [activeTool, setActiveTool] = useState('standard');
    const [isSaving, setIsSaving] = useState(false);

    useEffect(() => {
        fetchTheatres();
        initializeGrid(10, 15);
    }, []);

    const fetchTheatres = async () => {
        try {
            const res = await api.get('/theatres'); // getMyTheatres
            setTheatres(res.data.theatres || []);
        } catch (e) {
            console.error("Failed to fetch theatres", e);
        }
    };

    const fetchScreens = async (theatreId) => {
        try {
            const res = await api.get(`/theatres/${theatreId}/screens`);
            setScreens(res.data.screens || []);
        } catch (e) {
            console.error("Failed to fetch screens", e);
        }
    };

    const handleTheatreChange = (id) => {
        setSelectedTheatreId(id);
        setSelectedScreenId('');
        if (id) fetchScreens(id);
    };

    const initializeGrid = (r, c) => {
        const newMap = [];
        for (let i = 0; i < r; i++) {
            const row = [];
            for (let j = 0; j < c; j++) {
                row.push({
                    id: `${i}-${j}`,
                    rowLabel: String.fromCharCode(65 + i),
                    colLabel: (j + 1).toString(),
                    type: 'none', // none, standard, premium, vip
                    status: 'available'
                });
            }
            newMap.push(row);
        }
        setSeatMap(newMap);
    };

    const handleCellClick = (rowIndex, colIndex) => {
        const newMap = [...seatMap];
        const cell = newMap[rowIndex][colIndex];

        if (activeTool === 'erase') {
            cell.type = 'none';
        } else {
            cell.type = activeTool;
        }
        setSeatMap(newMap);
    };

    const saveSeatMap = async () => {
        if (!selectedScreenId) {
            alert("Please select a screen to assign this map to.");
            return;
        }
        setIsSaving(true);
        try {
            // Format for Backend (Wrap grid rows into a 'Main Hall' section)
            const rowsData = [];
            for (let r = 0; r < rows; r++) {
                const seats = [];
                for (let c = 0; c < cols; c++) {
                    const cell = seatMap[r][c];
                    if (cell.type !== 'none') {
                        seats.push({
                            number: cell.colLabel,
                            status: "available",
                            type: cell.type.charAt(0).toUpperCase() + cell.type.slice(1), 
                            price: cell.type === 'vip' ? 2000 : (cell.type === 'premium' ? 1500 : 1000),
                            isBookable: true,
                            isSpacer: false,
                            // Positioning for backend
                            x: c * 34,
                            y: r * 34
                        });
                    } else {
                        // Backend expects 'spacer' for empty gaps in our advanced controller
                        seats.push({ status: 'spacer', x: c * 34, y: r * 34 });
                    }
                }
                rowsData.push({
                    rowLabel: String.fromCharCode(65 + r),
                    seats: seats
                });
            }

            const payload = {
                seatMapData: {
                    sections: [
                        {
                            name: "Main Hall",
                            x: 0, y: 0,
                            rotation: 0,
                            width: cols * 34,
                            height: rows * 34,
                            rows: rowsData
                        }
                    ],
                    categories: [
                        { id: 'standard', name: 'Standard', color: '#3b82f6' },
                        { id: 'premium', name: 'Premium', color: '#a855f7' },
                        { id: 'vip', name: 'Vip', color: '#eab308' }
                    ]
                }
            };

            const res = await api.post(`/seat-maps/save/${selectedScreenId}`, payload);
            const versionId = res.data.version.id;
            
            // Immediately publish after saving for this "Builder" flow
            await api.put(`/seat-maps/${versionId}/publish`);
            
            alert("Seat Map Published Successfully!");
            navigate(`/theatre-owner/cinemas`);
        } catch (err) {
            console.error(err);
            alert("Failed to save map: " + (err.response?.data?.message || err.message));
        } finally {
            setIsSaving(false);
        }
    };

    return (
        <DashboardLayout title="Seat Map Builder">
            <div className="flex flex-col h-[calc(100vh-140px)] gap-4">
                {/* Controls */}
                <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-100 flex justify-between items-center">
                    <div className="flex gap-4 items-center">
                        <select
                            value={selectedTheatreId}
                            onChange={(e) => handleTheatreChange(e.target.value)}
                            className="p-2 border rounded-lg bg-gray-50"
                        >
                            <option value="">Select Theatre</option>
                            {theatres.map(t => <option key={t.id} value={t.id}>{t.name}</option>)}
                        </select>

                        <select
                            value={selectedScreenId}
                            onChange={(e) => setSelectedScreenId(e.target.value)}
                            className="p-2 border rounded-lg bg-gray-50"
                            disabled={!selectedTheatreId}
                        >
                            <option value="">Select Screen</option>
                            {screens.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
                        </select>
                        <div className="bg-gray-200 h-8 w-px mx-2"></div>
                        <div className="flex gap-2">
                            {['standard', 'premium', 'vip', 'erase'].map(tool => (
                                <button
                                    key={tool}
                                    onClick={() => setActiveTool(tool)}
                                    className={`px-4 py-2 rounded-lg font-bold capitalize transition-all ${activeTool === tool ? 'bg-gray-900 text-white shadow-lg' : 'bg-gray-100 text-gray-500 hover:bg-gray-200'}`}
                                >
                                    {tool}
                                </button>
                            ))}
                        </div>
                    </div>
                    <button
                        onClick={saveSeatMap}
                        disabled={isSaving}
                        className="bg-green-600 text-white px-6 py-2 rounded-lg font-bold hover:bg-green-700 disabled:opacity-50"
                    >
                        {isSaving ? 'Publishing...' : 'Publish Map'}
                    </button>
                </div>

                {/* Canvas */}
                <div className="flex-1 bg-gray-50 rounded-xl border border-gray-200 overflow-auto p-8 flex justify-center items-start">
                    <div className="grid gap-2" style={{ gridTemplateColumns: `repeat(${cols}, minmax(40px, 1fr))` }}>
                        {seatMap.map((row, rIndex) => (
                            row.map((cell, cIndex) => (
                                <div
                                    key={cell.id}
                                    onClick={() => handleCellClick(rIndex, cIndex)}
                                    className={`w-10 h-10 rounded-lg flex items-center justify-center text-xs font-bold cursor-pointer transition-all hover:scale-105 border 
                                        ${cell.type === 'none' ? 'bg-white border-gray-200 text-gray-300' : ''}
                                        ${cell.type === 'standard' ? 'bg-blue-100 border-blue-300 text-blue-700' : ''}
                                        ${cell.type === 'premium' ? 'bg-purple-100 border-purple-300 text-purple-700' : ''}
                                        ${cell.type === 'vip' ? 'bg-yellow-100 border-yellow-300 text-yellow-700' : ''}
                                    `}
                                >
                                    {cell.type !== 'none' && cell.colLabel}
                                </div>
                            ))
                        ))}
                    </div>
                </div>
            </div>
        </DashboardLayout>
    );
};

export default SeatMapBuilder;
