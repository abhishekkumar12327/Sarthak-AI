import { FileText } from 'lucide-react';
import { memo } from 'react';

interface FloatingActionButtonProps {
  onClick: () => void;
}

// Floating action button for mobile devices.
function FloatingActionButton({ onClick }: FloatingActionButtonProps) {
  return (
    <button
      onClick={onClick}
      className="fixed bottom-24 right-6 z-50 w-14 h-14 rounded-full flex items-center justify-center md:hidden transition-transform duration-200 hover:scale-110 active:scale-95"
      style={{
        background: 'linear-gradient(135deg, #16a34a, #4ade80)',
        boxShadow: '0 8px 24px rgba(22, 163, 74, 0.5)',
      }}
    >
      <FileText className="w-6 h-6" style={{ color: '#ffffff' }} />
    </button>
  );
}

export default memo(FloatingActionButton);
