import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createSeedDatabase } from './seedData.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DB_PATH = path.join(__dirname, 'db.json');

/** @type {Set<import('node:http').ServerResponse>} */
const sseClients = new Set();

function loadDb() {
  try {
    if (fs.existsSync(DB_PATH)) {
      const parsed = JSON.parse(fs.readFileSync(DB_PATH, 'utf8'));
      if (parsed && Array.isArray(parsed.hotels)) {
        if (!Array.isArray(parsed.recentScans)) parsed.recentScans = [];
        if (!Array.isArray(parsed.orders)) parsed.orders = [];
        return parsed;
      }
    }
  } catch {
    // fall through to seed
  }
  const seeded = createSeedDatabase();
  saveDb(seeded);
  return seeded;
}

function saveDb(db) {
  fs.writeFileSync(DB_PATH, JSON.stringify(db, null, 2), 'utf8');
}

function slugify(name, city) {
  return `${name}-${city}`
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

function makeInitials(name) {
  return (
    name
      .replace(/^the\s+/i, '')
      .split(/\s+/)
      .slice(0, 2)
      .map((w) => w[0]?.toUpperCase() || '')
      .join('') || 'DF'
  );
}

function broadcast(event) {
  const payload = `data: ${JSON.stringify({
    ...event,
    timestamp: new Date().toISOString(),
  })}\n\n`;
  for (const res of sseClients) {
    try {
      res.write(payload);
    } catch {
      sseClients.delete(res);
    }
  }
}

function sendJson(res, status, data) {
  const body = JSON.stringify(data);
  res.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store',
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Methods': 'GET,POST,PATCH,PUT,DELETE,OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type',
  });
  res.end(body);
}

async function readBody(req) {
  return new Promise((resolve, reject) => {
    let raw = '';
    req.on('data', (chunk) => {
      raw += chunk;
      if (raw.length > 5_000_000) {
        reject(new Error('Payload too large'));
      }
    });
    req.on('end', () => {
      if (!raw) return resolve({});
      try {
        resolve(JSON.parse(raw));
      } catch (err) {
        reject(err);
      }
    });
    req.on('error', reject);
  });
}

function summarizeDb(db) {
  const totalHotels = db.hotels.length;
  const activeHotels = db.hotels.filter((h) => h.status === 'active').length;
  const onboardingHotels = db.hotels.filter((h) => h.status === 'onboarding').length;
  const totalScans = db.hotels.reduce((s, h) => s + h.totalScans, 0);
  const todayScans = db.hotels.reduce((s, h) => s + h.todayScans, 0);
  const uniqueCities = new Set(db.hotels.map((h) => h.city)).size;
  return {
    totalHotels,
    activeHotels,
    onboardingHotels,
    totalScans,
    todayScans,
    uniqueCities,
    avgScansPerHotel: totalHotels ? Math.round(totalScans / totalHotels) : 0,
    totalOrders: db.orders.length,
  };
}

/**
 * Handles all /api/* requests for both Vite dev/preview middleware and production Node server.
 * Returns true if the request was handled, false otherwise.
 */
export async function handleApiRequest(req, res) {
  const reqUrl = new URL(req.url || '/', 'http://localhost');
  const pathname = reqUrl.pathname;

  if (!pathname.startsWith('/api/')) {
    return false;
  }

  const method = (req.method || 'GET').toUpperCase();

  if (method === 'OPTIONS') {
    res.writeHead(204, {
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'GET,POST,PATCH,PUT,DELETE,OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type',
    });
    res.end();
    return true;
  }

  // SSE real-time stream: GET /api/events
  if (pathname === '/api/events' && method === 'GET') {
    res.writeHead(200, {
      'Content-Type': 'text/event-stream; charset=utf-8',
      'Cache-Control': 'no-cache, no-transform',
      Connection: 'keep-alive',
      'Access-Control-Allow-Origin': '*',
    });
    res.write(`data: ${JSON.stringify({ type: 'connected', timestamp: new Date().toISOString() })}\n\n`);
    sseClients.add(res);

    const keepAlive = setInterval(() => {
      try {
        res.write(': ping\n\n');
      } catch {
        clearInterval(keepAlive);
        sseClients.delete(res);
      }
    }, 25000);

    req.on('close', () => {
      clearInterval(keepAlive);
      sseClients.delete(res);
    });
    return true;
  }

  try {
    const db = loadDb();

    // GET /api/health
    if (pathname === '/api/health' && method === 'GET') {
      sendJson(res, 200, {
        status: 'ok',
        service: 'dark-fox-internal-api',
        uptimeSeconds: Math.round(process.uptime()),
        connectedClients: sseClients.size,
        summary: summarizeDb(db),
      });
      return true;
    }

    // POST /api/reset
    if (pathname === '/api/reset' && method === 'POST') {
      const fresh = createSeedDatabase();
      saveDb(fresh);
      broadcast({ type: 'db:reset', summary: 'Database reset to demo seed' });
      sendJson(res, 200, { ok: true, hotels: fresh.hotels, recentScans: fresh.recentScans });
      return true;
    }

    // GET /api/hotels
    if (pathname === '/api/hotels' && method === 'GET') {
      const statusFilter = reqUrl.searchParams.get('status');
      const search = (reqUrl.searchParams.get('search') || '').trim().toLowerCase();
      const hotels = db.hotels.filter((h) => {
        if (statusFilter && statusFilter !== 'all' && h.status !== statusFilter) return false;
        if (!search) return true;
        return (
          h.name.toLowerCase().includes(search) ||
          h.city.toLowerCase().includes(search) ||
          h.state.toLowerCase().includes(search) ||
          h.address.toLowerCase().includes(search)
        );
      });
      sendJson(res, 200, { hotels, summary: summarizeDb(db) });
      return true;
    }

    // POST /api/hotels
    if (pathname === '/api/hotels' && method === 'POST') {
      const body = await readBody(req);
      if (!body.name || !String(body.name).trim()) {
        sendJson(res, 400, { error: 'Hotel name is required' });
        return true;
      }
      const name = String(body.name).trim();
      const city = String(body.city || 'Mumbai').trim();
      const id = `hotel-${Date.now()}`;
      const newHotel = {
        id,
        slug: slugify(name, city),
        name,
        tagline: body.tagline || 'Boutique Kitchen & Dining',
        description:
          body.description || `Partner hospitality venue in ${city} powered by Dark Fox QR Menus.`,
        city,
        state: body.state || 'Maharashtra',
        country: body.country || 'India',
        address: body.address || `${city} City Centre`,
        lat: Number(body.lat) || 19.076,
        lng: Number(body.lng) || 72.8777,
        phone: body.phone || '+91 98000 00000',
        email: body.email || `hello@${name.toLowerCase().replace(/\s+/g, '')}.in`,
        hours: body.hours || '11:00 AM – 11:30 PM',
        wifiName: body.wifiName || `${name.split(' ')[0]}_Guest`,
        currency: body.currency || '₹',
        tableCount: Number(body.tableCount) || 20,
        joinedDate: new Date().toISOString().slice(0, 10),
        status: body.status || 'active',
        rating: 4.8,
        totalScans: 0,
        todayScans: 0,
        monthlyGrowthPct: 100,
        themeId: body.themeId || 'obsidian-noir',
        layoutId: body.layoutId || 'editorial',
        accentColor: body.accentColor || '#E07A3D',
        coverGradient:
          body.coverGradient || 'linear-gradient(135deg, #2B1A12 0%, #111318 100%)',
        logoInitials: makeInitials(name),
        scanHistory: ['Dec 13', 'Dec 14', 'Dec 15', 'Dec 16', 'Dec 17', 'Dec 18', 'Dec 19'].map(
          (date) => ({ date, scans: 0 })
        ),
        categories: Array.isArray(body.categories) && body.categories.length
          ? body.categories
          : ['Starters', 'Mains', 'Drinks'],
        menu: Array.isArray(body.menu)
          ? body.menu
          : [
              {
                id: `starter-${Date.now()}`,
                name: 'House Signature Tasting Plate',
                category: 'Starters',
                price: 580,
                description:
                  'Chef-curated seasonal appetizer finished with herb oil and crisp microgreens.',
                dietary: 'veg',
                available: true,
                popular: true,
                prepTime: '12 min',
              },
              {
                id: `main-${Date.now()}`,
                name: 'Charcoal Roasted Main Course',
                category: 'Mains',
                price: 940,
                description:
                  'Slow-roasted specialty entrée served with house spice jus and warm artisan bread.',
                dietary: 'non-veg',
                available: true,
                prepTime: '18 min',
              },
            ],
      };

      db.hotels.unshift(newHotel);
      saveDb(db);
      broadcast({ type: 'hotels:created', hotelId: newHotel.id, hotelName: newHotel.name });
      sendJson(res, 201, { hotel: newHotel });
      return true;
    }

    // Match /api/hotels/:idOrSlug
    const hotelMatch = pathname.match(/^\/api\/hotels\/([^/]+)$/);
    if (hotelMatch) {
      const idOrSlug = decodeURIComponent(hotelMatch[1]);
      const hotel = db.hotels.find((h) => h.id === idOrSlug || h.slug === idOrSlug);
      if (!hotel) {
        sendJson(res, 404, { error: 'Hotel not found' });
        return true;
      }

      if (method === 'GET') {
        sendJson(res, 200, { hotel });
        return true;
      }

      if (method === 'PATCH' || method === 'PUT') {
        const patch = await readBody(req);
        const allowed = [
          'name',
          'tagline',
          'description',
          'city',
          'state',
          'country',
          'address',
          'phone',
          'email',
          'hours',
          'wifiName',
          'currency',
          'tableCount',
          'status',
          'themeId',
          'layoutId',
          'accentColor',
          'coverGradient',
          'coverImage',
        ];
        for (const key of allowed) {
          if (patch[key] !== undefined) {
            hotel[key] = patch[key];
          }
        }
        if (patch.name) {
          hotel.logoInitials = makeInitials(String(patch.name));
        }
        saveDb(db);
        broadcast({
          type: 'hotel:updated',
          hotelId: hotel.id,
          hotelName: hotel.name,
          fields: Object.keys(patch),
        });
        sendJson(res, 200, { hotel });
        return true;
      }
    }

    // Match /api/hotels/:id/categories
    const catMatch = pathname.match(/^\/api\/hotels\/([^/]+)\/categories$/);
    if (catMatch && method === 'POST') {
      const idOrSlug = decodeURIComponent(catMatch[1]);
      const hotel = db.hotels.find((h) => h.id === idOrSlug || h.slug === idOrSlug);
      if (!hotel) {
        sendJson(res, 404, { error: 'Hotel not found' });
        return true;
      }
      const body = await readBody(req);
      const clean = String(body.category || '').trim();
      if (!clean) {
        sendJson(res, 400, { error: 'Category name required' });
        return true;
      }
      if (!hotel.categories.includes(clean)) {
        hotel.categories.push(clean);
        saveDb(db);
        broadcast({ type: 'menu:updated', hotelId: hotel.id, hotelName: hotel.name });
      }
      sendJson(res, 201, { categories: hotel.categories, hotel });
      return true;
    }

    // Match /api/hotels/:id/menu
    const menuMatch = pathname.match(/^\/api\/hotels\/([^/]+)\/menu$/);
    if (menuMatch) {
      const idOrSlug = decodeURIComponent(menuMatch[1]);
      const hotel = db.hotels.find((h) => h.id === idOrSlug || h.slug === idOrSlug);
      if (!hotel) {
        sendJson(res, 404, { error: 'Hotel not found' });
        return true;
      }

      if (method === 'GET') {
        sendJson(res, 200, {
          hotelId: hotel.id,
          categories: hotel.categories,
          menu: hotel.menu,
        });
        return true;
      }

      if (method === 'POST') {
        const body = await readBody(req);
        if (!body.name || !String(body.name).trim()) {
          sendJson(res, 400, { error: 'Dish name required' });
          return true;
        }
        const newItem = {
          id: `item-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          name: String(body.name).trim(),
          category: String(body.category || hotel.categories[0] || 'Mains'),
          price: Number(body.price) || 0,
          description: String(body.description || '').trim(),
          dietary: body.dietary || 'veg',
          available: body.available !== false,
          popular: Boolean(body.popular),
          spicy: Boolean(body.spicy),
          prepTime: body.prepTime ? String(body.prepTime) : undefined,
          image: body.image ? String(body.image).trim() : undefined,
        };
        if (!hotel.categories.includes(newItem.category)) {
          hotel.categories.push(newItem.category);
        }
        hotel.menu.unshift(newItem);
        saveDb(db);
        broadcast({ type: 'menu:updated', hotelId: hotel.id, hotelName: hotel.name, itemId: newItem.id });
        sendJson(res, 201, { item: newItem, hotel });
        return true;
      }
    }

    // Match /api/hotels/:id/menu/:itemId
    const itemMatch = pathname.match(/^\/api\/hotels\/([^/]+)\/menu\/([^/]+)$/);
    if (itemMatch) {
      const idOrSlug = decodeURIComponent(itemMatch[1]);
      const itemId = decodeURIComponent(itemMatch[2]);
      const hotel = db.hotels.find((h) => h.id === idOrSlug || h.slug === idOrSlug);
      if (!hotel) {
        sendJson(res, 404, { error: 'Hotel not found' });
        return true;
      }
      const idx = hotel.menu.findIndex((m) => m.id === itemId);
      if (idx === -1) {
        sendJson(res, 404, { error: 'Menu item not found' });
        return true;
      }

      if (method === 'PATCH' || method === 'PUT') {
        const patch = await readBody(req);
        hotel.menu[idx] = { ...hotel.menu[idx], ...patch, id: itemId };
        if (patch.category && !hotel.categories.includes(patch.category)) {
          hotel.categories.push(patch.category);
        }
        saveDb(db);
        broadcast({ type: 'menu:updated', hotelId: hotel.id, hotelName: hotel.name, itemId });
        sendJson(res, 200, { item: hotel.menu[idx], hotel });
        return true;
      }

      if (method === 'DELETE') {
        const [removed] = hotel.menu.splice(idx, 1);
        saveDb(db);
        broadcast({ type: 'menu:updated', hotelId: hotel.id, hotelName: hotel.name, itemId });
        sendJson(res, 200, { deleted: removed, hotel });
        return true;
      }
    }

    // GET /api/scans
    if (pathname === '/api/scans' && method === 'GET') {
      const hotelId = reqUrl.searchParams.get('hotelId');
      const events = hotelId
        ? db.recentScans.filter((e) => e.hotelId === hotelId)
        : db.recentScans;
      sendJson(res, 200, {
        summary: summarizeDb(db),
        recentScans: events,
      });
      return true;
    }

    // POST /api/scans
    if (pathname === '/api/scans' && method === 'POST') {
      const body = await readBody(req);
      const idOrSlug = String(body.hotelId || body.slug || '');
      const hotel = db.hotels.find((h) => h.id === idOrSlug || h.slug === idOrSlug);
      if (!hotel) {
        sendJson(res, 404, { error: 'Hotel not found for scan' });
        return true;
      }

      const devices = ['iOS Safari', 'Android Chrome', 'QR Camera'];
      const device = body.device || devices[Math.floor(Math.random() * devices.length)];
      const tableNumber =
        body.tableNumber ||
        `Table ${String(Math.floor(Math.random() * Math.max(1, hotel.tableCount)) + 1).padStart(2, '0')}`;

      hotel.totalScans += 1;
      hotel.todayScans += 1;
      if (hotel.scanHistory.length > 0) {
        const last = hotel.scanHistory[hotel.scanHistory.length - 1];
        last.scans += 1;
      }

      const event = {
        id: `ev-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
        hotelId: hotel.id,
        hotelName: hotel.name,
        tableNumber,
        device,
        timestamp: 'Just now',
        createdAt: new Date().toISOString(),
      };
      db.recentScans.unshift(event);
      db.recentScans = db.recentScans.slice(0, 20);

      saveDb(db);
      broadcast({
        type: 'scan:recorded',
        hotelId: hotel.id,
        hotelName: hotel.name,
        tableNumber,
        totalScans: hotel.totalScans,
      });
      sendJson(res, 201, {
        scan: event,
        totalScans: hotel.totalScans,
        todayScans: hotel.todayScans,
      });
      return true;
    }

    // POST /api/orders (Guest Tray -> Hotel Dashboard internal API!)
    if (pathname === '/api/orders' && method === 'POST') {
      const body = await readBody(req);
      const hotel = db.hotels.find((h) => h.id === body.hotelId || h.slug === body.slug);
      if (!hotel) {
        sendJson(res, 404, { error: 'Hotel not found' });
        return true;
      }
      const order = {
        id: `ord-${Date.now()}`,
        hotelId: hotel.id,
        hotelName: hotel.name,
        tableNumber: body.tableNumber || 'Table 01',
        items: Array.isArray(body.items) ? body.items : [],
        total: Number(body.total) || 0,
        status: 'new',
        createdAt: new Date().toISOString(),
      };
      db.orders.unshift(order);
      db.orders = db.orders.slice(0, 50);
      saveDb(db);
      broadcast({
        type: 'order:created',
        hotelId: hotel.id,
        hotelName: hotel.name,
        tableNumber: order.tableNumber,
        total: order.total,
      });
      sendJson(res, 201, { order });
      return true;
    }

    // GET /api/orders
    if (pathname === '/api/orders' && method === 'GET') {
      const hotelId = reqUrl.searchParams.get('hotelId');
      const orders = hotelId
        ? db.orders.filter((o) => o.hotelId === hotelId)
        : db.orders;
      sendJson(res, 200, { orders });
      return true;
    }

    sendJson(res, 404, { error: `Unknown API route: ${method} ${pathname}` });
    return true;
  } catch (err) {
    sendJson(res, 500, {
      error: err instanceof Error ? err.message : 'Internal server error',
    });
    return true;
  }
}
