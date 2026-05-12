import { useGame } from '../../store/gameStore';
import type { TileType } from '../../game/types';
import { TILE_COLORS, GRID_COLS, GRID_ROWS } from '../../game/types';

function MiniHole({ grid }: { grid: TileType[][] }) {
  const scale = 3;
  return (
    <div style={{
      display: 'grid',
      gridTemplateColumns: `repeat(${GRID_COLS}, ${scale}px)`,
      gridTemplateRows: `repeat(${GRID_ROWS}, ${scale}px)`,
      gap: 0,
      background: '#060d18',
      border: '1px solid var(--border)',
      flexShrink: 0,
    }}>
      {grid.map((row, r) =>
        row.map((tile, c) => (
          <div key={`${r}-${c}`} style={{ width: scale, height: scale, background: TILE_COLORS[tile] }} />
        ))
      )}
    </div>
  );
}

export default function CoursePanel() {
  const { state, setView, setActiveHole } = useGame();
  const { course } = state;

  function openHoleInDesigner(holeId: string) {
    setActiveHole(holeId);
    setView('course');
  }

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
        <div>
          <div style={{ fontWeight: 700, fontSize: 16 }}>{course.name}</div>
          <div className="text-muted" style={{ fontSize: 13 }}>
            {course.holes.length} holes · Rating {course.courseRating} · Condition {course.condition.toFixed(0)}%
          </div>
        </div>
        <button className="btn btn-primary" onClick={() => setView('course')}>Open Designer</button>
      </div>

      {/* Condition bar */}
      <div className="panel" style={{ marginBottom: 16 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6 }}>
          <span style={{ fontWeight: 600 }}>Course Condition</span>
          <span style={{ fontWeight: 700, color: course.condition > 70 ? 'var(--success)' : course.condition > 40 ? 'var(--warning)' : 'var(--danger)' }}>
            {course.condition.toFixed(0)}%
          </span>
        </div>
        <div className="progress-bar" style={{ height: 10 }}>
          <div className="progress-bar-fill" style={{
            width: `${course.condition}%`,
            background: course.condition > 70 ? 'var(--success)' : course.condition > 40 ? 'var(--warning)' : 'var(--danger)',
          }} />
        </div>
        <div style={{ marginTop: 8, fontSize: 12, color: 'var(--text-muted)' }}>
          Condition deteriorates each month. Hire groundskeepers to maintain it.
        </div>
      </div>

      {course.holes.length === 0 ? (
        <div className="panel" style={{ textAlign: 'center', padding: 40 }}>
          <div style={{ fontSize: 48, marginBottom: 12 }}>⛳</div>
          <div style={{ fontSize: 16, fontWeight: 600, marginBottom: 8 }}>No holes designed yet</div>
          <div className="text-muted" style={{ fontSize: 13, marginBottom: 16 }}>
            Head to the Course Designer to build your holes
          </div>
          <button className="btn btn-primary" onClick={() => setView('course')}>Open Course Designer</button>
        </div>
      ) : (
        <>
          {/* Summary stats */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gap: 10, marginBottom: 16 }}>
            {[
              { label: 'Holes', value: course.holes.length },
              { label: 'Total Par', value: course.holes.reduce((s, h) => s + h.par, 0) },
              { label: 'Total Distance', value: `${course.holes.reduce((s, h) => s + h.distance, 0).toLocaleString()}y` },
              { label: 'Course Rating', value: course.courseRating },
            ].map(({ label, value }) => (
              <div key={label} className="stat-card">
                <div className="stat-card-label">{label}</div>
                <div style={{ fontSize: 22, fontWeight: 700 }}>{value}</div>
              </div>
            ))}
          </div>

          {/* Hole grid */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))', gap: 12 }}>
            {course.holes.map(hole => (
              <div
                key={hole.id}
                className="panel"
                style={{ cursor: 'pointer', transition: 'border-color 0.15s' }}
                onClick={() => openHoleInDesigner(hole.id)}
                onMouseEnter={e => (e.currentTarget.style.borderColor = 'var(--accent-l)')}
                onMouseLeave={e => (e.currentTarget.style.borderColor = 'var(--border)')}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 8 }}>
                  <div>
                    <div style={{ fontWeight: 700 }}>#{hole.number} {hole.name}</div>
                    <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>
                      Par {hole.par} · {hole.distance}y · SI {hole.handicap}
                    </div>
                  </div>
                  <span className={`badge ${hole.difficulty > 6 ? 'badge-red' : hole.difficulty > 3 ? 'badge-gold' : 'badge-green'}`}>
                    Diff {hole.difficulty}
                  </span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'center', marginBottom: 8 }}>
                  <MiniHole grid={hole.grid} />
                </div>
                <div className="progress-bar">
                  <div className="progress-bar-fill" style={{
                    width: `${hole.difficulty * 10}%`,
                    background: hole.difficulty > 6 ? 'var(--danger)' : hole.difficulty > 3 ? 'var(--warning)' : 'var(--success)',
                  }} />
                </div>
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
