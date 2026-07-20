import { CheckCircle2, XCircle, ChevronDown } from 'lucide-react';
import { memo, useState, useMemo } from 'react';
import { TRANSLATIONS, DOCUMENT_TYPES } from '../utils/constants';
import { t, type Language } from '../utils/helpers';
import GuidanceCard from './GuidanceCard';
import type { DocGuidanceEntry } from '../services/api';
import { parseRawInfo } from '../utils/parseDocGuidance';

interface DocChecklistProps {
  required: string[];
  missing: string[];
  guidance: Record<string, DocGuidanceEntry>;
  lang: Language;
}

// Displays required and missing documents.
function DocChecklist({ required, missing, guidance, lang }: DocChecklistProps) {
  const [expandedDoc, setExpandedDoc] = useState<string | null>(null);

  const getDocName = useMemo(() => (id: string) => {
    const found = DOCUMENT_TYPES.find(d => d.id === id);
    return found ? t(found.name, lang) : id;
  }, [lang]);

  if (required.length === 0 && missing.length === 0) return null;

  // Docs the farmer already has = required minus missing
  const have = required.filter((doc) => !missing.includes(doc));

  return (
    <div className="mt-1">

      <div className="space-y-2">
        {/* Documents You Have */}
        {have.length > 0 && (
          <div className="space-y-1.5">
            <p
              className="text-[0.625rem] uppercase tracking-wider font-semibold mb-1"
              style={{ color: 'var(--green-primary)' }}
            >
              {TRANSLATIONS.documents.have[lang]} ✓ ({have.length})
            </p>
            {have.map((doc) => (
              <div
                key={doc}
                className="flex items-center gap-2 px-3 py-2 rounded-lg"
                style={{
                  background: 'rgba(74, 222, 128, 0.08)',
                }}
              >
                <CheckCircle2
                  className="w-4 h-4 shrink-0"
                  style={{ color: 'var(--green-primary)' }}
                />
                <span className="text-sm" style={{ color: 'var(--text-secondary)' }}>
                  {getDocName(doc)}
                </span>
              </div>
            ))}
          </div>
        )}

        {/* Missing Documents */}
        {missing.length > 0 && (
          <div className="space-y-1.5">
            <p
              className="text-[0.625rem] uppercase tracking-wider font-semibold mb-1 mt-3"
              style={{ color: 'var(--amber)' }}
            >
              {TRANSLATIONS.documents.missing[lang]} ✗ ({missing.length})
            </p>
            {missing.map((doc) => {
              const hasGuidance = !!guidance?.[doc];
              const isExpanded = expandedDoc === doc;

              return (
                <div key={doc}>
                  <button
                    onClick={() => setExpandedDoc(isExpanded ? null : doc)}
                    className="w-full flex items-center gap-2 px-3 py-2.5 rounded-lg transition-all hover:scale-[1.005]"
                    style={{
                      background: isExpanded
                        ? 'rgba(245, 158, 11, 0.12)'
                        : 'rgba(245, 158, 11, 0.06)',
                      border: isExpanded
                        ? '1px solid rgba(245, 158, 11, 0.3)'
                        : '1px solid transparent',
                    }}
                  >
                    <XCircle
                      className="w-4 h-4 shrink-0"
                      style={{ color: 'var(--amber)' }}
                    />
                    <span
                      className="text-sm flex-1 text-left font-medium"
                      style={{ color: 'var(--amber)' }}
                    >
                      {getDocName(doc)}
                    </span>
                    {hasGuidance && (
                      <div className="flex items-center gap-1.5">
                        <span
                          className="text-[0.6rem] px-1.5 py-0.5 rounded-full"
                          style={{
                            background: 'rgba(59, 130, 246, 0.15)',
                            color: '#60a5fa',
                            border: '1px solid rgba(59, 130, 246, 0.2)',
                          }}
                        >
                          {lang === 'hi' ? 'कैसे प्राप्त करें?' : 'How to get?'}
                        </span>
                        <ChevronDown
                          className="w-4 h-4 transition-transform duration-200"
                          style={{
                            color: 'var(--amber)',
                            transform: isExpanded ? 'rotate(180deg)' : 'rotate(0deg)',
                          }}
                        />
                      </div>
                    )}
                  </button>

                  {/* Expandable Guidance — Online/Offline Choice Flow */}
                  {isExpanded && hasGuidance && (
                    <div className="overflow-hidden guidance-expand">
                      <GuidanceCard
                        parsed={parseRawInfo(guidance[doc].raw_info)}
                        lang={lang}
                        docName={getDocName(doc)}
                      />
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}

export default memo(DocChecklist);
