import React from 'react';
import { BROCHURE_IMAGES } from '../data/brochureImages';

interface BrochureGalleryProps {
  brochureRef: React.RefObject<HTMLDivElement | null>;
  rentalChargesRef: React.RefObject<HTMLImageElement | null>;
}

export function BrochureGallery({
  brochureRef,
  rentalChargesRef,
}: BrochureGalleryProps) {
  return (
    <section
      ref={brochureRef}
      aria-label="Centrium Tower 3 IMPZ 1-Bedroom Apartment Brochure"
      className="flex flex-col items-center gap-[5px] py-[5px] mx-auto max-w-[1536px] bg-white"
    >
      {BROCHURE_IMAGES.map((item) => {
        const isFirst = item.index === 1;
        return (
          <img
            key={item.id}
            id={item.isRentalCharges ? 'rental-charges' : undefined}
            ref={item.isRentalCharges ? rentalChargesRef : undefined}
            src={item.src}
            alt={item.alt}
            width={item.width}
            height={item.height}
            loading={isFirst ? 'eager' : 'lazy'}
            fetchPriority={isFirst ? 'high' : undefined}
            decoding={isFirst ? 'sync' : 'async'}
            className="block w-full max-w-[1536px] h-auto aspect-[3/2] bg-[#f8f6ef]"
          />
        );
      })}
    </section>
  );
}
