import { trackIMPZEvent } from '../lib/metaPixel';

const PHONE_LINK = 'tel:+971556401662';

export function CallForClarification() {
  const handleCallClick = () => {
    trackIMPZEvent('IMPZ_CallNow');
  };

  return (
    <section
      aria-labelledby="clarification-heading"
      className="max-w-[640px] mx-auto pt-3 text-center bg-white"
      style={{
        paddingRight: 'max(16px, env(safe-area-inset-right))',
        paddingBottom: 'calc(28px + env(safe-area-inset-bottom))',
        paddingLeft: 'max(16px, env(safe-area-inset-left))',
      }}
    >
      <h2
        id="clarification-heading"
        className="mt-2 mb-2 text-[22px] leading-[1.25] font-bold text-[#073763]"
      >
        Interested in This Property?
      </h2>
      <p className="mt-0 mb-4 text-[16px] leading-[1.5] text-[#334155]">
        Have questions or want to discuss further? Speak directly with our team.
      </p>
      <a
        id="call-now-btn"
        href={PHONE_LINK}
        onClick={handleCallClick}
        className="flex items-center justify-center gap-2 w-full min-h-[52px] px-4 py-3 rounded-[10px] bg-[#073763] text-white no-underline font-bold text-[18px] leading-[1.2] touch-manipulation select-none transition-[filter] duration-150 hover:brightness-110 focus:outline-none focus-visible:outline-[3px] focus-visible:outline-[#ffb000] focus-visible:outline-offset-2"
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
          className="w-[22px] h-[22px] shrink-0"
        >
          <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z" />
        </svg>
        <span>Call Now</span>
      </a>
    </section>
  );
}
