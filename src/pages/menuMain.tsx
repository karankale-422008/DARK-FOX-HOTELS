import { StrictMode, useEffect, useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import '../index.css';
import { DarkFoxProvider, useDarkFox } from '../data/store';
import { PageShell } from '../components/PageShell';
import { UserMenuDashboard } from '../dashboards/UserMenuDashboard';

function MenuPage() {
  const { activeHotel, recordScan } = useDarkFox();
  const recordedRef = useRef(false);
  const [justScanned, setJustScanned] = useState(false);

  // When a guest loads /menu.html?slug=... (e.g., by scanning a QR code),
  // automatically call POST /api/scans once so Company & Hotel dashboards update live!
  useEffect(() => {
    if (!activeHotel || recordedRef.current) return;
    const params = new URLSearchParams(window.location.search);
    if (params.get('slug') || params.get('hotelId') || params.get('scan') === '1') {
      recordedRef.current = true;
      const table = params.get('table') || undefined;
      void recordScan(activeHotel.id, table).then(() => {
        setJustScanned(true);
      });
    }
  }, [activeHotel, recordScan]);

  const goToHotelStyle = (hotelId: string) => {
    window.location.href = `/hotel.html?hotelId=${encodeURIComponent(hotelId)}`;
  };

  return (
    <UserMenuDashboard
      justScanned={justScanned}
      onEditHotelStyle={goToHotelStyle}
    />
  );
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <DarkFoxProvider>
      <PageShell current="user">
        <MenuPage />
      </PageShell>
    </DarkFoxProvider>
  </StrictMode>
);
