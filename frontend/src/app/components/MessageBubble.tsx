import { memo } from 'react';
import { User, Sparkles, CheckCircle2 } from 'lucide-react';
import SchemeCard from './SchemeCard';
import GuidanceCard from './GuidanceCard';
import { formatTime, type Language } from '../utils/helpers';
import { parseRawInfo } from '../utils/parseDocGuidance';
import type { QueryResponse } from '../services/api';

interface MessageBubbleProps {
  role: 'user' | 'bot';
  content: string;
  timestamp: Date;
  data?: QueryResponse;
  lang: Language;
}

// Displays individual chat messages and scheme results.
function MessageBubble({ role, content, timestamp, data, lang }: MessageBubbleProps) {
  const isUser = role === 'user';
  const hasSchemes = data?.eligible_schemes && data.eligible_schemes.length > 0;
  const hasDocGuidance = data?.doc_guidance && Object.keys(data.doc_guidance).length > 0;



  return (
    <div className={`flex items-start gap-2.5 sm:gap-4 mb-5 sm:mb-8 msg-enter ${isUser ? 'flex-row-reverse' : ''}`}>
      <div className={`w-7 h-7 sm:w-8 sm:h-8 rounded-lg flex items-center justify-center shrink-0 shadow-sm ${
        isUser ? 'bg-zinc-100 text-zinc-600' : 'bg-green-600 text-white'
      }`}>
        {isUser ? <User className="w-3.5 h-3.5 sm:w-4 sm:h-4" /> : <Sparkles className="w-3.5 h-3.5 sm:w-4 sm:h-4" />}
      </div>

      <div className={`flex flex-col min-w-0 max-w-[92%] sm:max-w-[85%] ${isUser ? 'items-end' : 'items-start'}`}>
        <div className="flex items-center gap-2 mb-1 px-1">
          <span className="text-[10px] font-black uppercase tracking-widest text-zinc-400">
            {isUser ? 'You' : 'Sarthak AI'}
          </span>
          <span className="text-[10px] text-zinc-300">•</span>
          <span className="text-[10px] text-zinc-300 font-bold uppercase tracking-widest">
            {formatTime(timestamp)}
          </span>
        </div>

        <div className="w-full">
          {!hasSchemes && !hasDocGuidance && (
            <div
              className={`px-5 py-4 rounded-[2rem] ${
                isUser
                  ? 'bg-white border border-zinc-200 text-zinc-900 rounded-tr-none shadow-sm shadow-zinc-100'
                  : 'bg-green-50/50 border border-green-100/60 text-zinc-900 rounded-tl-none shadow-sm shadow-green-100/20'
              }`}
            >
              <p className="text-[15px] leading-relaxed font-medium tracking-tight whitespace-pre-wrap">{content}</p>
            </div>
          )}

          {!isUser && !hasSchemes && hasDocGuidance && (
            <div className="mt-2 space-y-4">
              {Object.entries(data!.doc_guidance).map(([docName, entry], idx) => (
                <GuidanceCard
                  key={idx}
                  parsed={parseRawInfo(entry.raw_info)}
                  lang={lang}
                  docName={docName}
                />
              ))}
            </div>
          )}

          {!isUser && hasSchemes && (
            <div className="mt-2 space-y-6">
              <div>
                <div className="flex items-center gap-2 mb-4">
                  <div className="h-[1px] flex-1 bg-green-200" />
                  <span className="text-[10px] font-black uppercase tracking-[0.2em] text-green-700 bg-green-50 px-3 py-1 rounded-full border border-green-200 flex items-center gap-1.5">
                    <CheckCircle2 className="w-3 h-3" />
                    {lang === 'hi'
                      ? `${data!.eligible_schemes.length} पात्र योजनाएं`
                      : `${data!.eligible_schemes.length} Eligible Schemes`}
                  </span>
                  <div className="h-[1px] flex-1 bg-green-200" />
                </div>
                <div className="grid gap-4">
                  {data!.eligible_schemes.map((scheme, idx) => (
                    <SchemeCard
                      key={idx}
                      scheme={scheme}
                      docGuidance={data!.doc_guidance || {}}
                      lang={lang}
                    />
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default memo(MessageBubble);
