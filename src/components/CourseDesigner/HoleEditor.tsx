import { useRef, useCallback, useEffect } from 'react';
import type { TileType } from '../../game/types';
import { GRID_COLS, GRID_ROWS, CELL_PX, TILE_COLORS } from '../../game/types';

interface Props {
  grid: TileType[][];
  activeTile: TileType;
  onGridChange: (grid: TileType[][]) => void;
}

export default function HoleEditor({ grid, activeTile, onGridChange }: Props) {
  const painting = useRef(false);
  const activeTileRef = useRef(activeTile);
  useEffect(() => { activeTileRef.current = activeTile; }, [activeTile]);

  const paint = useCallback((row: number, col: number) => {
    if (grid[row][col] === activeTileRef.current) return;
    const next = grid.map(r => [...r]);
    next[row][col] = activeTileRef.current;
    onGridChange(next);
  }, [grid, onGridChange]);

  const handleMouseDown = useCallback((row: number, col: number, e: React.MouseEvent) => {
    e.preventDefault();
    if (e.button === 2) {
      activeTileRef.current = 'empty';
    }
    painting.current = true;
    paint(row, col);
  }, [paint]);

  const handleMouseEnter = useCallback((row: number, col: number) => {
    if (!painting.current) return;
    paint(row, col);
  }, [paint]);

  useEffect(() => {
    const up = () => { painting.current = false; };
    window.addEventListener('mouseup', up);
    return () => window.removeEventListener('mouseup', up);
  }, []);

  const style = {
    gridTemplateColumns: `repeat(${GRID_COLS}, ${CELL_PX}px)`,
    gridTemplateRows: `repeat(${GRID_ROWS}, ${CELL_PX}px)`,
  };

  return (
    <div className="hole-grid-scroll" onContextMenu={e => e.preventDefault()}>
      <div className="hole-grid" style={style}>
        {grid.map((row, r) =>
          row.map((tile, c) => (
            <div
              key={`${r}-${c}`}
              className="hole-cell"
              style={{ width: CELL_PX, height: CELL_PX, background: TILE_COLORS[tile] }}
              onMouseDown={e => handleMouseDown(r, c, e)}
              onMouseEnter={() => handleMouseEnter(r, c)}
            />
          ))
        )}
      </div>
    </div>
  );
}
