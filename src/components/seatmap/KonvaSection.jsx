import React, { memo } from 'react';
import { Group, Rect, Text } from 'react-konva';
import KonvaSeat from './KonvaSeat';

/**
 * KonvaSection
 * Represents a draggable block of seats.
 * Contains its own grid logic.
 */
const KonvaSection = memo(({
    section,
    onDragEnd,
    onDragMove,
    onSeatClick,
    onRowSelect,
    isSelected,
    onSelectSection,
    categories,
    editorMode,
    selectedSeats = [],
    overlappingSeats = new Set()
}) => {
    const SEAT_SIZE = 24;
    const GAP = 10;

    // Calculate bounding box for selection highlight
    // Assumes rows are uniform for simplicity, but we can calculate max width
    const maxCols = section.rows.reduce((max, row) => Math.max(max, row.seats.length), 0);
    const width = maxCols * SEAT_SIZE + (maxCols - 1) * GAP + 40; // +40 for row labels
    const height = section.rows.length * SEAT_SIZE + (section.rows.length - 1) * GAP + 30; // +30 for title

    return (
        <Group
            x={section.x || 100}
            y={section.y || 100}
            draggable={editorMode === 'LAYOUT' || editorMode === 'SEATING'}
            onDragEnd={(e) => {
                onDragEnd(section.id, { x: e.target.x(), y: e.target.y() });
            }}
            onClick={(e) => {
                // If clicked on empty space in group, select section
                // e.target refers to the shape clicked. 
                // If it's a Seat (Group or Rect), it bubbles. 
                // We let Seat handle its own click, but if it bubbles to Group, we can check.
                // Actually, Seat stops propagation.
                onSelectSection && onSelectSection(section.id);
            }}
        >
            {/* Selection/Hover Highlight Background */}
            {isSelected && (
                <Rect
                    width={width}
                    height={height}
                    x={-20}
                    y={-30}
                    stroke="#3b82f6"
                    strokeWidth={2}
                    dash={[5, 5]}
                    cornerRadius={8}
                    fill="rgba(59, 130, 246, 0.05)"
                />
            )}

            {/* Section Name */}
            <Text
                text={section.name}
                y={-20}
                x={0}
                fontSize={14}
                fontStyle="bold"
                fill="#64748b"
            />

            {/* Rows and Seats */}
            {section.rows.map((row, rIdx) => {
                const rowY = rIdx * (SEAT_SIZE + GAP);

                return (
                    <Group key={row.rowNumber || rIdx} y={rowY}>
                        {/* Row Label */}
                        <Text
                            text={row.rowLabel || row.rowNumber}
                            x={-15}
                            y={6}
                            fontSize={10}
                            fontStyle="bold"
                            fill="#94a3b8"
                            align="right"
                            width={15}
                            onClick={(e) => {
                                e.cancelBubble = true;
                                if (onSelectSection) onSelectSection(section.id, e.evt.ctrlKey || e.evt.metaKey);
                            }}
                            onDblClick={(e) => {
                                e.cancelBubble = true;
                                if (onRowSelect) onRowSelect(section.id, rIdx);
                            }}
                        />

                        {/* Seats */}
                        {row.seats.map((seat, sIdx) => {
                            if (!seat) return null;
                            const seatX = sIdx * (SEAT_SIZE + GAP);
                            const category = categories.find(c => c.name === seat.type || c.id === seat.categoryId);

                            // Check if this specific seat is selected
                            const isSeatSelected = selectedSeats.some(s =>
                                s.sectionId === section.id &&
                                s.rowIdx === rIdx &&
                                s.seatIdx === sIdx
                            );

                            const isOverlapping = overlappingSeats.has(`${section.id}-${rIdx}-${sIdx}`);

                            return (
                                <KonvaSeat
                                    key={`${section.id}-${rIdx}-${sIdx}`}
                                    x={seatX}
                                    y={0}
                                    size={SEAT_SIZE}
                                    seat={seat}
                                    color={category?.color}
                                    isSelected={isSeatSelected}
                                    isOverlapping={isOverlapping}
                                    isBlocked={seat.status === 'blocked'}
                                    editorMode={editorMode}
                                    onSelect={(isMulti, isShift) => onSeatClick(section.id, rIdx, sIdx, isMulti, isShift)}
                                />
                            );
                        })}
                    </Group>
                )
            })}
        </Group>
    );
});

export default KonvaSection;
