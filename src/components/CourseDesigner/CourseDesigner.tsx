import { useState } from 'react';
import type { TileType, Hole } from '../../game/types';
import { TILE_COLORS, TILE_LABELS } from '../../game/types';
import { calcHoleDifficulty } from '../../game/gameEngine';
import { useGame } from '../../store/gameStore';
import HoleEditor from './HoleEditor';

const PAINTABLE_TILES: TileType[] = ['tee', 'fairway', 'rough', 'bunker', 'water', 'green', 'trees', 'path', 'empty'];

function HoleStats({ hole, onUpdate, onDelete }: { hole: Hole; onUpdate: (u: Partial<Hole>) => void; onDelete: () => void }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
      <div>
        <div className="panel-title">Hole Details</div>
        <div className="form-group">
          <label className="form-label">Name</label>
          <input
            className="form-input"
            value={hole.name}
            onChange={e => onUpdate({ name: e.target.value })}
          />
        </div>
        <div className="form-group">
          <label className="form-label">Par</label>
          <div style={{ display: 'flex', gap: 6 }}>
            {([3, 4, 5] as const).map(p => (
              <button
                key={p}
                className={`btn btn-sm ${hole.par === p ? 'btn-primary' : 'btn-secondary'}`}
                style={{ flex: 1 }}
                onClick={() => onUpdate({ par: p })}
              >
                {p}
              </button>
            ))}
          </div>
        </div>
        <div className="form-group">
          <label className="form-label">Distance: {hole.distance}y</label>
          <input
            type="range" className="form-range"
            min={100} max={620} step={5} value={hole.distance}
            onChange={e => onUpdate({ distance: Number(e.target.value) })}
          />
        </div>
        <div className="form-group">
          <label className="form-label">Stroke Index (1–18)</label>
          <input
            type="number" className="form-input"
            min={1} max={18} value={hole.handicap}
            onChange={e => onUpdate({ handicap: Number(e.target.value) })}
          />
        </div>
      </div>

      <div>
        <div className="panel-title">Stats</div>
        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4 }}>
          <span className="text-muted" style={{ fontSize: 12 }}>Difficulty</span>
          <span style={{ fontSize: 12, fontWeight: 700 }}>{hole.difficulty}/10</span>
        </div>
        <div className="progress-bar">
          <div className="progress-bar-fill" style={{ width: `${hole.difficulty * 10}%`, background: hole.difficulty > 6 ? 'var(--danger)' : hole.difficulty > 3 ? 'var(--warning)' : 'var(--success)' }} />
        </div>
      </div>

      <div>
        <div className="panel-title" style={{ marginBottom: 6 }}>Legend</div>
        <div style={{ fontSize: 11, color: 'var(--text-muted)', marginBottom: 8 }}>Left-click to paint · Right-click to erase</div>
      </div>

      <button className="btn btn-danger btn-sm" onClick={onDelete} style={{ marginTop: 'auto' }}>
        Delete Hole
      </button>
    </div>
  );
}

export default function CourseDesigner() {
  const { state, addHole, updateHole, removeHole, setActiveHole } = useGame();
  const [activeTile, setActiveTile] = useState<TileType>('fairway');

  const { course, activeHoleId } = state;
  const activeHole = course.holes.find(h => h.id === activeHoleId) ?? null;

  function handleGridChange(grid: TileType[][]) {
    if (!activeHole) return;
    updateHole(activeHole.id, { grid, difficulty: calcHoleDifficulty(grid) });
  }

  function handleUpdate(updates: Partial<Hole>) {
    if (!activeHole) return;
    updateHole(activeHole.id, updates);
  }

  function handleDelete() {
    if (!activeHole) return;
    if (confirm(`Delete "${activeHole.name}"?`)) removeHole(activeHole.id);
  }

  const totalPar = course.holes.reduce((s, h) => s + h.par, 0);

  return (
    <div className="designer-layout" style={{ height: 'calc(100vh - 52px)' }}>
      {/* Hole List */}
      <div className="hole-list-panel">
        <div className="hole-list-header">
          {course.holes.length} / 18 holes · Par {totalPar}
        </div>
        {course.holes.map(hole => (
          <div
            key={hole.id}
            className={`hole-list-item ${hole.id === activeHoleId ? 'active' : ''}`}
            onClick={() => setActiveHole(hole.id)}
          >
            <span className="hole-list-item-num">#{hole.number}</span>
            <span className="hole-list-item-name">{hole.name}</span>
            <span className="hole-list-item-par">Par {hole.par} · {hole.distance}y</span>
          </div>
        ))}
        <button
          className="hole-list-add"
          onClick={addHole}
          disabled={course.holes.length >= 18}
        >
          + Add Hole
        </button>
      </div>

      {/* Editor */}
      <div className="hole-editor-area">
        {activeHole ? (
          <>
            <div style={{ marginBottom: 10, display: 'flex', alignItems: 'center', gap: 12 }}>
              <span style={{ fontWeight: 700, fontSize: 15 }}>{activeHole.name}</span>
              <span className="text-muted" style={{ fontSize: 13 }}>Par {activeHole.par} · {activeHole.distance}y · SI {activeHole.handicap}</span>
            </div>
            <HoleEditor
              grid={activeHole.grid}
              activeTile={activeTile}
              onGridChange={handleGridChange}
            />
          </>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', flex: 1, color: 'var(--text-muted)' }}>
            <div style={{ fontSize: 48, marginBottom: 12 }}>⛳</div>
            <div style={{ fontSize: 16, fontWeight: 600, marginBottom: 6 }}>No hole selected</div>
            <div style={{ fontSize: 13, marginBottom: 16 }}>Add your first hole to start designing</div>
            <button className="btn btn-primary" onClick={addHole} disabled={course.holes.length >= 18}>
              + Add First Hole
            </button>
          </div>
        )}
      </div>

      {/* Right Panel */}
      <div className="hole-stats-panel">
        {/* Tile palette */}
        <div>
          <div className="panel-title">Paint Tool</div>
          <div className="tile-palette">
            {PAINTABLE_TILES.map(tile => (
              <button
                key={tile}
                className={`tile-btn ${activeTile === tile ? 'active' : ''}`}
                onClick={() => setActiveTile(tile)}
              >
                <span className="tile-swatch" style={{ background: TILE_COLORS[tile], border: tile === 'empty' ? '1px solid var(--border)' : 'none' }} />
                <span style={{ fontSize: 10 }}>{TILE_LABELS[tile]}</span>
              </button>
            ))}
          </div>
        </div>

        {activeHole && (
          <HoleStats
            hole={activeHole}
            onUpdate={handleUpdate}
            onDelete={handleDelete}
          />
        )}

        {/* Course summary */}
        <div style={{ marginTop: 'auto', paddingTop: 12, borderTop: '1px solid var(--border)' }}>
          <div className="panel-title">Course</div>
          <div style={{ fontSize: 12, display: 'flex', flexDirection: 'column', gap: 4 }}>
            <div className="flex justify-between">
              <span className="text-muted">Rating</span>
              <span className="font-bold">{course.courseRating}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted">Condition</span>
              <span className="font-bold">{Math.round(course.condition)}%</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
