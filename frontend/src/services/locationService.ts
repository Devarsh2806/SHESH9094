/**
 * SHESH9094 Location & Time Intelligence Service
 * 
 * Detects user's country, timezone, and local time WITHOUT requiring
 * GPS or privacy-invasive permissions. Uses browser Intl API + stored
 * user preferences.
 */

// Full IANA timezone → ISO country code mapping
const TIMEZONE_TO_COUNTRY: Record<string, string> = {
  // India
  'Asia/Kolkata': 'IN', 'Asia/Calcutta': 'IN',
  // USA
  'America/New_York': 'US', 'America/Chicago': 'US', 'America/Denver': 'US',
  'America/Los_Angeles': 'US', 'America/Phoenix': 'US', 'America/Anchorage': 'US',
  'Pacific/Honolulu': 'US',
  // UK
  'Europe/London': 'GB',
  // Australia
  'Australia/Sydney': 'AU', 'Australia/Melbourne': 'AU', 'Australia/Brisbane': 'AU',
  'Australia/Perth': 'AU', 'Australia/Darwin': 'AU', 'Australia/Adelaide': 'AU',
  // Canada
  'America/Toronto': 'CA', 'America/Vancouver': 'CA', 'America/Winnipeg': 'CA',
  'America/Halifax': 'CA', 'America/Edmonton': 'CA',
  // Germany
  'Europe/Berlin': 'DE', 'Europe/Busingen': 'DE',
  // France
  'Europe/Paris': 'FR',
  // Japan
  'Asia/Tokyo': 'JP',
  // China
  'Asia/Shanghai': 'CN', 'Asia/Chongqing': 'CN', 'Asia/Urumqi': 'CN',
  // UAE
  'Asia/Dubai': 'AE',
  // Saudi Arabia
  'Asia/Riyadh': 'SA',
  // Pakistan
  'Asia/Karachi': 'PK',
  // Bangladesh
  'Asia/Dhaka': 'BD',
  // Sri Lanka
  'Asia/Colombo': 'LK',
  // Nepal
  'Asia/Kathmandu': 'NP',
  // Singapore
  'Asia/Singapore': 'SG',
  // New Zealand
  'Pacific/Auckland': 'NZ',
  // South Africa
  'Africa/Johannesburg': 'ZA',
  // Nigeria
  'Africa/Lagos': 'NG',
  // Kenya
  'Africa/Nairobi': 'KE',
  // Egypt
  'Africa/Cairo': 'EG',
  // Brazil
  'America/Sao_Paulo': 'BR', 'America/Manaus': 'BR', 'America/Belem': 'BR',
  // Russia
  'Europe/Moscow': 'RU', 'Asia/Yekaterinburg': 'RU', 'Asia/Novosibirsk': 'RU',
  // South Korea
  'Asia/Seoul': 'KR',
  // Indonesia
  'Asia/Jakarta': 'ID', 'Asia/Makassar': 'ID', 'Asia/Jayapura': 'ID',
  // Malaysia
  'Asia/Kuala_Lumpur': 'MY',
  // Philippines
  'Asia/Manila': 'PH',
  // Thailand
  'Asia/Bangkok': 'TH',
  // Vietnam
  'Asia/Ho_Chi_Minh': 'VN', 'Asia/Hanoi': 'VN',
  // Turkey
  'Europe/Istanbul': 'TR',
  // Israel
  'Asia/Jerusalem': 'IL',
  // Iran
  'Asia/Tehran': 'IR',
  // Argentina
  'America/Argentina/Buenos_Aires': 'AR',
  // Mexico
  'America/Mexico_City': 'MX', 'America/Monterrey': 'MX',
  // Colombia
  'America/Bogota': 'CO',
  // Spain
  'Europe/Madrid': 'ES',
  // Italy
  'Europe/Rome': 'IT',
  // Netherlands
  'Europe/Amsterdam': 'NL',
  // Switzerland
  'Europe/Zurich': 'CH',
  // Sweden
  'Europe/Stockholm': 'SE',
  // Norway
  'Europe/Oslo': 'NO',
  // Denmark
  'Europe/Copenhagen': 'DK',
  // Finland
  'Europe/Helsinki': 'FI',
  // Poland
  'Europe/Warsaw': 'PL',
  // Czech
  'Europe/Prague': 'CZ',
  // Greece
  'Europe/Athens': 'GR',
  // Portugal
  'Europe/Lisbon': 'PT',
  // Romania
  'Europe/Bucharest': 'RO',
  // Ukraine
  'Europe/Kiev': 'UA',
  // Myanmar
  'Asia/Rangoon': 'MM', 'Asia/Yangon': 'MM',
  // Cambodia
  'Asia/Phnom_Penh': 'KH',
  // Morocco
  'Africa/Casablanca': 'MA',
  // Ethiopia
  'Africa/Addis_Ababa': 'ET',
  // Ghana
  'Africa/Accra': 'GH',
  // Tanzania
  'Africa/Dar_es_Salaam': 'TZ',
  // Uganda
  'Africa/Kampala': 'UG',
};

export interface LocationInfo {
  countryCode: string;       // e.g. 'IN'
  timezone: string;          // e.g. 'Asia/Kolkata'
  localTime: Date;           // exact current time in user's zone
  utcOffset: string;         // e.g. 'UTC+05:30'
  isKnown: boolean;          // true if we could detect country from TZ
  dateString: string;        // formatted date for display
  timeString: string;        // formatted time for display
  greeting: string;          // Morning / Afternoon / Evening / Night
}

/** Get current user location info purely from browser APIs — no GPS needed */
export function getLocationInfo(storedCountryCode?: string): LocationInfo {
  const now = new Date();

  // 1. Get browser timezone
  const timezone = Intl.DateTimeFormat().resolvedOptions().timeZone;

  // 2. Map timezone → country (or use stored preference from onboarding)
  const detectedCountry = TIMEZONE_TO_COUNTRY[timezone] || null;
  const countryCode = storedCountryCode || detectedCountry || 'IN';
  const isKnown = !!(storedCountryCode || detectedCountry);

  // 3. UTC offset
  const offsetMin = -now.getTimezoneOffset();
  const offsetHours = Math.floor(Math.abs(offsetMin) / 60);
  const offsetMins = Math.abs(offsetMin) % 60;
  const utcOffset = `UTC${offsetMin >= 0 ? '+' : '-'}${String(offsetHours).padStart(2, '0')}:${String(offsetMins).padStart(2, '0')}`;

  // 4. Real local time (browser already returns this in getHours())
  const hour = now.getHours();
  const greeting = hour < 5 ? 'Good Night' : hour < 12 ? 'Good Morning' : hour < 17 ? 'Good Afternoon' : hour < 21 ? 'Good Evening' : 'Good Night';

  const dateString = now.toLocaleDateString('en-IN', {
    weekday: 'long', day: 'numeric', month: 'long', year: 'numeric'
  });
  const timeString = now.toLocaleTimeString('en-IN', {
    hour: '2-digit', minute: '2-digit', hour12: true
  });

  return { countryCode, timezone, localTime: now, utcOffset, isKnown, dateString, timeString, greeting };
}

/** Returns the current year (real, from system clock) */
export const CURRENT_YEAR = new Date().getFullYear();

/** Returns the current month (1-12, from system clock) */
export const CURRENT_MONTH = new Date().getMonth() + 1;

/** Returns the current day (1-31, from system clock) */
export const CURRENT_DAY = new Date().getDate();

/** Classify an event status from its real calendar dates (month/year only) */
export function classifyEventStatus(
  startMonth: number, startYear: number,
  endMonth: number,   endYear: number
): 'live' | 'upcoming' | 'completed' {
  const isAfterEnd = (CURRENT_YEAR > endYear) || (CURRENT_YEAR === endYear && CURRENT_MONTH > endMonth);
  if (isAfterEnd) return 'completed';
  const hasStarted = (CURRENT_YEAR > startYear) || (CURRENT_YEAR === startYear && CURRENT_MONTH >= startMonth);
  if (hasStarted) return 'live';
  return 'upcoming';
}

/** Format a month-year range as human-readable string */
export function formatEventDate(startMonth: number, startYear: number, endMonth?: number, endYear?: number): string {
  const MONTHS = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
  if (!endMonth || !endYear || (endMonth === startMonth && endYear === startYear)) {
    return `${MONTHS[startMonth-1]} ${startYear}`;
  }
  if (endYear === startYear) {
    return `${MONTHS[startMonth-1]}–${MONTHS[endMonth-1]} ${startYear}`;
  }
  return `${MONTHS[startMonth-1]} ${startYear} – ${MONTHS[endMonth-1]} ${endYear}`;
}
