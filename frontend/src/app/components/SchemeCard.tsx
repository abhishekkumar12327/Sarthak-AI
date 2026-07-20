import { memo, useState, useEffect } from 'react';
import { CheckCircle2, Info, Globe, MapPin, Map } from 'lucide-react';
import type { Language } from '../utils/helpers';
import type { SchemeInfo, DocGuidanceEntry } from '../services/api';
import DocChecklist from './DocChecklist';
import MapComponent from './MapComponent';
import { fetchNearbyOffices } from '../utils/officeLocator';
import { getSharedLocation, getCachedOffices, setCachedOffices, getCachedOfficePromise, setCachedOfficePromise } from '../utils/locationCache';

interface SchemeCardProps {
  scheme: SchemeInfo;
  docGuidance: Record<string, DocGuidanceEntry>;
  lang: Language;
}

// Card component to display scheme details.
function SchemeCard({ scheme, docGuidance, lang }: SchemeCardProps) {
  const onlineLink = scheme.apply_online || (scheme.name === 'PM-KISAN' ? 'https://pmkisan.gov.in' : '');
  const offlineInfo = scheme.apply_offline;

  const [mapOffices, setMapOffices] = useState<any[]>([]);
  const [loadingMap, setLoadingMap] = useState(false);
  const [showMap, setShowMap] = useState(false);
  const [mapFetched, setMapFetched] = useState(false);

  useEffect(() => {
    if (!showMap || !offlineInfo || mapFetched) return;

    let cancelled = false;
    setLoadingMap(true);

    const doFetch = async () => {
      try {
        const loc = await getSharedLocation();
        if (!loc || cancelled) { setLoadingMap(false); return; }

        const cacheKey = `${offlineInfo}|${loc.lat},${loc.lng}`;

        // check result cache first
        const cached = getCachedOffices(cacheKey);
        if (cached) {
          if (!cancelled) { setMapOffices(cached); setMapFetched(true); setLoadingMap(false); }
          return;
        }

        // check if another card already kicked off the same request
        let promise = getCachedOfficePromise(cacheKey);
        if (!promise) {
          promise = fetchNearbyOffices(offlineInfo, loc);
          setCachedOfficePromise(cacheKey, promise);
        }

        const offices = await promise;
        setCachedOffices(cacheKey, offices);
        if (!cancelled) { setMapOffices(offices); setMapFetched(true); setLoadingMap(false); }
      } catch {
        // network down or timeout — just stop the spinner
        if (!cancelled) { setMapFetched(true); setLoadingMap(false); }
      }
    };

    doFetch();
    return () => { cancelled = true; };
  }, [showMap, offlineInfo, mapFetched]);

  return (
    <div
      className="relative overflow-hidden rounded-[1.2rem] p-4 group transition-all duration-300 mb-3 bg-white border border-zinc-100 border-l-[4px] border-l-green-600 shadow-sm"
    >
      <div className="relative z-10">
        <div className="flex items-center justify-between gap-2 mb-3">
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-lg bg-green-50 flex items-center justify-center text-green-600 border border-green-100">
              <CheckCircle2 className="w-3.5 h-3.5" />
            </div>
            <h4 className="text-base font-black text-zinc-900 tracking-tight">
              {scheme.name}
            </h4>
          </div>

          <span className="px-2 py-0.5 rounded-full text-[8px] font-black uppercase tracking-widest bg-green-50 text-green-600 border border-green-100 flex items-center gap-1">
            <CheckCircle2 className="w-2 h-2" /> {lang === 'hi' ? 'पात्र' : "Eligible"}
          </span>
        </div>

        <div className="mb-3 p-3.5 bg-green-50/50 rounded-xl border border-green-100/50">
          <div className="flex items-start gap-2.5 mb-3">
            <Info className="w-4 h-4 text-green-600 mt-0.5 shrink-0" />
            <p className="text-[13.5px] text-zinc-700 font-medium leading-snug">
              {scheme.reason.replace('VERDICT: ', '').replace('निर्णय: ', '')}
            </p>
          </div>

          {(onlineLink || offlineInfo) && (
            <div className="pt-3 border-t border-green-200/50">
              {scheme.apply_steps && (
                <div className="mb-3 grid gap-3 sm:grid-cols-2">
                  {scheme.apply_steps.online && scheme.apply_steps.online.length > 0 && onlineLink && (
                    <div className="bg-white/60 rounded-lg p-3 border border-green-200/50 shadow-sm flex flex-col h-full">
                      <div className="text-[10px] font-bold uppercase tracking-wider text-green-700 mb-2 flex items-center gap-1.5">
                        <Globe className="w-3 h-3" /> {lang === 'hi' ? 'ऑनलाइन आवेदन के चरण' : 'How to Apply Online'}
                      </div>
                      <ul className="space-y-1.5 flex-1 mb-3">
                        {scheme.apply_steps.online.map((step, i) => (
                          <li key={i} className="text-[11px] text-zinc-700 flex items-start gap-1.5 leading-snug">
                            <span className="text-green-500 font-black mt-0.5">{i + 1}.</span> {step}
                          </li>
                        ))}
                      </ul>
                      <div className="mt-auto pt-2 border-t border-green-100 flex justify-start">
                        <a
                          href={onlineLink}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-white rounded-lg border border-green-200 hover:bg-green-50 hover:border-green-300 transition-all shadow-sm group/link"
                        >
                          <Globe className="w-3.5 h-3.5 text-green-600 group-hover/link:text-green-700" />
                          <span className="text-[11px] font-bold text-green-700">
                            {lang === 'hi' ? 'ऑनलाइन आवेदन करें' : 'Apply Online'}
                          </span>
                        </a>
                      </div>
                    </div>
                  )}
                  {scheme.apply_steps.offline && scheme.apply_steps.offline.length > 0 && offlineInfo && (
                    <div className="bg-white/40 rounded-lg p-3 border border-zinc-200/50 flex flex-col h-full">
                      <div className="text-[10px] font-bold uppercase tracking-wider text-zinc-600 mb-2 flex items-center gap-1.5">
                        <MapPin className="w-3 h-3" /> {lang === 'hi' ? 'ऑफलाइन आवेदन के चरण' : 'How to Apply Offline'}
                      </div>
                      <ul className="space-y-1.5 flex-1 mb-3">
                        {scheme.apply_steps.offline.map((step, i) => (
                          <li key={i} className="text-[11px] text-zinc-600 flex items-start gap-1.5 leading-snug">
                            <span className="text-zinc-400 font-black mt-0.5">{i + 1}.</span> {step}
                          </li>
                        ))}
                      </ul>
                      <div className="mt-auto pt-2 border-t border-zinc-100 flex flex-col gap-2 justify-start">
                        <button onClick={() => setShowMap(!showMap)} className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-white/50 hover:bg-white rounded-[2rem] border border-zinc-200 transition-colors w-fit">
                          <MapPin className="w-3.5 h-3.5 text-zinc-400" />
                          <span className="text-[11px] font-semibold text-zinc-600 truncate max-w-[180px] sm:max-w-[250px]" title={offlineInfo}>
                            {offlineInfo}
                          </span>
                          <Map className="w-3 h-3 text-zinc-400 ml-1" />
                        </button>
                        {showMap && (
                          <div className="mt-2 w-full relative z-0">
                            {loadingMap && (
                              <div className="flex items-center justify-center gap-2 py-6 rounded-lg"
                                style={{ background: 'rgba(245, 158, 11, 0.06)' }}>
                                <div className="w-4 h-4 border-2 border-amber-400 border-t-transparent rounded-full animate-spin" />
                                <span className="text-xs" style={{ color: 'var(--amber)' }}>
                                  {lang === 'hi' ? 'नजदीकी केंद्र खोज रहे हैं...' : 'Searching nearby centers...'}
                                </span>
                              </div>
                            )}
                            {!loadingMap && (
                              <div className="-mx-3">
                                <MapComponent offices={mapOffices} lang={lang} />
                              </div>
                            )}
                          </div>
                        )}
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>
          )}
        </div>

        {(scheme.required_docs.length > 0 || scheme.missing_docs.length > 0) && (
          <div className="pt-2">
            <div className="text-[10px] font-black text-zinc-400 uppercase tracking-widest mb-2 px-1">
              {lang === 'hi' ? 'दस्तावेज़ स्थिति' : 'Document Status'}
            </div>
            <DocChecklist
              required={scheme.required_docs}
              missing={scheme.missing_docs}
              guidance={docGuidance}
              lang={lang}
            />
          </div>
        )}
      </div>
    </div>
  );
}

export default memo(SchemeCard);
