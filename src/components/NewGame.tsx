import { useState } from 'react';
import { useGame } from '../store/gameStore';

const CAPITAL_OPTIONS = [
  { amount: 50000,  label: 'Tight budget', desc: 'High challenge' },
  { amount: 100000, label: 'Balanced start', desc: 'Recommended' },
  { amount: 200000, label: 'Comfortable', desc: 'Relaxed pace' },
];

export default function NewGame() {
  const { startGame } = useGame();
  const [clubName, setClubName]   = useState('');
  const [courseName, setCourseName] = useState('');
  const [capital, setCapital]     = useState(100000);
  const [error, setError]         = useState('');

  function handleStart() {
    if (!clubName.trim()) { setError('Please enter a club name.'); return; }
    if (!courseName.trim()) { setError('Please enter a course name.'); return; }
    startGame(clubName.trim(), courseName.trim(), capital);
  }

  return (
    <div className="newgame">
      <div className="newgame-card">
        <div style={{ textAlign: 'center', marginBottom: 8 }}>
          <div style={{ fontSize: 48 }}>⛳</div>
        </div>
        <div className="newgame-title">Fairway Manager</div>
        <div className="newgame-subtitle">Build your dream golf club from the ground up</div>

        <div className="form-group">
          <label className="form-label">Club Name</label>
          <input
            className="form-input"
            placeholder="e.g. Pineview Golf Club"
            value={clubName}
            onChange={e => { setClubName(e.target.value); setError(''); }}
            onKeyDown={e => e.key === 'Enter' && handleStart()}
            autoFocus
          />
        </div>

        <div className="form-group">
          <label className="form-label">Course Name</label>
          <input
            className="form-input"
            placeholder="e.g. The Championship Links"
            value={courseName}
            onChange={e => { setCourseName(e.target.value); setError(''); }}
            onKeyDown={e => e.key === 'Enter' && handleStart()}
          />
        </div>

        <div className="form-group">
          <label className="form-label">Starting Capital</label>
          <div className="capital-options">
            {CAPITAL_OPTIONS.map(opt => (
              <div
                key={opt.amount}
                className={`capital-option ${capital === opt.amount ? 'selected' : ''}`}
                onClick={() => setCapital(opt.amount)}
              >
                <div className="capital-option-amount">${(opt.amount / 1000).toFixed(0)}k</div>
                <div className="capital-option-label">{opt.label}</div>
                <div style={{ fontSize: 10, color: 'var(--text-dim)', marginTop: 2 }}>{opt.desc}</div>
              </div>
            ))}
          </div>
        </div>

        {error && (
          <div className="notif danger" style={{ marginBottom: 12 }}>{error}</div>
        )}

        <button
          className="btn btn-primary btn-lg"
          style={{ width: '100%', justifyContent: 'center', marginTop: 8 }}
          onClick={handleStart}
        >
          ⛳ Open the Gates
        </button>

        <div style={{ marginTop: 20, padding: '12px', background: 'var(--surface-2)', borderRadius: 'var(--radius)', fontSize: 12, color: 'var(--text-muted)' }}>
          <div style={{ fontWeight: 600, color: 'var(--text)', marginBottom: 6 }}>Getting started</div>
          <ul style={{ paddingLeft: 16, lineHeight: 1.8 }}>
            <li>Design your holes in the Course Designer</li>
            <li>Hire groundskeepers to maintain course condition</li>
            <li>Set membership and green fees to attract players</li>
            <li>Schedule events to boost reputation</li>
            <li>Upgrade facilities to grow your member base</li>
          </ul>
        </div>
      </div>
    </div>
  );
}
