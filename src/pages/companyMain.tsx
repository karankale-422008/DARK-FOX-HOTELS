import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import '../index.css';
import { DarkFoxProvider, useDarkFox } from '../data/store';
import { PageShell } from '../components/PageShell';
import { CompanyDashboard } from '../dashboards/CompanyDashboard';

function CompanyPage() {
  const { hotels } = useDarkFox();

  const goToHotel = (hotelId: string) => {
    window.location.href = `/hotel.html?hotelId=${encodeURIComponent(hotelId)}`;
  };

  const goToMenu = (hotelId: string) => {
    const found = hotels.find((h) => h.id === hotelId);
    const param = found
      ? `slug=${encodeURIComponent(found.slug)}`
      : `hotelId=${encodeURIComponent(hotelId)}`;
    window.location.href = `/menu.html?${param}`;
  };

  return (
    <CompanyDashboard onOpenHotelDashboard={goToHotel} onOpenUserMenu={goToMenu} />
  );
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <DarkFoxProvider>
      <PageShell current="company">
        <CompanyPage />
      </PageShell>
    </DarkFoxProvider>
  </StrictMode>
);
