import { GameProvider, useGame } from './store/gameStore';
import { MONTH_NAMES } from './game/types';
import type { View } from './game/types';
import NewGame from './components/NewGame';
import CourseDesigner from './components/CourseDesigner/CourseDesigner';
import Overview from './components/Dashboard/Overview';
import StaffPanel from './components/Dashboard/StaffPanel';
import FinancesPanel from './components/Dashboard/FinancesPanel';
import EventsPanel from './components/Dashboard/EventsPanel';

const NAV: { view: View; icon: string; label: string }[] = [
  { view: 'overview',  icon: '📊', label: 'Overview' },
  { view: 'course',    icon: '⛳', label: 'Course' },
  { view: 'staff',     icon: '👥', label: 'Staff' },
  { view: 'events',    icon: '🏆', label: 'Events' },
  { view: 'finances',  icon: '💰', label: 'Finances' },
];

function TopBar() {
  const { state, advanceMonthAction } = useGame();
  const { club, finances, month, year } = state;
  return (
    <div className="topbar">
      <span className="topbar-logo">⛳ Fairway Manager</span>
      {club.name && <><div className="topbar-sep" /><span className="topbar-club">{club.name}</span></>}
      <div className="topbar-sep" />
      <div className="topbar-stat">
        <span className="topbar-stat-label">Date</span>
        <span className="topbar-stat-value">{MONTH_NAMES[month - 1]} {year}</span>
      </div>
      <div className="topbar-sep" />
      <div className="topbar-stat">
        <span className="topbar-stat-label">Cash</span>
        <span className="topbar-stat-value" style={{ color: finances.cash >= 0 ? 'var(--success)' : 'var(--danger)' }}>
          ${finances.cash.toLocaleString()}
        </span>
      </div>
      <div className="topbar-sep" />
      <div className="topbar-stat">
        <span className="topbar-stat-label">Reputation</span>
        <span className="topbar-stat-value" style={{ color: 'var(--gold)' }}>{club.reputation.toFixed(0)}</span>
      </div>
      <div className="topbar-sep" />
      <div className="topbar-stat">
        <span className="topbar-stat-label">Members</span>
        <span className="topbar-stat-value">{club.memberCount}</span>
      </div>
      <div className="topbar-spacer" />
      <button className="topbar-advance" onClick={advanceMonthAction}>Advance Month →</button>
    </div>
  );
}

function Dashboard() {
  const { state, setView } = useGame();
  const { activeView } = state;
  const isCourse = activeView === 'course';

  return (
    <div className="app">
      <TopBar />
      <div className="body">
        <nav className="sidebar">
          {NAV.map(({ view, icon, label }) => (
            <button key={view} className={`nav-btn ${activeView === view ? 'active' : ''}`} onClick={() => setView(view)}>
              <span className="nav-btn-icon">{icon}</span>{label}
            </button>
          ))}
        </nav>
        {isCourse ? (
          <CourseDesigner />
        ) : (
          <div className="content">
            {activeView === 'overview'  && <Overview />}
            {activeView === 'staff'     && <StaffPanel />}
            {activeView === 'events'    && <EventsPanel />}
            {activeView === 'finances'  && <FinancesPanel />}
          </div>
        )}
      </div>
    </div>
  );
}

function GameRoot() {
  const { state } = useGame();
  return state.phase === 'new-game' ? <NewGame /> : <Dashboard />;
}

export default function App() {
  return (
    <GameProvider>
      <GameRoot />
    </GameProvider>
  );
}
