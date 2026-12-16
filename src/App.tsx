/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useEffect, useRef } from 'react';
import { StickyNav } from './components/StickyNav';
import { BrochureGallery } from './components/BrochureGallery';
import { CallForClarification } from './components/CallForClarification';
import { initIMPZEngagement, registerIMPZElements } from './lib/metaPixel';

export default function App() {
  const headerRef = useRef<HTMLElement | null>(null);
  const brochureRef = useRef<HTMLDivElement | null>(null);
  const rentalChargesRef = useRef<HTMLImageElement | null>(null);

  useEffect(() => {
    const elements = {
      headerEl: headerRef.current,
      brochureEl: brochureRef.current,
      rentalChargesEl: rentalChargesRef.current,
    };

    initIMPZEngagement(elements);
    registerIMPZElements(elements);
  }, []);

  return (
    <div className="min-h-screen bg-white text-[#111827]">
      <StickyNav headerRef={headerRef} />
      <main>
        <h1 className="sr-only">
          Practical 1BHK Apartment for Rent in Centrium Tower 3, Dubai Production City (IMPZ) — Shelters Star Real Estate LLC
        </h1>
        <BrochureGallery
          brochureRef={brochureRef}
          rentalChargesRef={rentalChargesRef}
        />
        <CallForClarification />
      </main>
    </div>
  );
}
