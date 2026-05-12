import type { HirableStaff, StaffRole } from './types';

const FIRST = ['James', 'Robert', 'William', 'Thomas', 'George', 'David', 'Richard', 'Michael',
  'Sarah', 'Emma', 'Alice', 'Charlotte', 'Olivia', 'Amelia', 'Grace', 'Sophie', 'Hannah', 'Lucy',
  'Andrew', 'Peter', 'Mark', 'Daniel', 'Patrick', 'Helen', 'Karen', 'Susan', 'Claire', 'Fiona'];
const LAST = ['Smith', 'Jones', 'Williams', 'Taylor', 'Brown', 'Davies', 'Evans', 'Wilson',
  'Thomas', 'Roberts', 'Johnson', 'White', 'Lewis', 'Robinson', 'Walker', 'Harris', 'Martin',
  'Jackson', 'Thompson', 'Young', 'Anderson', 'Clark', 'Wright', 'Mitchell', 'Turner', 'Hill'];

const BIOS: Record<StaffRole, string[]> = {
  groundskeeper: [
    'Certified turf specialist, 10 years of greenkeeping experience.',
    'Former golf course superintendent with expertise in grass varieties.',
    'Dedicated to pristine fairways and perfectly-paced greens.',
    'Qualified arborist who takes pride in immaculate course presentation.',
    'Former groundskeeper at a links course, excels in all conditions.',
  ],
  pro: [
    'Former tour professional, PGA certified instructor.',
    'Three-time regional champion, now dedicated to teaching.',
    'Specialises in short game and course management coaching.',
    'Popular instructor known for rapid improvement in beginners.',
    'Seasoned club professional with strong member relations.',
  ],
  manager: [
    'MBA graduate with 8 years in hospitality management.',
    'Former country club manager with a strong financial record.',
    'Operations specialist who maximises efficiency and member experience.',
    'Customer-focused leader with a talent for growing membership.',
    'Experienced in event coordination and F&B operations.',
  ],
  caddie: [
    'Former tour caddie with encyclopedic course knowledge.',
    'Reads greens exceptionally well, hugely popular with members.',
    'Works well with all skill levels, patient and encouraging.',
    'Expert in club selection and course strategy.',
    'Local lad who knows every bounce and break on the course.',
  ],
  receptionist: [
    'Front-of-house specialist with five-star hospitality background.',
    'Warm, organised, and experienced in golf club administration.',
    'Strong communicator who sets the tone for every member visit.',
    'Detail-oriented professional with CRM and booking system expertise.',
    'Enthusiastic golfer who connects easily with members and guests.',
  ],
};

const SALARY_RANGE: Record<StaffRole, [number, number]> = {
  groundskeeper: [2000, 4500],
  pro:           [2500, 5500],
  manager:       [3000, 6000],
  caddie:        [1000, 2200],
  receptionist:  [1400, 2800],
};

function pick<T>(arr: T[]): T { return arr[Math.floor(Math.random() * arr.length)]; }
function ri(min: number, max: number): number { return Math.floor(Math.random() * (max - min + 1)) + min; }

export function generateHirableStaff(): HirableStaff[] {
  const roles: StaffRole[] = ['groundskeeper', 'pro', 'manager', 'caddie', 'receptionist'];
  const pool: HirableStaff[] = [];
  for (const role of roles) {
    const count = ri(2, 3);
    for (let i = 0; i < count; i++) {
      const skill = ri(1, 10);
      const [lo, hi] = SALARY_RANGE[role];
      const salary = Math.round((lo + (skill / 10) * (hi - lo)) / 50) * 50;
      pool.push({ id: crypto.randomUUID(), name: `${pick(FIRST)} ${pick(LAST)}`, role, skill, salary, bio: pick(BIOS[role]) });
    }
  }
  return pool;
}
