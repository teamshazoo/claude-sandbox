import { useGame } from '../../store/gameStore';
import { MONTH_NAMES } from '../../game/types';
import { SEASONAL, SEASON_NAMES } from '../../game/gameEngine';

function StatCard({ label, value, sub, color }: { label: string; value: string | number; sub?: string; color?: string }) {
  return (
    <div className="stat-card">
      <div className="stat-card-label">{label}</div>
      <div className="stat-card-value" style={color ? { color } : {}}>{value}</div>
      {sub && <div className="stat-card-sub">{sub}</div>}
    </div>
  );
}

function SkillDots({ skill }: { skill: number }) {
  return (
    <div className="skill-dots">
      {Array.from({ length: 10 }, (_, i) => (
        <div key={i} className={`skill-dot ${i < skill ? 'on' : 'off'}`} />
      ))}
    </div>
  );
}

export default function Overview() {
  const { state, memberCapacity, dismissNotification, setMembershipFee, setGreenFee } = useGame();
  const { club, course, staff, finances, month, year, notifications, scheduledEvents } = state;

  const season = SEASON_NAMES[month];
  const seasonal = SEASONAL[month];
  const lastRecord = finances.history[finances.history.length - 1];
  const monthlyProfit = lastRecord ? lastRecord.profit : 0;

  return (
    <div>
      {/* Stats row */}
      <div className="overview-stats">
        <StatCard
          label="Reputation"
          value={`${club.reputation.toFixed(1)}`}
          sub="/100"
          color={club.reputation > 60 ? 'var(--success)' : club.reputation > 30 ? 'var(--warning)' : 'var(--danger)'}
        />
        <StatCard
          label="Members"
          value={club.memberCount}
          sub={`/ ${memberCapacity} capacity`}
        />
        <StatCard
          label="Cash"
          value={`$${finances.cash.toLocaleString()}`}
          color={finances.cash < 0 ? 'var(--danger)' : 'var(--success)'}
          sub={monthlyProfit >= 0 ? `+$${monthlyProfit.toLocaleString()} last month` : `$${monthlyProfit.toLocaleString()} last month`}
        />
        <StatCard
          label="Course Condition"
          value={`${course.condition.toFixed(0)}%`}
          sub={`${course.holes.length} holes · Par ${course.holes.reduce((s, h) => s + h.par, 0) || '—'}`}
          color={course.condition > 70 ? 'var(--success)' : course.condition > 40 ? 'var(--warning)' : 'var(--danger)'}
        />
      </div>

      <div className="overview-row">
        {/* Left column */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          {/* Pricing */}
          <div className="panel">
            <div className="panel-title">Pricing</div>
            <div className="form-group">
              <label className="form-label">Membership Fee (per month): ${club.membershipFee}</label>
              <input
                type="range" className="form-range"
                min={20} max={200} step={5} value={club.membershipFee}
                onChange={e => setMembershipFee(Number(e.target.value))}
              />
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 11, color: 'var(--text-muted)' }}>
                <span>$20 / mo</span><span>$200 / mo</span>
              </div>
            </div>
            <div className="form-group" style={{ marginBottom: 0 }}>
              <label className="form-label">Green Fee (per visitor): ${club.greenFee}</label>
              <input
                type="range" className="form-range"
                min={10} max={150} step={5} value={club.greenFee}
                onChange={e => setGreenFee(Number(e.target.value))}
              />
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 11, color: 'var(--text-muted)' }}>
                <span>$10</span><span>$150</span>
              </div>
            </div>
          </div>

          {/* Season */}
          <div className="panel">
            <div className="panel-title">Conditions</div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div>
                <div style={{ fontWeight: 700, fontSize: 18 }}>{season}</div>
                <div className="text-muted" style={{ fontSize: 12 }}>{MONTH_NAMES[month - 1]} {year}</div>
              </div>
              <div style={{ textAlign: 'right' }}>
                <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>Visitor factor</div>
                <div style={{ fontWeight: 700, fontSize: 18, color: seasonal >= 0.8 ? 'var(--success)' : seasonal >= 0.5 ? 'var(--warning)' : 'var(--danger)' }}>
                  {Math.round(seasonal * 100)}%
                </div>
              </div>
            </div>
            <div className="divider" />
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(12,1fr)', gap: 2, marginTop: 8 }}>
              {Array.from({ length: 12 }, (_, i) => (
                <div key={i} title={MONTH_NAMES[i]} style={{
                  height: 24, background: `rgba(76,175,80,${SEASONAL[i + 1]})`,
                  borderRadius: 3, position: 'relative',
                  outline: i + 1 === month ? '2px solid var(--accent-l)' : 'none',
                }}>
                  <div style={{ position: 'absolute', bottom: -14, left: '50%', transform: 'translateX(-50%)', fontSize: 8, color: 'var(--text-dim)' }}>
                    {MONTH_NAMES[i][0]}
                  </div>
                </div>
              ))}
            </div>
            <div style={{ marginTop: 20 }} />
          </div>

          {/* Upcoming events */}
          <div className="panel">
            <div className="panel-heading">
              <span className="panel-title" style={{ marginBottom: 0 }}>Upcoming Events</span>
              <span className="badge badge-blue">{scheduledEvents.length}</span>
            </div>
            {scheduledEvents.length === 0 ? (
              <div className="text-muted" style={{ fontSize: 13 }}>No events scheduled.</div>
            ) : (
              scheduledEvents.slice(0, 4).map(ev => (
                <div key={ev.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '8px 0', borderBottom: '1px solid var(--border)', fontSize: 13 }}>
                  <div>
                    <div style={{ fontWeight: 600 }}>{ev.name}</div>
                    <div className="text-muted" style={{ fontSize: 11 }}>{MONTH_NAMES[ev.month - 1]} {ev.year}</div>
                  </div>
                  <div style={{ textAlign: 'right' }}>
                    <div style={{ color: 'var(--gold)', fontSize: 12 }}>${ev.entryFee}/entry</div>
                    <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>{ev.maxParticipants} max</div>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Right column */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          {/* Notifications */}
          <div className="panel" style={{ maxHeight: 280, overflow: 'auto' }}>
            <div className="panel-heading">
              <span className="panel-title" style={{ marginBottom: 0 }}>Recent Events</span>
              {notifications.length > 0 && (
                <button className="btn btn-ghost btn-sm" onClick={() => notifications.forEach(n => dismissNotification(n.id))}>
                  Clear all
                </button>
              )}
            </div>
            {notifications.length === 0 ? (
              <div className="text-muted" style={{ fontSize: 13 }}>No notifications yet. Advance months to see activity.</div>
            ) : (
              [...notifications].reverse().map(n => (
                <div key={n.id} className={`notif ${n.type}`}>
                  <span style={{ flex: 1 }}>{n.message}</span>
                  <button
                    onClick={() => dismissNotification(n.id)}
                    style={{ background: 'none', border: 'none', color: 'var(--text-muted)', cursor: 'pointer', fontSize: 14, lineHeight: 1 }}
                  >×</button>
                </div>
              ))
            )}
          </div>

          {/* Staff snapshot */}
          <div className="panel">
            <div className="panel-title">Staff ({staff.length})</div>
            {staff.length === 0 ? (
              <div className="text-muted" style={{ fontSize: 13 }}>No staff hired. Visit the Staff tab to hire.</div>
            ) : (
              staff.slice(0, 5).map(s => (
                <div key={s.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '7px 0', borderBottom: '1px solid var(--border)', fontSize: 13 }}>
                  <div>
                    <div style={{ fontWeight: 600 }}>{s.name}</div>
                    <div className="text-muted" style={{ fontSize: 11, textTransform: 'capitalize' }}>{s.role.replace('-', ' ')}</div>
                  </div>
                  <SkillDots skill={s.skill} />
                </div>
              ))
            )}
            {staff.length > 5 && <div className="text-muted" style={{ fontSize: 12, marginTop: 8 }}>+{staff.length - 5} more</div>}
          </div>
        </div>
      </div>
    </div>
  );
}
