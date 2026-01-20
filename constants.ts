
import { WatchlistItem } from './types';

export const INITIAL_WATCHLIST: WatchlistItem[] = [
  { plate: 'DL5CA9999', reason: 'Linked to organized group', level: 'High' },
  { plate: 'MH12XY4321', reason: 'Stolen vehicle reported', level: 'Critical' }
];

export const INITIAL_VEHICLES = [
  { 
    plate: 'UP32AB1234', 
    owner: 'Rakesh Sharma', 
    coords: [26.8467, 80.9462] as [number, number],
    model: 'Tesla Model S Plaid',
    regDate: '12-OCT-2023',
    chassisNo: '5YJSA1E28LF412345',
    engineNo: 'DUAL-MOTOR-3P',
    fuelType: 'EV',
    insuranceValid: '11-OCT-2025',
    color: 'Solid Black',
    class: 'LMV (Electric)',
    fitnessValid: '11-OCT-2038',
    taxPaidUntil: 'LIFETIME',
    rtoLocation: 'UP-32 (Lucknow, UP)'
  },
  { 
    plate: 'UP32BB5678', 
    owner: 'Rakesh Sharma', 
    coords: [26.8500, 80.9500] as [number, number],
    model: 'BMW i7 M70',
    regDate: '05-JAN-2024',
    chassisNo: 'WBA53EJ010CH98765',
    engineNo: 'E-DRIVE-GEN5',
    fuelType: 'EV',
    insuranceValid: '04-JAN-2026',
    color: 'Oxide Grey',
    class: 'LMV (Luxury)',
    fitnessValid: '04-JAN-2039',
    taxPaidUntil: 'LIFETIME',
    rtoLocation: 'UP-32 (Lucknow, UP)'
  },
  { 
    plate: 'DL5CA9999', 
    owner: 'Unknown', 
    coords: [28.7041, 77.1025] as [number, number],
    model: 'Mahindra Scorpio-N',
    regDate: '01-JAN-2020',
    chassisNo: 'MAH1N459X028374',
    engineNo: 'mHawk-2.2D',
    fuelType: 'Diesel',
    insuranceValid: 'EXPIRED',
    color: 'Deep Forest',
    class: 'LMV (SUV)',
    fitnessValid: '31-DEC-2034',
    taxPaidUntil: '31-DEC-2024',
    rtoLocation: 'DL-5C (North East Delhi)'
  },
  { 
    plate: 'MH12XY4321', 
    owner: 'Amit Verma', 
    coords: [19.0760, 72.8777] as [number, number],
    model: 'Audi e-tron GT',
    regDate: '22-MAR-2023',
    chassisNo: 'TRUZZZF81LB000123',
    engineNo: 'GT-E-PERF',
    fuelType: 'EV',
    insuranceValid: '21-MAR-2025',
    color: 'Kemora Grey',
    class: 'LMV (Electric)',
    fitnessValid: '21-MAR-2038',
    taxPaidUntil: 'LIFETIME',
    rtoLocation: 'MH-12 (Pune, Maharashtra)'
  }
];

export const SIMULATION_TICK_MS = 1000;
