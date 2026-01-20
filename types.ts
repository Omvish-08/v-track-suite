
export type Role = 'admin' | 'officer' | 'analyst' | 'owner';

export interface Vehicle {
  id: string;
  plate: string;
  owner: string;
  coords: [number, number];
  speed: number;
  status: 'normal' | 'alert' | 'watchlist';
  history: { coords: [number, number]; at: number }[];
  // Comprehensive RC Details
  regDate: string;
  chassisNo: string;
  engineNo: string;
  fuelType: string;
  model: string;
  insuranceValid: string;
  color: string;
  class: string; // e.g., LMV, MCYD
  fitnessValid: string;
  taxPaidUntil: string;
  rtoLocation: string;
}

export interface Alert {
  id: string;
  at: number;
  ts: string;
  type: string;
  text: string;
  level: 'Low' | 'Medium' | 'High' | 'Critical';
  vehicle?: string;
  acknowledged?: boolean;
}

export interface Dispatch {
  id: string;
  unit: string;
  status: 'en-route' | 'on-site' | 'standby';
  target: string;
}

export interface WatchlistItem {
  plate: string;
  reason: string;
  level: 'Medium' | 'High' | 'Critical';
}

export interface ReviewEntry {
  id: string;
  officerName: string;
  rating: number;
  comment: string;
  timestamp: number;
}

export type ViewType = 
  | 'dashboard' 
  | 'watchlist' 
  | 'vehicles' 
  | 'alerts' 
  | 'cctv' 
  | 'profile' 
  | 'ai-analyst'
  | 'system-logs'
  | 'dispatch'
  | 'about'
  | 'reviews';
