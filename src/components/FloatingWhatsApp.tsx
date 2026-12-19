import { MessageCircle } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { buildWhatsAppUrl } from '../lib/format';

export function FloatingWhatsApp() {
  const { showroomInfo } = useStore();
  return (
    <a
      href={buildWhatsAppUrl(
        'Assalam-o-Alaikum Furniture Art, I would like assistance with furniture selection.',
        showroomInfo.phone,
      )}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Chat with Furniture Art on WhatsApp"
      className="fixed bottom-5 right-5 z-30 inline-flex items-center gap-2 px-4 py-3 bg-[#1E3F2B] text-[#FAF7F2] text-xs font-medium shadow-lg hover:bg-[#173222] transition-transform duration-200 hover:-translate-y-0.5"
    >
      <MessageCircle className="w-4 h-4 shrink-0" />
      <span className="hidden sm:inline whitespace-nowrap">WhatsApp Concierge</span>
    </a>
  );
}
