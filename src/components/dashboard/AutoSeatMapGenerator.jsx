import React, { useState, useEffect } from 'react';

const AutoSeatMapGenerator = ({ onSave, onCancel }) => {
    // Top Level State
    const [targetCapacity, setTargetCapacity] = useState('');
    const [ownerAccount, setOwnerAccount] = useState('');
    const [categories, setCategories] = useState([
        { id: 1, name: 'Standard', price: 150, sections: [{ id: 1, name: 'Main', rows: 5, seatsPerRow: 10, rowStart: 'A' }] }
    ]);
    const [previewMap, setPreviewMap] = useState(null);
    const [currentTotal, setCurrentTotal] = useState(0);

    // Helpers
    const addCategory = () => {
        const newId = categories.length + 1;
        setCategories([...categories, {
            id: newId,
            name: `Category ${newId}`,
            price: 200,
            sections: [{ id: 1, name: 'Section 1', rows: 4, seatsPerRow: 8, rowStart: 'A' }]
        }]);
    };

    const updateCategory = (idx, field, value) => {
        const newCats = [...categories];
        newCats[idx][field] = value;
        setCategories(newCats);
    };

    const addSection = (catIdx) => {
        const newCats = [...categories];
        const newSecId = newCats[catIdx].sections.length + 1;
        newCats[catIdx].sections.push({
            id: newSecId,
            name: `Section ${newSecId}`,
            rows: 3,
            seatsPerRow: 8,
            rowStart: 'A'
        });
        setCategories(newCats);
    };

    const updateSection = (catIdx, secIdx, field, value) => {
        const newCats = [...categories];
        newCats[catIdx].sections[secIdx][field] = value;
        setCategories(newCats);
    };

    // Live Generate & Calculate Total
    useEffect(() => {
        const generatedSections = [];
        let total = 0;

        categories.forEach(cat => {
            cat.sections.forEach(sec => {
                const rows = [];
                const startCharCode = (sec.rowStart || 'A').toUpperCase().charCodeAt(0);

                for (let r = 0; r < parseInt(sec.rows || 0); r++) {
                    const rowChar = String.fromCharCode(startCharCode + r);
                    const rowSeats = [];
                    for (let s = 1; s <= parseInt(sec.seatsPerRow || 0); s++) {
                        rowSeats.push({
                            number: s,
                            status: 'available',
                            price: parseInt(cat.price || 0),
                            type: cat.name
                        });
                        total++;
                    }
                    rows.push({ rowNumber: rowChar, seats: rowSeats });
                }

                generatedSections.push({
                    name: `${cat.name} - ${sec.name}`,
                    type: 'standard',
                    rows: rows
                });
            });
        });

        setPreviewMap({ sections: generatedSections });
        setCurrentTotal(total);
    }, [categories]);

    return (
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 flex flex-col h-full absolute inset-0 z-50 overflow-hidden">
            {/* Header */}
            <div className="px-8 py-6 border-b border-gray-100 flex justify-between items-center bg-white shrink-0">
                <div>
                    <h2 className="text-2xl font-bold text-gray-900">Auto-Generate Seat Map</h2>
                    <p className="text-gray-500 text-sm">Define layout rules to automatically generate seats.</p>
                </div>
                <div className="flex gap-4">
                    <button onClick={onCancel} className="px-5 py-2 rounded-xl text-gray-500 hover:bg-gray-50 font-medium">Cancel</button>
                    <button
                        onClick={() => previewMap && onSave({ ...previewMap, ownerAccount })}
                        disabled={!previewMap || !ownerAccount}
                        className="btn-primary px-6 py-2 rounded-xl font-bold shadow-lg shadow-primary/20 hover:scale-105 transition-transform disabled:opacity-50 disabled:scale-100"
                    >
                        Save Generation
                    </button>
                </div>
            </div>

            <div className="flex flex-1 overflow-hidden">
                {/* Left: Configuration Form */}
                <div className="w-1/3 border-r border-gray-100 overflow-y-auto p-6 bg-gray-50/50">

                    {/* Validation Input */}
                    <div className="bg-white p-4 rounded-xl border border-gray-200 shadow-sm mb-6">
                        <label className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-2 block">Target Capacity Validation</label>
                        <div className="flex items-center gap-4">
                            <input
                                type="number"
                                placeholder="Total Seats (e.g. 250)"
                                value={targetCapacity}
                                onChange={(e) => setTargetCapacity(e.target.value)}
                                className="w-full p-2 bg-gray-50 border border-gray-200 rounded-lg font-bold"
                            />
                            <div className={`text-right ${currentTotal === parseInt(targetCapacity) ? 'text-green-600' : 'text-orange-500'}`}>
                                <div className="text-xs font-bold uppercase">Calculated</div>
                                <div className="text-xl font-bold">{currentTotal}</div>
                            </div>
                        </div>
                        {targetCapacity && parseInt(targetCapacity) !== currentTotal && (
                            <div className="mt-2 text-xs text-orange-600 font-medium bg-orange-50 p-2 rounded flex items-center gap-2">
                                ⚠️ Capability Check: Mismatch of {Math.abs(currentTotal - parseInt(targetCapacity))} seats.
                            </div>
                        )}
                        {targetCapacity && parseInt(targetCapacity) === currentTotal && (
                            <div className="mt-2 text-xs text-green-600 font-medium bg-green-50 p-2 rounded flex items-center gap-2">
                                ✅ Perfect Match!
                            </div>
                        )}
                    </div>

                    {/* Revenue Preview */}
                    <div className="bg-white p-4 rounded-xl border border-gray-200 shadow-sm mb-6">
                        <label className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-3 block">Price Distribution</label>
                        <div className="space-y-2">
                            {categories.map((cat, i) => {
                                const count = cat.sections.reduce((acc, sec) => acc + (parseInt(sec.rows || 0) * parseInt(sec.seatsPerRow || 0)), 0);
                                const subtotal = count * parseInt(cat.price || 0);
                                return (
                                    <div key={i} className="flex justify-between items-center text-sm">
                                        <div className="flex items-center gap-2">
                                            <div className="w-3 h-3 rounded-full bg-blue-100 border border-blue-300"></div>
                                            <span className="text-gray-600">{cat.name} ({count})</span>
                                        </div>
                                        <span className="font-bold text-gray-800">Rs {subtotal.toLocaleString()}</span>
                                    </div>
                                )
                            })}
                            <div className="h-px bg-gray-100 my-2"></div>
                            <div className="flex justify-between items-center font-bold">
                                <span className="text-gray-500 text-sm">Potential Revenue</span>
                                <span className="text-emerald-600 text-lg">
                                    Rs {categories.reduce((acc, cat) => {
                                        const count = cat.sections.reduce((sAcc, sec) => sAcc + (parseInt(sec.rows || 0) * parseInt(sec.seatsPerRow || 0)), 0);
                                        return acc + (count * parseInt(cat.price || 0));
                                    }, 0).toLocaleString()}
                                </span>
                            </div>
                        </div>

                        {/* Owner Account Details */}
                        <div className="bg-white p-4 rounded-xl border border-gray-200 shadow-sm mb-6">
                            <label className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-2 block">Owner Account Details</label>
                            <input
                                type="text"
                                placeholder="Bank Name - Account Number"
                                value={ownerAccount}
                                onChange={(e) => setOwnerAccount(e.target.value)}
                                className="w-full p-2 bg-gray-50 border border-gray-200 rounded-lg font-medium text-sm"
                            />
                            <p className="text-[10px] text-gray-400 mt-1">
                                * Payments for seat revenue will be transferred here safely.
                            </p>
                        </div>
                    </div>

                    <div className="space-y-6">
                        {categories.map((cat, catIdx) => (
                            <div key={cat.id} className="bg-white border border-gray-200 rounded-xl p-4 shadow-sm relative group transition-all hover:border-primary/30">
                                <div className="flex justify-between items-start mb-4">
                                    <div className="flex-1 mr-2">
                                        <label className="text-[10px] font-bold text-gray-400 uppercase mb-1 block">Category</label>
                                        <input
                                            type="text"
                                            value={cat.name}
                                            onChange={(e) => updateCategory(catIdx, 'name', e.target.value)}
                                            className="w-full p-1.5 bg-gray-50 border border-gray-100 rounded font-bold text-gray-800 text-sm"
                                        />
                                    </div>
                                    <div className="w-20">
                                        <label className="text-[10px] font-bold text-gray-400 uppercase mb-1 block">Price</label>
                                        <input
                                            type="number"
                                            value={cat.price}
                                            onChange={(e) => updateCategory(catIdx, 'price', e.target.value)}
                                            className="w-full p-1.5 bg-gray-50 border border-gray-100 rounded font-bold text-gray-800 text-sm"
                                        />
                                    </div>
                                    <button onClick={() => setCategories(categories.filter((_, i) => i !== catIdx))} className="text-gray-300 hover:text-red-500 ml-2">×</button>
                                </div>

                                {/* Sections */}
                                <div className="space-y-3 pl-2 border-l-2 border-primary/10">
                                    {cat.sections.map((sec, secIdx) => (
                                        <div key={sec.id} className="bg-gray-50 p-3 rounded-lg text-sm">
                                            <div className="flex justify-between items-center mb-2">
                                                <input
                                                    type="text" value={sec.name}
                                                    onChange={(e) => updateSection(catIdx, secIdx, 'name', e.target.value)}
                                                    className="bg-transparent font-bold text-gray-700 w-full outline-none"
                                                />
                                            </div>
                                            <div className="grid grid-cols-3 gap-2">
                                                <div>
                                                    <label className="text-[9px] text-gray-400 block uppercase">Rows</label>
                                                    <input type="number" value={sec.rows} onChange={(e) => updateSection(catIdx, secIdx, 'rows', e.target.value)} className="w-full p-1 bg-white border border-gray-200 rounded text-xs" />
                                                </div>
                                                <div>
                                                    <label className="text-[9px] text-gray-400 block uppercase">Seats/Row</label>
                                                    <input type="number" value={sec.seatsPerRow} onChange={(e) => updateSection(catIdx, secIdx, 'seatsPerRow', e.target.value)} className="w-full p-1 bg-white border border-gray-200 rounded text-xs" />
                                                </div>
                                                <div>
                                                    <label className="text-[9px] text-gray-400 block uppercase">Start</label>
                                                    <input type="text" maxLength="1" value={sec.rowStart} onChange={(e) => updateSection(catIdx, secIdx, 'rowStart', e.target.value)} className="w-full p-1 bg-white border border-gray-200 rounded text-xs uppercase text-center" />
                                                </div>
                                            </div>
                                        </div>
                                    ))}
                                    <button onClick={() => addSection(catIdx)} className="text-xs font-bold text-primary hover:underline">+ Add Section</button>
                                </div>
                            </div>
                        ))}
                        <button onClick={addCategory} className="w-full py-3 border-2 border-dashed border-gray-300 text-gray-400 font-bold rounded-xl hover:border-primary hover:text-primary transition-colors">+ Add Category</button>
                    </div>
                </div>

                {/* Right: Live Preview */}
                <div className="w-2/3 bg-gray-100/50 p-10 flex items-center justify-center overflow-auto relative">
                    <div className="text-center">
                        <div className="mb-12 relative">
                            <div className="w-96 h-2 bg-gray-300 rounded-full mx-auto shadow-lg mb-2"></div>
                            <span className="text-xs font-bold text-gray-400 tracking-[0.5em] uppercase">Stage / Screen</span>
                        </div>

                        {previewMap && previewMap.sections.map((section, sI) => (
                            <div key={sI} className="mb-10">
                                <h4 className="text-xs font-bold text-gray-400 mb-4">{section.name}</h4>
                                <div className="flex flex-col gap-1 items-center">
                                    {section.rows.map((row, rI) => (
                                        <div key={rI} className="flex items-center gap-2">
                                            <span className="w-4 text-[10px] font-bold text-gray-300 text-right">{row.rowNumber}</span>
                                            <div className="flex gap-1">
                                                {row.seats.map((seat, seatI) => (
                                                    <div
                                                        key={seatI}
                                                        className={`w-6 h-6 rounded-t-md flex items-center justify-center text-[8px] font-medium border border-gray-200 shadow-sm
                                                            ${seat.type.includes('VIP') ? 'bg-yellow-50 ring-1 ring-yellow-400/30' : 'bg-white'}
                                                        `}
                                                        title={`${seat.type} - Rs ${seat.price}`}
                                                    >
                                                        {seat.number}
                                                    </div>
                                                ))}
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        ))}

                        {(!previewMap || previewMap.sections.length === 0) && (
                            <p className="text-gray-400">Configure sections on the left to see preview.</p>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default AutoSeatMapGenerator;
