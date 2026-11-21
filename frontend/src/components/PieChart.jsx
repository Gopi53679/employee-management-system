import React, { useState, useMemo } from 'react';

const PieChart = ({ title, subtitle, data, size = 220, donut = true }) => {
    const [hoveredIdx, setHoveredIdx] = useState(null);

    const total = data.reduce((sum, item) => sum + (item.value || 0), 0);

    const cx = size / 2;
    const cy = size / 2;
    const radius = (size / 2) - 16;
    const innerRadius = donut ? radius * 0.58 : 0;

    const slices = useMemo(() => {
        if (total === 0) return [];
        let currentAngle = -Math.PI / 2; // Start from top (12 o'clock)
        return data.map((item, index) => {
            const sliceAngle = (item.value / total) * (Math.PI * 2);
            const startAngle = currentAngle;
            const endAngle = currentAngle + sliceAngle;
            currentAngle = endAngle;

            // Large arc flag is 1 if angle > 180 degrees
            const largeArcFlag = sliceAngle > Math.PI ? 1 : 0;

            // Outer coordinates
            const x1 = cx + radius * Math.cos(startAngle);
            const y1 = cy + radius * Math.sin(startAngle);
            const x2 = cx + radius * Math.cos(endAngle);
            const y2 = cy + radius * Math.sin(endAngle);

            let pathData = '';
            if (donut) {
                // Inner coordinates
                const x3 = cx + innerRadius * Math.cos(endAngle);
                const y3 = cy + innerRadius * Math.sin(endAngle);
                const x4 = cx + innerRadius * Math.cos(startAngle);
                const y4 = cy + innerRadius * Math.sin(startAngle);

                pathData = [
                    `M ${x1} ${y1}`,
                    `A ${radius} ${radius} 0 ${largeArcFlag} 1 ${x2} ${y2}`,
                    `L ${x3} ${y3}`,
                    `A ${innerRadius} ${innerRadius} 0 ${largeArcFlag} 0 ${x4} ${y4}`,
                    'Z'
                ].join(' ');
            } else {
                pathData = [
                    `M ${cx} ${cy}`,
                    `L ${x1} ${y1}`,
                    `A ${radius} ${radius} 0 ${largeArcFlag} 1 ${x2} ${y2}`,
                    'Z'
                ].join(' ');
            }

            const percentage = Math.round((item.value / total) * 100);

            return {
                ...item,
                index,
                pathData,
                percentage,
            };
        });
    }, [data, total, cx, cy, radius, innerRadius, donut]);

    if (total === 0) {
        return (
            <div style={{ textAlign: 'center', padding: '2rem', color: 'var(--text-secondary)' }}>
                No data available
            </div>
        );
    }

    const activeItem = hoveredIdx !== null ? slices[hoveredIdx] : null;

    return (
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
            {title && (
                <div style={{ textAlign: 'center', marginBottom: '1rem' }}>
                    <h3 style={{ margin: 0, fontSize: '1.05rem', fontWeight: 600 }}>{title}</h3>
                    {subtitle && (
                        <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>{subtitle}</span>
                    )}
                </div>
            )}

            <div style={{ position: 'relative', width: size, height: size }}>
                <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
                    {slices.map((slice, i) => {
                        const isHovered = hoveredIdx === i;
                        return (
                            <path
                                key={i}
                                d={slice.pathData}
                                fill={slice.color}
                                stroke="var(--surface-color)"
                                strokeWidth="2.5"
                                style={{
                                    cursor: 'pointer',
                                    transition: 'opacity 0.2s ease, transform 0.2s ease',
                                    opacity: hoveredIdx === null || isHovered ? 1 : 0.6,
                                    filter: isHovered ? 'drop-shadow(0 4px 6px rgba(0,0,0,0.15))' : 'none'
                                }}
                                onMouseEnter={() => setHoveredIdx(i)}
                                onMouseLeave={() => setHoveredIdx(null)}
                            />
                        );
                    })}
                </svg>

                {/* Center text for donut */}
                {donut && (
                    <div style={{
                        position: 'absolute',
                        top: '50%',
                        left: '50%',
                        transform: 'translate(-50%, -50%)',
                        textAlign: 'center',
                        pointerEvents: 'none'
                    }}>
                        <div style={{ fontSize: '1.35rem', fontWeight: 700, color: 'var(--text-primary)', lineHeight: 1.1 }}>
                            {activeItem ? activeItem.value : total}
                        </div>
                        <div style={{ fontSize: '0.725rem', color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
                            {activeItem ? `${activeItem.percentage}%` : 'Total'}
                        </div>
                    </div>
                )}
            </div>

            {/* Legend */}
            <div style={{
                marginTop: '1.25rem',
                display: 'flex',
                flexDirection: 'column',
                gap: '0.45rem',
                width: '100%'
            }}>
                {slices.map((slice, i) => (
                    <div
                        key={i}
                        onMouseEnter={() => setHoveredIdx(i)}
                        onMouseLeave={() => setHoveredIdx(null)}
                        style={{
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'space-between',
                            padding: '0.35rem 0.65rem',
                            borderRadius: 'var(--radius-sm)',
                            backgroundColor: hoveredIdx === i ? 'var(--surface-hover)' : 'transparent',
                            cursor: 'pointer',
                            transition: 'background-color 0.15s'
                        }}
                    >
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', minWidth: 0 }}>
                            <span style={{
                                width: '10px',
                                height: '10px',
                                borderRadius: '50%',
                                backgroundColor: slice.color,
                                flexShrink: 0
                            }} />
                            <span style={{
                                fontSize: '0.85rem',
                                color: 'var(--text-primary)',
                                fontWeight: hoveredIdx === i ? 600 : 500,
                                whiteSpace: 'nowrap',
                                overflow: 'hidden',
                                textOverflow: 'ellipsis'
                            }}>
                                {slice.label}
                            </span>
                        </div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', flexShrink: 0 }}>
                            <span style={{ fontSize: '0.825rem', fontWeight: 600, color: 'var(--text-primary)' }}>
                                {slice.value}
                            </span>
                            <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>
                                ({slice.percentage}%)
                            </span>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
};

export default PieChart;
