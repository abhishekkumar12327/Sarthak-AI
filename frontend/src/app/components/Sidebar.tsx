import { memo } from 'react';
import { CheckSquare, Square, X, FileText, MessageSquare, LayoutGrid } from 'lucide-react';
import { NavLink } from 'react-router-dom';
import { DOCUMENT_TYPES } from '../utils/constants';
import { t, type Language } from '../utils/helpers';

interface SidebarProps {
  selectedDocs: string[];
  onToggleDoc: (docId: string) => void;
  isOpen: boolean;
  onClose: () => void;
  lang: Language;
}

function Sidebar({ selectedDocs, onToggleDoc, isOpen, onClose, lang }: SidebarProps) {
  const navItems = [
    { to: '/app/chat', icon: MessageSquare, label: lang === 'hi' ? 'एआई चैट' : 'AI Assistant' },
  ];

  return (
    <>
      {/* Mobile overlay */}
      {isOpen && (
        <div
          className="fixed inset-0 bg-black/30 z-40 md:hidden"
          onClick={onClose}
        />
      )}

      <aside
        className={`
          fixed md:relative z-50 md:z-auto
          w-72 bg-[#fcfcfd] border-r border-zinc-200/60
          flex flex-col h-full shrink-0
          transform transition-transform duration-300 ease-in-out
          ${isOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0'}
        `}
      >
        {/* Brand + Close (mobile) */}
        <div className="p-6 pb-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 bg-zinc-900 rounded-xl flex items-center justify-center text-lg shadow-lg">
              🌾
            </div>
            <div className="flex flex-col">
              <span className="font-black text-[15px] tracking-tight text-zinc-900">
                {lang === 'hi' ? 'सार्थक एआई' : 'Sarthak AI'}
              </span>
              <span className="text-[10px] text-zinc-400 font-medium">
                {lang === 'hi' ? 'एआई योजना सलाहकार' : 'AI Scheme Advisor'}
              </span>
            </div>
          </div>
          <button
            onClick={onClose}
            className="md:hidden p-1.5 rounded-lg hover:bg-zinc-100 text-zinc-400"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Navigation — AI Chat + Documents only */}
        <nav className="px-4 space-y-1 mb-4">
          {navItems.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              className={({ isActive }) =>
                `flex items-center gap-3.5 px-4 py-2.5 rounded-xl text-[13px] font-bold transition-all ${
                  isActive
                    ? 'bg-white text-zinc-900 shadow-sm border border-zinc-200'
                    : 'text-zinc-400 hover:text-zinc-600 hover:bg-zinc-100/50'
                }`
              }
            >
              <item.icon className="w-4 h-4" />
              <span>{item.label}</span>
            </NavLink>
          ))}
        </nav>

        {/* ═══════════════════════════════════════
             Document Checklist
             "Farmer ticks documents they already have"
           ═══════════════════════════════════════ */}
        <div className="flex-1 overflow-y-auto px-4">
          <div className="mb-3">
            <div className="flex items-center gap-2 px-2 mb-1">
              <FileText className="w-3.5 h-3.5 text-green-600" />
              <span className="text-[10px] font-black uppercase tracking-widest text-zinc-900">
                {lang === 'hi' ? 'आपके दस्तावेज़' : 'Your Documents'}
              </span>
            </div>
            <p className="text-[10px] text-zinc-400 font-medium px-2 mb-3">
              {lang === 'hi'
                ? 'जो दस्तावेज़ आपके पास हैं उन पर टिक करें'
                : 'Tick documents you already have'}
            </p>

          </div>

          {/* Document checkboxes */}
          <div className="space-y-1 pb-4">
            {DOCUMENT_TYPES.map((doc) => {
              const isSelected = selectedDocs.includes(doc.id);
              return (
                <button
                  key={doc.id}
                  onClick={() => onToggleDoc(doc.id)}
                  className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-left transition-all ${
                    isSelected
                      ? 'bg-green-50 border border-green-200 text-green-800'
                      : 'hover:bg-zinc-50 border border-transparent text-zinc-500'
                  }`}
                >
                  {isSelected ? (
                    <CheckSquare className="w-4 h-4 text-green-600 shrink-0" />
                  ) : (
                    <Square className="w-4 h-4 text-zinc-300 shrink-0" />
                  )}
                  <span className={`text-[13px] font-semibold ${isSelected ? 'text-green-800' : 'text-zinc-600'}`}>
                    {t(doc.name, lang)}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Selected count + Trust badge */}
        <div className="p-4 mt-auto border-t border-zinc-100">
          <div className="flex items-center justify-between mb-3 px-1">
            <span className="text-[10px] font-black uppercase tracking-widest text-zinc-400">
              {lang === 'hi' ? 'चयनित' : 'Selected'}
            </span>
            <span className="text-[12px] font-black text-green-600">
              {selectedDocs.length} / {DOCUMENT_TYPES.length}
            </span>
          </div>
        </div>
      </aside>
    </>
  );
}

export default memo(Sidebar);
