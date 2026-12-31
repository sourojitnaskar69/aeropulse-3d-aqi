import { IMPORTANT_PLACES } from './localVibes.js';

/**
 * Rich multi-tier geographic labels projected onto the real 3D relief Earth:
 *  - Tier 1 (priority 100): Active city / user pin
 *  - Tier 2 (priority 85): Continents & Oceans (always recognizable from orbit!)
 *  - Tier 3 (priority 70): Major Indian & Global metros (clickable pins!)
 *  - Tier 4 (priority 48): Regional cities & iconic mountain ranges (revealed as you zoom in!)
 */
export const CONTINENT_LABELS = [
  { id: 'c-asia', name: 'ASIA', latitude: 44, longitude: 94, kind: 'continent', priority: 62 },
  { id: 'c-india', name: 'INDIA', latitude: 21.5, longitude: 79.0, kind: 'country', priority: 84 },
  { id: 'c-europe', name: 'EUROPE', latitude: 52, longitude: 15, kind: 'continent', priority: 60 },
  { id: 'c-africa', name: 'AFRICA', latitude: 6, longitude: 21, kind: 'continent', priority: 60 },
  { id: 'c-na', name: 'NORTH AMERICA', latitude: 45, longitude: -101, kind: 'continent', priority: 58 },
  { id: 'c-sa', name: 'SOUTH AMERICA', latitude: -15, longitude: -59, kind: 'continent', priority: 58 },
  { id: 'c-au', name: 'AUSTRALIA', latitude: -25, longitude: 134, kind: 'continent', priority: 60 },
  { id: 'o-indian', name: 'Indian Ocean', latitude: -14, longitude: 76, kind: 'ocean', priority: 44 },
  { id: 'o-pacific', name: 'Pacific Ocean', latitude: 8, longitude: -150, kind: 'ocean', priority: 42 },
  { id: 'o-atlantic', name: 'Atlantic Ocean', latitude: 22, longitude: -38, kind: 'ocean', priority: 42 },
  { id: 'm-himalayas', name: '▲ Himalayas', latitude: 29.8, longitude: 85.0, kind: 'mountain', priority: 77 },
  { id: 'm-andes', name: '▲ Andes', latitude: -22, longitude: -68, kind: 'mountain', priority: 46 },
  { id: 'm-alps', name: '▲ Alps', latitude: 46.5, longitude: 10.0, kind: 'mountain', priority: 46 },
  { id: 'm-rockies', name: '▲ Rockies', latitude: 41, longitude: -108, kind: 'mountain', priority: 45 },
];

export const EXTRA_GLOBE_CITIES = [
  { id: 'ahmedabad-in', name: 'Ahmedabad', region: 'Gujarat', country: 'India', countryCode: 'IN', latitude: 23.0225, longitude: 72.5714, priority: 56 },
  { id: 'pune-in', name: 'Pune', region: 'Maharashtra', country: 'India', countryCode: 'IN', latitude: 18.5204, longitude: 73.8567, priority: 52 },
  { id: 'varanasi-in', name: 'Varanasi', region: 'Uttar Pradesh', country: 'India', countryCode: 'IN', latitude: 25.3176, longitude: 82.9739, priority: 50 },
  { id: 'guwahati-in', name: 'Guwahati', region: 'Assam', country: 'India', countryCode: 'IN', latitude: 26.1445, longitude: 91.7362, priority: 54 },
  { id: 'patna-in', name: 'Patna', region: 'Bihar', country: 'India', countryCode: 'IN', latitude: 25.5941, longitude: 85.1376, priority: 48 },
  { id: 'srinagar-in', name: 'Srinagar', region: 'Jammu & Kashmir', country: 'India', countryCode: 'IN', latitude: 34.0837, longitude: 74.7973, priority: 55 },
  { id: 'lucknow-in', name: 'Lucknow', region: 'Uttar Pradesh', country: 'India', countryCode: 'IN', latitude: 26.8467, longitude: 80.9462, priority: 50 },
  { id: 'bhubaneswar-in', name: 'Bhubaneswar', region: 'Odisha', country: 'India', countryCode: 'IN', latitude: 20.2961, longitude: 85.8245, priority: 49 },
  { id: 'dhaka-bd', name: 'Dhaka', region: 'Dhaka', country: 'Bangladesh', countryCode: 'BD', latitude: 23.8103, longitude: 90.4125, priority: 58 },
  { id: 'kathmandu-np', name: 'Kathmandu', region: 'Bagmati', country: 'Nepal', countryCode: 'NP', latitude: 27.7172, longitude: 85.324, priority: 57 },
  { id: 'colombo-lk', name: 'Colombo', region: 'Western', country: 'Sri Lanka', countryCode: 'LK', latitude: 6.9271, longitude: 79.8612, priority: 54 },
  { id: 'beijing-cn', name: 'Beijing', region: 'Beijing', country: 'China', countryCode: 'CN', latitude: 39.9042, longitude: 116.4074, priority: 72 },
  { id: 'shanghai-cn', name: 'Shanghai', region: 'Shanghai', country: 'China', countryCode: 'CN', latitude: 31.2304, longitude: 121.4737, priority: 66 },
  { id: 'seoul-kr', name: 'Seoul', region: 'Seoul', country: 'South Korea', countryCode: 'KR', latitude: 37.5665, longitude: 126.978, priority: 64 },
  { id: 'bangkok-th', name: 'Bangkok', region: 'Bangkok', country: 'Thailand', countryCode: 'TH', latitude: 13.7563, longitude: 100.5018, priority: 64 },
  { id: 'cairo-eg', name: 'Cairo', region: 'Cairo', country: 'Egypt', countryCode: 'EG', latitude: 30.0444, longitude: 31.2357, priority: 68 },
  { id: 'nairobi-ke', name: 'Nairobi', region: 'Nairobi', country: 'Kenya', countryCode: 'KE', latitude: -1.2921, longitude: 36.8219, priority: 60 },
  { id: 'capetown-za', name: 'Cape Town', region: 'Western Cape', country: 'South Africa', countryCode: 'ZA', latitude: -33.9249, longitude: 18.4241, priority: 60 },
  { id: 'rio-br', name: 'Rio de Janeiro', region: 'Rio', country: 'Brazil', countryCode: 'BR', latitude: -22.9068, longitude: -43.1729, priority: 66 },
  { id: 'losangeles-us', name: 'Los Angeles', region: 'California', country: 'United States', countryCode: 'US', latitude: 34.0522, longitude: -118.2437, priority: 68 },
  { id: 'moscow-ru', name: 'Moscow', region: 'Moscow', country: 'Russia', countryCode: 'RU', latitude: 55.7558, longitude: 37.6173, priority: 66 },
  { id: 'berlin-de', name: 'Berlin', region: 'Berlin', country: 'Germany', countryCode: 'DE', latitude: 52.52, longitude: 13.405, priority: 64 },
  { id: 'toronto-ca', name: 'Toronto', region: 'Ontario', country: 'Canada', countryCode: 'CA', latitude: 43.6532, longitude: -79.3832, priority: 62 },
  { id: 'jakarta-id', name: 'Jakarta', region: 'Jakarta', country: 'Indonesia', countryCode: 'ID', latitude: -6.2088, longitude: 106.8456, priority: 64 },
];

export const GLOBE_CITIES = [
  ...IMPORTANT_PLACES.map((p, idx) => ({
    ...p,
    kind: 'city',
    priority: idx < 4 ? 80 : 72,
  })),
  ...EXTRA_GLOBE_CITIES.map((c) => ({
    ...c,
    kind: 'city',
  })),
];
