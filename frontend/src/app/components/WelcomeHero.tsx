import { memo } from 'react';
import { Sparkles, FileSearch, BadgeCheck, Languages } from 'lucide-react';
import type { Language } from '../utils/helpers';

interface WelcomeHeroProps {
  lang: Language;
  onSuggestionClick: (question: string) => void;
}

function WelcomeHero({ lang, onSuggestionClick: _onSuggestionClick }: WelcomeHeroProps) {
  const capabilities = lang === 'hi'
    ? [
        {
          icon: BadgeCheck,
          title: 'योजना पात्रता',
          desc: 'अपनी ज़मीन, आय और श्रेणी के आधार पर सरकारी योजनाओं की पात्रता तुरंत जानें।',
        },
        {
          icon: FileSearch,
          title: 'दस्तावेज़ मार्गदर्शन',
          desc: 'जानें आपको कौन से दस्तावेज़ चाहिए और उन्हें कहाँ से कैसे प्राप्त करें।',
        },
        {
          icon: Languages,
          title: 'हिंदी और अंग्रेज़ी',
          desc: 'अपनी भाषा में बात करें — हिंदी या अंग्रेज़ी, जो भी आपको सहज लगे।',
        },
        {
          icon: Sparkles,
          title: '50+ सरकारी योजनाएं',
          desc: 'PM-KISAN, फसल बीमा, KCC और दर्जनों अन्य योजनाओं की जानकारी एक जगह।',
        },
      ]
    : [
        {
          icon: BadgeCheck,
          title: 'Scheme Eligibility',
          desc: 'Instantly find which government schemes you qualify for based on your land, income & category.',
        },
        {
          icon: FileSearch,
          title: 'Document Guidance',
          desc: 'Know exactly which documents you need and how to get them — online or at your nearest office.',
        },
        {
          icon: Languages,
          title: 'Hindi & English',
          desc: 'Talk to Sarthak AI in the language you are most comfortable with — Hindi or English.',
        },
        {
          icon: Sparkles,
          title: '50+ Government Schemes',
          desc: 'PM-KISAN, Fasal Bima, KCC and dozens more — all covered in one place.',
        },
      ];

  return (
    <div className="flex flex-col items-center justify-center flex-1 px-4 sm:px-8 py-6 sm:py-10 hero-fade-in">
      <div className="w-full max-w-2xl flex flex-col items-center">

        {/* Icon */}
        <div className="w-14 h-14 sm:w-16 sm:h-16 bg-white border border-zinc-200 rounded-[1.8rem] sm:rounded-[2.2rem] flex items-center justify-center text-2xl sm:text-3xl shadow-xl shadow-zinc-100 mb-5 sm:mb-6">
          🌾
        </div>

        {/* Greeting */}
        <h1 className="text-3xl sm:text-4xl md:text-5xl font-black text-zinc-900 mb-2 sm:mb-3 leading-tight tracking-tight text-center">
          {lang === 'hi' ? 'नमस्ते,' : 'Hello,'}
        </h1>
        <p className="text-2xl sm:text-3xl font-medium text-zinc-400 mb-3 sm:mb-4 tracking-tight text-center">
          {lang === 'hi' ? 'मैं सार्थक एआई हूँ' : "I'm Sarthak AI"}
        </p>

        {/* Tagline */}
        <p className="text-[13px] sm:text-[15px] text-zinc-400 font-medium tracking-tight mb-7 sm:mb-9 text-center max-w-md">
          {lang === 'hi'
            ? 'नीचे टाइप करें और सरकारी योजनाओं की पात्रता जांचें।'
            : 'Type a message below to check eligibility, find schemes, or get document guidance.'}
        </p>

        {/* Capability Cards — 2×2 grid */}
        <div className="grid grid-cols-2 gap-2 sm:gap-3 w-full">
          {capabilities.map((cap, idx) => (
            <div
              key={idx}
              className="flex flex-col gap-2 p-3 sm:p-4 rounded-xl sm:rounded-2xl bg-white border border-zinc-100 hover:border-green-200 hover:shadow-md hover:shadow-green-50/60 transition-all duration-200"
            >
              <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-lg bg-green-50 border border-green-100 flex items-center justify-center text-green-600 shrink-0">
                <cap.icon className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
              </div>
              <p className="text-[12px] sm:text-[13px] font-bold text-zinc-800 leading-snug">{cap.title}</p>
              <p className="text-[10px] sm:text-[11px] text-zinc-400 font-medium leading-relaxed">{cap.desc}</p>
            </div>
          ))}
        </div>

      </div>



    </div>
  );
}

export default memo(WelcomeHero);
