import type { GameState, Hole, StaffMember, MonthlyRecord, CompletedEvent, Notification, TileType, Facility } from './types';
import { FACILITY_SPECS, GRID_COLS, GRID_ROWS } from './types';

export const SEASONAL: Record<number, number> = {
  1: 0.2, 2: 0.25, 3: 0.55, 4: 0.70, 5: 0.85,
  6: 1.0,  7: 1.0,  8: 0.95, 9: 0.80, 10: 0.60,
  11: 0.35, 12: 0.2,
};

export const SEASON_NAMES: Record<number, string> = {
  1: 'Winter', 2: 'Winter', 3: 'Spring', 4: 'Spring', 5: 'Spring',
  6: 'Summer', 7: 'Summer', 8: 'Summer', 9: 'Autumn', 10: 'Autumn',
  11: 'Autumn', 12: 'Winter',
};

export function createDefaultGrid(): TileType[][] {
  const grid: TileType[][] = Array(GRID_ROWS).fill(null).map(() =>
    Array(GRID_COLS).fill('empty' as TileType)
  );
  const midC = Math.floor(GRID_COLS / 2);
  // Tee box
  for (let r = 0; r <= 1; r++)
    for (let c = midC - 1; c <= midC + 1; c++)
      grid[r][c] = 'tee';
  // Green
  for (let r = 31; r <= 34; r++)
    for (let c = midC - 2; c <= midC + 2; c++)
      grid[r][c] = 'green';
  return grid;
}

export function calcHoleDifficulty(grid: TileType[][]): number {
  let hazard = 0, playable = 0;
  for (const row of grid)
    for (const tile of row) {
      if (tile !== 'empty') playable++;
      if (tile === 'bunker' || tile === 'water') hazard++;
    }
  if (playable === 0) return 0;
  return Math.round((hazard / playable) * 10 * 10) / 10;
}

export function calcCourseRating(holes: Hole[]): number {
  if (holes.length === 0) return 72;
  const totalPar = holes.reduce((s, h) => s + h.par, 0);
  const avgDiff = holes.reduce((s, h) => s + h.difficulty, 0) / holes.length;
  return Math.round((totalPar + avgDiff) * 10) / 10;
}

function getFacilityLevel(facilities: Facility[], id: string): number {
  return facilities.find(f => f.id === id)?.level ?? 0;
}

function staffSkillAvg(staff: StaffMember[], role: string): number {
  const r = staff.filter(s => s.role === role);
  return r.length ? r.reduce((s, m) => s + m.skill, 0) / r.length : 0;
}

export function getMemberCapacity(facilities: Facility[]): number {
  let cap = 0;
  for (const spec of FACILITY_SPECS) {
    const lvl = getFacilityLevel(facilities, spec.id);
    if (lvl > 0) cap += spec.levels[lvl - 1].memberCapacityBonus;
  }
  return Math.max(50, cap);
}

export function getFacilitySatisfactionBonus(facilities: Facility[]): number {
  let bonus = 0;
  for (const spec of FACILITY_SPECS) {
    const lvl = getFacilityLevel(facilities, spec.id);
    if (lvl > 0) bonus += spec.levels[lvl - 1].memberSatisfactionBonus;
  }
  return bonus;
}

export function getFacilityRepBonus(facilities: Facility[]): number {
  let bonus = 0;
  for (const spec of FACILITY_SPECS) {
    const lvl = getFacilityLevel(facilities, spec.id);
    if (lvl > 0) bonus += spec.levels[lvl - 1].reputationBonus;
  }
  return bonus;
}

export function getFacilityVisitorRevenue(facilities: Facility[]): number {
  let bonus = 0;
  for (const spec of FACILITY_SPECS) {
    const lvl = getFacilityLevel(facilities, spec.id);
    if (lvl > 0) bonus += spec.levels[lvl - 1].extraRevenuePerVisitor;
  }
  return bonus;
}

export function advanceMonth(state: GameState): Partial<GameState> {
  const { month, year, club, course, staff, scheduledEvents, finances } = state;

  const newMonth = month === 12 ? 1 : month + 1;
  const newYear = month === 12 ? year + 1 : year;
  const seasonal = SEASONAL[month];
  const notifications: Notification[] = [];

  // --- Course condition ---
  const groundsSkill = staffSkillAvg(staff, 'groundskeeper') * staff.filter(s => s.role === 'groundskeeper').length;
  const conditionDecay = 4 + course.holes.length * 0.25;
  const conditionGain = groundsSkill * 2.5;
  const newCondition = Math.max(0, Math.min(100, course.condition - conditionDecay + conditionGain));

  // --- Satisfaction ---
  const proSkill = staffSkillAvg(staff, 'pro');
  const managerSkill = staffSkillAvg(staff, 'manager');
  const facilityBonus = getFacilitySatisfactionBonus(club.facilities);
  const memberSatisfaction = Math.min(100,
    newCondition * 0.35 +
    proSkill * 3 +
    managerSkill * 2 +
    club.reputation * 0.2 +
    facilityBonus
  );

  // --- Members ---
  const cap = getMemberCapacity(club.facilities);
  let newMemberCount = club.memberCount;
  if (memberSatisfaction >= 65 && newMemberCount < cap) {
    const joiners = Math.max(1, Math.floor((memberSatisfaction - 60) / 8 * seasonal));
    newMemberCount = Math.min(cap, newMemberCount + joiners);
    if (joiners > 0) notifications.push({ id: crypto.randomUUID(), type: 'success', message: `${joiners} new member${joiners !== 1 ? 's' : ''} joined!`, month, year });
  } else if (memberSatisfaction < 35 && newMemberCount > 0) {
    const leavers = Math.max(1, Math.floor((35 - memberSatisfaction) / 10));
    newMemberCount = Math.max(0, newMemberCount - leavers);
    notifications.push({ id: crypto.randomUUID(), type: 'warning', message: `${leavers} member${leavers !== 1 ? 's' : ''} left — satisfaction too low.`, month, year });
  }

  // --- Visitors ---
  const repFactor = Math.max(0, (club.reputation - 5) / 95);
  const baseVisitors = Math.floor(repFactor * 120 * seasonal);
  const visitors = Math.max(0, baseVisitors + Math.floor((Math.random() - 0.4) * 15));

  // --- Revenue ---
  const facVisitorBonus = getFacilityVisitorRevenue(club.facilities);
  const memberRevenue = newMemberCount * club.membershipFee;
  const visitorRevenue = visitors * (club.greenFee + facVisitorBonus);

  // --- Events ---
  const thisMonthEvents = scheduledEvents.filter(e => e.month === month && e.year === year);
  const remainingEvents = scheduledEvents.filter(e => !(e.month === month && e.year === year));
  let eventRevenue = 0;
  const completedEvents: CompletedEvent[] = [];

  for (const event of thisMonthEvents) {
    const repMulti = Math.min(2, club.reputation / 40);
    const participants = Math.max(4, Math.floor(event.maxParticipants * seasonal * repMulti * (0.6 + Math.random() * 0.5)));
    const revenue = participants * event.entryFee - event.prizePool;
    const repGain = Math.floor(participants / 8) + 1;
    eventRevenue += Math.max(0, revenue);
    completedEvents.push({ id: crypto.randomUUID(), name: event.name, type: event.type, month, year, participants, revenue: Math.max(0, revenue), reputationGain: repGain });
    notifications.push({ id: crypto.randomUUID(), type: revenue >= 0 ? 'success' : 'warning', message: `${event.name}: ${participants} attendees, $${Math.max(0, revenue).toLocaleString()} revenue, +${repGain} rep.`, month, year });
  }

  const totalRevenue = memberRevenue + visitorRevenue + eventRevenue;

  // --- Expenses ---
  const staffCosts = staff.reduce((s, m) => s + m.salary, 0);
  const maintenanceCost = Math.max(200, 600 + course.holes.length * 60 + (80 - newCondition) * 5);

  let facilityCosts = 0;
  for (const spec of FACILITY_SPECS) {
    const lvl = getFacilityLevel(club.facilities, spec.id);
    if (lvl > 0) facilityCosts += spec.levels[lvl - 1].monthlyMaintenance;
  }

  const loanInterest = Math.ceil(finances.loanBalance * finances.loanInterestRate / 12);
  const loanPrincipal = finances.loanBalance > 0 ? Math.min(finances.loanBalance, 500) : 0;
  const loanPayment = loanInterest + loanPrincipal;
  const totalExpenses = staffCosts + maintenanceCost + facilityCosts + loanPayment;
  const profit = totalRevenue - totalExpenses;
  const newCash = finances.cash + profit;
  const newLoan = Math.max(0, finances.loanBalance - loanPrincipal);

  if (newCash < 0) notifications.push({ id: crypto.randomUUID(), type: 'danger', message: `Club is in financial trouble! Cash: $${Math.round(newCash).toLocaleString()}`, month, year });

  // --- Reputation ---
  const eventRepGain = completedEvents.reduce((s, e) => s + e.reputationGain, 0);
  const condEffect = (newCondition - 50) * 0.08;
  const debtPenalty = newCash < 0 ? 3 : 0;
  const facRepBonus = getFacilityRepBonus(club.facilities) * 0.01;
  const newReputation = Math.max(0, Math.min(100, club.reputation + condEffect + eventRepGain * 0.4 + facRepBonus - debtPenalty));

  // --- Staff morale ---
  const updatedStaff = staff.map(s => ({
    ...s,
    monthsEmployed: s.monthsEmployed + 1,
    happiness: Math.min(100, Math.max(0, s.happiness + (profit > 0 ? 1 : -3) + (Math.random() > 0.75 ? 3 : 0))),
  }));

  const record: MonthlyRecord = { month, year, revenue: totalRevenue, expenses: totalExpenses, profit, memberCount: newMemberCount, visitors };

  return {
    month: newMonth,
    year: newYear,
    club: { ...club, reputation: Math.round(newReputation * 10) / 10, memberCount: newMemberCount },
    course: { ...course, condition: Math.round(newCondition * 10) / 10, courseRating: calcCourseRating(course.holes) },
    staff: updatedStaff,
    scheduledEvents: remainingEvents,
    completedEvents: [...state.completedEvents, ...completedEvents],
    finances: { ...finances, cash: Math.round(newCash), loanBalance: newLoan, history: [...finances.history.slice(-23), record] },
    notifications: [...state.notifications, ...notifications].slice(-30),
  };
}
