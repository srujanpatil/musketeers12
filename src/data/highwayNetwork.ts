import type {
  Amenity,
  ChargingStation,
  Corridor,
  HighwayNode,
  HighwayPreference,
  HighwaySegmentInfo,
  RoutePoint,
} from '../types/ev';
import { CORRIDORS } from './corridors';

export interface HighwayEdge {
  id: string;
  from: string;
  to: string;
  code: string; // e.g., "NH 48", "SH 88"
  type: 'NH' | 'SH';
  name: string;
  distanceKm: number;
  intermediatePoints?: [number, number, number, string?][]; // [lat, lng, elevationM, label?]
  curatedCorridorId?: string; // Reuse hand-curated stations when available
}

export const HIGHWAY_NODES: HighwayNode[] = [
  // North
  { id: 'delhi', name: 'New Delhi', shortName: 'DEL', state: 'Delhi NCR', lat: 28.6139, lng: 77.209, elevationM: 215, tier: 'metro' },
  { id: 'agra', name: 'Agra', shortName: 'AGR', state: 'Uttar Pradesh', lat: 27.1767, lng: 78.0081, elevationM: 171, tier: 'major' },
  { id: 'lucknow', name: 'Lucknow', shortName: 'LKO', state: 'Uttar Pradesh', lat: 26.8467, lng: 80.9462, elevationM: 123, tier: 'metro' },
  { id: 'jaipur', name: 'Jaipur', shortName: 'JAI', state: 'Rajasthan', lat: 26.9124, lng: 75.7873, elevationM: 430, tier: 'metro' },
  { id: 'ajmer', name: 'Ajmer', shortName: 'AJM', state: 'Rajasthan', lat: 26.4499, lng: 74.6399, elevationM: 486, tier: 'major' },
  { id: 'udaipur', name: 'Udaipur', shortName: 'UDR', state: 'Rajasthan', lat: 24.5854, lng: 73.7125, elevationM: 598, tier: 'scenic' },

  // West
  { id: 'ahmedabad', name: 'Ahmedabad', shortName: 'AMD', state: 'Gujarat', lat: 23.0225, lng: 72.5714, elevationM: 53, tier: 'metro' },
  { id: 'vadodara', name: 'Vadodara', shortName: 'BDQ', state: 'Gujarat', lat: 22.3072, lng: 73.1812, elevationM: 39, tier: 'major' },
  { id: 'surat', name: 'Surat', shortName: 'STV', state: 'Gujarat', lat: 21.1702, lng: 72.8311, elevationM: 13, tier: 'major' },
  { id: 'mumbai', name: 'Mumbai', shortName: 'MUM', state: 'Maharashtra', lat: 19.076, lng: 72.8777, elevationM: 12, tier: 'metro' },
  { id: 'nashik', name: 'Nashik', shortName: 'ISK', state: 'Maharashtra', lat: 19.9975, lng: 73.7898, elevationM: 565, tier: 'major' },
  { id: 'pune', name: 'Pune', shortName: 'PNQ', state: 'Maharashtra', lat: 18.5204, lng: 73.8567, elevationM: 560, tier: 'metro' },
  { id: 'mahabaleshwar', name: 'Mahabaleshwar', shortName: 'MBL', state: 'Maharashtra', lat: 17.9307, lng: 73.6477, elevationM: 1353, tier: 'scenic' },
  { id: 'kolhapur', name: 'Kolhapur', shortName: 'KLH', state: 'Maharashtra', lat: 16.705, lng: 74.2433, elevationM: 569, tier: 'major' },
  { id: 'goa', name: 'Goa (Panaji)', shortName: 'GOA', state: 'Goa', lat: 15.4909, lng: 73.8278, elevationM: 14, tier: 'scenic' },

  // Central
  { id: 'bhopal', name: 'Bhopal', shortName: 'BHO', state: 'Madhya Pradesh', lat: 23.2599, lng: 77.4126, elevationM: 527, tier: 'major' },
  { id: 'nagpur', name: 'Nagpur', shortName: 'NAG', state: 'Maharashtra', lat: 21.1458, lng: 79.0882, elevationM: 310, tier: 'major' },

  // East
  { id: 'kolkata', name: 'Kolkata', shortName: 'CCU', state: 'West Bengal', lat: 22.5726, lng: 88.3639, elevationM: 9, tier: 'metro' },
  { id: 'durgapur', name: 'Durgapur', shortName: 'RDP', state: 'West Bengal', lat: 23.5204, lng: 87.3119, elevationM: 65, tier: 'major' },
  { id: 'bhubaneswar', name: 'Bhubaneswar', shortName: 'BBI', state: 'Odisha', lat: 20.2961, lng: 85.8245, elevationM: 45, tier: 'major' },
  { id: 'visakhapatnam', name: 'Visakhapatnam', shortName: 'VTZ', state: 'Andhra Pradesh', lat: 17.6868, lng: 83.2185, elevationM: 45, tier: 'major' },

  // South
  { id: 'hyderabad', name: 'Hyderabad', shortName: 'HYD', state: 'Telangana', lat: 17.385, lng: 78.4867, elevationM: 542, tier: 'metro' },
  { id: 'warangal', name: 'Warangal', shortName: 'WGC', state: 'Telangana', lat: 17.9689, lng: 79.5941, elevationM: 302, tier: 'major' },
  { id: 'vijayawada', name: 'Vijayawada', shortName: 'VGA', state: 'Andhra Pradesh', lat: 16.5062, lng: 80.648, elevationM: 23, tier: 'major' },
  { id: 'hubballi', name: 'Hubballi', shortName: 'HBX', state: 'Karnataka', lat: 15.3647, lng: 75.124, elevationM: 640, tier: 'major' },
  { id: 'bengaluru', name: 'Bengaluru', shortName: 'BLR', state: 'Karnataka', lat: 12.9716, lng: 77.5946, elevationM: 920, tier: 'metro' },
  { id: 'mysuru', name: 'Mysuru', shortName: 'MYS', state: 'Karnataka', lat: 12.2958, lng: 76.6394, elevationM: 770, tier: 'major' },
  { id: 'coorg', name: 'Madikeri (Coorg)', shortName: 'CRG', state: 'Karnataka', lat: 12.4244, lng: 75.7382, elevationM: 1150, tier: 'scenic' },
  { id: 'tirupati', name: 'Tirupati', shortName: 'TIR', state: 'Andhra Pradesh', lat: 13.6288, lng: 79.4192, elevationM: 162, tier: 'scenic' },
  { id: 'chennai', name: 'Chennai', shortName: 'MAA', state: 'Tamil Nadu', lat: 13.0827, lng: 80.2707, elevationM: 12, tier: 'metro' },
  { id: 'pondicherry', name: 'Pondicherry', shortName: 'PY', state: 'Puducherry', lat: 11.9416, lng: 79.8083, elevationM: 6, tier: 'scenic' },
  { id: 'coimbatore', name: 'Coimbatore', shortName: 'CBE', state: 'Tamil Nadu', lat: 11.0168, lng: 76.9558, elevationM: 411, tier: 'major' },
  { id: 'ooty', name: 'Ooty', shortName: 'OTY', state: 'Tamil Nadu', lat: 11.4102, lng: 76.695, elevationM: 2240, tier: 'scenic' },
  { id: 'kochi', name: 'Kochi', shortName: 'COK', state: 'Kerala', lat: 9.9312, lng: 76.2673, elevationM: 6, tier: 'metro' },
  { id: 'munnar', name: 'Munnar', shortName: 'MNR', state: 'Kerala', lat: 10.0889, lng: 77.0595, elevationM: 1532, tier: 'scenic' },
];

export const NODE_MAP: Record<string, HighwayNode> = Object.fromEntries(
  HIGHWAY_NODES.map((n) => [n.id, n])
);

/**
 * Bidirectional Pan-India National Highway (NH) & State Highway (SH) Network.
 * Every edge is traversable in BOTH directions (from -> to AND to -> from).
 */
export const HIGHWAY_EDGES: HighwayEdge[] = [
  // Flagship curated NH & SH corridors
  {
    id: 'e-del-jai-nh48',
    from: 'delhi',
    to: 'jaipur',
    code: 'NH 48',
    type: 'NH',
    name: 'Delhi–Jaipur Expressway',
    distanceKm: 273,
    curatedCorridorId: 'del-jai',
  },
  {
    id: 'e-mum-pun-nh48',
    from: 'mumbai',
    to: 'pune',
    code: 'NH 48',
    type: 'NH',
    name: 'Mumbai–Pune Expressway',
    distanceKm: 148,
    curatedCorridorId: 'mum-pun',
  },
  {
    id: 'e-blr-mys-nh275',
    from: 'bengaluru',
    to: 'mysuru',
    code: 'NH 275',
    type: 'NH',
    name: 'Bengaluru–Mysuru Expressway',
    distanceKm: 143,
    curatedCorridorId: 'blr-mys',
  },
  {
    id: 'e-che-pon-sh49',
    from: 'chennai',
    to: 'pondicherry',
    code: 'SH 49',
    type: 'SH',
    name: 'East Coast Road (ECR SH 49)',
    distanceKm: 158,
    curatedCorridorId: 'che-pon',
  },

  // National Highways (NH) Network — Golden Quadrilateral & North-South / East-West Spines
  {
    id: 'e-del-agr-nh44',
    from: 'delhi',
    to: 'agra',
    code: 'NH 44',
    type: 'NH',
    name: 'Yamuna Expressway / NH 44',
    distanceKm: 233,
    intermediatePoints: [
      [28.4744, 77.504, 200, 'Greater Noida'],
      [27.8974, 77.6762, 184, 'Jewar'],
      [27.4924, 77.6737, 178, 'Mathura'],
    ],
  },
  {
    id: 'e-agr-lko-nh19',
    from: 'agra',
    to: 'lucknow',
    code: 'NH 19',
    type: 'NH',
    name: 'Agra–Lucknow Expressway',
    distanceKm: 336,
    intermediatePoints: [
      [27.1591, 78.3958, 162, 'Firozabad'],
      [26.7838, 79.0215, 148, 'Etawah'],
      [26.9438, 79.8992, 138, 'Kannauj'],
      [26.8601, 80.422, 129, 'Unnao'],
    ],
  },
  {
    id: 'e-agr-jai-nh21',
    from: 'agra',
    to: 'jaipur',
    code: 'NH 21',
    type: 'NH',
    name: 'Agra–Jaipur Highway',
    distanceKm: 240,
    intermediatePoints: [
      [27.2152, 77.4932, 185, 'Bharatpur'],
      [26.8902, 76.5784, 326, 'Dausa'],
    ],
  },
  {
    id: 'e-jai-ajm-nh48',
    from: 'jaipur',
    to: 'ajmer',
    code: 'NH 48',
    type: 'NH',
    name: 'Jaipur–Ajmer Highway',
    distanceKm: 135,
    intermediatePoints: [[26.6451, 75.0412, 465, 'Kishangarh']],
  },
  {
    id: 'e-ajm-udr-nh58',
    from: 'ajmer',
    to: 'udaipur',
    code: 'NH 58',
    type: 'NH',
    name: 'Ajmer–Udaipur NH 58',
    distanceKm: 262,
    intermediatePoints: [
      [25.3407, 74.6313, 421, 'Bhilwara'],
      [24.8887, 74.6269, 394, 'Chittorgarh'],
    ],
  },
  {
    id: 'e-udr-amd-nh48',
    from: 'udaipur',
    to: 'ahmedabad',
    code: 'NH 48',
    type: 'NH',
    name: 'Udaipur–Ahmedabad NH 48',
    distanceKm: 262,
    intermediatePoints: [
      [24.167, 73.6812, 412, 'Ratanpur'],
      [23.5977, 72.9631, 142, 'Himatnagar'],
    ],
  },
  {
    id: 'e-amd-bdq-nh48',
    from: 'ahmedabad',
    to: 'vadodara',
    code: 'NH 48',
    type: 'NH',
    name: 'NE 1 / NH 48 Expressway',
    distanceKm: 112,
    intermediatePoints: [[22.6916, 72.8634, 42, 'Nadiad']],
  },
  {
    id: 'e-bdq-stv-nh48',
    from: 'vadodara',
    to: 'surat',
    code: 'NH 48',
    type: 'NH',
    name: 'Vadodara–Surat NH 48',
    distanceKm: 154,
    intermediatePoints: [[21.7051, 72.9959, 18, 'Bharuch']],
  },
  {
    id: 'e-stv-mum-nh48',
    from: 'surat',
    to: 'mumbai',
    code: 'NH 48',
    type: 'NH',
    name: 'Surat–Mumbai NH 48',
    distanceKm: 282,
    intermediatePoints: [
      [20.3893, 72.9106, 20, 'Vapi'],
      [19.701, 72.7852, 16, 'Manor'],
    ],
  },
  {
    id: 'e-mum-goa-nh66',
    from: 'mumbai',
    to: 'goa',
    code: 'NH 66',
    type: 'NH',
    name: 'Konkan Coastal Highway NH 66',
    distanceKm: 585,
    intermediatePoints: [
      [18.081, 73.4215, 85, 'Mahad'],
      [17.5305, 73.5162, 118, 'Chiplun'],
      [16.9902, 73.312, 42, 'Ratnagiri'],
      [16.2667, 73.7024, 58, 'Kankavli'],
    ],
  },
  {
    id: 'e-pun-klh-nh48',
    from: 'pune',
    to: 'kolhapur',
    code: 'NH 48',
    type: 'NH',
    name: 'Pune–Kolhapur NH 48',
    distanceKm: 234,
    intermediatePoints: [
      [17.6805, 74.0183, 742, 'Satara'],
      [17.2899, 74.1812, 608, 'Karad'],
    ],
  },
  {
    id: 'e-klh-hbx-nh48',
    from: 'kolhapur',
    to: 'hubballi',
    code: 'NH 48',
    type: 'NH',
    name: 'Kolhapur–Hubballi NH 48',
    distanceKm: 208,
    intermediatePoints: [
      [15.8497, 74.4977, 762, 'Belagavi'],
      [15.4589, 75.0078, 728, 'Dharwad'],
    ],
  },
  {
    id: 'e-hbx-blr-nh48',
    from: 'hubballi',
    to: 'bengaluru',
    code: 'NH 48',
    type: 'NH',
    name: 'Hubballi–Bengaluru NH 48',
    distanceKm: 410,
    intermediatePoints: [
      [14.7951, 75.3991, 576, 'Haveri'],
      [14.4644, 75.9218, 602, 'Davangere'],
      [14.2251, 76.398, 724, 'Chitradurga'],
      [13.3379, 77.1173, 822, 'Tumakuru'],
    ],
  },
  {
    id: 'e-blr-che-nh48',
    from: 'bengaluru',
    to: 'chennai',
    code: 'NH 48',
    type: 'NH',
    name: 'Bengaluru–Chennai NH 48',
    distanceKm: 346,
    intermediatePoints: [
      [12.7409, 77.8253, 880, 'Hosur'],
      [12.5186, 78.2137, 502, 'Krishnagiri'],
      [12.9165, 79.1325, 216, 'Vellore'],
      [12.8342, 79.7036, 86, 'Kanchipuram'],
    ],
  },
  {
    id: 'e-blr-hyd-nh44',
    from: 'bengaluru',
    to: 'hyderabad',
    code: 'NH 44',
    type: 'NH',
    name: 'Bengaluru–Hyderabad NH 44',
    distanceKm: 570,
    intermediatePoints: [
      [13.4355, 77.7315, 915, 'Chikkaballapur'],
      [14.6819, 77.6006, 335, 'Anantapur'],
      [15.8281, 78.0373, 273, 'Kurnool'],
      [16.7488, 78.0035, 498, 'Mahabubnagar'],
    ],
  },
  {
    id: 'e-pun-hyd-nh65',
    from: 'pune',
    to: 'hyderabad',
    code: 'NH 65',
    type: 'NH',
    name: 'Pune–Hyderabad NH 65',
    distanceKm: 560,
    intermediatePoints: [
      [18.1492, 74.5768, 545, 'Bhigwan'],
      [17.6599, 75.9064, 457, 'Solapur'],
      [17.686, 77.6042, 622, 'Zaheerabad'],
    ],
  },
  {
    id: 'e-hyd-nag-nh44',
    from: 'hyderabad',
    to: 'nagpur',
    code: 'NH 44',
    type: 'NH',
    name: 'Hyderabad–Nagpur NH 44',
    distanceKm: 502,
    intermediatePoints: [
      [18.6725, 78.0941, 395, 'Nizamabad'],
      [19.6641, 78.532, 264, 'Adilabad'],
    ],
  },
  {
    id: 'e-nag-bho-nh44',
    from: 'nagpur',
    to: 'bhopal',
    code: 'NH 44',
    type: 'NH',
    name: 'Nagpur–Bhopal NH 46/44',
    distanceKm: 352,
    intermediatePoints: [
      [21.9006, 77.8965, 658, 'Betul'],
      [22.7519, 77.7289, 310, 'Narmadapuram'],
    ],
  },
  {
    id: 'e-bho-agr-nh44',
    from: 'bhopal',
    to: 'agra',
    code: 'NH 44',
    type: 'NH',
    name: 'Bhopal–Gwalior–Agra NH 44',
    distanceKm: 545,
    intermediatePoints: [
      [24.6462, 77.3113, 474, 'Guna'],
      [25.432, 77.659, 468, 'Shivpuri'],
      [26.2183, 78.1828, 212, 'Gwalior'],
    ],
  },
  {
    id: 'e-hyd-vga-nh65',
    from: 'hyderabad',
    to: 'vijayawada',
    code: 'NH 65',
    type: 'NH',
    name: 'Hyderabad–Vijayawada NH 65',
    distanceKm: 274,
    intermediatePoints: [[17.131, 79.6236, 178, 'Suryapet']],
  },
  {
    id: 'e-che-tir-nh716',
    from: 'chennai',
    to: 'tirupati',
    code: 'NH 716',
    type: 'NH',
    name: 'Chennai–Tirupati NH 716',
    distanceKm: 136,
    intermediatePoints: [[13.177, 79.621, 96, 'Tiruttani']],
  },
  {
    id: 'e-che-vga-nh16',
    from: 'chennai',
    to: 'vijayawada',
    code: 'NH 16',
    type: 'NH',
    name: 'Golden Quadrilateral NH 16',
    distanceKm: 450,
    intermediatePoints: [
      [14.4426, 79.9865, 19, 'Nellore'],
      [15.5057, 80.0499, 10, 'Ongole'],
    ],
  },
  {
    id: 'e-vga-vtz-nh16',
    from: 'vijayawada',
    to: 'visakhapatnam',
    code: 'NH 16',
    type: 'NH',
    name: 'Vijayawada–Vizag NH 16',
    distanceKm: 350,
    intermediatePoints: [
      [17.0005, 81.804, 14, 'Rajahmundry'],
      [17.685, 82.612, 32, 'Anakapalle'],
    ],
  },
  {
    id: 'e-vtz-bbi-nh16',
    from: 'visakhapatnam',
    to: 'bhubaneswar',
    code: 'NH 16',
    type: 'NH',
    name: 'Vizag–Bhubaneswar NH 16',
    distanceKm: 442,
    intermediatePoints: [
      [18.2949, 83.8938, 12, 'Srikakulam'],
      [19.315, 84.7941, 24, 'Berhampur'],
    ],
  },
  {
    id: 'e-bbi-ccu-nh16',
    from: 'bhubaneswar',
    to: 'kolkata',
    code: 'NH 16',
    type: 'NH',
    name: 'Bhubaneswar–Kolkata NH 16',
    distanceKm: 444,
    intermediatePoints: [
      [21.4934, 86.9135, 16, 'Balasore'],
      [22.346, 87.232, 32, 'Kharagpur'],
    ],
  },
  {
    id: 'e-blr-cbe-nh544',
    from: 'bengaluru',
    to: 'coimbatore',
    code: 'NH 544',
    type: 'NH',
    name: 'Bengaluru–Salem–Coimbatore NH 544',
    distanceKm: 364,
    intermediatePoints: [
      [12.5186, 78.2137, 502, 'Krishnagiri'],
      [11.6643, 78.146, 278, 'Salem'],
      [11.341, 77.7172, 183, 'Erode'],
    ],
  },
  {
    id: 'e-cbe-cok-nh544',
    from: 'coimbatore',
    to: 'kochi',
    code: 'NH 544',
    type: 'NH',
    name: 'Coimbatore–Palakkad–Kochi NH 544',
    distanceKm: 192,
    intermediatePoints: [
      [10.7867, 76.6548, 84, 'Palakkad'],
      [10.5276, 76.2144, 18, 'Thrissur'],
    ],
  },
  {
    id: 'e-lko-rdp-nh19',
    from: 'lucknow',
    to: 'durgapur',
    code: 'NH 19',
    type: 'NH',
    name: 'Grand Trunk NH 19',
    distanceKm: 790,
    intermediatePoints: [
      [25.4358, 81.8463, 98, 'Prayagraj'],
      [25.3176, 82.9739, 81, 'Varanasi'],
      [24.7914, 85.0002, 111, 'Gaya'],
      [23.7957, 86.4304, 227, 'Dhanbad'],
    ],
  },
  {
    id: 'e-rdp-ccu-nh19',
    from: 'durgapur',
    to: 'kolkata',
    code: 'NH 19',
    type: 'NH',
    name: 'Durgapur Expressway NH 19',
    distanceKm: 168,
    intermediatePoints: [[23.2324, 87.8615, 32, 'Bardhaman']],
  },

  // State Highways (SH) Network — Scenic Ghats, Heritage Loops & Regional Links
  {
    id: 'e-mys-crg-sh88',
    from: 'mysuru',
    to: 'coorg',
    code: 'SH 88',
    type: 'SH',
    name: 'Mysuru–Coorg State Highway SH 88',
    distanceKm: 120,
    intermediatePoints: [
      [12.3065, 76.2882, 795, 'Hunsur'],
      [12.4562, 75.9588, 862, 'Kushalnagar'],
    ],
  },
  {
    id: 'e-crg-hbx-sh27',
    from: 'coorg',
    to: 'hubballi',
    code: 'SH 27',
    type: 'SH',
    name: 'Malnad Heritage SH 27',
    distanceKm: 398,
    intermediatePoints: [
      [13.0033, 76.1004, 934, 'Hassan'],
      [13.9299, 75.5681, 569, 'Shivamogga'],
    ],
  },
  {
    id: 'e-mys-cbe-sh15',
    from: 'mysuru',
    to: 'ooty',
    code: 'SH 15',
    type: 'SH',
    name: 'Bandipur–Nilgiris SH 15 / NH 181',
    distanceKm: 128,
    intermediatePoints: [
      [11.928, 76.942, 658, 'Chamarajanagar'],
      [11.653, 76.628, 920, 'Gudalur'],
    ],
  },
  {
    id: 'e-cbe-oty-sh15',
    from: 'coimbatore',
    to: 'ooty',
    code: 'SH 15',
    type: 'SH',
    name: 'Mettupalayam–Ooty Ghat SH 15',
    distanceKm: 86,
    intermediatePoints: [
      [11.299, 76.935, 314, 'Mettupalayam'],
      [11.353, 76.7959, 1850, 'Coonoor'],
    ],
  },
  {
    id: 'e-cok-mnr-sh1',
    from: 'kochi',
    to: 'munnar',
    code: 'SH 1',
    type: 'SH',
    name: 'Kochi–Munnar Hill SH 1',
    distanceKm: 127,
    intermediatePoints: [
      [10.0607, 76.635, 42, 'Kothamangalam'],
      [10.036, 76.942, 825, 'Adimali'],
    ],
  },
  {
    id: 'e-mnr-cbe-sh17',
    from: 'munnar',
    to: 'coimbatore',
    code: 'SH 17',
    type: 'SH',
    name: 'Munnar–Udumalpet SH 17',
    distanceKm: 158,
    intermediatePoints: [
      [10.278, 77.152, 1020, 'Marayoor'],
      [10.5881, 77.2478, 368, 'Udumalpet'],
    ],
  },
  {
    id: 'e-pun-mbl-sh72',
    from: 'pune',
    to: 'mahabaleshwar',
    code: 'SH 72',
    type: 'SH',
    name: 'Pune–Wai–Mahabaleshwar SH 72',
    distanceKm: 122,
    intermediatePoints: [[17.951, 73.891, 718, 'Wai']],
  },
  {
    id: 'e-mbl-klh-sh114',
    from: 'mahabaleshwar',
    to: 'kolhapur',
    code: 'SH 114',
    type: 'SH',
    name: 'Mahabaleshwar–Satara–Kolhapur SH 114',
    distanceKm: 184,
    intermediatePoints: [[17.6805, 74.0183, 742, 'Satara']],
  },
  {
    id: 'e-mbl-mum-sh96',
    from: 'mahabaleshwar',
    to: 'mumbai',
    code: 'SH 96',
    type: 'SH',
    name: 'Poladpur–Alibaug Coastal SH 96',
    distanceKm: 235,
    intermediatePoints: [[17.981, 73.471, 62, 'Poladpur']],
  },
  {
    id: 'e-mum-isk-msh2',
    from: 'mumbai',
    to: 'nashik',
    code: 'SH 121',
    type: 'SH',
    name: 'Kasara Ghat MSH 2 / SH 121',
    distanceKm: 166,
    intermediatePoints: [[19.649, 73.474, 586, 'Igatpuri']],
  },
  {
    id: 'e-isk-pun-sh50',
    from: 'nashik',
    to: 'pune',
    code: 'SH 50',
    type: 'SH',
    name: 'Nashik–Pune SH 50',
    distanceKm: 211,
    intermediatePoints: [[19.577, 74.207, 549, 'Sangamner']],
  },
  {
    id: 'e-isk-stv-sh26',
    from: 'nashik',
    to: 'surat',
    code: 'SH 26',
    type: 'SH',
    name: 'Saputara Ghat SH 26',
    distanceKm: 242,
    intermediatePoints: [[20.579, 73.749, 875, 'Saputara']],
  },
  {
    id: 'e-hbx-goa-sh87',
    from: 'hubballi',
    to: 'goa',
    code: 'SH 87',
    type: 'SH',
    name: 'Hubballi–Anmod Ghat SH 87',
    distanceKm: 156,
    intermediatePoints: [[15.421, 74.312, 610, 'Anmod']],
  },
  {
    id: 'e-goa-klh-sh115',
    from: 'goa',
    to: 'kolhapur',
    code: 'SH 115',
    type: 'SH',
    name: 'Amboli Ghat SH 115',
    distanceKm: 224,
    intermediatePoints: [[15.962, 74.003, 690, 'Amboli']],
  },
  {
    id: 'e-hyd-wgc-sh1',
    from: 'hyderabad',
    to: 'warangal',
    code: 'SH 1',
    type: 'SH',
    name: 'Hyderabad–Warangal SH 1',
    distanceKm: 148,
    intermediatePoints: [[17.516, 78.894, 420, 'Bhongir']],
  },
  {
    id: 'e-wgc-vga-sh4',
    from: 'warangal',
    to: 'vijayawada',
    code: 'SH 4',
    type: 'SH',
    name: 'Warangal–Khammam–Vijayawada SH 4',
    distanceKm: 248,
    intermediatePoints: [[17.2473, 80.1514, 107, 'Khammam']],
  },
  {
    id: 'e-pon-cbe-sh68',
    from: 'pondicherry',
    to: 'coimbatore',
    code: 'SH 68',
    type: 'SH',
    name: 'Pondicherry–Salem–CBE SH 68',
    distanceKm: 374,
    intermediatePoints: [
      [11.933, 79.486, 46, 'Viluppuram'],
      [11.6643, 78.146, 278, 'Salem'],
    ],
  },
  {
    id: 'e-tir-blr-sh5',
    from: 'tirupati',
    to: 'bengaluru',
    code: 'SH 5',
    type: 'SH',
    name: 'Tirupati–Chittoor–BLR SH 5',
    distanceKm: 249,
    intermediatePoints: [
      [13.2172, 79.1003, 333, 'Chittoor'],
      [13.136, 78.129, 822, 'Kolar'],
    ],
  },
  {
    id: 'e-jai-udr-sh13',
    from: 'jaipur',
    to: 'udaipur',
    code: 'SH 13',
    type: 'SH',
    name: 'Jaipur–Tonk–Bundi SH 13 Scenic',
    distanceKm: 418,
    intermediatePoints: [
      [26.166, 75.788, 289, 'Tonk'],
      [25.4305, 75.6499, 268, 'Bundi'],
    ],
  },
  {
    id: 'e-amd-ind-sh41',
    from: 'ahmedabad',
    to: 'bhopal',
    code: 'SH 41',
    type: 'SH',
    name: 'Ahmedabad–Indore–Bhopal SH 41',
    distanceKm: 590,
    intermediatePoints: [
      [22.838, 74.256, 285, 'Dahod'],
      [22.7196, 75.8577, 553, 'Indore'],
    ],
  },
  {
    id: 'e-del-jai-sh2',
    from: 'delhi',
    to: 'ajmer',
    code: 'SH 25',
    type: 'SH',
    name: 'Delhi–Alwar–Ajmer SH 25',
    distanceKm: 412,
    intermediatePoints: [
      [27.553, 76.6346, 271, 'Alwar'],
      [26.9124, 75.7873, 430, 'Jaipur'],
    ],
  },
  {
    id: 'e-lko-bho-sh21',
    from: 'lucknow',
    to: 'bhopal',
    code: 'SH 21',
    type: 'SH',
    name: 'Lucknow–Jhansi–Bhopal SH 21',
    distanceKm: 586,
    intermediatePoints: [
      [26.4499, 80.3319, 126, 'Kanpur'],
      [25.4484, 78.5685, 285, 'Jhansi'],
    ],
  },
  {
    id: 'e-nag-vtz-sh9',
    from: 'nagpur',
    to: 'visakhapatnam',
    code: 'SH 9',
    type: 'SH',
    name: 'Nagpur–Raipur–Vizag SH 9',
    distanceKm: 785,
    intermediatePoints: [
      [21.2514, 81.6296, 298, 'Raipur'],
      [19.075, 82.021, 552, 'Jagdalpur'],
    ],
  },
  {
    id: 'e-nag-wgc-sh10',
    from: 'nagpur',
    to: 'warangal',
    code: 'SH 10',
    type: 'SH',
    name: 'Nagpur–Chandrapur–Warangal SH 10',
    distanceKm: 452,
    intermediatePoints: [
      [19.9615, 79.2961, 189, 'Chandrapur'],
      [18.4386, 79.1288, 265, 'Karimnagar'],
    ],
  },
  {
    id: 'e-rdp-bbi-sh3',
    from: 'durgapur',
    to: 'bhubaneswar',
    code: 'SH 3',
    type: 'SH',
    name: 'Durgapur–Bankura–Bhubaneswar SH 3',
    distanceKm: 492,
    intermediatePoints: [
      [23.232, 87.078, 78, 'Bankura'],
      [21.94, 86.72, 42, 'Baripada'],
    ],
  },
];

const OPERATORS = ['Tata Power', 'Zeon', 'ChargeZone', 'Statiq', 'Jio-bp', 'Shell Recharge'];
const AMENITY_SETS: Amenity[][] = [
  ['Food Court', 'Restroom', 'Covered', '24/7', 'Wi-Fi'],
  ['Cafe', 'Restroom', 'Covered', '24/7'],
  ['Cafe', 'Restroom', '24/7'],
  ['Food Court', 'Restroom', 'Covered'],
];

function hashString(str: string): number {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return Math.abs(h);
}

/** Build ordered waypoints for an edge in either forward or reverse direction */
export function getEdgeWaypoints(edge: HighwayEdge, reversed: boolean): RoutePoint[] {
  const fromNode = NODE_MAP[edge.from];
  const toNode = NODE_MAP[edge.to];
  if (!fromNode || !toNode) return [];

  // Reuse exact curated corridor geometry when available
  if (edge.curatedCorridorId) {
    const curated = CORRIDORS.find((c) => c.id === edge.curatedCorridorId);
    if (curated) {
      if (!reversed) return curated.waypoints.map((w) => ({ ...w }));
      const total = curated.distanceKm;
      return [...curated.waypoints].reverse().map((w) => ({
        ...w,
        km: Math.round((total - w.km) * 10) / 10,
      }));
    }
  }

  const rawPoints: { lat: number; lng: number; elevationM: number; label?: string }[] = [
    { lat: fromNode.lat, lng: fromNode.lng, elevationM: fromNode.elevationM, label: fromNode.name },
    ...(edge.intermediatePoints ?? []).map(([lat, lng, elevationM, label]) => ({
      lat,
      lng,
      elevationM,
      label,
    })),
    { lat: toNode.lat, lng: toNode.lng, elevationM: toNode.elevationM, label: toNode.name },
  ];

  const ordered = reversed ? rawPoints.reverse() : rawPoints;
  const totalDist = edge.distanceKm;

  // Approximate cumulative km proportionally by segment chord length
  const chordLens: number[] = [0];
  let totalChord = 0;
  for (let i = 1; i < ordered.length; i++) {
    const dLat = ordered[i].lat - ordered[i - 1].lat;
    const dLng = ordered[i].lng - ordered[i - 1].lng;
    const len = Math.sqrt(dLat * dLat + dLng * dLng);
    totalChord += len;
    chordLens.push(totalChord);
  }

  return ordered.map((pt, i) => ({
    ...pt,
    km: totalChord > 0 ? Math.round((chordLens[i] / totalChord) * totalDist * 10) / 10 : 0,
  }));
}

function interpolateOnWaypoints(waypoints: RoutePoint[], targetKm: number): { lat: number; lng: number } {
  if (waypoints.length === 0) return { lat: 0, lng: 0 };
  if (targetKm <= waypoints[0].km) return { lat: waypoints[0].lat, lng: waypoints[0].lng };
  const last = waypoints[waypoints.length - 1];
  if (targetKm >= last.km) return { lat: last.lat, lng: last.lng };
  for (let i = 0; i < waypoints.length - 1; i++) {
    const a = waypoints[i];
    const b = waypoints[i + 1];
    if (targetKm >= a.km && targetKm <= b.km) {
      const t = (targetKm - a.km) / Math.max(0.001, b.km - a.km);
      return {
        lat: a.lat + (b.lat - a.lat) * t,
        lng: a.lng + (b.lng - a.lng) * t,
      };
    }
  }
  return { lat: last.lat, lng: last.lng };
}

/** Generate realistic stations + backup pair along any NH/SH edge in either direction */
function getEdgeStations(
  edge: HighwayEdge,
  reversed: boolean,
  offsetKm: number,
  corridorId: string
): ChargingStation[] {
  if (edge.curatedCorridorId) {
    const curated = CORRIDORS.find((c) => c.id === edge.curatedCorridorId);
    if (curated) {
      const total = curated.distanceKm;
      return curated.stations.map((st) => ({
        ...st,
        corridorId,
        kmFromOrigin: Math.round((offsetKm + (reversed ? total - st.kmFromOrigin : st.kmFromOrigin)) * 10) / 10,
      }));
    }
  }

  const waypoints = getEdgeWaypoints(edge, reversed);
  const count = Math.max(2, Math.floor(edge.distanceKm / 85));
  const stations: ChargingStation[] = [];
  const seed = hashString(edge.id);

  for (let i = 1; i <= count; i++) {
    const localKm = Math.round((edge.distanceKm * i) / (count + 1));
    const pos = interpolateOnWaypoints(waypoints, localKm);
    const h = hashString(`${edge.id}-${i}`);
    const opPrimary = OPERATORS[h % OPERATORS.length];
    const opBackup = OPERATORS[(h + 2) % OPERATORS.length];
    const isBusySlot = edge.type === 'SH' ? i % 3 === 0 : i % 4 === 0;
    const isOfflineSlot = count >= 4 && i === count - 1 && h % 3 === 0;

    const nearestLabel =
      waypoints.reduce((best, wp) =>
        Math.abs(wp.km - localKm) < Math.abs(best.km - localKm) ? wp : best
      ).label ?? edge.code;

    const primaryId = `${edge.id}-p-${i}`;
    stations.push({
      id: primaryId,
      corridorId,
      name: `${opPrimary} — ${nearestLabel} ${edge.code}`,
      operator: opPrimary,
      city: nearestLabel,
      lat: pos.lat + 0.008 * ((h % 2) ? 1 : -1),
      lng: pos.lng + 0.011 * ((seed % 2) ? 1 : -1),
      kmFromOrigin: offsetKm + localKm,
      detourKm: Math.round((0.8 + (h % 14) / 10) * 10) / 10,
      connectors: ['CCS2'],
      maxKw: edge.type === 'NH' ? ([60, 120, 150, 180][h % 4]) : ([50, 60, 120][h % 3]),
      pricePerKwh: 18 + (h % 6),
      totalStalls: edge.type === 'NH' ? 4 + (h % 5) : 2 + (h % 3),
      availableStalls: isOfflineSlot ? 0 : isBusySlot ? 1 : 2 + (h % 3),
      waitMinutes: isOfflineSlot ? 45 : isBusySlot ? 12 + (h % 8) : 0,
      status: isOfflineSlot ? 'offline' : isBusySlot ? 'busy' : 'healthy',
      reliabilityScore: isOfflineSlot ? 39 : isBusySlot ? 76 + (h % 8) : 89 + (h % 9),
      uptime30d: isOfflineSlot ? 70.5 : isBusySlot ? 91.2 : 95.8 + (h % 4),
      amenities: AMENITY_SETS[h % AMENITY_SETS.length],
      lastVerifiedMinsAgo: 3 + (h % 18),
      notes: isOfflineSlot ? 'Intermittent DC fault reported by highway drivers.' : undefined,
    });

    // Paired nearby compatible backup charger
    const backupKm = Math.min(edge.distanceKm - 4, localKm + 4);
    const bPos = interpolateOnWaypoints(waypoints, backupKm);
    stations.push({
      id: `${edge.id}-b-${i}`,
      corridorId,
      name: `${opBackup} Backup — ${nearestLabel}`,
      operator: opBackup,
      city: nearestLabel,
      lat: bPos.lat - 0.014 * ((h % 2) ? 1 : -1),
      lng: bPos.lng - 0.016 * ((seed % 2) ? 1 : -1),
      kmFromOrigin: offsetKm + backupKm,
      detourKm: Math.round((1.9 + (h % 15) / 10) * 10) / 10,
      connectors: ['CCS2'],
      maxKw: 60,
      pricePerKwh: 19 + (h % 4),
      totalStalls: 4,
      availableStalls: 2 + (h % 2),
      waitMinutes: 0,
      status: 'healthy',
      reliabilityScore: 86 + (h % 8),
      uptime30d: 94.1 + (h % 4),
      amenities: AMENITY_SETS[(h + 1) % AMENITY_SETS.length],
      lastVerifiedMinsAgo: 5 + (h % 15),
    });

    // Add an Ather Grid scooter fast-charge dot on every segment so scooters can roam too!
    if (i === 1 || edge.distanceKm <= 160) {
      const aPos = interpolateOnWaypoints(waypoints, Math.max(12, Math.round(localKm * 0.72)));
      stations.push({
        id: `${edge.id}-a-${i}`,
        corridorId,
        name: `Ather / Type 6 — ${nearestLabel} Point`,
        operator: 'Ather / Multi-LECCS',
        city: nearestLabel,
        lat: aPos.lat + 0.004,
        lng: aPos.lng - 0.005,
        kmFromOrigin: offsetKm + Math.max(12, Math.round(localKm * 0.72)),
        detourKm: 0.9,
        connectors: ['Ather Grid', 'Type 6'],
        maxKw: 12,
        pricePerKwh: 14,
        totalStalls: 2,
        availableStalls: 2,
        waitMinutes: 0,
        status: 'healthy',
        reliabilityScore: 90 + (h % 6),
        uptime30d: 96.1,
        amenities: ['Cafe', 'Covered'],
        lastVerifiedMinsAgo: 9 + (h % 12),
      });
    }
  }

  return stations;
}

/**
 * Dijkstra shortest-path across ALL bidirectional NH & SH edges.
 * Supports preference: 'all' (fastest/shortest), 'nh' (National Highways preferred),
 * or 'sh' (State Highways / scenic routes preferred).
 */
export function buildCorridorBetweenCities(
  originId: string,
  destinationId: string,
  preference: HighwayPreference = 'all'
): Corridor | null {
  if (!NODE_MAP[originId] || !NODE_MAP[destinationId] || originId === destinationId) {
    return null;
  }

  // Adjacency list with both directions enabled
  interface AdjEntry {
    to: string;
    edge: HighwayEdge;
    reversed: boolean;
    weight: number;
  }

  const adj: Record<string, AdjEntry[]> = {};
  for (const node of HIGHWAY_NODES) adj[node.id] = [];

  for (const edge of HIGHWAY_EDGES) {
    let mult = 1;
    if (preference === 'nh' && edge.type === 'SH') mult = 2.8;
    if (preference === 'sh' && edge.type === 'NH') mult = 1.9;
    const weight = edge.distanceKm * mult;

    adj[edge.from].push({ to: edge.to, edge, reversed: false, weight });
    adj[edge.to].push({ to: edge.from, edge, reversed: true, weight });
  }

  const dist: Record<string, number> = {};
  const prev: Record<string, { node: string; edge: HighwayEdge; reversed: boolean } | null> = {};
  const visited = new Set<string>();

  for (const node of HIGHWAY_NODES) {
    dist[node.id] = Infinity;
    prev[node.id] = null;
  }
  dist[originId] = 0;

  while (visited.size < HIGHWAY_NODES.length) {
    let u: string | null = null;
    let best = Infinity;
    for (const node of HIGHWAY_NODES) {
      if (!visited.has(node.id) && dist[node.id] < best) {
        best = dist[node.id];
        u = node.id;
      }
    }
    if (!u || u === destinationId) break;
    visited.add(u);

    for (const entry of adj[u]) {
      if (visited.has(entry.to)) continue;
      const alt = dist[u] + entry.weight;
      if (alt < dist[entry.to]) {
        dist[entry.to] = alt;
        prev[entry.to] = { node: u, edge: entry.edge, reversed: entry.reversed };
      }
    }
  }

  if (dist[destinationId] === Infinity) return null;

  // Reconstruct ordered edge chain
  const chain: { edge: HighwayEdge; reversed: boolean }[] = [];
  let cur: string | null = destinationId;
  while (cur && cur !== originId) {
    const step: { node: string; edge: HighwayEdge; reversed: boolean } | null = prev[cur];
    if (!step) break;
    chain.unshift({ edge: step.edge, reversed: step.reversed });
    cur = step.node;
  }

  if (chain.length === 0) return null;

  const originNode = NODE_MAP[originId];
  const destNode = NODE_MAP[destinationId];
  const corridorId = `route-${originId}-${destinationId}-${preference}`;

  // Stitch waypoints, stations, and highway segment metadata
  const waypoints: RoutePoint[] = [];
  const stations: ChargingStation[] = [];
  const segments: HighwaySegmentInfo[] = [];
  const highwayCodeSet = new Set<string>();
  let hasNH = false;
  let hasSH = false;
  let offsetKm = 0;

  chain.forEach(({ edge, reversed }, idx) => {
    const segWps = getEdgeWaypoints(edge, reversed);
    const shiftedWps = segWps.map((wp) => ({
      ...wp,
      km: Math.round((offsetKm + wp.km) * 10) / 10,
    }));

    if (idx === 0) {
      waypoints.push(...shiftedWps);
    } else {
      waypoints.push(...shiftedWps.slice(1));
    }

    const segStations = getEdgeStations(edge, reversed, offsetKm, corridorId);
    stations.push(...segStations);

    const fromN = NODE_MAP[reversed ? edge.to : edge.from];
    const toN = NODE_MAP[reversed ? edge.from : edge.to];

    segments.push({
      code: edge.code,
      type: edge.type,
      from: fromN.name,
      to: toN.name,
      distanceKm: edge.distanceKm,
      waypoints: shiftedWps,
    });

    highwayCodeSet.add(edge.code);
    if (edge.type === 'NH') hasNH = true;
    if (edge.type === 'SH') hasSH = true;

    offsetKm += edge.distanceKm;
  });

  // Deduplicate stations by id
  const seen = new Set<string>();
  const uniqueStations = stations
    .filter((s) => {
      if (seen.has(s.id)) return false;
      seen.add(s.id);
      return true;
    })
    .sort((a, b) => a.kmFromOrigin - b.kmFromOrigin);

  const highwayCodes = Array.from(highwayCodeSet);
  const highwayType = hasNH && hasSH ? 'MIXED' : hasSH ? 'SH' : 'NH';

  return {
    id: corridorId,
    name: `${originNode.name} → ${destNode.name}`,
    shortName: `${originNode.shortName} → ${destNode.shortName}`,
    origin: originNode.name,
    destination: destNode.name,
    originId,
    destinationId,
    highway: highwayCodes.slice(0, 3).join(' · ') + (highwayCodes.length > 3 ? ` +${highwayCodes.length - 3}` : ''),
    highwayType,
    highwayCodes,
    distanceKm: Math.round(offsetKm),
    avgElevationGainM: destNode.elevationM - originNode.elevationM,
    waypoints,
    stations: uniqueStations,
    segments,
  };
}

export interface PresetCorridorOption {
  id: string;
  label: string;
  originId: string;
  destinationId: string;
  highwayType: 'NH' | 'SH' | 'MIXED';
  code: string;
  distanceLabel: string;
}

export const QUICK_CORRIDORS: PresetCorridorOption[] = [
  { id: 'del-jai', label: 'Delhi ↔ Jaipur', originId: 'delhi', destinationId: 'jaipur', highwayType: 'NH', code: 'NH 48', distanceLabel: '273 km' },
  { id: 'blr-mys', label: 'Bengaluru ↔ Mysuru', originId: 'bengaluru', destinationId: 'mysuru', highwayType: 'NH', code: 'NH 275', distanceLabel: '143 km' },
  { id: 'mum-pun', label: 'Mumbai ↔ Pune', originId: 'mumbai', destinationId: 'pune', highwayType: 'NH', code: 'NH 48', distanceLabel: '148 km' },
  { id: 'che-pon', label: 'Chennai ↔ Pondicherry', originId: 'chennai', destinationId: 'pondicherry', highwayType: 'SH', code: 'SH 49', distanceLabel: '158 km' },
  { id: 'mys-crg', label: 'Mysuru ↔ Coorg', originId: 'mysuru', destinationId: 'coorg', highwayType: 'SH', code: 'SH 88', distanceLabel: '120 km' },
  { id: 'cbe-oty', label: 'Coimbatore ↔ Ooty', originId: 'coimbatore', destinationId: 'ooty', highwayType: 'SH', code: 'SH 15', distanceLabel: '86 km' },
  { id: 'cok-mnr', label: 'Kochi ↔ Munnar', originId: 'kochi', destinationId: 'munnar', highwayType: 'SH', code: 'SH 1', distanceLabel: '127 km' },
  { id: 'pun-mbl', label: 'Pune ↔ Mahabaleshwar', originId: 'pune', destinationId: 'mahabaleshwar', highwayType: 'SH', code: 'SH 72', distanceLabel: '122 km' },
  { id: 'blr-hyd', label: 'Bengaluru ↔ Hyderabad', originId: 'bengaluru', destinationId: 'hyderabad', highwayType: 'NH', code: 'NH 44', distanceLabel: '570 km' },
  { id: 'mum-goa', label: 'Mumbai ↔ Goa', originId: 'mumbai', destinationId: 'goa', highwayType: 'NH', code: 'NH 66', distanceLabel: '585 km' },
  { id: 'del-lko', label: 'Delhi ↔ Lucknow', originId: 'delhi', destinationId: 'lucknow', highwayType: 'NH', code: 'NH 44/19', distanceLabel: '569 km' },
  { id: 'hyd-wgc', label: 'Hyderabad ↔ Warangal', originId: 'hyderabad', destinationId: 'warangal', highwayType: 'SH', code: 'SH 1', distanceLabel: '148 km' },
];
