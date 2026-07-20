import type { Office } from '../services/api';
import { queueOverpassRequest } from './locationCache';

type Coordinates = { lat: number; lng: number };

// Using multiple Overpass mirrors so if one is down/slow we fail over
const OVERPASS_ENDPOINTS = [
  'https://overpass-api.de/api/interpreter',
  'https://overpass.kumi.systems/api/interpreter',
];

const MAX_RESULTS = 5;
const SEARCH_RADIUS_M = 50_000; // 50 km hard cap
const REQUEST_TIMEOUT_MS = 12_000; // bail after 12s, don't hang forever

// ── Haversine distance ──────────────────────────────────────────────
function haversineKm(a: Coordinates, b: Coordinates): number {
  const R = 6371;
  const dLat = ((b.lat - a.lat) * Math.PI) / 180;
  const dLng = ((b.lng - a.lng) * Math.PI) / 180;
  const x =
    Math.sin(dLat / 2) ** 2 +
    Math.cos((a.lat * Math.PI) / 180) *
      Math.cos((b.lat * Math.PI) / 180) *
      Math.sin(dLng / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(x), Math.sqrt(1 - x));
}

// ── Map description text → proper OSM tags ──────────────────────────
// Only uses indexed amenity/office keys — never regex name scans.
// Overpass handles these in milliseconds because they hit B-tree indexes.
function tagsForDescription(desc: string): string[] {
  const d = desc.toLowerCase();
  const tags: string[] = [];

  // banks
  if (d.includes('bank') || d.includes('nabard') || d.includes('cooperative')) {
    tags.push('nwr["amenity"="bank"]');
  }

  // post offices / aadhaar seva kendras
  if (d.includes('post office') || d.includes('aadhaar') || d.includes('aadhar') || d.includes('seva kendra')) {
    tags.push('nwr["amenity"="post_office"]');
  }

  // CSC / jan seva / common service
  if (d.includes('csc') || d.includes('common service') || d.includes('jan seva') || d.includes('jan suvidha')) {
    tags.push('nwr["amenity"="community_centre"]');
    tags.push('nwr["shop"="computer"]');
  }

  // photo studios
  if (d.includes('photo') || d.includes('studio')) {
    tags.push('nwr["shop"="photo"]');
  }

  // markets / mandis
  if (d.includes('mandi') || d.includes('apmc') || d.includes('market')) {
    tags.push('nwr["amenity"="marketplace"]');
  }

  // agriculture offices / krishi bhawan
  if (d.includes('agriculture') || d.includes('krishi') || d.includes('horticulture')) {
    tags.push('nwr["office"="government"]["government"="agriculture"]');
    tags.push('nwr["office"="government"]');
  }

  // generic government / tehsil / block / district / panchayat
  if (
    d.includes('government') || d.includes('tehsil') || d.includes('block') ||
    d.includes('district') || d.includes('collector') || d.includes('taluk') ||
    d.includes('panchayat') || d.includes('department') || d.includes('sdm') ||
    d.includes('office') || d.includes('nodal')
  ) {
    tags.push('nwr["office"="government"]');
    tags.push('nwr["amenity"="townhall"]');
  }

  // if nothing matched (unusual description), fall back to broad government search
  if (tags.length === 0) {
    tags.push('nwr["office"="government"]');
    tags.push('nwr["amenity"="townhall"]');
    tags.push('nwr["amenity"="community_centre"]');
    tags.push('nwr["amenity"="bank"]');
  }

  return [...new Set(tags)];
}

// ── Label each result with a human-friendly type ────────────────────
function labelType(tags: Record<string, string>): string {
  if (tags.amenity === 'bank') return 'Bank';
  if (tags.amenity === 'post_office') return 'Post Office';
  if (tags.amenity === 'marketplace') return 'Market / Mandi';
  if (tags.amenity === 'community_centre' || tags.shop === 'computer') return 'CSC';
  if (tags.shop === 'photo') return 'Photo Studio';
  if (tags.office === 'government' && tags.government === 'agriculture') return 'Agriculture Office';
  if (tags.amenity === 'townhall' || tags.office === 'government') return 'Government Office';
  return 'Office';
}

// ── Parse raw Overpass elements into our Office[] shape ──────────────
function parseElements(elements: any[], user: Coordinates): Office[] {
  const seen = new Set<string>();

  return elements
    .map((el) => {
      const lat = el.lat ?? el.center?.lat;
      const lng = el.lon ?? el.center?.lon;
      if (!Number.isFinite(lat) || !Number.isFinite(lng)) return null;

      const id = `${el.type}/${el.id}`;
      if (seen.has(id)) return null;
      seen.add(id);

      const t = el.tags ?? {};
      const addr = [t['addr:housenumber'], t['addr:street'], t['addr:suburb'], t['addr:city'] || t['addr:village']]
        .filter(Boolean)
        .join(', ');

      return {
        lat,
        lng,
        name: t.name?.trim() || `Unnamed ${labelType(t)}`,
        type: labelType(t),
        address: addr || 'Address not mapped in OpenStreetMap',
        osmUrl: `https://www.openstreetmap.org/${id}`,
        _dist: haversineKm(user, { lat, lng }),
      };
    })
    .filter((o): o is Office & { _dist: number } => o !== null)
    .sort((a, b) => a._dist - b._dist)
    .slice(0, MAX_RESULTS)
    .map(({ _dist, ...office }) => office);
}

// ── Hit Overpass with a hard timeout so we never hang ────────────────
async function queryOverpass(query: string): Promise<any[] | null> {
  for (const endpoint of OVERPASS_ENDPOINTS) {
    try {
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);

      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body: `data=${encodeURIComponent(query)}`,
        signal: controller.signal,
      });
      clearTimeout(timer);

      if (!res.ok) continue;
      const json = await res.json();
      if (Array.isArray(json.elements)) return json.elements;
    } catch {
      // timeout or network error — try next mirror
    }
  }
  return null;
}

// ── Public API: find nearest offices for a given description ────────
// Does ONE query at 50 km. If that returns nothing, does a broad
// fallback for any government office. No expanding loop, no regex.
export async function fetchNearbyOffices(
  officeDescription: string,
  userLocation: Coordinates,
): Promise<Office[]> {
  const { lat, lng } = userLocation;
  const tags = tagsForDescription(officeDescription);

  // single query, 50 km radius — indexed tags so it's fast
  const query = [
    '[out:json][timeout:15];',
    '(',
    ...tags.map((tag) => `${tag}(around:${SEARCH_RADIUS_M},${lat},${lng});`),
    ');',
    'out center;',
  ].join('');

  const elements = await queueOverpassRequest(() => queryOverpass(query));
  if (elements && elements.length > 0) {
    const offices = parseElements(elements, userLocation);
    if (offices.length > 0) return offices;
  }

  // fallback: if the specific tags returned nothing, grab any nearby govt office
  const fallback = [
    '[out:json][timeout:15];',
    '(',
    `nwr["office"="government"](around:${SEARCH_RADIUS_M},${lat},${lng});`,
    `nwr["amenity"="townhall"](around:${SEARCH_RADIUS_M},${lat},${lng});`,
    `nwr["amenity"="community_centre"](around:${SEARCH_RADIUS_M},${lat},${lng});`,
    `nwr["amenity"="bank"](around:${SEARCH_RADIUS_M},${lat},${lng});`,
    ');',
    'out center;',
  ].join('');

  const fbElements = await queueOverpassRequest(() => queryOverpass(fallback));
  if (fbElements && fbElements.length > 0) {
    return parseElements(fbElements, userLocation);
  }

  return [];
}
