import { useState } from 'react';
import { useGame } from '../../store/gameStore';
import { MONTH_NAMES, FACILITY_SPECS } from '../../game/types';
import { getFacilityVisitorRevenue } from '../../game/gameEngine';

export default function FinancesPanel() {
  const { state, takeLoan, repayLoan, upgradeFacility } = useGame();
  const { finances, club, course, staff } = state;
  const [loanAmount, setLoanAmount] = useState(10000);
  const [repayAmount, setRepayAmount] = useState(1000);

  const staffCosts = staff.reduce((s, m) => s + m.salary, 0);
  const maintenanceCost = Math.max(200, 600 + course.holes.length * 60);
  let facilityCosts = 0;
  for (const spec of FACILITY_SPECS) {
    const fac = club.facilities.find(f => f.id === spec.id);
    const lvl = fac?.level ?? 0;
    if (lvl > 0) facilityCosts += spec.levels[lvl - 1].monthlyMaintenance;
  }
  const loanMonthly = finances.loanBalance > 0
    ? Math.ceil(finances.loanBalance * finances.loanInterestRate / 12) + 500
    : 0;
  const totalMonthlyExpenses = staffCosts + maintenanceCost + facilityCosts + loanMonthly;

  const memberRevenue = club.memberCount * club.membershipFee;
  const visitorRevenue = Math.floor(club.reputation * 0.8) * club.greenFee;

  const history = finances.history.slice(-12);
  const maxAbs = Math.max(1, ...history.map(r => Math.abs(r.profit)));

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      {/* Summary row */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: 12 }}>
        <div className="stat-card">
          <div className="stat-card-label">Cash Balance</div>
          <div className="stat-card-value" style={{ color: finances.cash >= 0 ? 'var(--success)' : 'var(--danger)' }}>
            ${finances.cash.toLocaleString()}
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-card-label">Loan Balance</div>
          <div className="stat-card-value" style={{ color: finances.loanBalance > 0 ? 'var(--danger)' : 'var(--text-muted)' }}>
            ${finances.loanBalance.toLocaleString()}
          </div>
          {finances.loanBalance > 0 && (
            <div className="stat-card-sub">{(finances.loanInterestRate * 100).toFixed(0)}% APR · ~${loanMonthly}/mo</div>
          )}
        </div>
        <div className="stat-card">
          <div className="stat-card-label">Est. Monthly Profit</div>
          <div className="stat-card-value" style={{ color: memberRevenue - totalMonthlyExpenses >= 0 ? 'var(--success)' : 'var(--danger)' }}>
            ${(memberRevenue - totalMonthlyExpenses).toLocaleString()}
          </div>
          <div className="stat-card-sub">before visitor/event revenue</div>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
        {/* Revenue breakdown */}
        <div className="panel">
          <div className="panel-title">Estimated Monthly Revenue</div>
          {[
            { label: 'Membership fees', value: memberRevenue, sub: `${club.memberCount} members × $${club.membershipFee}` },
            { label: 'Green fees', value: visitorRevenue, sub: 'estimate based on reputation' },
            { label: 'Pro shop / facilities', value: Math.floor(club.reputation * 0.8) * getFacilityVisitorRevenue(club.facilities), sub: 'per visitor bonus' },
          ].map(({ label, value, sub }) => (
            <div key={label} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', padding: '8px 0', borderBottom: '1px solid var(--border)', fontSize: 13 }}>
              <div>
                <div>{label}</div>
                <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>{sub}</div>
              </div>
              <div style={{ fontWeight: 700, color: 'var(--success)', whiteSpace: 'nowrap' }}>+${value.toLocaleString()}</div>
            </div>
          ))}
        </div>

        {/* Expense breakdown */}
        <div className="panel">
          <div className="panel-title">Estimated Monthly Expenses</div>
          {[
            { label: 'Staff payroll', value: staffCosts, sub: `${staff.length} employees` },
            { label: 'Course maintenance', value: maintenanceCost, sub: `${course.holes.length} holes` },
            { label: 'Facility upkeep', value: facilityCosts, sub: 'clubhouse, facilities' },
            { label: 'Loan repayment', value: loanMonthly, sub: finances.loanBalance > 0 ? `$${finances.loanBalance.toLocaleString()} outstanding` : 'no loan' },
          ].map(({ label, value, sub }) => (
            <div key={label} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', padding: '8px 0', borderBottom: '1px solid var(--border)', fontSize: 13 }}>
              <div>
                <div>{label}</div>
                <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>{sub}</div>
              </div>
              <div style={{ fontWeight: 700, color: value > 0 ? 'var(--danger)' : 'var(--text-muted)', whiteSpace: 'nowrap' }}>
                {value > 0 ? `-$${value.toLocaleString()}` : '$0'}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Profit history chart */}
      {history.length > 0 && (
        <div className="panel">
          <div className="panel-title">Monthly Profit / Loss (last {history.length} months)</div>
          <div className="fin-chart">
            {history.map((r, i) => {
              const pct = Math.abs(r.profit) / maxAbs;
              const isProfit = r.profit >= 0;
              return (
                <div key={i} className="fin-bar-col" title={`${MONTH_NAMES[r.month - 1]} ${r.year}: ${r.profit >= 0 ? '+' : ''}$${r.profit.toLocaleString()}`}>
                  <div
                    className="fin-bar"
                    style={{
                      height: `${Math.max(4, pct * 70)}px`,
                      background: isProfit ? 'var(--success)' : 'var(--danger)',
                      opacity: 0.8 + pct * 0.2,
                    }}
                  />
                  <div className="fin-bar-label">{MONTH_NAMES[r.month - 1][0]}</div>
                </div>
              );
            })}
          </div>
          <div style={{ display: 'flex', gap: 16, marginTop: 8, fontSize: 11, color: 'var(--text-muted)' }}>
            <span style={{ color: 'var(--success)' }}>■</span> Profit
            <span style={{ color: 'var(--danger)' }}>■</span> Loss
          </div>
        </div>
      )}

      {/* Facilities */}
      <div className="panel">
        <div className="panel-title">Facilities</div>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
          {FACILITY_SPECS.map(spec => {
            const fac = club.facilities.find(f => f.id === spec.id);
            const currentLevel = fac?.level ?? 0;
            const nextLevel = spec.levels[currentLevel];
            const isMaxed = currentLevel >= spec.levels.length;
            return (
              <div key={spec.id} className="stat-card">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 6 }}>
                  <div>
                    <div style={{ fontWeight: 700, fontSize: 14 }}>{spec.icon} {spec.name}</div>
                    <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>
                      {currentLevel === 0 ? 'Not built' : `Level ${currentLevel} — ${spec.levels[currentLevel - 1].label}`}
                    </div>
                  </div>
                  <span className={`badge ${currentLevel > 0 ? 'badge-green' : 'badge-gray'}`}>
                    {currentLevel}/{spec.levels.length}
                  </span>
                </div>
                <div style={{ fontSize: 12, color: 'var(--text-muted)', marginBottom: 8 }}>{spec.description}</div>
                <div className="progress-bar" style={{ marginBottom: 8 }}>
                  <div className="progress-bar-fill" style={{ width: `${(currentLevel / spec.levels.length) * 100}%`, background: 'var(--accent-l)' }} />
                </div>
                {!isMaxed ? (
                  <button
                    className="btn btn-primary btn-sm w-full"
                    onClick={() => upgradeFacility(spec.id)}
                    disabled={finances.cash < nextLevel.cost}
                    style={{ width: '100%', justifyContent: 'center' }}
                  >
                    {currentLevel === 0 ? 'Build' : 'Upgrade'} — ${nextLevel.cost.toLocaleString()}
                  </button>
                ) : (
                  <div style={{ fontSize: 12, textAlign: 'center', color: 'var(--gold)' }}>✓ Fully Upgraded</div>
                )}
                {!isMaxed && finances.cash < nextLevel.cost && (
                  <div style={{ fontSize: 11, color: 'var(--danger)', marginTop: 4 }}>Need ${(nextLevel.cost - finances.cash).toLocaleString()} more</div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Loan */}
      <div className="panel">
        <div className="panel-title">Bank Loan ({(finances.loanInterestRate * 100).toFixed(0)}% APR)</div>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
          <div>
            <div className="form-group">
              <label className="form-label">Borrow amount: ${loanAmount.toLocaleString()}</label>
              <input type="range" className="form-range" min={5000} max={500000} step={5000} value={loanAmount} onChange={e => setLoanAmount(Number(e.target.value))} />
            </div>
            <button className="btn btn-gold btn-sm" onClick={() => takeLoan(loanAmount)}>
              Borrow ${loanAmount.toLocaleString()}
            </button>
          </div>
          <div>
            <div className="form-group">
              <label className="form-label">Repay amount: ${repayAmount.toLocaleString()}</label>
              <input type="range" className="form-range" min={500} max={Math.min(finances.loanBalance, finances.cash)} step={500} value={repayAmount} onChange={e => setRepayAmount(Number(e.target.value))} disabled={finances.loanBalance === 0} />
            </div>
            <button className="btn btn-secondary btn-sm" onClick={() => repayLoan(repayAmount)} disabled={finances.loanBalance === 0 || finances.cash < repayAmount}>
              Repay ${repayAmount.toLocaleString()}
            </button>
          </div>
        </div>
        {finances.loanBalance === 0 && <div style={{ marginTop: 8, fontSize: 12, color: 'var(--success)' }}>✓ No outstanding loan</div>}
      </div>
    </div>
  );
}
