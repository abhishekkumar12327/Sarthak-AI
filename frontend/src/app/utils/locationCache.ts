// Shared GPS location cache — fetched once, reused everywhere.
// Prevents multiple GPS prompts across SchemeCard, GuidanceCard, MapComponent.

export type LocationResult = { lat: number; lng: number };

let cachedLocation: LocationResult | null = null;
let locationPromise: Promise<LocationResult | null> | null = null;

// Returns cached GPS or requests it once. All callers share the same promise.
export function getSharedLocation(): Promise<LocationResult | null> {
  if (cachedLocation) return Promise.resolve(cachedLocation);

  if (!locationPromise) {
    locationPromise = new Promise((resolve) => {
      if (!navigator.geolocation) {
        resolve(null);
        return;
      }
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          cachedLocation = { lat: pos.coords.latitude, lng: pos.coords.longitude };
          resolve(cachedLocation);
        },
        () => {
          // Let the user retry after enabling GPS or granting permission.
          locationPromise = null;
          resolve(null);
        },
        { enableHighAccuracy: true, timeout: 15000, maximumAge: 60000 }
      );
    });
  }

  return locationPromise;
}

// Get cached location synchronously (null if not yet fetched)
export function getCachedLocation(): LocationResult | null {
  return cachedLocation;
}

// Simple in-memory cache for resolved Overpass API results (for instant sync returns)
const officeCache = new Map<string, any[]>();

export function getCachedOffices(key: string): any[] | undefined {
  return officeCache.get(key);
}

export function setCachedOffices(key: string, offices: any[]): void {
  officeCache.set(key, offices);
}

// In-memory cache for Overpass API Promises to prevent "cache stampede"
// If 10 cards ask for the same offices at once, they all share the same Promise
const officePromiseCache = new Map<string, Promise<any[]>>();

export function getCachedOfficePromise(key: string): Promise<any[]> | undefined {
  return officePromiseCache.get(key);
}

export function setCachedOfficePromise(key: string, promise: Promise<any[]>): void {
  officePromiseCache.set(key, promise);
}

// Concurrency-limited queue for Overpass API requests
// Overpass can handle 2 concurrent requests but chokes on 6+
const MAX_CONCURRENT = 2;
let activeCount = 0;
const waitingQueue: Array<() => void> = [];

async function acquireSlot(): Promise<void> {
  if (activeCount < MAX_CONCURRENT) {
    activeCount++;
    return;
  }
  // Wait for a slot to open up
  return new Promise<void>((resolve) => {
    waitingQueue.push(() => {
      activeCount++;
      resolve();
    });
  });
}

function releaseSlot(): void {
  activeCount--;
  // Wake up next waiting request if any
  if (waitingQueue.length > 0) {
    const next = waitingQueue.shift()!;
    next();
  }
}

// Run an Overpass fetch with concurrency limiting (max 2 at a time)
export async function queueOverpassRequest<T>(fn: () => Promise<T>): Promise<T> {
  await acquireSlot();
  try {
    return await fn();
  } finally {
    releaseSlot();
  }
}
