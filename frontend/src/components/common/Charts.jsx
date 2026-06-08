import React from 'react';

export function DonutChart({ segments, size = 180, strokeWidth = 16, title, valueSub }) {
  const total = segments.reduce((sum, s) => sum + s.value, 0);
  let accumulatedAngle = -90; // Start at top
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '12px', width: '100%' }}>
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
        {/* Background circle track */}
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="transparent"
          stroke="rgba(255, 255, 255, 0.03)"
          strokeWidth={strokeWidth}
        />
        {/* Segments */}
        {segments.map((seg, idx) => {
          if (total === 0) return null;
          const percentage = seg.value / total;
          const strokeLength = percentage * circumference;
          const rotateAngle = (accumulatedAngle / 360) * 360;
          accumulatedAngle += percentage * 360;

          return (
            <circle
              key={idx}
              cx={size / 2}
              cy={size / 2}
              r={radius}
              fill="transparent"
              stroke={seg.color}
              strokeWidth={strokeWidth}
              strokeDasharray={`${strokeLength} ${circumference}`}
              strokeDashoffset={0}
              transform={`rotate(${rotateAngle} ${size / 2} ${size / 2})`}
              strokeLinecap={segments.length > 1 ? "butt" : "round"}
              style={{
                transition: 'stroke-dasharray 1s ease-out, transform 1s ease-out',
                transformOrigin: '50% 50%'
              }}
            />
          );
        })}
        {/* Inner Text Label */}
        <text
          x="50%"
          y="47%"
          dominantBaseline="middle"
          textAnchor="middle"
          fill="var(--text-primary)"
          style={{ fontSize: '1.4rem', fontWeight: 800 }}
        >
          {title}
        </text>
        {valueSub && (
          <text
            x="50%"
            y="60%"
            dominantBaseline="middle"
            textAnchor="middle"
            fill="var(--text-muted)"
            style={{ fontSize: '0.75rem', fontWeight: 600, letterSpacing: '0.5px' }}
          >
            {valueSub.toUpperCase()}
          </text>
        )}
      </svg>

      {/* Legend */}
      <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap', justifyContent: 'center', width: '100%' }}>
        {segments.map((seg, idx) => (
          <div key={idx} style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.75rem' }}>
            <div style={{ width: '8px', height: '8px', borderRadius: '50%', backgroundColor: seg.color }} />
            <span style={{ color: 'var(--text-secondary)' }}>{seg.label}</span>
            <span style={{ color: 'var(--text-primary)', fontWeight: 700 }}>
              {seg.value} ({total > 0 ? Math.round((seg.value / total) * 100) : 0}%)
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

export function RadarChart({ categories, series, size = 200, maxVal = 10 }) {
  const numAxes = categories.length;
  const center = size / 2;
  const radius = (size - 60) / 2;

  const getCoordinates = (index, value) => {
    const angle = (Math.PI * 2 / numAxes) * index - Math.PI / 2;
    const r = (value / maxVal) * radius;
    return {
      x: center + r * Math.cos(angle),
      y: center + r * Math.sin(angle)
    };
  };

  const levels = [0.25, 0.5, 0.75, 1.0];
  const webLines = levels.map(level => {
    const points = [];
    for (let i = 0; i < numAxes; i++) {
      const { x, y } = getCoordinates(i, maxVal * level);
      points.push(`${x},${y}`);
    }
    return points.join(' ');
  });

  const axes = [];
  const labels = [];
  for (let i = 0; i < numAxes; i++) {
    const outerPoint = getCoordinates(i, maxVal);
    const labelPoint = getCoordinates(i, maxVal + 2.5);
    axes.push({ x1: center, y1: center, x2: outerPoint.x, y2: outerPoint.y });

    let textAnchor = 'middle';
    if (labelPoint.x > center + 10) textAnchor = 'start';
    else if (labelPoint.x < center - 10) textAnchor = 'end';

    labels.push({
      text: categories[i],
      x: labelPoint.x,
      y: labelPoint.y,
      textAnchor
    });
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '12px', width: '100%' }}>
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
        {/* Concentric Grid Lines */}
        {webLines.map((points, idx) => (
          <polygon
            key={idx}
            points={points}
            fill="none"
            stroke="rgba(255, 255, 255, 0.08)"
            strokeWidth="1"
          />
        ))}

        {/* Axis Lines */}
        {axes.map((axis, idx) => (
          <line
            key={idx}
            x1={axis.x1}
            y1={axis.y1}
            x2={axis.x2}
            y2={axis.y2}
            stroke="rgba(255, 255, 255, 0.08)"
            strokeWidth="1"
          />
        ))}

        {/* Polygons for each series */}
        {series.map((s) => {
          const points = s.values.map((val, i) => {
            const { x, y } = getCoordinates(i, val);
            return `${x},${y}`;
          }).join(' ');

          return (
            <polygon
              key={s.key}
              points={points}
              fill={`${s.color}1a`}
              stroke={s.color}
              strokeWidth="2.5"
              style={{ transition: 'all 0.5s ease-in-out' }}
            />
          );
        })}

        {/* Dots on vertices for each series */}
        {series.map((s) => 
          s.values.map((val, i) => {
            const { x, y } = getCoordinates(i, val);
            return (
              <circle
                key={`${s.key}-dot-${i}`}
                cx={x}
                cy={y}
                r="4.5"
                fill={s.color}
                stroke="var(--bg-primary)"
                strokeWidth="1.5"
                style={{ transition: 'all 0.5s ease-in-out' }}
              />
            );
          })
        )}

        {/* Axis Labels */}
        {labels.map((lbl, idx) => (
          <text
            key={idx}
            x={lbl.x}
            y={lbl.y + 4}
            textAnchor={lbl.textAnchor}
            fill="var(--text-secondary)"
            style={{ fontSize: '0.65rem', fontWeight: 700, letterSpacing: '0.5px' }}
          >
            {lbl.text.toUpperCase()}
          </text>
        ))}
      </svg>

      {/* Legend */}
      <div style={{ display: 'flex', gap: '16px', justifyContent: 'center', width: '100%' }}>
        {series.map((s) => (
          <div key={s.key} style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.75rem' }}>
            <div style={{ width: '10px', height: '10px', borderRadius: '2px', backgroundColor: s.color }} />
            <span style={{ color: 'var(--text-secondary)' }}>{s.label}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
