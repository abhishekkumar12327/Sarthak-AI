import { memo, useState, useCallback, useEffect } from 'react';
import { ArrowRight, Globe, Building2, Phone, Clock, ArrowLeft, FileText, IndianRupee } from 'lucide-react';
import { TRANSLATIONS } from '../utils/constants';
import type { Language } from '../utils/helpers';
import type { ParsedDocGuidance } from '../utils/parseDocGuidance';
import MapComponent from './MapComponent';
import type { Office } from '../services/api';
import { getSharedLocation, getCachedLocation, getCachedOffices, setCachedOffices, getCachedOfficePromise, setCachedOfficePromise } from '../utils/locationCache';
import { fetchNearbyOffices } from '../utils/officeLocator';

interface GuidanceCardProps {
  parsed: ParsedDocGuidance;
  lang: Language;
  docName: string;
}

// Card displaying document guidance for online and offline processes.
function GuidanceCard({ parsed, lang, docName }: GuidanceCardProps) {
  const [selection, setSelection] = useState<'none' | 'online' | 'offline'>('none');
  const [userLocation, setUserLocation] = useState<{ lat: number; lng: number } | null>(getCachedLocation());
  const [locationError, setLocationError] = useState<string>('');
  const [loadingLocation, setLoadingLocation] = useState(false);
  const [nearbyOffices, setNearbyOffices] = useState<Office[]>([]);
  const [loadingOffices, setLoadingOffices] = useState(false);
  const [officesFetched, setOfficesFetched] = useState(false);

  const hasOnline = !!parsed.online;
  const hasOffline = !!parsed.offline;

  // Get user's GPS from shared cache (single GPS call across entire app)
  const requestLocation = useCallback(() => {
    setLoadingLocation(true);
    setLocationError('');

    getSharedLocation().then((loc) => {
      if (loc) {
        setUserLocation(loc);
      } else {
        setLocationError(
          lang === 'hi'
            ? 'लोकेशन नहीं मिल पा रही। कृपया GPS चालू करें।'
            : 'Could not get your location. Please enable GPS.'
        );
      }
      setLoadingLocation(false);
    });
  }, [lang]);

  // Prefetch GPS immediately on mount if offline info exists
  useEffect(() => {
    if (hasOffline && !userLocation && !locationError && !loadingLocation) {
      requestLocation();
    }
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  // fetch offices once we have GPS — uses cache so multiple cards don't duplicate work
  useEffect(() => {
    if (!userLocation || !parsed.offline || officesFetched) return;

    let cancelled = false;
    setLoadingOffices(true);

    const doFetch = async () => {
      try {
        const cacheKey = `${parsed.offline!.office}|${userLocation.lat},${userLocation.lng}`;

        const cached = getCachedOffices(cacheKey);
        if (cached) {
          if (!cancelled) { setNearbyOffices(cached as Office[]); setOfficesFetched(true); setLoadingOffices(false); }
          return;
        }

        let promise = getCachedOfficePromise(cacheKey);
        if (!promise) {
          promise = fetchNearbyOffices(parsed.offline!.office, userLocation);
          setCachedOfficePromise(cacheKey, promise);
        }

        const offices = await promise;
        setCachedOffices(cacheKey, offices);
        if (!cancelled) { setNearbyOffices(offices); setOfficesFetched(true); setLoadingOffices(false); }
      } catch {
        if (!cancelled) { setOfficesFetched(true); setLoadingOffices(false); }
      }
    };

    doFetch();
    return () => { cancelled = true; };
  }, [userLocation, parsed.offline, officesFetched]);

  if (!hasOnline && !hasOffline) return null;

  return (
    <div
      className="mt-3 rounded-xl overflow-hidden border p-3"
      style={{
        background: 'rgba(255, 255, 255, 0.02)',
        borderColor: 'rgba(255, 255, 255, 0.08)',
      }}
    >
      {/* ──── Choice: Online or Offline ──── */}
      {selection === 'none' && (
        <div className="animate-[fade-in_0.3s_ease-out]">
          <p
            className="text-xs mb-3 text-center font-medium"
            style={{ color: 'var(--text-secondary)' }}
          >
            {lang === 'hi'
              ? `📄 ${docName} कैसे प्राप्त करना चाहते हैं?`
              : `📄 How would you like to get ${docName}?`}
          </p>

          <div className="flex gap-2">
            {/* Online Button */}
            {hasOnline && (
              <button
                onClick={() => setSelection('online')}
                className="flex-1 py-3 rounded-xl text-xs font-semibold border transition-all flex flex-col items-center gap-1.5 hover:scale-[1.02] active:scale-[0.98]"
                style={{
                  borderColor: 'rgba(59, 130, 246, 0.3)',
                  color: '#60a5fa',
                  background: 'rgba(59, 130, 246, 0.06)',
                }}
              >
                <Globe className="w-5 h-5" />
                {lang === 'hi' ? 'ऑनलाइन' : 'Online'}
              </button>
            )}

            {/* Offline Button */}
            {hasOffline && (
              <button
                onClick={() => setSelection('offline')}
                className="flex-1 py-3 rounded-xl text-xs font-semibold border transition-all flex flex-col items-center gap-1.5 hover:scale-[1.02] active:scale-[0.98]"
                style={{
                  borderColor: 'rgba(245, 158, 11, 0.3)',
                  color: 'var(--amber)',
                  background: 'rgba(245, 158, 11, 0.06)',
                }}
              >
                <Building2 className="w-5 h-5" />
                {lang === 'hi' ? 'ऑफलाइन' : 'Offline'}
              </button>
            )}
          </div>
        </div>
      )}

      {/* ──── Online Flow ──── */}
      {selection === 'online' && parsed.online && (
        <div className="animate-[fade-in_0.3s_ease-out]">
          {/* Back button */}
          {hasOffline && (
            <button
              onClick={() => setSelection('none')}
              className="mb-3 flex items-center gap-1 text-[0.65rem] uppercase tracking-wider font-semibold hover:opacity-80 transition-opacity"
              style={{ color: 'var(--text-muted)' }}
            >
              <ArrowLeft className="w-3 h-3" />
              {lang === 'hi' ? 'वापस' : 'Back'}
            </button>
          )}

          <div className="flex items-center gap-2 mb-3">
            <Globe className="w-4 h-4" style={{ color: '#3b82f6' }} />
            <h5
              className="text-xs font-semibold"
              style={{ color: '#60a5fa', fontFamily: "'Plus Jakarta Sans', sans-serif" }}
            >
              {TRANSLATIONS.documents.onlineTitle[lang]}
            </h5>
          </div>

          {/* Steps */}
          <ol className="space-y-2 mb-3">
            {parsed.online.steps.map((step, idx) => (
              <li key={idx} className="flex gap-2.5 text-xs" style={{ color: 'var(--text-secondary)' }}>
                <span
                  className="shrink-0 w-5 h-5 rounded-full flex items-center justify-center text-[0.625rem] font-bold"
                  style={{ background: 'rgba(59, 130, 246, 0.2)', color: '#60a5fa' }}
                >
                  {idx + 1}
                </span>
                <span className="leading-relaxed pt-0.5">{step}</span>
              </li>
            ))}
          </ol>

          <button
            onClick={() => {
              const website = parsed.online!.website;
              const url = website.startsWith('http')
                ? website
                : `https://www.google.com/search?q=${encodeURIComponent(website + ' ' + docName)}`;
              window.open(url, '_blank');
            }}
            className="flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-medium border transition-all w-full justify-center hover:scale-[1.02] active:scale-[0.98]"
            style={{
              borderColor: 'rgba(59, 130, 246, 0.4)',
              color: '#60a5fa',
              background: 'rgba(59, 130, 246, 0.08)',
            }}
          >
            🌐 {TRANSLATIONS.documents.openPortal[lang]}
            <ArrowRight className="w-3.5 h-3.5" />
          </button>

          {/* Helpline */}
          {parsed.online.helpline && (
            <div className="mt-3 flex items-center justify-center gap-2">
              <Phone className="w-3 h-3" style={{ color: 'var(--text-muted)' }} />
              <span className="text-[0.625rem]" style={{ color: 'var(--text-muted)' }}>
                {lang === 'hi' ? 'हेल्पलाइन' : 'Helpline'}:{' '}
                <a href={`tel:${parsed.online.helpline}`} className="font-semibold" style={{ color: '#60a5fa' }}>
                  {parsed.online.helpline}
                </a>
              </span>
            </div>
          )}
        </div>
      )}

      {/* ──── Offline Flow ──── */}
      {selection === 'offline' && parsed.offline && (
        <div className="animate-[fade-in_0.3s_ease-out]">
          {/* Back button */}
          {hasOnline && (
            <button
              onClick={() => setSelection('none')}
              className="mb-3 flex items-center gap-1 text-[0.65rem] uppercase tracking-wider font-semibold hover:opacity-80 transition-opacity"
              style={{ color: 'var(--text-muted)' }}
            >
              <ArrowLeft className="w-3 h-3" />
              {lang === 'hi' ? 'वापस' : 'Back'}
            </button>
          )}

          <div className="flex items-center gap-2 mb-3">
            <Building2 className="w-4 h-4" style={{ color: 'var(--amber)' }} />
            <h5
              className="text-xs font-semibold"
              style={{ color: 'var(--amber)', fontFamily: "'Plus Jakarta Sans', sans-serif" }}
            >
              {lang === 'hi' ? '🏛️ निकटतम केंद्र' : '🏛️ Nearest Center'}
            </h5>
          </div>

          {/* Office Info Card */}
          <div
            className="rounded-lg p-3 mb-3"
            style={{ background: 'rgba(245, 158, 11, 0.06)', border: '1px solid rgba(245, 158, 11, 0.15)' }}
          >
            <p className="text-sm font-semibold mb-2" style={{ color: 'var(--text-primary)' }}>
              🏛️ {parsed.offline.office}
            </p>

            {/* What to carry */}
            {parsed.offline.carryDocuments.length > 0 && (
              <div className="flex items-start gap-1.5 mb-1.5">
                <FileText className="w-3 h-3 shrink-0 mt-0.5" style={{ color: 'var(--text-muted)' }} />
                <p className="text-xs" style={{ color: 'var(--text-muted)' }}>
                  <span className="font-medium">{lang === 'hi' ? 'आवश्यक दस्तावेज:' : 'Required Docs:'}</span>{' '}
                  {parsed.offline.carryDocuments.join(', ')}
                </p>
              </div>
            )}

            {/* Fees */}
            <div className="flex items-center gap-1.5 mb-1.5">
              <IndianRupee className="w-3 h-3 shrink-0" style={{ color: 'var(--text-muted)' }} />
              <p className="text-xs" style={{ color: 'var(--text-muted)' }}>
                <span className="font-medium">{lang === 'hi' ? 'शुल्क:' : 'Fees:'}</span> {parsed.offline.fees}
              </p>
            </div>

            {/* Time taken */}
            <div className="flex items-center gap-1.5">
              <Clock className="w-3 h-3 shrink-0" style={{ color: 'var(--text-muted)' }} />
              <p className="text-xs" style={{ color: 'var(--text-muted)' }}>
                <span className="font-medium">{lang === 'hi' ? 'समय:' : 'Time:'}</span> {parsed.offline.timeTaken}
              </p>
            </div>
          </div>

          {/* Location Status */}
          {loadingLocation && (
            <div className="flex items-center justify-center gap-2 py-3 mb-3 rounded-lg"
              style={{ background: 'rgba(245, 158, 11, 0.06)' }}>
              <div className="w-4 h-4 border-2 border-amber-400 border-t-transparent rounded-full animate-spin" />
              <span className="text-xs" style={{ color: 'var(--amber)' }}>
                {lang === 'hi' ? 'आपकी लोकेशन ढूंढ रहे हैं...' : 'Getting your location...'}
              </span>
            </div>
          )}

          {locationError && (
            <div className="flex items-center gap-2 py-2 px-3 mb-3 rounded-lg"
              style={{ background: 'rgba(239, 68, 68, 0.08)', border: '1px solid rgba(239, 68, 68, 0.2)' }}>
              <span className="text-xs" style={{ color: '#ef4444' }}>⚠️ {locationError}</span>
              <button
                onClick={requestLocation}
                className="text-[0.625rem] px-2 py-1 rounded-full font-medium"
                style={{ background: 'rgba(239, 68, 68, 0.15)', color: '#ef4444' }}
              >
                {lang === 'hi' ? 'पुनः प्रयास' : 'Retry'}
              </button>
            </div>
          )}

          {/* Leaflet Map — shows user location and real nearby offices from Overpass API */}
          {userLocation && (
            <div className="-mx-3 mb-3 relative z-0">
              {loadingOffices && (
                <div className="flex items-center justify-center gap-2 py-6 rounded-lg"
                  style={{ background: 'rgba(245, 158, 11, 0.06)' }}>
                  <div className="w-4 h-4 border-2 border-amber-400 border-t-transparent rounded-full animate-spin" />
                  <span className="text-xs" style={{ color: 'var(--amber)' }}>
                    {lang === 'hi' ? 'नजदीकी केंद्र खोज रहे हैं...' : 'Searching nearby centers...'}
                  </span>
                </div>
              )}
              {!loadingOffices && (
                <MapComponent
                  lang={lang}
                  offices={nearbyOffices}
                />
              )}
            </div>
          )}

          {/* Helpline */}
          {parsed.offline.helpline && (
            <div className="mt-3 flex items-center justify-center gap-2 pt-2 border-t" style={{ borderColor: 'rgba(255,255,255,0.05)' }}>
              <Phone className="w-3 h-3" style={{ color: 'var(--text-muted)' }} />
              <span className="text-[0.625rem]" style={{ color: 'var(--text-muted)' }}>
                {lang === 'hi' ? 'हेल्पलाइन' : 'Helpline'}:{' '}
                <span className="font-semibold" style={{ color: 'var(--amber)' }}>
                  {parsed.offline.helpline}
                </span>
              </span>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

export default memo(GuidanceCard);
