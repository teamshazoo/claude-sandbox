import React, { createContext, useContext, useReducer, useCallback } from 'react';
import type { GameState, View, Hole, Facility, ScheduledEvent } from '../game/types';
import { FACILITY_SPECS, EVENT_REP_REQUIREMENTS } from '../game/types';
import { createDefaultGrid, calcHoleDifficulty, calcCourseRating, advanceMonth, getMemberCapacity } from '../game/gameEngine';
import { generateHirableStaff } from '../game/staffData';

// ─── Initial State ───────────────────────────────────────────────────────────

const INITIAL_FACILITIES: Facility[] = [
  { id: 'clubhouse',   level: 1 },
  { id: 'proshop',     level: 0 },
  { id: 'drivingrange',level: 0 },
  { id: 'restaurant',  level: 0 },
];

function makeInitialState(): GameState {
  return {
    phase: 'new-game',
    month: 4,
    year: 2024,
    club: {
      name: '',
      reputation: 10,
      memberCount: 0,
      membershipFee: 45,
      greenFee: 30,
      facilities: INITIAL_FACILITIES,
    },
    course: { name: '', holes: [], courseRating: 72, condition: 60 },
    staff: [],
    hirableStaff: [],
    scheduledEvents: [],
    completedEvents: [],
    finances: { cash: 100000, loanBalance: 0, loanInterestRate: 0.08, history: [] },
    notifications: [],
    activeHoleId: null,
    activeView: 'course',
  };
}

// ─── Actions ─────────────────────────────────────────────────────────────────

type Action =
  | { type: 'START_GAME'; clubName: string; courseName: string; startingCash: number }
  | { type: 'SET_VIEW'; view: View }
  | { type: 'SET_ACTIVE_HOLE'; id: string | null }
  | { type: 'ADD_HOLE' }
  | { type: 'UPDATE_HOLE'; id: string; updates: Partial<Omit<Hole, 'id'>> }
  | { type: 'REMOVE_HOLE'; id: string }
  | { type: 'HIRE_STAFF'; hirableId: string }
  | { type: 'FIRE_STAFF'; id: string }
  | { type: 'REFRESH_HIRABLE' }
  | { type: 'SCHEDULE_EVENT'; event: Omit<ScheduledEvent, 'id'> }
  | { type: 'CANCEL_EVENT'; id: string }
  | { type: 'ADVANCE_MONTH' }
  | { type: 'SET_MEMBERSHIP_FEE'; fee: number }
  | { type: 'SET_GREEN_FEE'; fee: number }
  | { type: 'DISMISS_NOTIFICATION'; id: string }
  | { type: 'TAKE_LOAN'; amount: number }
  | { type: 'REPAY_LOAN'; amount: number }
  | { type: 'UPGRADE_FACILITY'; facilityId: string };

// ─── Reducer ─────────────────────────────────────────────────────────────────

function reducer(state: GameState, action: Action): GameState {
  switch (action.type) {

    case 'START_GAME': {
      const init = makeInitialState();
      return {
        ...init,
        phase: 'playing',
        finances: { ...init.finances, cash: action.startingCash },
        club: { ...init.club, name: action.clubName },
        course: { ...init.course, name: action.courseName },
        hirableStaff: generateHirableStaff(),
        activeView: 'course',
      };
    }

    case 'SET_VIEW':
      return { ...state, activeView: action.view };

    case 'SET_ACTIVE_HOLE':
      return { ...state, activeHoleId: action.id };

    case 'ADD_HOLE': {
      if (state.course.holes.length >= 18) return state;
      const newHole: Hole = {
        id: crypto.randomUUID(),
        number: state.course.holes.length + 1,
        name: `Hole ${state.course.holes.length + 1}`,
        par: 4,
        distance: 380,
        handicap: state.course.holes.length + 1,
        grid: createDefaultGrid(),
        difficulty: 0,
      };
      const holes = [...state.course.holes, newHole];
      return {
        ...state,
        course: { ...state.course, holes, courseRating: calcCourseRating(holes) },
        activeHoleId: newHole.id,
      };
    }

    case 'UPDATE_HOLE': {
      const holes = state.course.holes.map(h => {
        if (h.id !== action.id) return h;
        const updated = { ...h, ...action.updates };
        if (action.updates.grid) updated.difficulty = calcHoleDifficulty(action.updates.grid);
        return updated;
      });
      return { ...state, course: { ...state.course, holes, courseRating: calcCourseRating(holes) } };
    }

    case 'REMOVE_HOLE': {
      const holes = state.course.holes
        .filter(h => h.id !== action.id)
        .map((h, i) => ({ ...h, number: i + 1 }));
      return {
        ...state,
        course: { ...state.course, holes, courseRating: calcCourseRating(holes) },
        activeHoleId: holes.length > 0 ? holes[holes.length - 1].id : null,
      };
    }

    case 'HIRE_STAFF': {
      const candidate = state.hirableStaff.find(h => h.id === action.hirableId);
      if (!candidate) return state;
      const member = {
        id: crypto.randomUUID(),
        name: candidate.name,
        role: candidate.role,
        skill: candidate.skill,
        salary: candidate.salary,
        happiness: 80,
        monthsEmployed: 0,
      };
      return {
        ...state,
        staff: [...state.staff, member],
        hirableStaff: state.hirableStaff.filter(h => h.id !== action.hirableId),
      };
    }

    case 'FIRE_STAFF':
      return { ...state, staff: state.staff.filter(s => s.id !== action.id) };

    case 'REFRESH_HIRABLE':
      return { ...state, hirableStaff: generateHirableStaff() };

    case 'SCHEDULE_EVENT': {
      const req = EVENT_REP_REQUIREMENTS[action.event.type];
      if (state.club.reputation < req) return state;
      const event: ScheduledEvent = { ...action.event, id: crypto.randomUUID() };
      return { ...state, scheduledEvents: [...state.scheduledEvents, event] };
    }

    case 'CANCEL_EVENT':
      return { ...state, scheduledEvents: state.scheduledEvents.filter(e => e.id !== action.id) };

    case 'ADVANCE_MONTH': {
      const updates = advanceMonth(state);
      return { ...state, ...updates };
    }

    case 'SET_MEMBERSHIP_FEE':
      return { ...state, club: { ...state.club, membershipFee: action.fee } };

    case 'SET_GREEN_FEE':
      return { ...state, club: { ...state.club, greenFee: action.fee } };

    case 'DISMISS_NOTIFICATION':
      return { ...state, notifications: state.notifications.filter(n => n.id !== action.id) };

    case 'TAKE_LOAN': {
      if (action.amount <= 0) return state;
      return {
        ...state,
        finances: {
          ...state.finances,
          cash: state.finances.cash + action.amount,
          loanBalance: state.finances.loanBalance + action.amount,
        },
        notifications: [...state.notifications, {
          id: crypto.randomUUID(), type: 'info',
          message: `Loan of $${action.amount.toLocaleString()} approved.`,
          month: state.month, year: state.year,
        }],
      };
    }

    case 'REPAY_LOAN': {
      const amount = Math.min(action.amount, state.finances.loanBalance, state.finances.cash);
      return {
        ...state,
        finances: {
          ...state.finances,
          cash: state.finances.cash - amount,
          loanBalance: state.finances.loanBalance - amount,
        },
      };
    }

    case 'UPGRADE_FACILITY': {
      const spec = FACILITY_SPECS.find(f => f.id === action.facilityId);
      if (!spec) return state;
      const current = state.club.facilities.find(f => f.id === action.facilityId);
      const currentLevel = current?.level ?? 0;
      if (currentLevel >= spec.levels.length) return state;
      const cost = spec.levels[currentLevel].cost;
      if (state.finances.cash < cost) return state;
      const facilities: Facility[] = state.club.facilities.map(f =>
        f.id === action.facilityId ? { ...f, level: f.level + 1 } : f
      );
      if (!facilities.find(f => f.id === action.facilityId)) {
        facilities.push({ id: action.facilityId, level: 1 });
      }
      return {
        ...state,
        club: { ...state.club, facilities },
        finances: { ...state.finances, cash: state.finances.cash - cost },
        notifications: [...state.notifications, {
          id: crypto.randomUUID(), type: 'success',
          message: `${spec.name} upgraded to ${spec.levels[currentLevel].label}!`,
          month: state.month, year: state.year,
        }],
      };
    }

    default:
      return state;
  }
}

// ─── Context ─────────────────────────────────────────────────────────────────

interface GameContextValue {
  state: GameState;
  startGame: (clubName: string, courseName: string, startingCash: number) => void;
  setView: (view: View) => void;
  setActiveHole: (id: string | null) => void;
  addHole: () => void;
  updateHole: (id: string, updates: Partial<Omit<Hole, 'id'>>) => void;
  removeHole: (id: string) => void;
  hireStaff: (hirableId: string) => void;
  fireStaff: (id: string) => void;
  refreshHirable: () => void;
  scheduleEvent: (event: Omit<ScheduledEvent, 'id'>) => void;
  cancelEvent: (id: string) => void;
  advanceMonthAction: () => void;
  setMembershipFee: (fee: number) => void;
  setGreenFee: (fee: number) => void;
  dismissNotification: (id: string) => void;
  takeLoan: (amount: number) => void;
  repayLoan: (amount: number) => void;
  upgradeFacility: (facilityId: string) => void;
  memberCapacity: number;
}

const GameContext = createContext<GameContextValue | null>(null);

export function GameProvider({ children }: { children: React.ReactNode }) {
  const [state, dispatch] = useReducer(reducer, undefined, makeInitialState);

  const memberCapacity = getMemberCapacity(state.club.facilities);

  const startGame = useCallback((clubName: string, courseName: string, startingCash: number) =>
    dispatch({ type: 'START_GAME', clubName, courseName, startingCash }), []);
  const setView = useCallback((view: View) => dispatch({ type: 'SET_VIEW', view }), []);
  const setActiveHole = useCallback((id: string | null) => dispatch({ type: 'SET_ACTIVE_HOLE', id }), []);
  const addHole = useCallback(() => dispatch({ type: 'ADD_HOLE' }), []);
  const updateHole = useCallback((id: string, updates: Partial<Omit<Hole, 'id'>>) =>
    dispatch({ type: 'UPDATE_HOLE', id, updates }), []);
  const removeHole = useCallback((id: string) => dispatch({ type: 'REMOVE_HOLE', id }), []);
  const hireStaff = useCallback((hirableId: string) => dispatch({ type: 'HIRE_STAFF', hirableId }), []);
  const fireStaff = useCallback((id: string) => dispatch({ type: 'FIRE_STAFF', id }), []);
  const refreshHirable = useCallback(() => dispatch({ type: 'REFRESH_HIRABLE' }), []);
  const scheduleEvent = useCallback((event: Omit<ScheduledEvent, 'id'>) =>
    dispatch({ type: 'SCHEDULE_EVENT', event }), []);
  const cancelEvent = useCallback((id: string) => dispatch({ type: 'CANCEL_EVENT', id }), []);
  const advanceMonthAction = useCallback(() => dispatch({ type: 'ADVANCE_MONTH' }), []);
  const setMembershipFee = useCallback((fee: number) => dispatch({ type: 'SET_MEMBERSHIP_FEE', fee }), []);
  const setGreenFee = useCallback((fee: number) => dispatch({ type: 'SET_GREEN_FEE', fee }), []);
  const dismissNotification = useCallback((id: string) => dispatch({ type: 'DISMISS_NOTIFICATION', id }), []);
  const takeLoan = useCallback((amount: number) => dispatch({ type: 'TAKE_LOAN', amount }), []);
  const repayLoan = useCallback((amount: number) => dispatch({ type: 'REPAY_LOAN', amount }), []);
  const upgradeFacility = useCallback((facilityId: string) => dispatch({ type: 'UPGRADE_FACILITY', facilityId }), []);

  return (
    <GameContext.Provider value={{
      state, memberCapacity,
      startGame, setView, setActiveHole, addHole, updateHole, removeHole,
      hireStaff, fireStaff, refreshHirable,
      scheduleEvent, cancelEvent, advanceMonthAction,
      setMembershipFee, setGreenFee,
      dismissNotification, takeLoan, repayLoan, upgradeFacility,
    }}>
      {children}
    </GameContext.Provider>
  );
}

export function useGame(): GameContextValue {
  const ctx = useContext(GameContext);
  if (!ctx) throw new Error('useGame must be used within GameProvider');
  return ctx;
}
