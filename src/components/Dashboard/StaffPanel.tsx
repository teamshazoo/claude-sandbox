import { useState } from 'react';
import { useGame } from '../../store/gameStore';
import type { StaffRole } from '../../game/types';
import { ROLE_LABELS } from '../../game/types';

function SkillDots({ skill }: { skill: number }) {
  return (
    <div className="skill-dots">
      {Array.from({ length: 10 }, (_, i) => (
        <div key={i} className={`skill-dot ${i < skill ? 'on' : 'off'}`} />
      ))}
    </div>
  );
}

const ROLE_ICONS: Record<StaffRole, string> = {
  groundskeeper: '🌿',
  pro:           '🏌️',
  manager:       '📋',
  caddie:        '🎒',
  receptionist:  '🤝',
};

const ROLE_DESC: Record<StaffRole, string> = {
  groundskeeper: 'Maintains course condition. Higher skill → slower deterioration.',
  pro:           'Boosts member satisfaction. Enables lessons and coaching.',
  manager:       'Improves operational efficiency and member experience.',
  caddie:        'Assists players during rounds. Boosts event quality.',
  receptionist:  'Front-of-house. Improves member check-in and satisfaction.',
};

export default function StaffPanel() {
  const { state, hireStaff, fireStaff, refreshHirable } = useGame();
  const { staff, hirableStaff, finances } = state;
  const [tab, setTab] = useState<'employed' | 'hire'>('employed');
  const [fireConfirm, setFireConfirm] = useState<string | null>(null);

  const totalSalary = staff.reduce((s, m) => s + m.salary, 0);

  return (
    <div>
      <div style={{ display: 'flex', gap: 10, marginBottom: 16 }}>
        <button className={`btn ${tab === 'employed' ? 'btn-primary' : 'btn-secondary'}`} onClick={() => setTab('employed')}>
          Employed ({staff.length})
        </button>
        <button className={`btn ${tab === 'hire' ? 'btn-primary' : 'btn-secondary'}`} onClick={() => setTab('hire')}>
          Hire Staff
        </button>
        <span style={{ marginLeft: 'auto', alignSelf: 'center', color: 'var(--text-muted)', fontSize: 13 }}>
          Monthly payroll: <strong style={{ color: 'var(--danger)' }}>${totalSalary.toLocaleString()}</strong>
        </span>
      </div>

      {tab === 'employed' && (
        <div>
          {staff.length === 0 ? (
            <div className="panel" style={{ textAlign: 'center', padding: 40, color: 'var(--text-muted)' }}>
              <div style={{ fontSize: 40, marginBottom: 12 }}>👥</div>
              <div style={{ fontSize: 16, fontWeight: 600, marginBottom: 6 }}>No staff yet</div>
              <div style={{ fontSize: 13, marginBottom: 16 }}>Your club needs staff to run smoothly.</div>
              <button className="btn btn-primary" onClick={() => setTab('hire')}>Hire Staff</button>
            </div>
          ) : (
            <>
              {/* Role breakdown */}
              <div style={{ display: 'flex', gap: 10, marginBottom: 16, flexWrap: 'wrap' }}>
                {(Object.keys(ROLE_LABELS) as StaffRole[]).map(role => {
                  const count = staff.filter(s => s.role === role).length;
                  return (
                    <div key={role} className="stat-card" style={{ padding: '8px 14px', flex: '0 0 auto' }}>
                      <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>{ROLE_ICONS[role]} {ROLE_LABELS[role]}</div>
                      <div style={{ fontSize: 20, fontWeight: 700, color: count > 0 ? 'var(--accent-l)' : 'var(--text-muted)' }}>{count}</div>
                    </div>
                  );
                })}
              </div>

              <div className="panel">
                <table className="table">
                  <thead>
                    <tr>
                      <th>Name</th>
                      <th>Role</th>
                      <th>Skill</th>
                      <th>Salary/mo</th>
                      <th>Morale</th>
                      <th>Tenure</th>
                      <th></th>
                    </tr>
                  </thead>
                  <tbody>
                    {staff.map(s => (
                      <tr key={s.id}>
                        <td><strong>{s.name}</strong></td>
                        <td><span>{ROLE_ICONS[s.role]} {ROLE_LABELS[s.role]}</span></td>
                        <td><SkillDots skill={s.skill} /></td>
                        <td style={{ color: 'var(--danger)' }}>${s.salary.toLocaleString()}</td>
                        <td>
                          <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                            <div className="progress-bar" style={{ width: 60, flex: 'none' }}>
                              <div className="progress-bar-fill" style={{
                                width: `${s.happiness}%`,
                                background: s.happiness > 70 ? 'var(--success)' : s.happiness > 40 ? 'var(--warning)' : 'var(--danger)',
                              }} />
                            </div>
                            <span style={{ fontSize: 11, color: 'var(--text-muted)' }}>{s.happiness}%</span>
                          </div>
                        </td>
                        <td style={{ color: 'var(--text-muted)', fontSize: 12 }}>{s.monthsEmployed}mo</td>
                        <td>
                          {fireConfirm === s.id ? (
                            <div style={{ display: 'flex', gap: 4 }}>
                              <button className="btn btn-danger btn-sm" onClick={() => { fireStaff(s.id); setFireConfirm(null); }}>Confirm</button>
                              <button className="btn btn-ghost btn-sm" onClick={() => setFireConfirm(null)}>Cancel</button>
                            </div>
                          ) : (
                            <button className="btn btn-ghost btn-sm" onClick={() => setFireConfirm(s.id)}>Fire</button>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <div className="panel" style={{ marginTop: 12 }}>
                <div className="panel-title">Role Effects</div>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
                  {(Object.keys(ROLE_LABELS) as StaffRole[]).map(role => (
                    <div key={role} style={{ fontSize: 12, padding: '8px 10px', background: 'var(--surface-2)', borderRadius: 'var(--radius)', border: '1px solid var(--border)' }}>
                      <div style={{ fontWeight: 600, marginBottom: 3 }}>{ROLE_ICONS[role]} {ROLE_LABELS[role]}</div>
                      <div style={{ color: 'var(--text-muted)', lineHeight: 1.4 }}>{ROLE_DESC[role]}</div>
                    </div>
                  ))}
                </div>
              </div>
            </>
          )}
        </div>
      )}

      {tab === 'hire' && (
        <div>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
            <span className="text-muted" style={{ fontSize: 13 }}>Available candidates</span>
            <button className="btn btn-ghost btn-sm" onClick={refreshHirable}>🔄 Refresh Pool</button>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {hirableStaff.map(h => (
              <div key={h.id} className="panel" style={{ display: 'flex', gap: 14, alignItems: 'flex-start' }}>
                <div style={{ fontSize: 28, flexShrink: 0, paddingTop: 2 }}>{ROLE_ICONS[h.role]}</div>
                <div style={{ flex: 1 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                    <div>
                      <div style={{ fontWeight: 700, fontSize: 15 }}>{h.name}</div>
                      <div style={{ color: 'var(--text-muted)', fontSize: 12 }}>{ROLE_LABELS[h.role]}</div>
                    </div>
                    <div style={{ textAlign: 'right' }}>
                      <div style={{ color: 'var(--danger)', fontWeight: 700 }}>${h.salary.toLocaleString()}/mo</div>
                      <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>annual: ${(h.salary * 12).toLocaleString()}</div>
                    </div>
                  </div>
                  <div style={{ margin: '8px 0', fontSize: 13, color: 'var(--text-muted)' }}>{h.bio}</div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 12, justifyContent: 'space-between' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                      <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>Skill</span>
                      <SkillDots skill={h.skill} />
                      <span style={{ fontSize: 12, fontWeight: 700 }}>{h.skill}/10</span>
                    </div>
                    <button
                      className="btn btn-primary btn-sm"
                      onClick={() => hireStaff(h.id)}
                      disabled={finances.cash < h.salary * 3}
                    >
                      Hire
                    </button>
                  </div>
                  {finances.cash < h.salary * 3 && (
                    <div style={{ fontSize: 11, color: 'var(--danger)', marginTop: 4 }}>Insufficient funds (need ~3 months salary)</div>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
