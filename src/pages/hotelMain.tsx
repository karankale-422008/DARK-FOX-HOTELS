import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import '../index.css';
import { DarkFoxProvider, useDarkFox } from '../data/store';
import { PageShell } from '../components/PageShell';
import { HotelDashboard } from '../dashboards/HotelDashboard';

function HotelPage() {
  const { hotels } = useDarkFox();

  const goToMenu = (hotelId: string) => {
    const found = hotels.find((h) => h.id === hotelId);
    const param = found
      ? `slug=${encodeURIComponent(found.slug)}`
      : `hotelId=${encodeURIComponent(hotelId)}`;
    window.location.href = `/menu.html?${param}`;
  };

  return <HotelDashboard onOpenUserMenu={goToMenu} />;
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <DarkFoxProvider>
      <PageShell current="hotel">
        <HotelPage />
      </PageShell>
    </DarkFoxProvider>
  </StrictMode>
);
