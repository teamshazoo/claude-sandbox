export type TileType = 'empty' | 'tee' | 'fairway' | 'rough' | 'bunker' | 'water' | 'green' | 'trees' | 'path';

export const GRID_COLS = 20;
export const GRID_ROWS = 35;
export const CELL_PX = 17;

export type StaffRole = 'groundskeeper' | 'pro' | 'manager' | 'caddie' | 'receptionist';
export type EventType = 'members-day' | 'amateur-tournament' | 'corporate-day' | 'pro-am' | 'charity-scramble';
export type View = 'overview' | 'course' | 'staff' | 'events' | 'finances';

export interface Hole {
  id: string;
  number: number;
  name: string;
  par: 3 | 4 | 5;
  distance: number;
  handicap: number;
  grid: TileType[][];
  difficulty: number;
}

export interface StaffMember {
  id: string;
  name: string;
  role: StaffRole;
  skill: number;
  salary: number;
  happiness: number;
  monthsEmployed: number;
}

export interface HirableStaff {
  id: string;
  name: string;
  role: StaffRole;
  skill: number;
  salary: number;
  bio: string;
}

export interface ScheduledEvent {
  id: string;
  type: EventType;
  name: string;
  month: number;
  year: number;
  entryFee: number;
  prizePool: number;
  maxParticipants: number;
}

export interface CompletedEvent {
  id: string;
  name: string;
  type: EventType;
  month: number;
  year: number;
  participants: number;
  revenue: number;
  reputationGain: number;
}

export interface MonthlyRecord {
  month: number;
  year: number;
  revenue: number;
  expenses: number;
  profit: number;
  memberCount: number;
  visitors: number;
}

export interface FacilitySpec {
  id: string;
  name: string;
  icon: string;
  description: string;
  levels: {
    cost: number;
    monthlyMaintenance: number;
    reputationBonus: number;
    memberCapacityBonus: number;
    extraRevenuePerVisitor: number;
    memberSatisfactionBonus: number;
    label: string;
  }[];
}

export const FACILITY_SPECS: FacilitySpec[] = [
  {
    id: 'clubhouse',
    name: 'Clubhouse',
    icon: '🏛️',
    description: 'The social heart of the club. Attracts members and boosts reputation.',
    levels: [
      { cost: 0,      monthlyMaintenance: 300,  reputationBonus: 5,  memberCapacityBonus: 50,  extraRevenuePerVisitor: 0,  memberSatisfactionBonus: 0,  label: 'Basic' },
      { cost: 30000,  monthlyMaintenance: 500,  reputationBonus: 12, memberCapacityBonus: 100, extraRevenuePerVisitor: 0,  memberSatisfactionBonus: 5,  label: 'Upgraded' },
      { cost: 75000,  monthlyMaintenance: 800,  reputationBonus: 25, memberCapacityBonus: 200, extraRevenuePerVisitor: 0,  memberSatisfactionBonus: 15, label: 'Grand' },
    ],
  },
  {
    id: 'proshop',
    name: 'Pro Shop',
    icon: '🛍️',
    description: 'Sells equipment and merchandise. Generates extra revenue from every visitor.',
    levels: [
      { cost: 15000,  monthlyMaintenance: 150,  reputationBonus: 3,  memberCapacityBonus: 0,   extraRevenuePerVisitor: 5,  memberSatisfactionBonus: 3,  label: 'Basic' },
      { cost: 35000,  monthlyMaintenance: 250,  reputationBonus: 6,  memberCapacityBonus: 0,   extraRevenuePerVisitor: 10, memberSatisfactionBonus: 5,  label: 'Expanded' },
      { cost: 80000,  monthlyMaintenance: 400,  reputationBonus: 10, memberCapacityBonus: 0,   extraRevenuePerVisitor: 18, memberSatisfactionBonus: 8,  label: 'Premium' },
    ],
  },
  {
    id: 'drivingrange',
    name: 'Driving Range',
    icon: '🏌️',
    description: 'Practice facility for members. Boosts satisfaction and generates lesson revenue.',
    levels: [
      { cost: 25000,  monthlyMaintenance: 200,  reputationBonus: 5,  memberCapacityBonus: 0,   extraRevenuePerVisitor: 0,  memberSatisfactionBonus: 10, label: 'Basic' },
      { cost: 50000,  monthlyMaintenance: 350,  reputationBonus: 8,  memberCapacityBonus: 0,   extraRevenuePerVisitor: 0,  memberSatisfactionBonus: 20, label: 'Floodlit' },
      { cost: 100000, monthlyMaintenance: 500,  reputationBonus: 15, memberCapacityBonus: 0,   extraRevenuePerVisitor: 0,  memberSatisfactionBonus: 30, label: 'State-of-the-Art' },
    ],
  },
  {
    id: 'restaurant',
    name: 'Restaurant',
    icon: '🍽️',
    description: 'Dining for members and guests. Generates revenue and greatly boosts reputation.',
    levels: [
      { cost: 50000,  monthlyMaintenance: 400,  reputationBonus: 8,  memberCapacityBonus: 20,  extraRevenuePerVisitor: 8,  memberSatisfactionBonus: 15, label: 'Café' },
      { cost: 100000, monthlyMaintenance: 700,  reputationBonus: 18, memberCapacityBonus: 30,  extraRevenuePerVisitor: 18, memberSatisfactionBonus: 25, label: 'Restaurant' },
      { cost: 200000, monthlyMaintenance: 1000, reputationBonus: 30, memberCapacityBonus: 50,  extraRevenuePerVisitor: 30, memberSatisfactionBonus: 40, label: 'Fine Dining' },
    ],
  },
];

export interface Facility {
  id: string;
  level: number; // 0 = not built, 1-3 = built levels
}

export interface Notification {
  id: string;
  type: 'info' | 'success' | 'warning' | 'danger';
  message: string;
  month: number;
  year: number;
}

export interface Course {
  name: string;
  holes: Hole[];
  courseRating: number;
  condition: number;
}

export interface Club {
  name: string;
  reputation: number;
  memberCount: number;
  membershipFee: number;
  greenFee: number;
  facilities: Facility[];
}

export interface Finances {
  cash: number;
  loanBalance: number;
  loanInterestRate: number;
  history: MonthlyRecord[];
}

export interface GameState {
  phase: 'new-game' | 'playing';
  month: number;
  year: number;
  club: Club;
  course: Course;
  staff: StaffMember[];
  hirableStaff: HirableStaff[];
  scheduledEvents: ScheduledEvent[];
  completedEvents: CompletedEvent[];
  finances: Finances;
  notifications: Notification[];
  activeHoleId: string | null;
  activeView: View;
}

export const MONTH_NAMES = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

export const TILE_COLORS: Record<TileType, string> = {
  empty:   '#111c2d',
  tee:     '#f0ede0',
  fairway: '#4CAF50',
  rough:   '#2E7D32',
  bunker:  '#C4A44A',
  water:   '#1565C0',
  green:   '#81C784',
  trees:   '#1B5E20',
  path:    '#757575',
};

export const TILE_LABELS: Record<TileType, string> = {
  empty:   'Out of Bounds',
  tee:     'Tee Box',
  fairway: 'Fairway',
  rough:   'Rough',
  bunker:  'Bunker',
  water:   'Water',
  green:   'Green',
  trees:   'Trees',
  path:    'Cart Path',
};

export const ROLE_LABELS: Record<StaffRole, string> = {
  groundskeeper: 'Groundskeeper',
  pro:           'Golf Pro',
  manager:       'Club Manager',
  caddie:        'Caddie',
  receptionist:  'Receptionist',
};

export const EVENT_LABELS: Record<EventType, string> = {
  'members-day':          "Member's Day",
  'amateur-tournament':   'Amateur Tournament',
  'corporate-day':        'Corporate Day',
  'pro-am':               'Pro-Am',
  'charity-scramble':     'Charity Scramble',
};

export const EVENT_REP_REQUIREMENTS: Record<EventType, number> = {
  'members-day':          0,
  'charity-scramble':     10,
  'corporate-day':        20,
  'amateur-tournament':   30,
  'pro-am':               60,
};
