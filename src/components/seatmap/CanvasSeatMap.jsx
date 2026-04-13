import React, { useRef, useState } from 'react';
import { Stage, Layer, Rect, Group, Text } from 'react-konva';
import KonvaSection from './KonvaSection';

/**
 * CanvasSeatMap
 * The main stage for the seat map.
 * Handles Pan/Zoom and rendering Layers.
 */
const CanvasSeatMap = ({
    sections,
    categories,
    onSectionMove,
    onSeatClick,
    onSectionSelect,
    onRowSelect,
    selectedSectionId,
    selectedSeatId,
    selectedSeats = [],
    onSeatsSelect,
    editorMode,
    readOnly = false,
    onMoveSeats,
    onNudgeSeats,
    overlappingSeats = new Set()
}) => {
    const containerRef = useRef(null);
    const stageRef = useRef(null);
    const [scale, setScale] = useState(1);
    const [position, setPosition] = useState({ x: 0, y: 0 });
    const [dimensions, setDimensions] = React.useState({ width: 800, height: 600 });
    const [snapEnabled, setSnapEnabled] = useState(true);

    // Selection Rect State
    const [selectionRect, setSelectionRect] = useState(null); // { x1, y1, x2, y2 }
    const isSelecting = useRef(false);
    const [isPanning, setIsPanning] = useState(false);
    const [isSpaceHeld, setIsSpaceHeld] = useState(false);

    React.useLayoutEffect(() => {
        const updateSize = () => {
            if (containerRef.current) {
                setDimensions({
                    width: containerRef.current.offsetWidth,
                    height: containerRef.current.offsetHeight
                });
            }
        };
        updateSize();
        window.addEventListener('resize', updateSize);
        return () => window.removeEventListener('resize', updateSize);
    }, []);

    const zoom = (factor, pointerPos = null) => {
        const stage = stageRef.current;
        const oldScale = stage.scaleX();
        const pointer = pointerPos || { x: dimensions.width / 2, y: dimensions.height / 2 };

        const mousePointTo = {
            x: (pointer.x - stage.x()) / oldScale,
            y: (pointer.y - stage.y()) / oldScale,
        };

        let newScale = factor;
        newScale = Math.max(0.1, Math.min(newScale, 5));

        const newPos = {
            x: pointer.x - mousePointTo.x * newScale,
            y: pointer.y - mousePointTo.y * newScale,
        };

        setScale(newScale);
        setPosition(newPos);
    };

    const handleWheel = (e) => {
        e.evt.preventDefault();
        const stage = stageRef.current;
        const oldScale = stage.scaleX();
        const factor = e.evt.deltaY < 0 ? oldScale * 1.1 : oldScale / 1.1;
        zoom(factor, stage.getPointerPosition());
    };

    // Keyboard nudging and pan toggle
    React.useEffect(() => {
        const handleKeyDown = (e) => {
            if (e.code === 'Space') {
                setIsSpaceHeld(true);
            }

            if (['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'].includes(e.key)) {
                e.preventDefault();
                const amount = e.ctrlKey || e.metaKey ? 10 : 1;
                let dx = 0, dy = 0;
                if (e.key === 'ArrowLeft') dx = -amount;
                if (e.key === 'ArrowRight') dx = amount;
                if (e.key === 'ArrowUp') dy = -amount;
                if (e.key === 'ArrowDown') dy = amount;
                onNudgeSeats && onNudgeSeats(dx, dy);
            }
        };
        const handleKeyUp = (e) => {
            if (e.code === 'Space') {
                setIsSpaceHeld(false);
            }
        };
        window.addEventListener('keydown', handleKeyDown);
        window.addEventListener('keyup', handleKeyUp);
        return () => {
            window.removeEventListener('keydown', handleKeyDown);
            window.removeEventListener('keyup', handleKeyUp);
        };
    }, [onNudgeSeats]);

    const handleMouseDown = (e) => {
        if (readOnly) return;

        // Panning takes priority if Space is held or Pan mode is active
        if (isPanning || isSpaceHeld || e.evt.button === 1) return;

        // If clicked on stage (empty space), start box selection
        if (e.target === stageRef.current) {
            const pos = stageRef.current.getPointerPosition();
            isSelecting.current = true;
            // Convert to stage coordinates
            const transform = stageRef.current.getAbsoluteTransform().copy().invert();
            const relPos = transform.point(pos);
            setSelectionRect({ x1: relPos.x, y1: relPos.y, x2: relPos.x, y2: relPos.y });

            // Clear selection if not holding ctrl/shift
            if (!e.evt.ctrlKey && !e.evt.metaKey && !e.evt.shiftKey) {
                onSeatsSelect([]);
            }
        }
    };

    const handleMouseMove = (e) => {
        if (!isSelecting.current) return;
        const pos = stageRef.current.getPointerPosition();
        const transform = stageRef.current.getAbsoluteTransform().copy().invert();
        const relPos = transform.point(pos);
        setSelectionRect(prev => ({ ...prev, x2: relPos.x, y2: relPos.y }));
    };

    const handleMouseUp = () => {
        if (!isSelecting.current) return;
        isSelecting.current = false;

        // Finalize selection
        if (selectionRect) {
            const x = Math.min(selectionRect.x1, selectionRect.x2);
            const y = Math.min(selectionRect.y1, selectionRect.y2);
            const w = Math.abs(selectionRect.x1 - selectionRect.x2);
            const h = Math.abs(selectionRect.y1 - selectionRect.y2);

            const newlySelected = [];
            // Simple intersection check - iterate sections and seats
            sections.forEach(sec => {
                sec.rows.forEach((row, rIdx) => {
                    row.seats.forEach((seat, sIdx) => {
                        const SEAT_SIZE = 24;
                        const GAP = 10;
                        // Approximate absolute seat position
                        const seatX = sec.x + (sIdx * (SEAT_SIZE + GAP));
                        const seatY = sec.y + (rIdx * (SEAT_SIZE + GAP));

                        if (seatX >= x && seatX <= x + w && seatY >= y && seatY <= y + h) {
                            newlySelected.push({ sectionId: sec.id, rowIdx: rIdx, seatIdx: sIdx });
                        }
                    });
                });
            });

            if (newlySelected.length > 0) {
                onSeatsSelect(prev => {
                    // Unique check
                    const combined = [...prev, ...newlySelected];
                    return combined.filter((v, i, a) => a.findIndex(t => t.sectionId === v.sectionId && t.rowIdx === v.rowIdx && t.seatIdx === v.seatIdx) === i);
                });
            }
        }
        setSelectionRect(null);
    };

    return (
        <div ref={containerRef} className="w-full h-full bg-slate-200 overflow-hidden relative cursor-crosshair">
            <Stage
                width={dimensions.width}
                height={dimensions.height}
                draggable={!readOnly && (isPanning || isSpaceHeld)}
                onWheel={handleWheel}
                scaleX={scale}
                scaleY={scale}
                x={position.x}
                y={position.y}
                ref={stageRef}
                onMouseDown={handleMouseDown}
                onMouseMove={handleMouseMove}
                onMouseUp={handleMouseUp}
                onDragEnd={(e) => {
                    if (e.target === stageRef.current) {
                        setPosition({ x: e.target.x(), y: e.target.y() });
                    }
                }}
                className={(isPanning || isSpaceHeld) ? 'cursor-grab active:cursor-grabbing' : ''}
            >
                <Layer>
                    {/* Stage/Screen Indicator */}
                    <Rect
                        x={-1000}
                        y={-200}
                        width={3000}
                        height={40}
                        fillLinearGradientStartPoint={{ x: 0, y: 0 }}
                        fillLinearGradientEndPoint={{ x: 3000, y: 0 }}
                        fillLinearGradientColorStops={[0, 'transparent', 0.5, '#cbd5e1', 1, 'transparent']}
                        opacity={0.3}
                        cornerRadius={20}
                        listening={false}
                    />

                    {/* STAGE / SCREEN INDICATOR */}
                    <Group x={0} y={0}>
                        <Rect
                            x={-500}
                            y={-200}
                            width={2000}
                            height={120}
                            fill="#0f172a"
                            cornerRadius={20}
                        />
                        <Text
                            text="STAGE / SCREEN"
                            x={-500}
                            y={-165}
                            width={2000}
                            align="center"
                            fill="white"
                            fontSize={24}
                            fontStyle="900"
                            letterSpacing={15}
                        />
                        <Text
                            text="FRONT OF HOUSE"
                            x={-500}
                            y={-60}
                            width={2000}
                            align="center"
                            fill="#94a3b8"
                            fontSize={10}
                            fontStyle="900"
                            letterSpacing={5}
                        />
                    </Group>

                    {sections.map(section => {
                        return (
                            <KonvaSection
                                key={section.id}
                                section={section}
                                categories={categories}
                                onDragEnd={(id, pos) => onSectionMove(id, pos)}
                                onDragMove={(e) => {
                                    if (readOnly || editorMode !== 'LAYOUT') return;
                                    let { x, y } = e.target.position();

                                    // Axis Lock
                                    if (e.evt.shiftKey) {
                                        const dx = Math.abs(x - section.x);
                                        const dy = Math.abs(y - section.y);
                                        if (dx > dy) y = section.y;
                                        else x = section.x;
                                    }

                                    // Snap to Grid
                                    if (snapEnabled) {
                                        x = Math.round(x / 10) * 10;
                                        y = Math.round(y / 10) * 10;
                                    }

                                    e.target.position({ x, y });
                                    // Debounce or only send onDragEnd? Let's keep it responsive but careful.
                                    // onSectionMove(section.id, { x, y }); 
                                }}
                                onSeatClick={onSeatClick}
                                onRowSelect={onRowSelect}
                                onSelectSection={onSectionSelect}
                                isSelected={selectedSectionId === section.id}
                                editorMode={editorMode}
                                selectedSeatId={selectedSeatId}
                                selectedSeats={selectedSeats}
                                overlappingSeats={overlappingSeats}
                            />
                        );
                    })}

                    {/* Selection Rectangle Overlay */}
                    {selectionRect && (
                        <Rect
                            x={Math.min(selectionRect.x1, selectionRect.x2)}
                            y={Math.min(selectionRect.y1, selectionRect.y2)}
                            width={Math.abs(selectionRect.x1 - selectionRect.x2)}
                            height={Math.abs(selectionRect.y1 - selectionRect.y2)}
                            fill="rgba(59, 130, 246, 0.2)"
                            stroke="#3b82f6"
                            strokeWidth={1}
                        />
                    )}
                </Layer>
            </Stage>

            {/* NEW PRO HUD: TOOLBAR & ZOOM */}
            <div className="absolute top-6 left-6 flex flex-col gap-4 pointer-events-none">
                {/* TOOLBAR */}
                <div className="bg-white/95 backdrop-blur-xl shadow-2xl border border-slate-200 p-2 rounded-[24px] flex items-center gap-2 pointer-events-auto">
                    <button
                        onClick={() => setIsPanning(!isPanning)}
                        className={`p-3 rounded-2xl transition-all flex items-center gap-3
                            ${isPanning ? 'bg-slate-900 text-white shadow-lg' : 'hover:bg-slate-100 text-slate-500'}
                        `}
                        title="Pan Tool (Hold Space)"
                    >
                        <span className="text-sm">🖐️</span>
                        <div className="flex flex-col">
                            <span className="text-[9px] font-black uppercase tracking-widest leading-none">Pan</span>
                            <span className="text-[7px] text-slate-400 font-bold uppercase tracking-tight">[SPACE]</span>
                        </div>
                    </button>
                    <div className="w-px h-6 bg-slate-100"></div>
                    <div className="flex flex-col px-2 text-slate-300">
                        <span className="text-[9px] font-black uppercase tracking-widest leading-none">Zoom</span>
                        <span className="text-[7px] font-bold uppercase tracking-tight">[WHEEL]</span>
                    </div>
                    <button onClick={() => zoom(scale / 1.5)} className="p-3 rounded-2xl hover:bg-slate-100 text-slate-500 transition-all font-black text-xs">−</button>
                    <div className="px-2 text-[10px] font-black text-slate-900 min-w-[45px] text-center">
                        {Math.round(scale * 100)}%
                    </div>
                    <button onClick={() => zoom(scale * 1.5)} className="p-3 rounded-2xl hover:bg-slate-100 text-slate-500 transition-all font-black text-xs">+</button>
                    <div className="w-px h-6 bg-slate-100"></div>
                    <button
                        onClick={() => { setScale(1); setPosition({ x: 0, y: 0 }); }}
                        className="p-3 rounded-2xl hover:bg-slate-100 text-slate-400 font-black text-[8px] uppercase tracking-widest"
                    >
                        Reset
                    </button>
                </div>
            </div>

            {/* Grid & Utility Controls */}
            <div className="absolute bottom-6 right-6 flex flex-col gap-3">
                <button
                    onClick={() => setSnapEnabled(!snapEnabled)}
                    className={`w-12 h-12 rounded-2xl shadow-xl flex items-center justify-center font-bold text-sm transition-all
                        ${snapEnabled ? 'bg-emerald-500 text-white shadow-emerald-200' : 'bg-white text-gray-400 border border-slate-100 hover:border-slate-300'}
                    `}
                    title="Toggle Snap to Grid"
                >
                    #
                </button>
            </div>
        </div>
    );
};

export default CanvasSeatMap;
