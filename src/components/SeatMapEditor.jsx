import React, { useState, useEffect, useCallback } from 'react';
import api from '../services/api';
import CanvasSeatMap from './seatmap/CanvasSeatMap';
import { v4 as uuidv4 } from 'uuid';

const SeatMapEditor = ({ screen, onSave, onClose }) => {
    const [editorMode, setEditorMode] = useState('LAYOUT'); // 'LAYOUT', 'SEATING', 'PAINT'
    const [sections, setSections] = useState([]);
    const [categories, setCategories] = useState([
        { id: 1, name: 'ODC', price: 800, color: '#3b82f6' },
        { id: 2, name: 'VIP', price: 1500, color: '#eab308' },
        { id: 3, name: 'Custom', price: 1000, color: '#a855f7' }
    ]);
    const [selectedSectionId, setSelectedSectionId] = useState(null);
    const [paintTool, setPaintTool] = useState(null); // categoryId or 'blocked' or 'spacer'
    const [isSaving, setIsSaving] = useState(false);
    const [isLoading, setIsLoading] = useState(true);
    const [versionInfo, setVersionInfo] = useState(null);
    const [selectedSeat, setSelectedSeat] = useState(null); // Last clicked seat { sectionId, rowIdx, seatIdx }
    const [selectedSeats, setSelectedSeats] = useState([]); // Array of { sectionId, rowIdx, seatIdx }
    const [isDrawerCollapsed, setIsDrawerCollapsed] = useState(false);

    // Auto-Fill Form State
    const [autoFillConfig, setAutoFillConfig] = useState({
        rows: 5,
        seats: 10,
        rowLabel: 'A',
        numberingFormat: 'Letters-Numbers',
        sectionPosition: 'None',
        prefix: '',
        defaultCategoryId: null
    });
    const [plannedCapacity, setPlannedCapacity] = useState(0);
    const [isConfiguringCapacity, setIsConfiguringCapacity] = useState(false);
    const [validationError, setValidationError] = useState('');

    const [history, setHistory] = useState([]);
    const [historyIndex, setHistoryIndex] = useState(-1);

    const pushToHistory = useCallback((currentSections) => {
        const nextHistory = history.slice(0, historyIndex + 1);
        nextHistory.push(JSON.parse(JSON.stringify(currentSections)));
        if (nextHistory.length > 20) nextHistory.shift();
        setHistory(nextHistory);
        setHistoryIndex(nextHistory.length - 1);
    }, [history, historyIndex]);

    const undo = useCallback(() => {
        if (historyIndex > 0) {
            setSections(JSON.parse(JSON.stringify(history[historyIndex - 1])));
            setHistoryIndex(historyIndex - 1);
        }
    }, [history, historyIndex]);

    const redo = useCallback(() => {
        if (historyIndex < history.length - 1) {
            setSections(JSON.parse(JSON.stringify(history[historyIndex + 1])));
            setHistoryIndex(historyIndex + 1);
        }
    }, [history, historyIndex]);

    // Initial Load & Migration
    useEffect(() => {
        const loadMap = async () => {
            setIsLoading(true);
            try {
                const res = await api.get(`/seat-maps/screen/${screen.id}`);
                const versions = res.data.versions;

                // Sort by version desc
                versions.sort((a, b) => b.version - a.version);

                const draft = versions.find(v => v.status === 'DRAFT');
                const active = versions.find(v => v.status === 'ACTIVE');

                const targetVersion = draft || active;

                if (targetVersion) {
                    const resDetails = await api.get(`/seat-maps/version/${targetVersion.id}`);
                    const meta = resDetails.data.version.metadata;
                    if (meta) {
                        setSections(meta.sections || []);
                        setCategories(meta.categories || []);
                        setPlannedCapacity(meta.plannedCapacity || 0);
                        // If we loaded an ACTIVE version, we don't set versionInfo yet 
                        // because saveDraft will create a NEW DRAFT.
                        if (targetVersion.status === 'DRAFT') {
                            setVersionInfo(resDetails.data.version);
                        }
                    }
                } else if (sections.length === 0 && screen.seatMap && screen.seatMap.rows && screen.seatMap.rows.length > 0) {
                    // Legacy Migration - Only if nothing exists yet
                    const legacyRows = screen.seatMap.rows;
                    const mainSection = {
                        id: uuidv4(),
                        name: "Main Section",
                        rows: legacyRows.map(r => ({
                            ...r,
                            seats: r.seats.map(s => ({ ...s, status: s.status === 'blocked' ? 'blocked' : 'available' }))
                        })),
                        x: 50, y: 50, width: 800, height: 600, rotation: 0
                    };
                    setSections([mainSection]);
                    const totalSeats = legacyRows.reduce((acc, r) => acc + r.seats.filter(s => s.status !== 'spacer').length, 0);
                    setPlannedCapacity(totalSeats || 500);
                } else if (sections.length === 0) {
                    setIsConfiguringCapacity(true);
                }
            } catch (err) {
                console.error("Failed to load map", err);
            } finally {
                setIsLoading(false);
            }
        };
        loadMap();
    }, [screen.id, screen.seatMap]);

    // Set initial default category
    useEffect(() => {
        if (categories.length > 0 && !autoFillConfig.defaultCategoryId) {
            setAutoFillConfig(prev => ({ ...prev, defaultCategoryId: categories[0].id }));
        }
    }, [categories, autoFillConfig.defaultCategoryId]);

    // --- Actions ---

    const handleSectionMove = useCallback((id, pos) => {
        if (editorMode !== 'LAYOUT' && editorMode !== 'SEATING') return;
        setSections(prev => prev.map(s => s.id === id ? { ...s, ...pos } : s));
    }, [editorMode]);

    // Reactive Validation
    useEffect(() => {
        const { rowLabel, numberingFormat } = autoFillConfig;
        if (!rowLabel) {
            setValidationError('Start Row Label is required');
            return;
        }

        if (numberingFormat === 'Letters-Numbers') {
            if (!/^[A-Z]+$/i.test(rowLabel)) {
                setValidationError('Enter letters only (A, Z, AA)');
            } else {
                setValidationError('');
            }
        } else {
            if (!/^\d+$/.test(rowLabel) || parseInt(rowLabel, 10) <= 0) {
                setValidationError('Enter positive numbers (1, 10)');
            } else {
                setValidationError('');
            }
        }
    }, [autoFillConfig.rowLabel, autoFillConfig.numberingFormat]);

    // Keyboard shortcuts for Undo/Redo
    useEffect(() => {
        const handleKeyDown = (e) => {
            if (e.ctrlKey || e.metaKey) {
                if (e.key === 'z') {
                    e.preventDefault();
                    if (e.shiftKey) redo();
                    else undo();
                } else if (e.key === 'y') {
                    e.preventDefault();
                    redo();
                }
            }
        };
        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, [undo, redo]);

    const handleSeatClick = useCallback((sectionId, rowIdx, seatIdx, isMulti, isShift) => {
        if (editorMode === 'SEATING') {
            const newSelection = { sectionId, rowIdx, seatIdx };

            if (isShift && selectedSeat && selectedSeat.sectionId === sectionId && selectedSeat.rowIdx === rowIdx) {
                // Range select within the same row
                const start = Math.min(selectedSeat.seatIdx, seatIdx);
                const end = Math.max(selectedSeat.seatIdx, seatIdx);
                const range = [];
                for (let i = start; i <= end; i++) {
                    range.push({ sectionId, rowIdx, seatIdx: i });
                }
                setSelectedSeats(prev => {
                    const combined = isMulti ? [...prev, ...range] : range;
                    // Unique check
                    return combined.filter((v, i, a) => a.findIndex(t => t.sectionId === v.sectionId && t.rowIdx === v.rowIdx && t.seatIdx === v.seatIdx) === i);
                });
            } else if (isMulti) {
                // Toggle selection
                const exists = selectedSeats.findIndex(s => s.sectionId === sectionId && s.rowIdx === rowIdx && s.seatIdx === seatIdx);
                if (exists !== -1) {
                    setSelectedSeats(prev => prev.filter((_, i) => i !== exists));
                } else {
                    setSelectedSeats(prev => [...prev, newSelection]);
                }
            } else {
                setSelectedSeats([newSelection]);
            }
            setSelectedSeat(newSelection);
            setSelectedSectionId(sectionId);
            return;
        }

        if (editorMode !== 'PAINT' || !paintTool) return;

        // Capacity Check for PAINT mode
        const currentSeatsCount = sections.reduce((acc, sec) =>
            acc + sec.rows.reduce((rAcc, row) =>
                rAcc + row.seats.filter(s => s.status !== 'spacer').length, 0), 0);

        if (currentSeatsCount >= plannedCapacity && paintTool !== 'erase' && paintTool !== 'spacer') {
            const TARGET_SEAT = sections.find(s => s.id === sectionId)?.rows[rowIdx]?.seats[seatIdx];
            // If the seat we are clicking is already a seat, we are just changing its type, so it's fine.
            // If it's a spacer/none, then we are ADDING a seat.
            if (!TARGET_SEAT || TARGET_SEAT.status === 'spacer' || TARGET_SEAT.type === 'Spacer') {
                alert(`Cannot add seat. Capacity limit of ${plannedCapacity} reached.`);
                return;
            }
        }

        setSections(prev => {
            console.log(`[SeatMapEditor] Painting: Tool=${paintTool}, Target=${sectionId}:${rowIdx}:${seatIdx}`);
            const next = prev.map(sec => {
                if (sec.id !== sectionId) return sec;

                // Deep clone the rows array and the specific row we are modifying
                const newRows = [...sec.rows];
                const targetRow = { ...newRows[rowIdx] };

                // Deep clone the seats array in that row
                const newSeats = [...targetRow.seats];
                const newSeat = { ...newSeats[seatIdx] };

                if (paintTool === 'blocked') {
                    newSeat.status = newSeat.status === 'blocked' ? 'available' : 'blocked';
                } else if (paintTool === 'spacer') {
                    newSeat.status = 'spacer';
                    newSeat.type = 'Spacer';
                } else {
                    const cat = categories.find(c => c.id === paintTool);
                    if (cat) {
                        newSeat.id = `${sec.position ? sec.position[0] : ''}${targetRow.rowLabel}${newSeat.number}`;
                        newSeat.type = cat.name;
                        newSeat.categoryId = cat.id;
                        newSeat.status = 'available';
                    }
                }

                newSeats[seatIdx] = newSeat;
                targetRow.seats = newSeats;
                newRows[rowIdx] = targetRow;

                return { ...sec, rows: newRows };
            });
            pushToHistory(next);
            return next;
        });
    }, [editorMode, paintTool, categories, selectedSeats, selectedSeat, sections, plannedCapacity, pushToHistory]);

    const selectRow = (sectionId, rowIdx) => {
        const section = sections.find(s => s.id === sectionId);
        if (!section || !section.rows[rowIdx]) return;
        const rowSeats = section.rows[rowIdx].seats.map((_, sIdx) => ({ sectionId, rowIdx, seatIdx: sIdx }));
        setSelectedSeats(rowSeats);
        setSelectedSectionId(sectionId);
    };



    const handleNudgeSeats = useCallback((dx, dy) => {
        if (selectedSeats.length === 0) return;
        setSections(prev => {
            const next = JSON.parse(JSON.stringify(prev));
            const uniqueSections = [...new Set(selectedSeats.map(s => s.sectionId))];
            uniqueSections.forEach(sid => {
                const sec = next.find(s => s.id === sid);
                if (sec) {
                    sec.x += dx;
                    sec.y += dy;
                }
            });
            return next;
        });
    }, [selectedSeats]);

    const bulkUpdateSeats = (update) => {
        if (selectedSeats.length === 0) return;
        setSections(prev => {
            const next = JSON.parse(JSON.stringify(prev));
            selectedSeats.forEach(({ sectionId, rowIdx, seatIdx }) => {
                const sec = next.find(s => s.id === sectionId);
                if (sec && sec.rows[rowIdx] && sec.rows[rowIdx].seats[seatIdx]) {
                    Object.assign(sec.rows[rowIdx].seats[seatIdx], update);
                    const seatPrefix = sec.prefix || '';
                    sec.rows[rowIdx].seats[seatIdx].id = `${seatPrefix}${sec.rows[rowIdx].rowLabel}${sec.rows[rowIdx].seats[seatIdx].number}`;
                }
            });
            pushToHistory(next);
            return next;
        });
    };

    const deleteSelectedSeats = () => {
        if (selectedSeats.length === 0) return;
        bulkUpdateSeats({ status: 'spacer', type: 'Spacer' });
        setSelectedSeats([]);
    };

    const overlappingSeats = React.useMemo(() => {
        const seatPositions = [];
        const overlaps = new Set();
        const SEAT_SIZE = 24;
        const GAP = 10;

        sections.forEach(sec => {
            const secX = sec.x || 0;
            const secY = sec.y || 0;
            sec.rows.forEach((row, rIdx) => {
                row.seats.forEach((seat, sIdx) => {
                    if (seat.status === 'spacer') return;
                    const x = secX + (sIdx * (SEAT_SIZE + GAP));
                    const y = secY + (rIdx * (SEAT_SIZE + GAP));

                    for (const other of seatPositions) {
                        const dx = Math.abs(x - other.x);
                        const dy = Math.abs(y - other.y);
                        if (dx < SEAT_SIZE - 2 && dy < SEAT_SIZE - 2) {
                            overlaps.add(`${sec.id}-${rIdx}-${sIdx}`);
                            overlaps.add(`${other.secId}-${other.rIdx}-${other.sIdx}`);
                        }
                    }
                    seatPositions.push({ x, y, secId: sec.id, rIdx, sIdx });
                });
            });
        });
        return overlaps;
    }, [sections]);



    const addCategory = () => {
        const newCat = {
            id: Date.now(),
            name: 'New Category',
            price: 500,
            color: '#' + Math.floor(Math.random() * 16777215).toString(16)
        };
        setCategories([...categories, newCat]);
    };

    const updateCategory = (id, field, value) => {
        setCategories(prev => prev.map(c => c.id === id ? { ...c, [field]: value } : c));
    };

    const removeCategory = (id) => {
        if (categories.length <= 1) return alert("Must have at least one category");
        setCategories(prev => prev.filter(c => c.id !== id));
        if (paintTool === id) setPaintTool(null);
    };
    const addSection = () => {
        const newSec = {
            id: uuidv4(),
            name: `Section ${sections.length + 1}`,
            position: 'None',
            prefix: '',
            rows: [],
            categoryId: categories[0]?.id,
            x: 200 + (sections.length * 40),
            y: 200 + (sections.length * 40),
            width: 400,
            height: 300,
            rotation: 0
        };
        setSections([...sections, newSec]);
        setSelectedSectionId(newSec.id);
        setEditorMode('SEATING'); // Switch to seating mode to fill it
    };

    const autoFillSection = () => {
        if (!selectedSectionId) return;
        const { rows, seats, rowLabel, numberingFormat, prefix } = autoFillConfig;

        // Excel-style converter: 0 -> A, 25 -> Z...
        const getExcelAlpha = (index) => {
            let res = "";
            let i = index;
            while (i >= 0) {
                res = String.fromCharCode((i % 26) + 65) + res;
                i = Math.floor(i / 26) - 1;
            }
            return res;
        };

        const seatPrefix = prefix || '';

        // Validation
        if (!rowLabel) {
            setValidationError('Start Row Label is required');
            return;
        }

        if (numberingFormat === 'Letters-Numbers') {
            if (!/^[A-Z]+$/i.test(rowLabel)) {
                setValidationError('Enter letters (A, Z, AA, AB)');
                return;
            }
        } else {
            if (!/^\d+$/.test(rowLabel) || parseInt(rowLabel, 10) <= 0) {
                setValidationError('Enter numbers (1, 5, 10)');
                return;
            }
        }

        const currentSeatsCount = sections.reduce((acc, sec) =>
            acc + sec.rows.reduce((rAcc, row) =>
                rAcc + row.seats.filter(s => s.status !== 'spacer').length, 0), 0);

        // Subtract seats from the OLD section if we are over-writing it
        const sectionToReplace = sections.find(s => s.id === selectedSectionId);
        const oldSectionSeats = sectionToReplace ? sectionToReplace.rows.reduce((acc, row) => acc + row.seats.filter(s => s.status !== 'spacer').length, 0) : 0;

        const newSeatsInThisSection = Number(rows) * Number(seats);
        const projectedTotal = currentSeatsCount - oldSectionSeats + newSeatsInThisSection;

        if (projectedTotal > plannedCapacity) {
            setValidationError(`Cannot add ${newSeatsInThisSection} seats. Total (${projectedTotal}) would exceed the defined capacity of ${plannedCapacity}.`);
            return;
        }

        setValidationError('');

        const newRows = Array(Number(rows)).fill(null).map((_, rIdx) => {
            let currentRowLabel = "";
            if (numberingFormat === 'Letters-Numbers') {
                const getAlphaIndex = (alpha) => {
                    let res = 0;
                    for (let i = 0; i < alpha.length; i++) {
                        res = res * 26 + (alpha.charCodeAt(i) - 64);
                    }
                    return res - 1;
                };
                currentRowLabel = getExcelAlpha(rIdx + getAlphaIndex(rowLabel.toUpperCase()));
            } else {
                currentRowLabel = (rIdx + parseInt(rowLabel, 10)).toString();
            }

            return {
                rowLabel: currentRowLabel,
                seats: Array(Number(seats)).fill(null).map((_, sIdx) => {
                    let seatNumber = "";
                    if (numberingFormat === 'Letters-Numbers') {
                        seatNumber = (sIdx + 1).toString();
                    } else {
                        seatNumber = getExcelAlpha(sIdx);
                    }

                    const defaultCat = categories.find(c => c.id === autoFillConfig.defaultCategoryId) || categories[0];
                    return {
                        id: `${seatPrefix}${currentRowLabel}${seatNumber}`,
                        number: seatNumber,
                        type: defaultCat?.name || 'ODC',
                        categoryId: defaultCat?.id,
                        status: 'available'
                    };
                })
            };
        });

        const SEAT_SIZE = 24;
        const GAP = 10;
        const sectionWidth = Number(seats) * SEAT_SIZE + (Number(seats) - 1) * GAP + 40; // Approx based on KonvaSection logic

        const updatedSections = sections.map(s => {
            if (s.id !== selectedSectionId) return s;

            let newX = s.x;
            if (autoFillConfig.sectionPosition === 'Left') newX = 50;
            else if (autoFillConfig.sectionPosition === 'Middle') newX = 500 - (sectionWidth / 2);
            else if (autoFillConfig.sectionPosition === 'Right') newX = 950 - sectionWidth;

            return {
                ...s,
                name: autoFillConfig.sectionName || s.name,
                rows: newRows,
                position: autoFillConfig.sectionPosition,
                prefix: autoFillConfig.prefix,
                categoryId: autoFillConfig.defaultCategoryId || categories[0]?.id,
                x: newX
            };
        });
        setSections(updatedSections);
        pushToHistory(updatedSections);
    };

    const saveDraft = async (silent = false) => {
        setIsSaving(true);
        try {
            const payload = {
                seatMapData: { sections, categories, plannedCapacity },
                targetCapacity: sections.reduce((acc, s) => acc + s.rows.reduce((rAcc, r) => rAcc + r.seats.filter(st => st.status !== 'spacer' && st.status !== 'blocked').length, 0), 0)
            };
            const res = await api.post(`/seat-maps/save/${screen.id}`, payload);
            setVersionInfo(res.data.version);
            if (!silent) alert("Draft Saved Successfully!");
            return res.data.version;
        } catch (err) {
            console.error(err);
            if (!silent) alert("Failed to save draft");
            throw err;
        } finally {
            setIsSaving(false);
        }
    };

    const publishMap = async () => {
        setIsSaving(true);
        try {
            let currentVersion = versionInfo;
            if (!currentVersion) {
                // Auto-save first if no draft exists
                currentVersion = await saveDraft(true);
            }

            if (!window.confirm("Publishing will make this map live for new shows. Continue?")) return;

            await api.put(`/seat-maps/${currentVersion.id}/publish`);
            alert("✨ Seat Map Published! It is now active.");
            if (onSave) onSave();
        } catch (err) {
            console.error(err);
            const detailed = err.response?.data?.detailedError;
            let msg = err.response?.data?.message || err.message;
            if (detailed && Array.isArray(detailed)) {
                msg += "\n\nDetails:\n" + detailed.map(d => `- ${d.message} (Field: ${d.path})`).join("\n");
            }
            alert("❌ Failed to publish: " + msg);
        } finally {
            setIsSaving(false);
        }
    };

    const resetMap = () => {
        if (window.confirm("Are you sure? This will delete ALL sections, seats, and pricing for this screen.")) {
            setSections([]);
            setSelectedSectionId(null);
            setIsConfiguringCapacity(true);
        }
    };

    const autoArrangeSections = () => {
        if (sections.length === 0) return;

        let currentY = 0;
        const sorted = [...sections].sort((a, b) => {
            const aPrice = a.rows[0]?.seats[0]?.categoryId ? categories.find(c => c.id === a.rows[0].seats[0].categoryId)?.price : 0;
            const bPrice = b.rows[0]?.seats[0]?.categoryId ? categories.find(c => c.id === b.rows[0].seats[0].categoryId)?.price : 0;
            return bPrice - aPrice;
        });

        const next = sorted.map(sec => {
            const sectionHeight = sec.rows.length * 34; // Approx height
            const updated = { ...sec, x: 50, y: currentY };
            currentY += sectionHeight + 150;
            return updated;
        });

        setSections(next);
        pushToHistory(next);
    };

    // --- Render ---

    const selectedSection = sections.find(s => s.id === selectedSectionId);

    const totalSeatsCount = sections.reduce((acc, sec) =>
        acc + sec.rows.reduce((rAcc, row) =>
            rAcc + row.seats.filter(s => s.status !== 'spacer').length, 0), 0);

    if (isConfiguringCapacity) {
        return (
            <div className="fixed inset-0 z-[200] bg-slate-900/40 backdrop-blur-xl flex items-center justify-center p-6 animate-in fade-in duration-500">
                <div className="bg-white w-full max-w-xl rounded-[40px] shadow-2xl p-12 space-y-10 border border-slate-100 flex flex-col items-center text-center relative max-h-[95vh] overflow-y-auto scrollbar-hide">
                    <button onClick={onClose} className="absolute top-8 right-8 text-slate-300 hover:text-slate-900 transition-colors">
                        <span className="text-2xl">✕</span>
                    </button>
                    <div className="w-24 h-24 bg-slate-50 rounded-full flex items-center justify-center text-5xl mb-2 animate-bounce">🪑</div>
                    <div className="space-y-4">
                        <h2 className="text-3xl font-black text-slate-900 tracking-tight">Theatre Planning</h2>
                        <p className="text-slate-500 font-medium leading-relaxed max-w-sm">
                            What is the planned total capacity for <strong>{screen.name}</strong>?<br />
                            We'll use this to track your progress as you build.
                        </p>
                    </div>

                    <div className="w-full space-y-6">
                        <div className="space-y-2">
                            <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Total Planned Seats</label>
                            <input
                                type="number"
                                className="w-full p-6 bg-slate-50 border-2 border-slate-100 rounded-3xl text-3xl font-black text-center text-slate-900 focus:border-slate-900 focus:bg-white outline-none transition-all"
                                value={plannedCapacity || ''}
                                onChange={(e) => setPlannedCapacity(parseInt(e.target.value) || 0)}
                                placeholder="e.g. 500"
                            />
                        </div>
                        <div className="grid grid-cols-4 gap-3">
                            {[100, 500, 1000, 2500].map(val => (
                                <button
                                    key={val}
                                    onClick={() => setPlannedCapacity(val)}
                                    className={`py-3 rounded-2xl text-[10px] font-black uppercase tracking-widest border-2 transition-all ${plannedCapacity === val ? 'bg-slate-900 text-white border-slate-900' : 'bg-white text-slate-400 border-slate-50 hover:border-slate-200'}`}
                                >
                                    {val}
                                </button>
                            ))}
                        </div>
                    </div>

                    <button
                        onClick={() => {
                            if (plannedCapacity < 1) return alert("Please enter a valid capacity.");
                            setIsConfiguringCapacity(false);
                            // Auto-add first section if empty
                            if (sections.length === 0) addSection();
                        }}
                        className="w-full py-6 bg-emerald-500 text-white rounded-3xl font-black text-sm uppercase tracking-[0.2em] shadow-xl shadow-emerald-200 hover:bg-emerald-600 hover:scale-[1.02] active:scale-95 transition-all"
                    >
                        Start Building Layout
                    </button>
                </div>
            </div>
        );
    }

    if (isLoading) {
        return (
            <div className="fixed inset-0 z-[200] flex flex-col items-center justify-center bg-white/90 backdrop-blur-md">
                <div className="w-16 h-16 border-4 border-slate-900 border-t-transparent rounded-full animate-spin mb-6" />
                <h3 className="text-xl font-black text-slate-900 tracking-tight">Accessing Blueprints...</h3>
                <p className="text-sm text-slate-400 font-bold uppercase tracking-widest mt-2">{screen.name}</p>
            </div>
        );
    }

    return (
        <div className="fixed inset-0 z-[100] bg-slate-900/40 backdrop-blur-sm flex items-center justify-center p-4">
            <div className="w-full h-full max-w-[1800px] bg-white rounded-[40px] shadow-2xl overflow-hidden flex flex-col border border-white/20">
                {/* 1. COMPACT HEADER */}
                <header className="flex-none bg-white border-b border-slate-200 px-8 py-3 flex items-center justify-between z-50 shadow-sm">
                    <div className="flex items-center gap-6">
                        <button onClick={onClose} className="p-2 hover:bg-slate-100 rounded-lg transition-colors" title="Exit Editor">
                            <span className="text-xl">↖️</span>
                        </button>
                        <div className="h-8 w-px bg-slate-100"></div>
                        <div className="flex items-center gap-3">
                            <div className="bg-slate-900 text-white p-2 rounded-xl">
                                <span className="text-lg">🪑</span>
                            </div>
                            <div>
                                <h1 className="text-sm font-black text-slate-900 tracking-tight">Seat Map Designer v3.0</h1>
                                <div className="flex items-center gap-2">
                                    <span className="text-[10px] text-slate-400 font-bold uppercase tracking-widest">{screen.theatre?.name}</span>
                                    <span className="w-1 h-1 bg-slate-300 rounded-full"></span>
                                    <span className="text-[10px] text-emerald-600 font-black uppercase tracking-widest">{screen.name}</span>
                                </div>
                            </div>
                        </div>
                    </div>

                    <div className="flex items-center gap-6">
                        {/* Capacity Progress Bar */}
                        <div className="flex flex-col items-end gap-1">
                            <div className="flex items-center gap-2">
                                <span className={`text-[10px] font-black uppercase tracking-widest ${totalSeatsCount > plannedCapacity ? 'text-rose-500' : 'text-slate-400'}`}>
                                    Capacity: {totalSeatsCount} / {plannedCapacity}
                                </span>
                                {totalSeatsCount > plannedCapacity && (
                                    <span className="text-[10px] font-black text-rose-500 animate-pulse">⚠️ EXCEEDED</span>
                                )}
                            </div>
                            <div className="w-48 h-1.5 bg-slate-100 rounded-full overflow-hidden">
                                <div
                                    className={`h-full transition-all duration-500 ${totalSeatsCount > plannedCapacity ? 'bg-rose-500' : 'bg-emerald-500'}`}
                                    style={{ width: `${Math.min((totalSeatsCount / plannedCapacity) * 100, 100)}%` }}
                                ></div>
                            </div>
                        </div>

                        <div className="flex items-center gap-3 pr-6 border-r border-slate-100">
                            <div className="text-right">
                                <div className="text-[8px] font-black text-slate-400 uppercase tracking-widest">Live Status</div>
                                <div className={`text-[9px] font-black uppercase px-2 py-0.5 rounded-full ${versionInfo?.status === 'ACTIVE' ? 'bg-emerald-50 text-emerald-600' : 'bg-orange-50 text-orange-600'}`}>
                                    {versionInfo ? versionInfo.status : 'Draft'}
                                </div>
                            </div>
                        </div>
                        <div className="flex items-center gap-3">
                            <button onClick={autoArrangeSections} className="px-4 py-2 bg-indigo-50 text-indigo-600 rounded-xl font-bold text-[10px] uppercase tracking-widest hover:bg-indigo-100 transition-all border border-indigo-100/50">
                                🏗️ Auto-Arrange
                            </button>
                            <button onClick={resetMap} className="px-4 py-2 text-[10px] font-bold text-slate-400 hover:text-red-500 transition-all uppercase tracking-widest">
                                Reset Map
                            </button>
                            <button
                                onClick={() => {
                                    if (overlappingSeats.size > 0 && !window.confirm("Save with overlaps?")) return;
                                    saveDraft();
                                }}
                                disabled={isSaving || !!validationError}
                                className="px-5 py-2 bg-slate-100 text-slate-700 rounded-xl font-bold text-[10px] uppercase tracking-widest hover:bg-slate-200 transition-all disabled:opacity-50 border border-slate-200"
                            >
                                {isSaving ? 'Saving...' : 'Save Draft'}
                            </button>
                            <button
                                onClick={() => {
                                    if (overlappingSeats.size > 0) return alert("Resolve overlaps first.");
                                    publishMap();
                                }}
                                disabled={isSaving || !!validationError || overlappingSeats.size > 0}
                                className="px-7 py-2 bg-slate-900 text-white rounded-xl font-bold text-[10px] uppercase tracking-widest hover:bg-slate-800 transition-all disabled:opacity-50 shadow-lg shadow-slate-200 hover:scale-[1.02] active:scale-95"
                            >
                                Publish
                            </button>
                        </div>
                    </div>
                </header>

                {/* 2. PRO-STUDIO WORKSPACE */}
                <main className="flex-1 flex overflow-hidden relative">

                    {/* LEFT SIDEBAR: THE TOOLBOX (PERSISTENT) */}
                    <aside className="w-80 bg-white border-r border-slate-200 flex flex-col z-40 shadow-xl shadow-slate-900/5">
                        <div className="flex-1 overflow-y-auto p-6 space-y-6">

                            {/* 1. SECTIONS & LAYOUT */}
                            <section className="space-y-4">
                                <div className="flex items-center justify-between">
                                    <h3 className="text-[10px] font-black text-slate-900 uppercase tracking-widest flex items-center gap-2">
                                        <span className="w-5 h-5 bg-slate-100 rounded flex items-center justify-center">🏗️</span>
                                        1. Sections & Layout
                                    </h3>
                                </div>
                                <button onClick={addSection} className="w-full py-4 bg-emerald-500 text-white rounded-2xl font-bold text-[10px] uppercase tracking-widest hover:bg-emerald-600 transition-all flex items-center justify-center gap-2 shadow-lg shadow-emerald-200 hover:scale-[1.02] active:scale-95">
                                    <span>➕ Add New Section</span>
                                </button>

                                {selectedSection && (
                                    <div className="p-4 bg-slate-50/50 rounded-2xl border border-slate-100 space-y-4 animate-in fade-in zoom-in-95 duration-200">
                                        <div className="space-y-1">
                                            <label className="text-[9px] font-bold text-slate-400 uppercase tracking-widest ml-1">Section Name</label>
                                            <input
                                                type="text"
                                                placeholder="e.g. Left Balcony"
                                                value={autoFillConfig.sectionName || ''}
                                                onChange={(e) => setAutoFillConfig({ ...autoFillConfig, sectionName: e.target.value })}
                                                className="w-full px-3 py-2.5 bg-white border border-slate-200 rounded-xl font-bold text-xs text-slate-900 outline-none focus:border-slate-400 transition-all"
                                            />
                                        </div>

                                        <div className="space-y-1">
                                            <label className="text-[9px] font-bold text-slate-400 uppercase tracking-widest ml-1">Section Position</label>
                                            <select
                                                value={autoFillConfig.sectionPosition}
                                                onChange={(e) => {
                                                    const pos = e.target.value;
                                                    const prefixMap = { 'Left': 'L', 'Middle': 'M', 'Right': 'R', 'None': '', 'Custom': '' };
                                                    setAutoFillConfig({
                                                        ...autoFillConfig,
                                                        sectionPosition: pos,
                                                        prefix: prefixMap[pos] || autoFillConfig.prefix
                                                    });
                                                }}
                                                className="w-full px-3 py-2.5 bg-white border border-slate-200 rounded-xl font-bold text-xs text-slate-900 outline-none"
                                            >
                                                <option value="None">None</option>
                                                <option value="Left">Left</option>
                                                <option value="Middle">Middle</option>
                                                <option value="Right">Right</option>
                                                <option value="Custom">Custom</option>
                                            </select>
                                        </div>

                                        <div className="space-y-1">
                                            <label className="text-[9px] font-bold text-slate-400 uppercase tracking-widest ml-1">Seat Prefix</label>
                                            <input
                                                type="text"
                                                placeholder="e.g. L"
                                                value={autoFillConfig.prefix || ''}
                                                onChange={(e) => setAutoFillConfig({ ...autoFillConfig, prefix: e.target.value.toUpperCase() })}
                                                className="w-full px-3 py-2.5 bg-white border border-slate-200 rounded-xl font-bold text-xs text-slate-900 outline-none focus:border-slate-400 transition-all uppercase"
                                            />
                                        </div>

                                        <button onClick={() => { if (window.confirm('Delete section?')) setSections(prev => prev.filter(s => s.id !== selectedSection.id)); }} className="w-full py-2.5 bg-rose-50 text-rose-500 text-[10px] font-bold uppercase tracking-widest rounded-xl hover:bg-rose-500 hover:text-white transition-all border border-rose-100">🗑️ Delete Section</button>
                                    </div>
                                )}
                            </section>

                            <div className="h-px bg-slate-100 mx-2"></div>

                            {/* 2. GRID & NAMING */}
                            <section className="space-y-5">
                                <h3 className="text-[10px] font-black text-slate-900 uppercase tracking-widest flex items-center gap-2">
                                    <span className="w-5 h-5 bg-slate-100 rounded flex items-center justify-center">🆔</span>
                                    2. Rows & Seat Naming
                                </h3>

                                <div className="space-y-4">
                                    <div className="space-y-1">
                                        <label className="text-[9px] font-bold text-slate-400 uppercase tracking-widest ml-1">Numbering Format</label>
                                        <select
                                            value={autoFillConfig.numberingFormat}
                                            onChange={(e) => setAutoFillConfig({ ...autoFillConfig, numberingFormat: e.target.value, rowLabel: e.target.value === 'Letters-Numbers' ? 'A' : '1' })}
                                            className="w-full p-2.5 bg-slate-50 border border-slate-100 rounded-xl font-bold text-xs outline-none"
                                        >
                                            <option value="Letters-Numbers">Letters-Numbers (A1, A2)</option>
                                            <option value="Numbers-Letters">Numbers-Letters (1A, 1B)</option>
                                        </select>
                                    </div>

                                    <div className="space-y-1">
                                        <label className="text-[9px] font-bold text-slate-400 uppercase tracking-widest ml-1">Base Price Category</label>
                                        <select
                                            value={autoFillConfig.defaultCategoryId || ''}
                                            onChange={(e) => setAutoFillConfig({ ...autoFillConfig, defaultCategoryId: Number(e.target.value) })}
                                            className="w-full p-2.5 bg-slate-50 border border-slate-100 rounded-xl font-bold text-xs outline-none"
                                        >
                                            {categories.map(cat => (
                                                <option key={cat.id} value={cat.id}>{cat.name} (LKR {cat.price.toLocaleString()})</option>
                                            ))}
                                        </select>
                                    </div>

                                    <div className="grid grid-cols-2 gap-3">
                                        <div className="space-y-1">
                                            <label className="text-[9px] font-bold text-slate-400 uppercase ml-1">Rows</label>
                                            <input type="number" value={autoFillConfig.rows} onChange={(e) => setAutoFillConfig({ ...autoFillConfig, rows: e.target.value })} className="w-full p-2.5 bg-slate-50 border border-slate-100 rounded-xl font-bold text-xs outline-none" />
                                        </div>
                                        <div className="space-y-1">
                                            <label className="text-[9px] font-bold text-slate-400 uppercase ml-1">Seats / Row</label>
                                            <input type="number" value={autoFillConfig.seats} onChange={(e) => setAutoFillConfig({ ...autoFillConfig, seats: e.target.value })} className="w-full p-2.5 bg-slate-50 border border-slate-100 rounded-xl font-bold text-xs outline-none" />
                                        </div>
                                    </div>

                                    <div className="space-y-1">
                                        <label className="text-[9px] font-bold text-slate-400 uppercase ml-1">Start Row Label</label>
                                        <input list="label-suggestions-sidebar" type="text" value={autoFillConfig.rowLabel} onChange={(e) => { setAutoFillConfig({ ...autoFillConfig, rowLabel: e.target.value.toUpperCase() }); setValidationError(''); }} className={`w-full p-2.5 bg-slate-50 border ${validationError ? 'border-red-400' : 'border-slate-100'} rounded-xl font-bold text-xs uppercase outline-none placeholder-slate-300`} placeholder="e.g. A" />
                                        <datalist id="label-suggestions-sidebar">{autoFillConfig.numberingFormat === 'Letters-Numbers' ? <><option value="A" /><option value="AA" /></> : <><option value="1" /><option value="10" /></>}</datalist>
                                    </div>

                                    <div className="space-y-2">
                                        <button
                                            onClick={autoFillSection}
                                            disabled={!!validationError || !selectedSection}
                                            className={`w-full py-4 rounded-xl font-bold text-[10px] uppercase tracking-[0.15em] shadow-lg transition-all flex items-center justify-center gap-2
                                            ${!selectedSection ? 'bg-slate-100 text-slate-400 shadow-none' : 'bg-slate-900 text-white hover:bg-slate-800 shadow-slate-200 hover:scale-[1.02] active:scale-95'}
                                        `}
                                        >
                                            ⚡ Generate Seat Grid
                                        </button>
                                        {!selectedSection && <p className="text-[8px] font-bold text-amber-500 uppercase text-center animate-pulse">Select a section on canvas first</p>}
                                    </div>
                                </div>
                            </section>

                            <div className="h-px bg-slate-100 mx-2"></div>

                            {/* 3. PRICE CATEGORIES */}
                            <section className="space-y-4">
                                <div className="flex items-center justify-between px-1">
                                    <h3 className="text-[10px] font-bold text-slate-900 uppercase tracking-widest flex items-center gap-2">
                                        <span className="w-5 h-5 bg-slate-100 rounded flex items-center justify-center text-[10px]">🎨</span>
                                        3. Price Categories
                                    </h3>
                                    <button onClick={addCategory} className="text-[9px] font-bold text-emerald-600 hover:text-emerald-700 uppercase tracking-wider">➕ Add</button>
                                </div>

                                <div className="space-y-2.5 px-0.5">
                                    {categories.map(cat => (
                                        <div
                                            key={cat.id}
                                            className={`group relative p-3 rounded-2xl border transition-all cursor-pointer
                                            ${paintTool === cat.id
                                                    ? 'bg-slate-900 border-slate-900 shadow-lg shadow-slate-200'
                                                    : 'bg-white border-slate-100 hover:border-slate-200'}
                                        `}
                                            onClick={() => {
                                                setPaintTool(cat.id);
                                                setEditorMode('PAINT');
                                            }}
                                        >
                                            <div className="flex items-center gap-3">
                                                <div className="relative group/color">
                                                    <input
                                                        type="color"
                                                        value={cat.color}
                                                        onChange={(e) => updateCategory(cat.id, 'color', e.target.value)}
                                                        className="w-8 h-8 rounded-xl bg-transparent border-none cursor-pointer shrink-0 appearance-none overflow-hidden"
                                                        onClick={(e) => e.stopPropagation()}
                                                        title="Change Color"
                                                    />
                                                </div>
                                                <div className="flex-1 min-w-0">
                                                    <input
                                                        type="text"
                                                        value={cat.name}
                                                        onChange={(e) => updateCategory(cat.id, 'name', e.target.value)}
                                                        onClick={(e) => e.stopPropagation()}
                                                        className={`bg-transparent outline-none font-bold text-[10px] uppercase w-full truncate
                                                        ${paintTool === cat.id ? 'text-white' : 'text-slate-900'}`}
                                                    />
                                                    <div className="flex items-center gap-1 mt-0.5">
                                                        <span className={`text-[8px] font-bold uppercase ${paintTool === cat.id ? 'text-slate-400' : 'text-slate-400'}`}>LKR</span>
                                                        <input
                                                            type="number"
                                                            value={cat.price}
                                                            onChange={(e) => updateCategory(cat.id, 'price', Number(e.target.value))}
                                                            onClick={(e) => e.stopPropagation()}
                                                            className={`bg-transparent outline-none font-bold text-[11px] w-full
                                                            ${paintTool === cat.id ? 'text-emerald-400' : 'text-emerald-600'}`}
                                                        />
                                                    </div>
                                                </div>
                                                {categories.length > 1 && (
                                                    <button
                                                        onClick={(e) => { e.stopPropagation(); removeCategory(cat.id); }}
                                                        className={`opacity-0 group-hover:opacity-100 transition-opacity p-2 rounded-lg 
                                                        ${paintTool === cat.id ? 'text-rose-400 hover:bg-rose-500/10' : 'text-slate-300 hover:text-rose-500 hover:bg-rose-50'}`}
                                                    >
                                                        🗑️
                                                    </button>
                                                )}
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </section>
                        </div>

                        {/* SIDBAR FOOTER: BLOCK/SPACER TOOLS */}
                        <div className="p-5 bg-white border-t border-slate-100 grid grid-cols-2 gap-2.5">
                            <button
                                onClick={() => { setPaintTool('blocked'); setEditorMode('PAINT'); }}
                                className={`py-3 rounded-xl border font-bold text-[9px] uppercase tracking-widest transition-all
                                ${paintTool === 'blocked' ? 'bg-slate-900 text-white border-slate-900 shadow-md' : 'bg-slate-50 border-slate-200 text-slate-500 hover:bg-slate-100'}
                            `}
                            >
                                🚫 Block
                            </button>
                            <button
                                onClick={() => { setPaintTool('spacer'); setEditorMode('PAINT'); }}
                                className={`py-3 rounded-xl border font-bold text-[9px] uppercase tracking-widest transition-all
                                ${paintTool === 'spacer' ? 'bg-slate-900 text-white border-slate-900 shadow-md' : 'bg-slate-50 border-slate-200 text-slate-500 hover:bg-slate-100'}
                            `}
                            >
                                🪑 Spacer
                            </button>
                        </div>
                    </aside>

                    {/* THE CANVAS AREA & BOTTOM ANALYTICS */}
                    <div className="flex-1 flex flex-col relative bg-[#f1f5f9] overflow-hidden">

                        {/* CANVAS WRAPPER */}
                        <div className="flex-1 relative">
                            <CanvasSeatMap
                                sections={sections}
                                categories={categories}
                                onSectionMove={handleSectionMove}
                                onSeatClick={handleSeatClick}
                                onSectionSelect={setSelectedSectionId}
                                onSeatsSelect={setSelectedSeats}
                                onRowSelect={selectRow}
                                selectedSectionId={selectedSectionId}
                                selectedSeatId={selectedSeat}
                                selectedSeats={selectedSeats}
                                readOnly={false}
                                editorMode={editorMode}
                                onNudgeSeats={handleNudgeSeats}
                                overlappingSeats={overlappingSeats}
                            />

                            {/* HUD elements merged into CanvasSeatMap toolbar */}
                        </div>

                        {/* PROGRESS PILL (ABSOLUTE TOP RIGHT) */}
                        <div className="absolute top-4 right-4 z-40">
                            <div className="bg-white/90 backdrop-blur-md shadow-xl border border-white/40 px-5 py-3 rounded-[24px] flex items-center gap-6 animate-in slide-in-from-right duration-500">
                                <div>
                                    <p className="text-[8px] font-bold text-slate-400 uppercase tracking-[0.2em] leading-none mb-1">Capacity Progress</p>
                                    <div className="flex items-center gap-2">
                                        <p className="text-sm font-bold text-slate-900 tabular-nums">{totalSeatsCount}</p>
                                        <span className="text-slate-300 text-xs">/</span>
                                        <button
                                            onClick={() => setIsConfiguringCapacity(true)}
                                            className="text-sm font-bold text-slate-400 hover:text-slate-900 transition-colors flex items-center gap-1 group"
                                        >
                                            {plannedCapacity}
                                            <span className="text-[8px] opacity-0 group-hover:opacity-100 transition-opacity">✏️</span>
                                        </button>
                                    </div>
                                </div>
                                <div className="flex flex-col items-center gap-1.5 min-w-[100px]">
                                    <div className="h-1.5 w-full bg-slate-100 rounded-full overflow-hidden">
                                        <div
                                            className={`h-full transition-all duration-700 ${totalSeatsCount > plannedCapacity ? 'bg-rose-500' : totalSeatsCount === plannedCapacity ? 'bg-emerald-500' : 'bg-sky-500'}`}
                                            style={{ width: `${Math.min(100, (totalSeatsCount / (plannedCapacity || 1)) * 100)}%` }}
                                        ></div>
                                    </div>
                                    <div className={`text-[8px] font-bold uppercase tracking-widest
                                        ${totalSeatsCount === plannedCapacity ? 'text-emerald-500' :
                                            totalSeatsCount > plannedCapacity ? 'text-rose-500' : 'text-sky-500'}
                                    `}>
                                        {totalSeatsCount === plannedCapacity ? 'Matched' :
                                            totalSeatsCount > plannedCapacity ? `${totalSeatsCount - plannedCapacity} Over` :
                                                `${plannedCapacity - totalSeatsCount} Remaining`}
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* MODE INDICATOR: FLOATING BOTTOM CENTER */}
                        <div className="absolute bottom-8 left-1/2 -translate-x-1/2 bg-slate-900/95 backdrop-blur-md text-white px-7 py-3 rounded-full shadow-2xl flex items-center gap-5 z-50 border border-white/10">
                            <div className="flex items-center gap-2.5">
                                <span className={`w-1.5 h-1.5 rounded-full ${editorMode === 'LAYOUT' ? 'bg-emerald-400 shadow-[0_0_8px_rgba(52,211,153,0.5)]' : 'bg-slate-600'}`}></span>
                                <button onClick={() => setEditorMode('LAYOUT')} className={`text-[10px] font-bold uppercase tracking-[0.2em] transition-colors ${editorMode === 'LAYOUT' ? 'text-white' : 'text-slate-500 hover:text-slate-400'}`}>Layout</button>
                            </div>
                            <div className="w-px h-3 bg-white/10"></div>
                            <div className="flex items-center gap-2.5">
                                <span className={`w-1.5 h-1.5 rounded-full ${editorMode === 'SEATING' ? 'bg-sky-400 shadow-[0_0_8px_rgba(56,189,248,0.5)]' : 'bg-slate-600'}`}></span>
                                <button onClick={() => setEditorMode('SEATING')} className={`text-[10px] font-bold uppercase tracking-[0.2em] transition-colors ${editorMode === 'SEATING' ? 'text-white' : 'text-slate-500 hover:text-slate-400'}`}>Edit Grid</button>
                            </div>
                            <div className="w-px h-3 bg-white/10"></div>
                            <div className="flex items-center gap-2.5">
                                <span className={`w-1.5 h-1.5 rounded-full ${editorMode === 'PAINT' ? 'bg-amber-400 shadow-[0_0_8px_rgba(251,191,36,0.5)]' : 'bg-slate-600'}`}></span>
                                <button onClick={() => setEditorMode('PAINT')} className={`text-[10px] font-bold uppercase tracking-[0.2em] transition-colors ${editorMode === 'PAINT' ? 'text-white' : 'text-slate-500 hover:text-slate-400'}`}>Paint Prices</button>
                            </div>
                        </div>

                        {/* SELECTION ENGINE (BOTTOM DRAWER) */}
                        <div className={`bg-slate-900 border-t border-white/5 transition-all duration-500 ease-in-out relative flex flex-col z-50
                        ${selectedSeats.length === 0 ? 'h-0 border-none' : (isDrawerCollapsed ? 'h-14' : 'h-44')}
                        ${selectedSeats.length === 0 ? 'opacity-0 pointer-events-none' : 'opacity-100'}
                    `}>
                            {/* Collapse/Expand Handle */}
                            {selectedSeats.length > 0 && (
                                <button
                                    onClick={() => setIsDrawerCollapsed(!isDrawerCollapsed)}
                                    className="absolute -top-7 left-1/2 -translate-x-1/2 bg-slate-900 text-white px-10 py-2 rounded-t-[20px] border-t border-x border-white/5 text-[9px] font-bold uppercase tracking-[0.3em] hover:bg-slate-800 transition-all z-20 shadow-[-10px_-10px_30px_rgba(0,0,0,0.1)]"
                                >
                                    {isDrawerCollapsed ? '↑ Selection Engine' : '↓ Collapse Engine'}
                                </button>
                            )}

                            <div className={`flex-1 flex items-center px-12 gap-10 relative overflow-hidden transition-all duration-300 ${isDrawerCollapsed ? 'opacity-0 translate-y-4 pointer-events-none' : 'opacity-100 translate-y-0'}`}>
                                <div className="absolute top-4 left-12 text-[8px] font-bold text-slate-500 uppercase tracking-[0.4em]">Selection Engine Active</div>

                                <div className="flex flex-col gap-0.5 min-w-[100px]">
                                    <p className="text-[9px] font-bold text-slate-500 uppercase tracking-[0.1em]">Selected</p>
                                    <div className="text-4xl font-black text-white tabular-nums leading-none">{selectedSeats.length}</div>
                                </div>

                                <div className="h-12 w-px bg-white/5"></div>

                                <div className="flex flex-col gap-2.5 flex-1 max-w-sm">
                                    <p className="text-[9px] font-bold text-slate-500 uppercase tracking-[0.1em] text-center">Batch Status</p>
                                    <div className="grid grid-cols-2 gap-2.5">
                                        <button onClick={() => bulkUpdateSeats({ status: 'blocked' })} className="py-2.5 bg-slate-800 hover:bg-slate-700 rounded-xl text-[9px] font-bold text-slate-300 uppercase tracking-widest transition-all border border-white/5">🔒 Block</button>
                                        <button onClick={() => bulkUpdateSeats({ status: 'available' })} className="py-2.5 bg-emerald-600 hover:bg-emerald-500 rounded-xl text-[9px] font-bold text-white uppercase tracking-widest transition-all shadow-lg shadow-emerald-900/20">🔓 Available</button>
                                    </div>
                                </div>

                                <div className="h-12 w-px bg-white/5"></div>

                                <div className="flex flex-col gap-2.5 flex-1">
                                    <p className="text-[9px] font-bold text-slate-500 uppercase tracking-[0.1em] text-center">Batch Pricing</p>
                                    <div className="flex justify-center gap-3 overflow-x-auto py-1 scrollbar-hide">
                                        {categories.map(cat => (
                                            <button
                                                key={cat.id}
                                                onClick={() => bulkUpdateSeats({ type: cat.name, categoryId: cat.id, status: 'available' })}
                                                className="w-9 h-9 rounded-xl border-2 border-transparent shrink-0 hover:scale-110 transition-all shadow-xl hover:border-white ring-offset-4 ring-offset-slate-900 active:scale-95"
                                                style={{ backgroundColor: cat.color }}
                                                title={`Apply ${cat.name}`}
                                            />
                                        ))}
                                    </div>
                                </div>

                                <div className="h-12 w-px bg-white/5"></div>

                                <button onClick={deleteSelectedSeats} className="flex flex-col items-center gap-1.5 group text-rose-500 hover:text-white transition-all">
                                    <div className="p-2.5 bg-rose-500/10 rounded-xl group-hover:bg-rose-600 transition-colors">🗑️</div>
                                    <span className="text-[8px] font-bold uppercase tracking-[0.1em]">Clear</span>
                                </button>
                            </div>
                        </div>
                    </div>
                </main>
            </div>
        </div>
    );
};

export default SeatMapEditor;
