import React, { useState, useEffect } from 'react';
import api from '../services/api';
import { motion, AnimatePresence } from 'framer-motion';

const SeatMapEditor = ({ screen, onSave }) => {
    const [rows, setRows] = useState(screen.seatMap?.rows || []);
    const [gridSize, setGridSize] = useState({ r: rows.length || 8, c: rows[0]?.seats?.length || 10 });

    // Zoom/Pan State
    const [scale, setScale] = useState(0.8);
    const [mousePos, setMousePos] = useState({ x: 0, y: 0 });
    const [hoveredSeat, setHoveredSeat] = useState(null);

    const [zones, setZones] = useState([
        { name: 'Standard', price: 150, color: 'bg-white border-gray-300', text: 'text-gray-600' },
        { name: 'Premium', price: 250, color: 'bg-yellow-50 border-yellow-300', text: 'text-yellow-700' },
        { name: 'VIP', price: 500, color: 'bg-purple-50 border-purple-300', text: 'text-purple-700' },
        { name: 'Blocked', price: 0, color: 'bg-gray-200 border-gray-300 opacity-40', text: 'text-gray-400' }
    ]);
    const [selectedZone, setSelectedZone] = useState('Standard');

    // Stats Calculation
    const stats = zones.filter(z => z.name !== 'Blocked').map(z => {
        let count = 0;
        rows.forEach(r => r.seats.forEach(s => {
            if (s.type === z.name && s.status !== 'blocked') count++;
        }));
        return { ...z, count, total: count * z.price };
    });

    const updateGrid = (r, c) => {
        const newRows = [];
        const labels = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
        for (let i = 0; i < r; i++) {
            const rowLabel = labels[i] || `R${i + 1}`;
            const existingRow = rows[i];
            const rowSeats = [];

            for (let j = 1; j <= c; j++) {
                const existingSeat = existingRow?.seats?.find(s => s.number === j);
                if (existingSeat) {
                    rowSeats.push(existingSeat);
                } else {
                    rowSeats.push({ number: j, status: 'available', price: 150, type: 'Standard' });
                }
            }
            newRows.push({ rowNumber: rowLabel, seats: rowSeats });
        }
        setRows(newRows);
        setGridSize({ r, c });
    };

    useEffect(() => {
        if (!screen.seatMap || !screen.seatMap.rows || screen.seatMap.rows.length === 0) {
            updateGrid(gridSize.r, gridSize.c);
        }
    }, [screen]);

    const handleSeatClick = (rowIndex, seatIndex) => {
        const newRows = [...rows];
        const seat = newRows[rowIndex].seats[seatIndex];
        const zone = zones.find(z => z.name === selectedZone);

        if (selectedZone === 'Blocked') {
            seat.status = seat.status === 'blocked' ? 'available' : 'blocked';
        } else {
            seat.type = selectedZone;
            seat.price = zone.price;
            seat.status = 'available';
        }
        newRows[rowIndex].seats[seatIndex] = seat;
        setRows(newRows);
    };

    const handleMouseMove = (e) => {
        setMousePos({ x: e.clientX, y: e.clientY });
    };

    const saveMap = async () => {
        try {
            await api.put(`/theatres/screen/${screen.id}/seat-map`, {
                seatMap: { rows }
            });
            alert('Seat Map Saved Successfully!');
            if (onSave) onSave();
        } catch (error) {
            alert('Failed to save map');
        }
    };

    return (
        <div className="flex h-full bg-gray-50 rounded-2xl overflow-hidden border border-gray-200" onMouseMove={handleMouseMove}>

            {/* Left: Visualization Area */}
            <div className="flex-1 relative overflow-hidden bg-gray-100/50">
                {/* Zoom Controls */}
                <div className="absolute top-4 right-4 z-20 flex flex-col gap-2 bg-white rounded-lg shadow-sm p-1">
                    <button onClick={() => setScale(Math.min(scale + 0.1, 2))} className="w-8 h-8 flex items-center justify-center font-bold text-gray-600 hover:bg-gray-50 rounded">+</button>
                    <button onClick={() => setScale(Math.max(scale - 0.1, 0.4))} className="w-8 h-8 flex items-center justify-center font-bold text-gray-600 hover:bg-gray-50 rounded">-</button>
                </div>

                <div className="w-full h-full overflow-auto flex items-center justify-center p-20 cursor-grab active:cursor-grabbing">
                    <motion.div
                        style={{ scale }}
                        drag
                        dragConstraints={{ left: -1000, right: 1000, top: -1000, bottom: 1000 }}
                        className="bg-white/80 backdrop-blur border border-white p-12 rounded-3xl shadow-xl"
                    >
                        <div className="mb-12 text-center pointer-events-none select-none">
                            <div className="w-64 h-2 bg-gradient-to-r from-transparent via-gray-300 to-transparent mx-auto rounded-full mb-2"></div>
                            <p className="text-[10px] text-gray-400 tracking-[0.4em] uppercase">Stage</p>
                        </div>

                        <div className="flex flex-col gap-2">
                            {rows.map((row, rIdx) => (
                                <div key={row.rowNumber} className="flex gap-4 justify-center items-center">
                                    <div className="w-4 text-right text-[10px] font-bold text-gray-400 select-none">{row.rowNumber}</div>
                                    <div className="flex gap-1">
                                        {row.seats.map((seat, sIdx) => {
                                            const isBlocked = seat.status === 'blocked';
                                            const zone = zones.find(z => z.name === seat.type) || zones[0];
                                            const seatColor = isBlocked ? zones.find(z => z.name === 'Blocked').color : zone.color;

                                            return (
                                                <div
                                                    key={seat.number}
                                                    onClick={() => handleSeatClick(rIdx, sIdx)}
                                                    onMouseEnter={() => setHoveredSeat({ ...seat, row: row.rowNumber })}
                                                    onMouseLeave={() => setHoveredSeat(null)}
                                                    className={`w-7 h-7 rounded-t-lg border flex items-center justify-center text-[9px] font-medium cursor-pointer transition-all hover:scale-125 hover:z-10 shadow-sm
                                                        ${seatColor} ${isBlocked ? 'text-gray-400' : 'text-gray-600'}`}
                                                >
                                                    {seat.number}
                                                </div>
                                            )
                                        })}
                                    </div>
                                </div>
                            ))}
                        </div>
                    </motion.div>
                </div>
            </div>

            {/* Right: Controls & Stats Sidebar */}
            <div className="w-80 bg-white border-l border-gray-200 flex flex-col z-20 shadow-xl">
                <div className="p-6 border-b border-gray-100">
                    <div className="flex justify-between items-center mb-4">
                        <label className="text-xs font-bold text-gray-400 uppercase tracking-wider">Grid Dimensions</label>
                    </div>
                    <div className="flex items-center gap-2 mb-4">
                        <input
                            type="number" min="1" max="26" value={gridSize.r}
                            onChange={e => updateGrid(parseInt(e.target.value), gridSize.c)}
                            className="w-16 p-2 rounded-lg border border-gray-200 text-center font-bold text-gray-700 bg-gray-50"
                        />
                        <span className="text-gray-400">×</span>
                        <input
                            type="number" min="1" max="20" value={gridSize.c}
                            onChange={e => updateGrid(gridSize.r, parseInt(e.target.value))}
                            className="w-16 p-2 rounded-lg border border-gray-200 text-center font-bold text-gray-700 bg-gray-50"
                        />
                    </div>
                </div>

                <div className="p-6 flex-1 overflow-y-auto">
                    <label className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-4 block">Paint Tools</label>
                    <div className="grid gap-3">
                        {zones.map(zone => (
                            <button
                                key={zone.name}
                                onClick={() => setSelectedZone(zone.name)}
                                className={`flex items-center justify-between p-3 rounded-xl border-2 transition-all group
                                    ${selectedZone === zone.name ? 'border-primary bg-primary/5' : 'border-transparent bg-gray-50 hover:bg-gray-100'}
                                `}
                            >
                                <div className="flex items-center gap-3">
                                    <div className={`w-4 h-4 rounded-full ${zone.color.split(' ')[0]} border ${zone.color.split(' ')[1]}`}></div>
                                    <div className="text-left">
                                        <div className={`text-sm font-bold ${zone.text}`}>{zone.name}</div>
                                        {zone.price > 0 && <div className="text-[10px] text-gray-400">Rs {zone.price}</div>}
                                    </div>
                                </div>
                                {selectedZone === zone.name && <span className="text-primary text-lg">●</span>}
                            </button>
                        ))}
                    </div>

                    <div className="mt-8">
                        <label className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-4 block">Revenue Projection</label>
                        <div className="space-y-3">
                            {stats.map(stat => (
                                <div key={stat.name} className="flex justify-between items-center text-sm">
                                    <span className="text-gray-600">{stat.name} ({stat.count})</span>
                                    <span className="font-bold text-gray-800">Rs {stat.total.toLocaleString()}</span>
                                </div>
                            ))}
                            <div className="h-px bg-gray-100 my-2"></div>
                            <div className="flex justify-between items-center text-sm font-bold">
                                <span>Total Capacity</span>
                                <span className="text-primary">{rows.reduce((acc, r) => acc + r.seats.filter(s => s.status !== 'blocked').length, 0)} Seats</span>
                            </div>
                            <div className="flex justify-between items-center text-lg font-bold">
                                <span>Max Revenue</span>
                                <span className="text-emerald-600">Rs {stats.reduce((acc, s) => acc + s.total, 0).toLocaleString()}</span>
                            </div>
                        </div>
                    </div>
                </div>

                <div className="p-6 border-t border-gray-100 bg-gray-50">
                    <button onClick={saveMap} className="w-full btn-primary py-3 rounded-xl shadow-lg shadow-primary/20 font-bold hover:scale-[1.02] transition-transform">
                        Save Layout Match
                    </button>
                </div>
            </div>

            {/* Custom Tooltip */}
            <AnimatePresence>
                {hoveredSeat && (
                    <motion.div
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: 10 }}
                        className="fixed z-50 pointer-events-none bg-gray-900/90 text-white backdrop-blur-md px-3 py-2 rounded-lg shadow-xl"
                        style={{
                            left: mousePos.x + 15,
                            top: mousePos.y - 15
                        }}
                    >
                        <div className="text-[10px] font-bold text-gray-400 uppercase">{hoveredSeat.type}</div>
                        <div className="flex items-center gap-2 font-medium">
                            <span>{hoveredSeat.row}{hoveredSeat.number}</span>
                            {hoveredSeat.status !== 'blocked' && <span className="text-emerald-400">Rs {hoveredSeat.price}</span>}
                        </div>
                        {hoveredSeat.status === 'blocked' && <span className="text-[10px] text-red-400 uppercase font-bold">Blocked</span>}
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
};

export default SeatMapEditor;
