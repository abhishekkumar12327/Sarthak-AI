import { memo } from 'react';
import type { Language } from '../utils/helpers';

interface HeaderProps {
  lang: Language;
  onLanguageChange: (lang: Language) => void;
}

// Application header component.
function Header({ lang, onLanguageChange }: HeaderProps) {
  return (
    <header className="h-14 sm:h-16 bg-white border-b border-zinc-100 flex items-center justify-between px-4 sm:px-8 shrink-0 z-30">
      {/* Status + Brand on mobile */}
      <div className="flex items-center gap-3">
        {/* Mobile-only brand text */}
        <span className="text-[13px] font-black text-zinc-900 tracking-tight md:hidden">
          🌾 {lang === 'hi' ? 'सार्थक एआई' : 'Sarthak AI'}
        </span>
      </div>

      <div className="flex items-center gap-2">

        {/* Language Switcher — compact on mobile */}
        <div className="flex items-center bg-zinc-50 p-0.5 sm:p-1 rounded-full border border-zinc-100">
          <button
            onClick={() => onLanguageChange('en')}
            className={`px-3 sm:px-5 py-1.5 sm:py-2 rounded-full text-[10px] sm:text-[11px] font-black uppercase tracking-widest transition-all ${
              lang === 'en' ? 'bg-white text-zinc-900 shadow-sm border border-zinc-200' : 'text-zinc-400 hover:text-zinc-600'
            }`}
          >
            EN
          </button>
          <button
            onClick={() => onLanguageChange('hi')}
            className={`px-3 sm:px-5 py-1.5 sm:py-2 rounded-full text-[10px] sm:text-[11px] font-black uppercase tracking-widest transition-all ${
              lang === 'hi' ? 'bg-white text-zinc-900 shadow-sm border border-zinc-200' : 'text-zinc-400 hover:text-zinc-600'
            }`}
          >
            हिंदी
          </button>
        </div>
      </div>
    </header>
  );
}

export default memo(Header);
