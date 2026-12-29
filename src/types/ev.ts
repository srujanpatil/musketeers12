export type VehicleCategory =
  | 'car'
  | 'scooter'
  | 'motorcycle'
  | 'three_wheeler'
  | 'bus'
  | 'truck';

export type ConnectorType = 'CCS2' | 'Ather Grid' | 'Type 6';

export type SpeedPreset = 'eco' | 'normal' | 'fast';

export type LoadPreset = 'solo' | 'family' | 'full';

export type WeatherPreset = 'cool' | 'hot' | 'rain';

export type StationStatus = 'healthy' | 'busy' | 'offline';

export type ReportType = 'working_fast' | 'slow_speed' | 'long_queue' | 'offline';

export type Amenity = 'Cafe' | 'Restroom' | 'Covered' | '24/7' | 'Food Court' | 'Wi-Fi';

export interface Vehicle {
  id: string;
  name: string;
  brand: string;
  category: VehicleCategory;
  batteryKwh: number;
  claimedRangeKm: number;
  realEfficiencyWhKm: number;
  connector: ConnectorType;
  maxChargeKw: number;
  topSpeedKmh: number;
  avgSpeedKmh: Record<SpeedPreset, number>;
  tagline: string;
}

export interface RoutePoint {
  lat: number;
  lng: number;
  km: number;
  elevationM: number;
  label?: string;
}

export interface ChargingStation {
  id: string;
  corridorId: string;
  name: string;
  operator: string;
  city: string;
  lat: number;
  lng: number;
  kmFromOrigin: number;
  detourKm: number;
  connectors: ConnectorType[];
  maxKw: number;
  pricePerKwh: number; // INR
  totalStalls: number;
  availableStalls: number;
  waitMinutes: number;
  status: StationStatus;
  reliabilityScore: number; // 0-100
  uptime30d: number; // %
  amenities: Amenity[];
  lastVerifiedMinsAgo: number;
  notes?: string;
}

export type HighwayType = 'NH' | 'SH' | 'MIXED';

export type HighwayPreference = 'all' | 'nh' | 'sh';

export interface HighwayNode {
  id: string;
  name: string;
  shortName: string;
  state: string;
  lat: number;
  lng: number;
  elevationM: number;
  tier: 'metro' | 'major' | 'scenic';
}

export interface HighwaySegmentInfo {
  code: string;
  type: 'NH' | 'SH';
  from: string;
  to: string;
  distanceKm: number;
  waypoints: RoutePoint[];
}

export interface Corridor {
  id: string;
  name: string;
  shortName: string;
  origin: string;
  destination: string;
  originId?: string;
  destinationId?: string;
  highway: string;
  highwayType: HighwayType;
  highwayCodes: string[];
  distanceKm: number;
  avgElevationGainM: number;
  waypoints: RoutePoint[];
  stations: ChargingStation[];
  segments?: HighwaySegmentInfo[];
}

export interface TripConditions {
  startSocPct: number;
  arrivalBufferPct: number;
  speed: SpeedPreset;
  acOn: boolean;
  load: LoadPreset;
  weather: WeatherPreset;
}

export interface RangeFactorImpact {
  id: string;
  label: string;
  detail: string;
  pctImpact: number; // e.g., -12 means -12% range
  kmDelta: number;
}

export interface RangeEstimate {
  claimedRangeKm: number;
  baseRealRangeKm: number;
  adjustedFullRangeKm: number;
  usableRangeAtStartKm: number;
  effectiveWhKm: number;
  factors: RangeFactorImpact[];
}

export interface EffectiveStation extends ChargingStation {
  isCompatible: boolean;
  isSimulatedOutage: boolean;
  isBackupForStopId?: string;
  isPrimaryStop?: boolean;
  isReroutedStop?: boolean;
  recentReports: StationReport[];
}

export interface PlannedStop {
  stopNumber: number;
  station: EffectiveStation;
  backup: EffectiveStation | null;
  backupDetourKm: number;
  backupExtraMins: number;
  arriveSocPct: number;
  departSocPct: number;
  energyAddedKwh: number;
  chargeMinutes: number;
  waitMinutes: number;
  estimatedCostInr: number;
  wasRerouted: boolean;
  replacedStationName?: string;
  distanceFromStartKm: number;
  detourKm: number;
}

export interface SoCChartPoint {
  km: number;
  socPct: number;
  elevationM: number;
  kwhUsed: number;
  label: string;
  isStop?: boolean;
  stopRole?: 'origin' | 'destination' | 'charge-arrive' | 'charge-depart';
  stationName?: string;
}

export type TripStatus =
  | 'optimal'
  | 'rerouted'
  | 'insufficient_range'
  | 'no_compatible_chargers';

export interface TripPlan {
  status: TripStatus;
  warningMessage: string | null;
  range: RangeEstimate;
  stops: PlannedStop[];
  stations: EffectiveStation[];
  chartData: SoCChartPoint[];
  totalDistanceKm: number;
  driveMinutes: number;
  chargeMinutes: number;
  waitMinutes: number;
  totalMinutes: number;
  totalCostInr: number;
  totalEnergyKwh: number;
  finalArrivalSocPct: number;
  co2SavedKg: number;
  confidenceScore: number; // 0-100
  activeOutageCount: number;
  unreachableAtKm?: number;
}

export interface StationReport {
  id: string;
  stationId: string;
  corridorId: string;
  type: ReportType;
  comment: string;
  timestamp: number;
  reporter: string;
}

export interface SavedTrip {
  id: string;
  title: string;
  vehicleId: string;
  corridorId: string;
  originId?: string;
  destinationId?: string;
  highwayPreference?: HighwayPreference;
  conditions: TripConditions;
  stopsCount: number;
  totalMinutes: number;
  totalCostInr: number;
  confidenceScore: number;
  savedAt: number;
}
