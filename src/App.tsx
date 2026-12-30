/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useEffect, useState } from 'react';
import { AdminPanel } from './components/AdminPanel';
import { AmenitiesPoliciesSection } from './components/AmenitiesPoliciesSection';
import { BookingSection } from './components/BookingSection';
import { ConciergeWidget } from './components/ConciergeWidget';
import { FaqSection } from './components/FaqSection';
import { Footer } from './components/Footer';
import { Header } from './components/Header';
import { HeroSection } from './components/HeroSection';
import { LocationSection } from './components/LocationSection';
import { MobileStickyBar } from './components/MobileStickyBar';
import { RoomsSection } from './components/RoomsSection';
import type { RoomId } from './data/hotelData';

export default function App() {
  const [selectedRoomId, setSelectedRoomId] = useState<RoomId>('standard');
  const [mapsQuotaExceeded, setMapsQuotaExceeded] = useState(false);
  const [showAdmin, setShowAdmin] = useState(false);

  useEffect(() => {
    const handleQuotaExceeded = () => setMapsQuotaExceeded(true);
    window.addEventListener('gmp-quota-exceeded', handleQuotaExceeded);

    const checkAdminHash = () => {
      if (window.location.hash === '#admin') {
        setShowAdmin(true);
      }
    };
    checkAdminHash();
    window.addEventListener('hashchange', checkAdminHash);

    return () => {
      window.removeEventListener('gmp-quota-exceeded', handleQuotaExceeded);
      window.removeEventListener('hashchange', checkAdminHash);
    };
  }, []);

  const handleCloseAdmin = () => {
    setShowAdmin(false);
    window.history.replaceState(null, '', window.location.pathname);
  };

  const handleSelectRoom = (roomId: RoomId) => {
    setSelectedRoomId(roomId);
    const bookingElement = document.getElementById('booking');
    if (bookingElement) {
      bookingElement.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <div className="min-h-screen bg-[#FAF9F6] text-[#171614]">
      {mapsQuotaExceeded && (
        <div className="sticky top-0 z-50 border-b border-amber-200 bg-amber-50 px-4 py-2.5 text-center text-xs text-amber-900 shadow-sm md:text-sm">
          <span>
            Google Maps Platform quota reached. If you are the app owner, visit{' '}
            <a
              href="https://google.com"
              target="_blank"
              rel="noopener noreferrer"
              className="font-semibold text-amber-950 underline hover:text-amber-800"
            >
              maps developer site
            </a>{' '}
            for instructions to update your account.
          </span>
        </div>
      )}
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-md focus:bg-[#171614] focus:px-4 focus:py-2 focus:text-sm focus:font-medium focus:text-white"
      >
        Skip to main content
      </a>
      <Header />
      <main id="main-content">
        <HeroSection />
        <RoomsSection onSelectRoom={handleSelectRoom} />
        <AmenitiesPoliciesSection />
        <BookingSection selectedRoomId={selectedRoomId} onRoomChange={setSelectedRoomId} />
        <LocationSection />
        <FaqSection />
      </main>
      <Footer />
      <MobileStickyBar />
      <ConciergeWidget />
      {showAdmin && <AdminPanel onClose={handleCloseAdmin} />}
    </div>
  );
}
