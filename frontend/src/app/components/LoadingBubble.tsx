import { memo, useState, useEffect } from 'react';
import { Sparkles } from 'lucide-react';
import type { Language } from '../utils/helpers';

interface LoadingBubbleProps {
  lang?: Language;
}

// Animated loading state
function LoadingBubble({ lang = 'en' }: LoadingBubbleProps) {
  const [step, setStep] = useState(0);

  // Steps matching backend pipeline
  const steps = lang === 'hi'
    ? [
        { text: 'आपकी भाषा पहचान रहे हैं...', icon: '🌐' },
        { text: 'आपका संदेश समझ रहे हैं...', icon: '🎯' },
        { text: 'किसान प्रोफ़ाइल बना रहे हैं...', icon: '👤' },
        { text: '19+ योजनाएं खोज रहे हैं...', icon: '🔍' },
        { text: 'पात्रता जांच रहे हैं...', icon: '✅' },
        { text: 'दस्तावेज़ जांच रहे हैं...', icon: '📄' },
        { text: 'परिणाम तैयार कर रहे हैं...', icon: '📋' },
      ]
    : [
        { text: 'Detecting your language...', icon: '🌐' },
        { text: 'Understanding your query...', icon: '🎯' },
        { text: 'Building farmer profile...', icon: '👤' },
        { text: 'Searching 19+ schemes...', icon: '🔍' },
        { text: 'Checking eligibility...', icon: '✅' },
        { text: 'Verifying documents...', icon: '📄' },
        { text: 'Preparing your results...', icon: '📋' },
      ];

  // Rotate loading steps
  useEffect(() => {
    const interval = setInterval(() => {
      setStep((prev) => (prev < steps.length - 1 ? prev + 1 : prev));
    }, 1200);
    return () => clearInterval(interval);
  }, [steps.length]);

  return (
    <div className="flex items-start gap-4 mb-8">
      {/* Bot Avatar */}
      <div className="w-8 h-8 rounded-lg bg-green-600 text-white flex items-center justify-center shrink-0 shadow-sm">
        <Sparkles className="w-4 h-4" />
      </div>

      {/* Loading Content */}
      <div className="flex-1 max-w-[85%]">
        {/* Agent label */}
        <div className="flex items-center gap-2 mb-1 px-1">
          <span className="text-[10px] font-black uppercase tracking-widest text-zinc-400">
            Sarthak AI
          </span>
          <span className="text-[10px] text-zinc-300">•</span>
          <span className="text-[10px] text-green-500 font-bold uppercase tracking-widest animate-pulse">
            {lang === 'hi' ? 'प्रोसेसिंग' : 'Processing'}
          </span>
        </div>

        <div className="bg-green-50/50 border border-green-100/60 rounded-[2rem] rounded-tl-none p-5 shadow-sm shadow-green-100/20">
          {/* Current pipeline step */}
          <div className="flex items-center gap-3 mb-4">
            <span className="text-lg">{steps[step].icon}</span>
            <span className="text-[14px] font-bold text-zinc-700 loading-text-fade" key={step}>
              {steps[step].text}
            </span>
          </div>

          {/* Step progress dots */}
          <div className="flex items-center gap-1.5 mb-4">
            {steps.map((_, i) => (
              <div
                key={i}
                className={`h-1 rounded-full transition-all duration-500 ${
                  i < step
                    ? 'w-4 bg-green-500'
                    : i === step
                    ? 'w-6 bg-green-400 animate-pulse'
                    : 'w-2 bg-zinc-200'
                }`}
              />
            ))}
          </div>

          {/* Skeleton blocks mimicking result layout */}
          <div className="space-y-3">
            {/* Scheme card skeleton */}
            <div className="rounded-xl bg-white/60 border border-green-100/40 p-3 animate-pulse">
              <div className="flex items-center gap-2 mb-2">
                <div className="w-6 h-6 rounded-lg bg-green-100" />
                <div className="h-3.5 w-32 bg-green-100 rounded-full" />
              </div>
              <div className="h-2.5 w-full bg-zinc-100 rounded-full mb-1.5" />
              <div className="h-2.5 w-3/4 bg-zinc-100 rounded-full" />
            </div>

            {/* Doc status skeleton */}
            <div className="flex gap-2">
              <div className="flex-1 rounded-lg bg-white/40 border border-zinc-100/40 p-2.5 animate-pulse">
                <div className="h-2.5 w-20 bg-zinc-100 rounded-full mb-1.5" />
                <div className="h-2 w-14 bg-zinc-100 rounded-full" />
              </div>
              <div className="flex-1 rounded-lg bg-white/40 border border-zinc-100/40 p-2.5 animate-pulse" style={{ animationDelay: '0.15s' }}>
                <div className="h-2.5 w-20 bg-zinc-100 rounded-full mb-1.5" />
                <div className="h-2 w-14 bg-zinc-100 rounded-full" />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default memo(LoadingBubble);
