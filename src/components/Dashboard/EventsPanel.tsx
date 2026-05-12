import { useState } from 'react';
import { useGame } from '../../store/gameStore';
import type { EventType } from '../../game/types';
import { EVENT_LABELS, EVENT_REP_REQUIREMENTS, MONTH_NAMES } from '../../game/types';

const EVENT_ICONS: Record<EventType, string> = {
  'members-day':        '👥',
  'charity-scramble':   '❤️',
  'corporate-day':      '💼',
  'amateur-tournament': '🏆',
  'pro-am':             '⭐',
};

const EVENT_DESC: Record<EventType, string> = {
  'members-day':        'A fun day for existing members. Low cost, builds loyalty.',
  'charity-scramble':   'Scramble format raising money for charity. Good PR.',
  'corporate-day':      'Host companies for team-building golf. High entry fees.',
  'amateur-tournament': 'Competitive tournament for amateur players. Attracts visitors.',
  'pro-am':             'Prestigious event with professional players. Huge reputation boost.',
};

const EVENT_DEFAULTS: Record<EventType, { entryFee: number; prizePool: number; maxParticipants: number }> = {
  'members-day':        { entryFee: 20,  prizePool: 0,    maxParticipants: 40 },
  'charity-scramble':   { entryFee: 50,  prizePool: 500,  maxParticipants: 32 },
  'corporate-day':      { entryFee: 150, prizePool: 0,    maxParticipants: 24 },
  'amateur-tournament': { entryFee: 80,  prizePool: 2000, maxParticipants: 60 },
  'pro-am':             { entryFee: 200, prizePool: 5000, maxParticipants: 80 },
};

function ScheduleModal({ onClose, currentMonth, currentYear, clubRep }: { onClose: () => void; currentMonth: number; currentYear: number; clubRep: number }) {
  const { scheduleEvent } = useGame();
  const [type, setType] = useState<EventType>('members-day');
  const [name, setName] = useState('');
  const [month, setMonth] = useState(currentMonth === 12 ? 1 : currentMonth + 1);
  const [year, setYear] = useState(currentMonth === 12 ? currentYear + 1 : currentYear);
  const [entryFee, setEntryFee] = useState(EVENT_DEFAULTS['members-day'].entryFee);
  const [prizePool, setPrizePool] = useState(EVENT_DEFAULTS['members-day'].prizePool);
  const [maxParticipants, setMaxParticipants] = useState(EVENT_DEFAULTS['members-day'].maxParticipants);

  function selectType(t: EventType) {
    setType(t);
    setEntryFee(EVENT_DEFAULTS[t].entryFee);
    setPrizePool(EVENT_DEFAULTS[t].prizePool);
    setMaxParticipants(EVENT_DEFAULTS[t].maxParticipants);
    if (!name) setName(EVENT_LABELS[t]);
  }

  // Build future month options (next 12 months)
  const monthOptions: { month: number; year: number; label: string }[] = [];
  let m = currentMonth, y = currentYear;
  for (let i = 0; i < 12; i++) {
    m++; if (m > 12) { m = 1; y++; }
    monthOptions.push({ month: m, year: y, label: `${MONTH_NAMES[m - 1]} ${y}` });
  }

  const req = EVENT_REP_REQUIREMENTS[type];
  const canSchedule = clubRep >= req;
  const expectedParticipants = Math.floor(maxParticipants * (clubRep / 80) * 0.7);
  const expectedRevenue = expectedParticipants * entryFee - prizePool;

  function handleSubmit() {
    if (!canSchedule) return;
    scheduleEvent({ type, name: name || EVENT_LABELS[type], month, year, entryFee, prizePool, maxParticipants });
    onClose();
  }

  return (
    <div className="modal-backdrop" onClick={e => e.target === e.currentTarget && onClose()}>
      <div className="modal">
        <div className="modal-title">Schedule an Event</div>

        {/* Event type selector */}
        <div className="form-group">
          <label className="form-label">Event Type</label>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
            {(Object.keys(EVENT_LABELS) as EventType[]).map(t => {
              const r = EVENT_REP_REQUIREMENTS[t];
              const locked = clubRep < r;
              return (
                <div
                  key={t}
                  onClick={() => !locked && selectType(t)}
                  style={{
                    padding: '10px 12px', borderRadius: 'var(--radius)', border: `2px solid ${type === t ? 'var(--accent-l)' : 'var(--border)'}`,
                    background: type === t ? 'rgba(76,175,80,0.12)' : 'var(--surface-2)',
                    cursor: locked ? 'not-allowed' : 'pointer', opacity: locked ? 0.5 : 1, transition: 'all 0.12s',
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <span style={{ fontWeight: 600, fontSize: 13 }}>{EVENT_ICONS[t]} {EVENT_LABELS[t]}</span>
                    {r > 0 && <span className={`badge ${locked ? 'badge-red' : 'badge-green'}`}>Rep {r}+</span>}
                  </div>
                  <div style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 2 }}>{EVENT_DESC[t]}</div>
                </div>
              );
            })}
          </div>
        </div>

        {canSchedule && (
          <>
            <div className="form-group">
              <label className="form-label">Event Name</label>
              <input className="form-input" value={name} onChange={e => setName(e.target.value)} placeholder={EVENT_LABELS[type]} />
            </div>
            <div className="form-group">
              <label className="form-label">Date</label>
              <select className="form-select" value={`${month}-${year}`} onChange={e => { const [m, y] = e.target.value.split('-'); setMonth(Number(m)); setYear(Number(y)); }}>
                {monthOptions.map(o => (
                  <option key={`${o.month}-${o.year}`} value={`${o.month}-${o.year}`}>{o.label}</option>
                ))}
              </select>
            </div>
            <div className="form-group">
              <label className="form-label">Entry Fee: ${entryFee}</label>
              <input type="range" className="form-range" min={0} max={500} step={10} value={entryFee} onChange={e => setEntryFee(Number(e.target.value))} />
            </div>
            <div className="form-group">
              <label className="form-label">Prize Pool: ${prizePool}</label>
              <input type="range" className="form-range" min={0} max={20000} step={500} value={prizePool} onChange={e => setPrizePool(Number(e.target.value))} />
            </div>
            <div className="form-group">
              <label className="form-label">Max Participants: {maxParticipants}</label>
              <input type="range" className="form-range" min={8} max={120} step={4} value={maxParticipants} onChange={e => setMaxParticipants(Number(e.target.value))} />
            </div>
            <div style={{ padding: '10px 12px', background: 'var(--surface-2)', borderRadius: 'var(--radius)', border: '1px solid var(--border)', fontSize: 13 }}>
              <div style={{ fontWeight: 600, marginBottom: 6 }}>Estimated outcome</div>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span className="text-muted">Expected participants</span>
                <span>{expectedParticipants}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span className="text-muted">Expected revenue</span>
                <span style={{ color: expectedRevenue >= 0 ? 'var(--success)' : 'var(--danger)' }}>${expectedRevenue.toLocaleString()}</span>
              </div>
            </div>
          </>
        )}

        {!canSchedule && (
          <div className="notif danger" style={{ marginTop: 12 }}>
            Requires {req} reputation. You currently have {clubRep.toFixed(0)}.
          </div>
        )}

        <div className="modal-footer">
          <button className="btn btn-ghost" onClick={onClose}>Cancel</button>
          <button className="btn btn-primary" onClick={handleSubmit} disabled={!canSchedule}>Schedule Event</button>
        </div>
      </div>
    </div>
  );
}

export default function EventsPanel() {
  const { state, cancelEvent } = useGame();
  const { scheduledEvents, completedEvents, club, month, year } = state;
  const [showModal, setShowModal] = useState(false);

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
        <div>
          <div style={{ fontWeight: 700, fontSize: 16 }}>Events</div>
          <div className="text-muted" style={{ fontSize: 13 }}>Schedule tournaments and days to boost reputation and revenue</div>
        </div>
        <button className="btn btn-primary" onClick={() => setShowModal(true)}>+ Schedule Event</button>
      </div>

      {/* Upcoming */}
      <div className="panel" style={{ marginBottom: 16 }}>
        <div className="panel-heading">
          <span className="panel-title" style={{ marginBottom: 0 }}>Upcoming ({scheduledEvents.length})</span>
        </div>
        {scheduledEvents.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '24px 0', color: 'var(--text-muted)', fontSize: 13 }}>
            No events scheduled. Click "Schedule Event" to plan your first event.
          </div>
        ) : (
          <table className="table">
            <thead>
              <tr>
                <th>Event</th>
                <th>Date</th>
                <th>Entry</th>
                <th>Prize Pool</th>
                <th>Capacity</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {scheduledEvents.sort((a, b) => (a.year * 12 + a.month) - (b.year * 12 + b.month)).map(ev => (
                <tr key={ev.id}>
                  <td>
                    <div style={{ fontWeight: 600 }}>{EVENT_ICONS[ev.type]} {ev.name}</div>
                    <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>{EVENT_LABELS[ev.type]}</div>
                  </td>
                  <td>{MONTH_NAMES[ev.month - 1]} {ev.year}</td>
                  <td style={{ color: 'var(--success)' }}>${ev.entryFee}</td>
                  <td style={{ color: ev.prizePool > 0 ? 'var(--danger)' : 'var(--text-muted)' }}>
                    {ev.prizePool > 0 ? `$${ev.prizePool.toLocaleString()}` : '—'}
                  </td>
                  <td>{ev.maxParticipants}</td>
                  <td>
                    <button className="btn btn-ghost btn-sm" onClick={() => cancelEvent(ev.id)}>Cancel</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {/* History */}
      {completedEvents.length > 0 && (
        <div className="panel">
          <div className="panel-title">Event History ({completedEvents.length})</div>
          <table className="table">
            <thead>
              <tr>
                <th>Event</th>
                <th>Date</th>
                <th>Participants</th>
                <th>Revenue</th>
                <th>Rep gain</th>
              </tr>
            </thead>
            <tbody>
              {[...completedEvents].reverse().map(ev => (
                <tr key={ev.id}>
                  <td>
                    <div style={{ fontWeight: 600 }}>{EVENT_ICONS[ev.type]} {ev.name}</div>
                  </td>
                  <td>{MONTH_NAMES[ev.month - 1]} {ev.year}</td>
                  <td>{ev.participants}</td>
                  <td style={{ color: ev.revenue >= 0 ? 'var(--success)' : 'var(--danger)' }}>
                    {ev.revenue >= 0 ? '+' : ''}${ev.revenue.toLocaleString()}
                  </td>
                  <td style={{ color: 'var(--gold)' }}>+{ev.reputationGain}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {showModal && (
        <ScheduleModal
          onClose={() => setShowModal(false)}
          currentMonth={month}
          currentYear={year}
          clubRep={club.reputation}
        />
      )}
    </div>
  );
}
