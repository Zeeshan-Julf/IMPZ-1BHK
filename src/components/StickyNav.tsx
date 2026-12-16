import React from 'react';
import { trackIMPZEvent, triggerProgrammaticScrollToCharges } from '../lib/metaPixel';

const WHATSAPP_NUMBER = '971556401662';
const WHATSAPP_MESSAGE =
  "Hi, I'm interested in renting the 1-bedroom apartment at Centrium Tower 3, IMPZ. I'd like to discuss this further.";
const WHATSAPP_URL = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(WHATSAPP_MESSAGE)}`;

interface StickyNavProps {
  headerRef: React.RefObject<HTMLElement | null>;
}

export function StickyNav({ headerRef }: StickyNavProps) {
  const handleWhatsAppClick = () => {
    trackIMPZEvent('IMPZ_WhatsAppNow');
  };

  const handleViewChargesClick = () => {
    triggerProgrammaticScrollToCharges();
  };

  return (
    <header
      ref={headerRef}
      id="sticky-bar"
      className="sticky top-0 z-30 bg-white border-b border-[#e6e6e6] px-2 py-2"
      style={{
        paddingTop: 'max(8px, env(safe-area-inset-top))',
        paddingRight: 'max(8px, env(safe-area-inset-right))',
        paddingLeft: 'max(8px, env(safe-area-inset-left))',
      }}
    >
      <nav
        aria-label="Property contact and rental charges navigation"
        className="flex items-center gap-2 max-w-[640px] mx-auto"
      >
        <a
          id="whatsapp-now-btn"
          href={WHATSAPP_URL}
          target="_blank"
          rel="noopener noreferrer"
          onClick={handleWhatsAppClick}
          className="flex-1 min-w-0 min-h-[44px] inline-flex items-center justify-center gap-1.5 px-2.5 py-2 rounded-[8px] bg-[#073763] text-white font-semibold text-[15px] max-[360px]:text-[14px] leading-[1.2] whitespace-nowrap no-underline touch-manipulation select-none transition-[filter] duration-150 hover:brightness-110 focus:outline-none focus-visible:outline-[3px] focus-visible:outline-[#ffb000] focus-visible:outline-offset-2"
        >
          <svg
            viewBox="0 0 24 24"
            aria-hidden="true"
            focusable="false"
            className="w-5 h-5 max-[360px]:w-[18px] max-[360px]:h-[18px] shrink-0 fill-current"
          >
            <path d="M12.04 2C6.58 2 2.13 6.45 2.13 11.91c0 1.75.46 3.45 1.32 4.95L2.05 22l5.25-1.38c1.45.79 3.08 1.21 4.74 1.21 5.46 0 9.91-4.45 9.91-9.91 0-2.65-1.03-5.14-2.9-7.01A9.816 9.816 0 0 0 12.04 2m5.81 14.01c-.25.7-1.43 1.34-1.98 1.42-.51.07-1.15.1-1.86-.12-.43-.14-.98-.32-1.69-.63-2.98-1.29-4.92-4.29-5.07-4.49-.15-.2-1.21-1.61-1.21-3.07 0-1.46.76-2.18 1.03-2.48.27-.3.59-.37.79-.37.2 0 .4 0 .57.01.18.01.43-.07.67.51.25.6.85 2.07.92 2.22.07.15.12.33.02.53-.1.2-.15.33-.3.5-.15.17-.31.39-.45.52-.15.15-.3.31-.13.61.17.3.77 1.27 1.65 2.05 1.13 1.01 2.09 1.32 2.39 1.47.3.15.47.12.64-.07.17-.2.74-.86.94-1.16.2-.3.4-.25.67-.15.27.1 1.73.82 2.03.97.3.15.5.22.57.35.07.12.07.72-.18 1.42Z" />
          </svg>
          <span>WhatsApp Now</span>
        </a>

        <button
          id="view-charges-btn"
          type="button"
          onClick={handleViewChargesClick}
          className="flex-1 min-w-0 min-h-[44px] inline-flex items-center justify-center gap-1.5 px-2.5 py-2 rounded-[8px] bg-[#E5B01A] text-[#0B192C] font-semibold text-[15px] max-[360px]:text-[14px] leading-[1.2] whitespace-nowrap border-0 cursor-pointer touch-manipulation select-none transition-[filter] duration-150 hover:brightness-95 focus:outline-none focus-visible:outline-[3px] focus-visible:outline-[#073763] focus-visible:outline-offset-2"
        >
          <svg
            viewBox="0 0 24 24"
            aria-hidden="true"
            focusable="false"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="w-5 h-5 max-[360px]:w-[18px] max-[360px]:h-[18px] shrink-0"
          >
            <path d="M5 2.5h14v19l-2.33-1.5-2.33 1.5L12 20l-2.33 1.5L7.33 20 5 21.5z" />
            <path d="M8.5 7.5h7M8.5 11.5h7M8.5 15.5h4" />
          </svg>
          <span>View Charges</span>
        </button>
      </nav>
    </header>
  );
}
