import React, { memo } from 'react';
import { Rect, Text, Group } from 'react-konva';

/**
 * KonvaSeat
 * Highly optimized seat component.
 * Uses React.memo to prevent unnecessary re-renders.
 */
const KonvaSeat = memo(({
    x, y,
    size = 20,
    seat,
    color,
    isSelected,
    onSelect,
    isBlocked,
    isOverlapping,
    editorMode
}) => {
    const isSpacer = seat.status === 'spacer';
    const showAsGhost = isSpacer && (editorMode === 'LAYOUT' || editorMode === 'PAINT');

    // If it's a spacer and we're not in an editor mode that needs to see it, hide it
    if (isSpacer && !showAsGhost) return null;

    const fillColor = isBlocked ? '#f1f5f9' : (color || '#e2e8f0');

    let strokeColor = '#cbd5e1';
    let strokeWidth = 1;

    if (showAsGhost) {
        return (
            <Group
                x={x}
                y={y}
                onClick={(e) => {
                    e.cancelBubble = true;
                    if (onSelect) onSelect(false, false);
                }}
            >
                <Rect
                    width={size}
                    height={size}
                    fill="transparent"
                    stroke="#cbd5e1"
                    strokeWidth={1}
                    dash={[4, 4]}
                    cornerRadius={4}
                    opacity={0.5}
                />
            </Group>
        );
    }

    if (isSelected) {
        strokeColor = '#3b82f6';
        strokeWidth = 2;
    }

    if (isOverlapping) {
        strokeColor = '#ef4444';
        strokeWidth = 2;
    }

    if (isBlocked && !isSelected && !isOverlapping) {
        strokeColor = '#1e293b'; // High contrast border for blocked
        strokeWidth = 2;
    }

    return (
        <Group
            x={x}
            y={y}
            onClick={(e) => {
                e.cancelBubble = true;
                const isMulti = e.evt.ctrlKey || e.evt.metaKey;
                const isShift = e.evt.shiftKey;
                if (onSelect) onSelect(isMulti, isShift);
            }}
            onTap={(e) => {
                e.cancelBubble = true;
                if (onSelect) onSelect(false, false);
            }}
            onMouseEnter={e => {
                const container = e.target.getStage().container();
                container.style.cursor = 'pointer';
            }}
            onMouseLeave={e => {
                const container = e.target.getStage().container();
                container.style.cursor = 'default';
            }}
        >
            <Rect
                width={size}
                height={size}
                fill={isBlocked ? '#94a3b8' : fillColor} // Even darker gray for blocked
                stroke={strokeColor}
                strokeWidth={strokeWidth}
                cornerRadius={4}
                shadowBlur={isSelected ? 4 : 0}
                shadowColor="#3b82f6"
            />
            {isBlocked && (
                <Text
                    text="✕"
                    width={size}
                    height={size}
                    align="center"
                    verticalAlign="middle"
                    fontSize={size * 0.6}
                    fill="#0f172a" // Very high contrast X
                    fontStyle="bold"
                    listening={false}
                />
            )}
            {!isBlocked && (
                <Text
                    text={seat.number + ""}
                    width={size}
                    height={size}
                    align="center"
                    verticalAlign="middle"
                    fontSize={size * 0.4}
                    fontStyle="bold"
                    fill="#1e293b"
                    listening={false}
                />
            )}
        </Group>
    );
});

export default KonvaSeat;
