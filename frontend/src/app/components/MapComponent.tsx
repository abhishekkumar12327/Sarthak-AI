import { memo, useEffect, useMemo, useState, useRef, Component, type ReactNode } from 'react';
import 'leaflet/dist/leaflet.css';
import { MapContainer, TileLayer, Polyline, CircleMarker, Popup, useMap } from 'react-leaflet';
import type { Office } from '../services/api';
import { TRANSLATIONS } from '../utils/constants';
import { t, type Language } from '../utils/helpers';
import { getSharedLocation, getCachedLocation } from '../utils/locationCache';

interface MapComponentProps {
  offices: Office[];
  lang: Language;
}

// Calculate distance between two coords
function haversineKm(lat1: number, lng1: number, lat2: number, lng2: number): number {
  const R = 6371;
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLng = ((lng2 - lng1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLng / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

// Office icons and labels
const CENTER_ICONS: Record<string, { emoji: string; label: { en: string; hi: string } }> = {
  Tehsil: { emoji: '🏛️', label: { en: 'Tehsil Office', hi: 'तहसील कार्यालय' } },
  CSC: { emoji: '💻', label: { en: 'CSC Centre', hi: 'CSC केंद्र' } },
  Block: { emoji: '🏢', label: { en: 'Block Office', hi: 'ब्लॉक कार्यालय' } },
  Bank: { emoji: '🏦', label: { en: 'Bank Branch', hi: 'बैंक शाखा' } },
  'Post Office': { emoji: '📮', label: { en: 'Post Office', hi: 'डाक घर' } },
  'Agriculture Office': { emoji: '🌱', label: { en: 'Agriculture Office', hi: 'कृषि कार्यालय' } },
  'Gram Panchayat': { emoji: '🏘️', label: { en: 'Gram Panchayat', hi: 'ग्राम पंचायत' } },
};

// Fetch actual road route from OSRM (free, no API key)
async function fetchOsrmRoute(
  from: { lat: number; lng: number },
  to: { lat: number; lng: number }
): Promise<{ distKm: number; durationMin: number; geometry: [number, number][] } | null> {
  try {
    const url = `https://router.project-osrm.org/route/v1/driving/${from.lng},${from.lat};${to.lng},${to.lat}?overview=full&geometries=geojson`;
    const res = await fetch(url);
    if (!res.ok) return null;
    const data = await res.json();
    if (!data.routes || data.routes.length === 0) return null;

    const route = data.routes[0];
    // OSRM returns [lng, lat] — flip to [lat, lng] for Leaflet
    const geometry: [number, number][] = route.geometry.coordinates.map(
      (c: [number, number]) => [c[1], c[0]] as [number, number]
    );

    return {
      distKm: route.distance / 1000,
      durationMin: Math.round(route.duration / 60),
      geometry,
    };
  } catch {
    return null;
  }
}

// Fetch road distances from farmer to ALL offices in one API call
async function fetchOsrmDistances(
  from: { lat: number; lng: number },
  offices: Array<{ lat: number; lng: number }>
): Promise<{ distKm: number | null; durationMin: number | null }[] | null> {
  if (offices.length === 0) return [];
  try {
    // Build coords: farmer first, then all offices
    const coords = [`${from.lng},${from.lat}`, ...offices.map(o => `${o.lng},${o.lat}`)].join(';');
    const url = `https://router.project-osrm.org/table/v1/driving/${coords}?sources=0&annotations=distance,duration`;
    const res = await fetch(url);
    if (!res.ok) return null;
    const data = await res.json();
    if (data.code !== 'Ok') return null;

    // distances[0] = array of distances from farmer to each destination
    // durations[0] = array of durations from farmer to each destination
    const distances: Array<number | null> = data.distances[0];
    const durations: Array<number | null> = data.durations[0];

    // Skip index 0 (farmer to farmer = 0), return rest
    return offices.map((_, i) => {
      const distance = distances[i + 1];
      const duration = durations[i + 1];
      return {
        distKm: typeof distance === 'number' ? distance / 1000 : null,
        durationMin: typeof duration === 'number' ? Math.round(duration / 60) : null,
      };
    });
  } catch {
    return null;
  }
}

// Catch map rendering errors
class MapErrorBoundary extends Component<
  { children: ReactNode; fallback: ReactNode },
  { hasError: boolean }
> {
  state = { hasError: false };
  static getDerivedStateFromError() {
    return { hasError: true };
  }
  render() {
    if (this.state.hasError) return this.props.fallback;
    return this.props.children;
  }
}

// Map component loaded statically to prevent import issues
function MapUpdater({ offices, farmerPos, selectedOffice }: any) {
  const map = useMap();
  useEffect(() => {
    if (selectedOffice !== null && offices && offices.length > 0) {
      const office = offices.find((o: any) => o.idx === selectedOffice);
      if (office) {
        map.setView([office.lat, office.lng], 15, { animate: true });
        return;
      }
    }
    
    const points: [number, number][] = (offices || []).map((o: any) => [o.lat, o.lng]);
    if (farmerPos) {
      points.push([farmerPos.lat, farmerPos.lng]);
    }
    
    if (points.length > 0) {
      try {
        if (points.length === 1) {
          map.setView(points[0], 14, { animate: true });
        } else {
          map.fitBounds(points, { padding: [40, 40], maxZoom: 14 });
        }
      } catch (e) {
        console.error('Fit bounds error:', e);
      }
    }
  }, [map, offices, farmerPos, selectedOffice]);
  
  return null;
}

function LeafletMap({
  offices,
  farmerPos,
  selectedOffice,
  onSelectOffice,
  routeGeometry,
}: {
  offices: Array<{
    lat: number;
    lng: number;
    name: string;
    type: string;
    idx: number;
    distKm: number | null;
    distanceSource: 'road' | 'straight';
    typeInfo: { emoji: string; label: { en: string; hi: string } };
    address?: string;
    osmUrl?: string;
  }>;
  farmerPos: { lat: number; lng: number };
  selectedOffice: number | null;
  onSelectOffice: (idx: number | null) => void;
  routeGeometry: [number, number][] | null;
}) {
  const centerLat = farmerPos.lat;
  const centerLng = farmerPos.lng;

  // Get office for routing
  let targetOffice = null;
  if (offices.length > 0) {
    if (selectedOffice !== null) {
      targetOffice = offices.find(o => o.idx === selectedOffice) || offices[0];
    } else {
      // Find nearest office
      targetOffice = [...offices].sort((a, b) => {
        const distA = haversineKm(farmerPos.lat, farmerPos.lng, a.lat, a.lng);
        const distB = haversineKm(farmerPos.lat, farmerPos.lng, b.lat, b.lng);
        return distA - distB;
      })[0];
    }
  }

  // Prepare map layers
  const layers: React.ReactNode[] = [];

  // OSM map tiles
  layers.push(
    <TileLayer
      key="tiles"
      attribution='&copy; OpenStreetMap contributors'
      url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
    />
  );

  // Road route line (actual road path from OSRM)
  if (routeGeometry && routeGeometry.length > 1) {
    layers.push(
      <Polyline
        key="road-route"
        positions={routeGeometry}
        pathOptions={{ color: '#2563eb', weight: 5, opacity: 0.85, dashArray: undefined }}
      />
    );
  }

  // User location marker
  if (farmerPos) {
    layers.push(
      <CircleMarker
        key="farmer"
        center={[farmerPos.lat, farmerPos.lng] as [number, number]}
        radius={10}
        pathOptions={{ color: '#ea580c', fillColor: '#f97316', fillOpacity: 1, weight: 3 }}
      >
        <Popup>
          <div><b>📍 Your Location</b><br/><small>{farmerPos.lat.toFixed(4)}, {farmerPos.lng.toFixed(4)}</small></div>
        </Popup>
      </CircleMarker>
    );
  }

  // Office location pins
  offices.forEach((office) => {
    const isSelected = selectedOffice === office.idx;
    layers.push(
      <CircleMarker
        key={`office-${office.idx}`}
        center={[office.lat, office.lng] as [number, number]}
        radius={isSelected ? 12 : 9}
        pathOptions={{
          color: isSelected ? '#1e40af' : '#b91c1c',
          fillColor: isSelected ? '#3b82f6' : '#ef4444',
          fillOpacity: 0.9,
          weight: isSelected ? 4 : 2,
        }}
        eventHandlers={{
          click: () => onSelectOffice(selectedOffice === office.idx ? null : office.idx),
        }}
      >
        <Popup>
          <div>
            <b>{office.typeInfo.emoji} {office.name}</b>
            {office.address && <><br/><small>{office.address}</small></>}
            {office.distKm !== null && <><br/><b style={{color:'#16a34a'}}>{office.distKm.toFixed(1)} km {office.distanceSource === 'road' ? '(road)' : '(straight line)'}</b></>}
            {office.osmUrl && <><br/><a href={office.osmUrl} target="_blank" rel="noreferrer">View OSM source</a></>}
          </div>
        </Popup>
      </CircleMarker>
    );
  });

  return (
    <div className="h-80 w-full relative z-0">
      <MapContainer
        center={[centerLat, centerLng] as [number, number]}
        zoom={14}
        style={{ height: '100%', width: '100%', background: '#f8fafc' }}
        zoomControl={false}
      >
        <MapUpdater offices={offices} farmerPos={farmerPos} selectedOffice={selectedOffice} />
        {layers}
      </MapContainer>
    </div>
  );
}



// Main map view for finding centers
function MapComponent({ offices, lang }: MapComponentProps) {
  const [farmerPos, setFarmerPos] = useState<{ lat: number; lng: number } | null>(getCachedLocation());
  const [selectedOffice, setSelectedOffice] = useState<number | null>(null);
  const [routeGeometry, setRouteGeometry] = useState<[number, number][] | null>(null);
  const [roadStats, setRoadStats] = useState<{ distKm: number; durationMin: number } | null>(null);
  const [roadDistances, setRoadDistances] = useState<{ distKm: number | null; durationMin: number | null }[] | null>(null);
  const [locationUnavailable, setLocationUnavailable] = useState(false);
  const routeFetchRef = useRef<string>(''); // track which route we're fetching
  const tableFetchRef = useRef<string>(''); // track table fetch

  // Get user's location from shared cache (instant if already fetched)
  useEffect(() => {
    if (farmerPos) return; // already have it from cache init
    getSharedLocation().then((loc) => {
      if (loc) setFarmerPos(loc);
      else setLocationUnavailable(true);
    });
  }, []);

  // Fetch real road distances for ALL offices in one call
  useEffect(() => {
    if (!farmerPos || offices.length === 0) return;
    const key = `${farmerPos.lat},${farmerPos.lng}:${offices.map(o => `${o.lat},${o.lng}`).join('|')}`;
    if (tableFetchRef.current === key) return;
    tableFetchRef.current = key;
    setRoadDistances(null);

    fetchOsrmDistances(farmerPos, offices).then((results) => {
      if (results && tableFetchRef.current === key) {
        setRoadDistances(results);
      }
    });
  }, [farmerPos, offices]);

  // Enrich offices with real road distances
  const enrichedOffices = useMemo(() => {
    return offices.map((office, idx) => {
      const roadData = roadDistances?.[idx];
      const hasRoadDistance = roadData?.distKm !== null && roadData?.distKm !== undefined;
      const dist = hasRoadDistance
        ? roadData!.distKm
        : farmerPos
          ? haversineKm(farmerPos.lat, farmerPos.lng, office.lat, office.lng)
          : null;

      return {
        ...office,
        idx,
        distKm: dist,
        distanceSource: hasRoadDistance ? 'road' as const : 'straight' as const,
        typeInfo: CENTER_ICONS[office.type] || { emoji: '📍', label: { en: office.type, hi: office.type } },
      };
    });
  }, [offices, farmerPos, roadDistances]);

  // Sort by distance
  const sortedOffices = useMemo(
    () => [...enrichedOffices].sort((a, b) => (a.distKm ?? 999) - (b.distKm ?? 999)),
    [enrichedOffices]
  );

  // Find the target office for routing
  const targetOffice = useMemo(() => {
    if (sortedOffices.length === 0) return null;
    if (selectedOffice !== null) {
      return sortedOffices.find(o => o.idx === selectedOffice) || sortedOffices[0];
    }
    return sortedOffices[0]; // nearest
  }, [sortedOffices, selectedOffice]);

  // Fetch real road route from OSRM when target changes
  useEffect(() => {
    if (!farmerPos || !targetOffice) {
      setRouteGeometry(null);
      setRoadStats(null);
      return;
    }

    const key = `${farmerPos.lat},${farmerPos.lng}->${targetOffice.lat},${targetOffice.lng}`;
    if (routeFetchRef.current === key) return; // already fetched this route
    routeFetchRef.current = key;

    fetchOsrmRoute(farmerPos, targetOffice).then((result) => {
      if (result) {
        setRouteGeometry(result.geometry);
        setRoadStats({ distKm: result.distKm, durationMin: result.durationMin });
      } else {
        // Never draw or label an invented road route.
        setRouteGeometry(null);
        setRoadStats(null);
      }
    });
  }, [farmerPos, targetOffice]);

  // Route stats from real road data (matches what's shown on banner)
  const routeStats = useMemo(() => {
    if (!roadStats) return null;
    return {
      totalKm: roadStats.distKm.toFixed(1),
      driveMin: roadStats.durationMin,
    };
  }, [roadStats]);


  return (
    <div
      className="mt-4 rounded-2xl overflow-hidden border"
      style={{
        background: 'rgba(255, 255, 255, 0.04)',
        borderColor: 'rgba(74, 222, 128, 0.2)',
        boxShadow: '0 0 24px rgba(74, 222, 128, 0.15)',
        contain: 'layout',
      }}
    >
      {/* Header */}
      <div
        className="flex items-center justify-between px-4 py-3 border-b"
        style={{ borderColor: 'rgba(255, 255, 255, 0.08)' }}
      >
        <h4
          className="text-sm font-semibold"
          style={{
            fontFamily: "'Plus Jakarta Sans', sans-serif",
            color: 'var(--text-primary)',
          }}
        >
          {t(TRANSLATIONS.map.title, lang)}
        </h4>

      </div>

      {/* Route Stats Banner */}
      {routeStats && (
        <div
          className="px-4 py-2.5 flex items-center justify-between border-b"
          style={{
            background: 'rgba(74, 222, 128, 0.06)',
            borderColor: 'rgba(255, 255, 255, 0.06)',
          }}
        >
          <div className="flex items-center gap-4">
            <span className="text-xs font-semibold" style={{ color: 'var(--green-primary)' }}>
              🗺️ {lang === 'hi' ? 'सुझावित मार्ग' : 'Recommended Route'}
            </span>
            <div className="flex items-center gap-3">
              <span className="text-xs" style={{ color: 'var(--text-secondary)' }}>
                📏 {routeStats.totalKm} km
              </span>
              <span className="text-xs" style={{ color: 'var(--text-secondary)' }}>
                Drive {routeStats.driveMin} min
              </span>
            </div>
          </div>
        </div>
      )}

      {/* Map with Error Boundary */}
      <div className="relative">
        <MapErrorBoundary
        fallback={
          <div
            className="h-80 w-full flex items-center justify-center"
            style={{ background: '#f8fafc' }}
          >
            <div className="text-center">
              <p className="text-sm mb-2" style={{ color: 'var(--text-muted)' }}>
                🗺️ {lang === 'hi' ? 'मैप लोड नहीं हो सका' : 'Map could not load'}
              </p>
              <p className="text-xs" style={{ color: 'var(--text-muted)' }}>
                {lang === 'hi' ? 'नीचे केंद्रों की सूची देखें' : 'See center list below'}
              </p>
            </div>
          </div>
        }
      >
        {farmerPos ? (
          <LeafletMap
            offices={sortedOffices}
            farmerPos={farmerPos}
            selectedOffice={selectedOffice}
            onSelectOffice={setSelectedOffice}
            routeGeometry={routeGeometry}
          />
        ) : (
          <div className="h-80 w-full flex items-center justify-center px-6 text-center" style={{ background: '#f8fafc' }}>
            <p className="text-sm" style={{ color: 'var(--text-muted)' }}>
              {locationUnavailable
                ? (lang === 'hi' ? 'सटीक केंद्रों को दिखाने के लिए GPS चालू करें।' : 'Enable GPS to show verified nearby centers.')
                : (lang === 'hi' ? 'सटीक GPS स्थान प्राप्त किया जा रहा है…' : 'Getting your exact GPS location…')}
            </p>
          </div>
        )}
      </MapErrorBoundary>
      </div>

      {/* Office Cards */}
      <div className="p-3 space-y-2 max-h-64 overflow-y-auto">
        {sortedOffices.length === 0 && (
          <div className="text-center py-6">
            <p className="text-sm font-semibold mb-1" style={{ color: 'var(--text-primary)' }}>
              {lang === 'hi' ? 'कोई केंद्र नहीं मिला' : 'No centers found nearby'}
            </p>
            <p className="text-xs" style={{ color: 'var(--text-muted)' }}>
              {lang === 'hi' ? 'हम आपके आस-पास कोई प्रासंगिक केंद्र नहीं खोज सके।' : 'We could not locate any relevant centers near you.'}
            </p>
          </div>
        )}
        {sortedOffices.map((office, idx) => (
          <button
            key={office.idx}
            onClick={() => setSelectedOffice(selectedOffice === office.idx ? null : office.idx)}
            className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl border transition-all text-left"
            style={{
              background:
                selectedOffice === office.idx
                  ? 'rgba(59, 130, 246, 0.1)'
                  : 'rgba(255, 255, 255, 0.04)',
              borderColor:
                selectedOffice === office.idx
                  ? 'rgba(59, 130, 246, 0.4)'
                  : 'rgba(74, 222, 128, 0.15)',
            }}
          >
            {/* Rank */}
            <div
              className="w-7 h-7 rounded-full flex items-center justify-center shrink-0 text-xs font-bold"
              style={{
                background: idx === 0 ? 'linear-gradient(135deg, #16a34a, #4ade80)' : 'rgba(255, 255, 255, 0.08)',
                color: idx === 0 ? '#0a1810' : 'var(--text-muted)',
              }}
            >
              {idx + 1}
            </div>

            {/* Icon */}
            <span className="text-xl shrink-0">{office.typeInfo.emoji}</span>

            {/* Info */}
            <div className="flex-1 min-w-0">
              <p className="text-xs font-semibold truncate" style={{ color: 'var(--text-primary)' }}>
                {office.name}
              </p>
              <p className="text-[0.625rem] truncate" style={{ color: 'var(--text-muted)' }}>
                {t(office.typeInfo.label, lang)}
              </p>
            </div>

              {/* Distance & ETA */}
            {office.distKm !== null && (
              <div className="flex flex-col items-end gap-0.5 shrink-0">
                <span
                  className="text-xs font-bold px-2 py-0.5 rounded-full"
                  style={{ background: 'rgba(74, 222, 128, 0.12)', color: 'var(--green-primary)' }}
                >
                  {office.distKm.toFixed(1)} km
                </span>
                <span className="text-[0.6rem]" style={{ color: 'var(--text-muted)' }}>
                  {office.distanceSource === 'road' ? 'Road distance' : 'Straight-line distance'}
                </span>
              </div>
            )}
          </button>
        ))}
      </div>

      {/* Footer Legend */}
      <div className="px-4 py-2 border-t flex items-center justify-between" style={{ borderColor: 'rgba(255, 255, 255, 0.06)' }}>
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-1">
            <div className="w-2 h-2 rounded-full" style={{ background: '#f59e0b' }} />
            <span className="text-[0.6rem]" style={{ color: 'var(--text-muted)' }}>{lang === 'hi' ? 'आप' : 'You'}</span>
          </div>
          <div className="flex items-center gap-1">
            <div className="w-2 h-2 rounded-full" style={{ background: '#4ade80' }} />
            <span className="text-[0.6rem]" style={{ color: 'var(--text-muted)' }}>{lang === 'hi' ? 'केंद्र' : 'Centers'}</span>
          </div>
        </div>
      </div>
    </div>
  );
}

export default memo(MapComponent);
