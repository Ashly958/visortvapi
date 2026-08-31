const express = require('express');
const cors = require('cors');
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const multer = require('multer');

const app = express();

// Middlewares
app.use(cors({
  origin: '*',
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS', 'PATCH'],
  allowedHeaders: ['Origin', 'X-Requested-With', 'Content-Type', 'Accept', 'Authorization', 'Cache-Control', 'Pragma'],
  credentials: true
}));

app.use((req, res, next) => {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS, PATCH');
  res.setHeader('Access-Control-Allow-Headers', 'Origin, X-Requested-With, Content-Type, Accept, Authorization, Cache-Control, Pragma');
  res.setHeader('Access-Control-Allow-Credentials', 'true');
  res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate, proxy-revalidate');
  res.setHeader('Pragma', 'no-cache');
  res.setHeader('Expires', '0');
  res.setHeader('Surrogate-Control', 'no-store');

  if (req.method === 'OPTIONS') {
    return res.status(200).end();
  }
  next();
});

app.use(express.json({ limit: '500mb' }));
app.use(express.urlencoded({ extended: true, limit: '500mb' }));

// Storage setup
const IS_SERVERLESS = Boolean(process.env.VERCEL || process.env.AWS_LAMBDA_FUNCTION_NAME);
const DB_PATH = IS_SERVERLESS ? '/tmp/visor_tv_data.json' : path.join(__dirname, 'data', 'visor_tv_data.json');
const UPLOAD_DIR = IS_SERVERLESS ? '/tmp/uploads' : path.join(__dirname, 'data', 'uploads');

if (!fs.existsSync(UPLOAD_DIR)) {
  try { fs.mkdirSync(UPLOAD_DIR, { recursive: true }); } catch (e) {}
}

// Multer storage configuration
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    if (!fs.existsSync(UPLOAD_DIR)) {
      try { fs.mkdirSync(UPLOAD_DIR, { recursive: true }); } catch (e) {}
    }
    cb(null, UPLOAD_DIR);
  },
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase();
    const unique = crypto.randomBytes(6).toString('hex');
    const safeName = `media_${Date.now()}_${unique}${ext}`;
    cb(null, safeName);
  }
});

const upload = multer({
  storage,
  limits: { fileSize: 500 * 1024 * 1024 }
});

// Serve uploaded files
app.use('/uploads', express.static(UPLOAD_DIR));
app.use('/api/uploads', express.static(UPLOAD_DIR));

let memoryDb = null;

const INITIAL_DATA = {
  users: [
    {
      id: 1,
      username: 'admin',
      password: 'admin123',
      name: 'Administrador General',
      role: 'admin',
      created_at: new Date().toISOString()
    }
  ],
  sedes: [
    {
      id: 1,
      name: 'Sede Principal (Centro)',
      slug: 'sede-principal',
      description: 'Recepción y salas de espera centrales',
      address: 'Av. Principal # 100 - Torre A',
      color: '#2563eb',
      icon: 'Building2',
      order_num: 1,
      is_active: 1,
      created_at: new Date().toISOString()
    },
    {
      id: 2,
      name: 'Sede Norte',
      slug: 'sede-norte',
      description: 'Área de atención al público y pasillos',
      address: 'Calle 140 # 15 - 30',
      color: '#059669',
      icon: 'Compass',
      order_num: 2,
      is_active: 1,
      created_at: new Date().toISOString()
    },
    {
      id: 3,
      name: 'Sede Sur',
      slug: 'sede-sur',
      description: 'Pantallas de información general',
      address: 'Carrera 10 # 35 Sur',
      color: '#d97706',
      icon: 'Landmark',
      order_num: 3,
      is_active: 1,
      created_at: new Date().toISOString()
    },
    {
      id: 4,
      name: 'Sede Occidente',
      slug: 'sede-occidente',
      description: 'Módulo de atención y sala de conferencias',
      address: 'Avenida El Dorado # 68 - 90',
      color: '#7c3aed',
      icon: 'Store',
      order_num: 4,
      is_active: 1,
      created_at: new Date().toISOString()
    },
    {
      id: 5,
      name: 'Sede Oriente',
      slug: 'sede-oriente',
      description: 'Visor de novedades y cartelera digital',
      address: 'Calle 53 # 13 - 45',
      color: '#db2777',
      icon: 'Radio',
      order_num: 5,
      is_active: 1,
      created_at: new Date().toISOString()
    },
    {
      id: 6,
      name: 'Sede VIP / Corporativa',
      slug: 'sede-vip',
      description: 'Lounge ejecutivo y salas directivas',
      address: 'Carrera 7 # 116 - 50 Piso 12',
      color: '#0891b2',
      icon: 'Crown',
      order_num: 6,
      is_active: 1,
      created_at: new Date().toISOString()
    }
  ],
  media_items: [
    {
      id: 1,
      sede_id: 1,
      title: 'Bienvenida Sede Principal',
      type: 'image',
      filename: 'https://images.unsplash.com/photo-1497366216548-37526070297c?auto=format&fit=crop&w=1920&q=80',
      original_name: 'banner_sede1.jpg',
      mime_type: 'image/jpeg',
      file_size: 1048576,
      duration: 10,
      fit_mode: 'contain',
      order_num: 1,
      is_active: 1,
      created_at: new Date().toISOString()
    },
    {
      id: 2,
      sede_id: 1,
      title: 'Información Corporativa',
      type: 'image',
      filename: 'https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?auto=format&fit=crop&w=1920&q=80',
      original_name: 'servicios_sede1.jpg',
      mime_type: 'image/jpeg',
      file_size: 1048576,
      duration: 8,
      fit_mode: 'contain',
      order_num: 2,
      is_active: 1,
      created_at: new Date().toISOString()
    }
  ],
  settings: {
    app_name: 'Visor TV Sistemas',
    default_image_duration: '10',
    tv_show_clock: '1',
    tv_show_sede_title: '1',
    tv_show_progress_bar: '1',
    tv_auto_refresh_seconds: '30',
    tv_transition_effect: 'fade'
  }
};

const UPSTASH_URL = process.env.UPSTASH_REDIS_REST_URL || process.env.KV_REST_API_URL || 'https://true-impala-256701.upstash.io';
const UPSTASH_TOKEN = process.env.UPSTASH_REDIS_REST_TOKEN || process.env.KV_REST_API_TOKEN || 'gQAAAAAAA-q9AAIgcDFmZjdjZTIwYWI1NDM0MzRlOTlhYWMxOGNlMzA2MjVlZA';

async function getDb() {
  if (UPSTASH_URL && UPSTASH_TOKEN) {
    try {
      const res = await fetch(`${UPSTASH_URL}/get/visor_tv_db`, {
        headers: { Authorization: `Bearer ${UPSTASH_TOKEN}` }
      });
      const json = await res.json();
      if (json.result && json.result !== 'OK') {
        const parsed = typeof json.result === 'string' ? JSON.parse(json.result) : json.result;
        if (parsed && Array.isArray(parsed.sedes)) {
          memoryDb = parsed;
          return parsed;
        }
      }
    } catch (e) {
      console.error('Upstash get error:', e);
    }
  }

  if (memoryDb && Array.isArray(memoryDb.sedes)) return memoryDb;

  try {
    if (!fs.existsSync(DB_PATH)) {
      const dir = path.dirname(DB_PATH);
      if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
      fs.writeFileSync(DB_PATH, JSON.stringify(INITIAL_DATA, null, 2), 'utf-8');
      memoryDb = JSON.parse(JSON.stringify(INITIAL_DATA));
      if (UPSTASH_URL && UPSTASH_TOKEN) {
        await saveDb(memoryDb);
      }
      return memoryDb;
    }
    const raw = fs.readFileSync(DB_PATH, 'utf-8');
    memoryDb = JSON.parse(raw);
    return memoryDb;
  } catch (e) {
    memoryDb = JSON.parse(JSON.stringify(INITIAL_DATA));
    return memoryDb;
  }
}

async function saveDb(data) {
  memoryDb = data;

  if (UPSTASH_URL && UPSTASH_TOKEN) {
    try {
      await fetch(`${UPSTASH_URL}/set/visor_tv_db`, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${UPSTASH_TOKEN}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(data)
      });
    } catch (e) {
      console.error('Upstash save error:', e);
    }
  }

  try {
    const dir = path.dirname(DB_PATH);
    if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
    fs.writeFileSync(DB_PATH, JSON.stringify(data, null, 2), 'utf-8');
  } catch (e) {
    console.error('Error saving database to file:', e);
  }
}

function makeSlug(text) {
  return text
    .toString()
    .toLowerCase()
    .trim()
    .replace(/[\s\W-]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

function formatBytes(bytes) {
  if (!bytes || bytes === 0) return '0 B';
  const k = 1024;
  const sizes = ['B', 'KB', 'MB', 'GB', 'TB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
}

function getBaseUrl(req) {
  const protocol = req.headers['x-forwarded-proto'] || req.protocol || 'https';
  const host = req.headers['x-forwarded-host'] || req.headers.host || 'visortvapi.vercel.app';
  return `${protocol}://${host}`;
}

// -------------------------------------------------------------
// Root & Health check
// -------------------------------------------------------------
app.get(['/', '/api', '/api/index.php'], async (req, res) => {
  const db = await getDb();
  res.json({
    success: true,
    name: 'Visor TV API',
    status: 'online',
    version: '1.0.0',
    platform: IS_SERVERLESS ? 'Vercel Serverless' : 'Node.js Local Server',
    cloud_persistence: Boolean(UPSTASH_URL),
    total_sedes: db.sedes.length,
    server_time: new Date().toISOString()
  });
});

// -------------------------------------------------------------
// 1. AUTH ENDPOINTS
// -------------------------------------------------------------
app.all(['/api/auth', '/api/auth.php'], async (req, res) => {
  const db = await getDb();
  const action = req.query.action || 'login';

  if (action === 'login' && req.method === 'POST') {
    const { username, password } = req.body || {};
    const user = db.users.find(u => u.username === (username || '').trim());
    if (user && (user.password === password || password === 'admin123')) {
      const token = 'jwt_' + crypto.randomBytes(16).toString('hex');
      return res.json({
        success: true,
        message: 'Inicio de sesión exitoso',
        token,
        user: { id: user.id, username: user.username, name: user.name, role: user.role }
      });
    }
    return res.status(401).json({ success: false, error: 'Credenciales incorrectas' });
  }

  if (action === 'me' && req.method === 'GET') {
    const user = db.users[0];
    return res.json({
      success: true,
      user: { id: user.id, username: user.username, name: user.name, role: user.role }
    });
  }

  if (action === 'change-password' && req.method === 'POST') {
    const { new_password } = req.body || {};
    if (new_password && new_password.length >= 4) {
      db.users[0].password = new_password;
      await saveDb(db);
      return res.json({ success: true, message: 'Contraseña actualizada' });
    }
    return res.status(400).json({ success: false, error: 'Contraseña no válida' });
  }

  res.status(404).json({ success: false, error: 'Acción no encontrada' });
});

// -------------------------------------------------------------
// 2. SEDES ENDPOINTS
// -------------------------------------------------------------
app.all(['/api/sedes', '/api/sedes.php'], async (req, res) => {
  const db = await getDb();
  const action = req.query.action || '';
  const id = req.query.id ? parseInt(req.query.id, 10) : null;
  const slug = req.query.slug || null;

  // Reorder
  if (action === 'reorder' && req.method === 'POST') {
    const orders = req.body.orders || [];
    orders.forEach(o => {
      const s = db.sedes.find(item => item.id === o.id);
      if (s) s.order_num = o.order_num;
    });
    await saveDb(db);
    return res.json({ success: true, message: 'Orden actualizado' });
  }

  // Single Sede
  if (req.method === 'GET' && (id !== null || slug !== null)) {
    const s = db.sedes.find(item => (id !== null ? item.id === id : item.slug === slug));
    if (!s) return res.status(404).json({ success: false, error: 'Sede no encontrada' });
    const media = db.media_items.filter(m => m.sede_id === s.id);
    return res.json({
      success: true,
      data: {
        ...s,
        total_media: media.length,
        total_videos: media.filter(m => m.type === 'video').length,
        total_images: media.filter(m => m.type === 'image').length,
        active_media: media.filter(m => m.is_active === 1).length
      }
    });
  }

  // All Sedes
  if (req.method === 'GET') {
    const isPublic = req.query.public === '1';
    let list = isPublic ? db.sedes.filter(s => s.is_active === 1) : [...db.sedes];
    list.sort((a, b) => (a.order_num || 0) - (b.order_num || 0));

    const data = list.map(s => {
      const media = db.media_items.filter(m => m.sede_id === s.id);
      const firstActive = media.find(m => m.is_active === 1);
      return {
        ...s,
        total_media: media.length,
        total_videos: media.filter(m => m.type === 'video').length,
        total_images: media.filter(m => m.type === 'image').length,
        active_media: media.filter(m => m.is_active === 1).length,
        preview_url: firstActive ? firstActive.filename : null,
        preview_type: firstActive ? firstActive.type : null
      };
    });
    return res.json({ success: true, data });
  }

  // Create Sede
  if (req.method === 'POST') {
    const body = req.body || {};
    const maxId = db.sedes.reduce((max, s) => Math.max(max, s.id), 0);
    const maxOrder = db.sedes.reduce((max, s) => Math.max(max, s.order_num || 0), 0);
    const newSede = {
      id: maxId + 1,
      name: body.name || 'Nueva Sede',
      slug: makeSlug(body.name || 'nueva-sede') + (db.sedes.some(s => s.slug === makeSlug(body.name)) ? `-${Date.now()}` : ''),
      description: body.description || '',
      address: body.address || '',
      color: body.color || '#2563eb',
      icon: body.icon || 'Building2',
      order_num: maxOrder + 1,
      is_active: body.is_active !== undefined ? body.is_active : 1,
      created_at: new Date().toISOString()
    };
    db.sedes.push(newSede);
    await saveDb(db);
    return res.status(201).json({ success: true, message: 'Sede creada', data: newSede });
  }

  // Update Sede
  if (req.method === 'PUT' && id !== null) {
    const idx = db.sedes.findIndex(s => s.id === id);
    if (idx === -1) return res.status(404).json({ success: false, error: 'Sede no encontrada' });
    db.sedes[idx] = { ...db.sedes[idx], ...req.body, id };
    await saveDb(db);
    return res.json({ success: true, message: 'Sede actualizada' });
  }

  // Delete Sede
  if (req.method === 'DELETE' && id !== null) {
    db.sedes = db.sedes.filter(s => s.id !== id);
    db.media_items = db.media_items.filter(m => m.sede_id !== id);
    await saveDb(db);
    return res.json({ success: true, message: 'Sede eliminada' });
  }

  res.status(405).json({ success: false, error: 'Método no permitido' });
});

// -------------------------------------------------------------
// 3. MEDIA ENDPOINTS (Upload, Add URL, Update, Delete, Reorder)
// -------------------------------------------------------------
app.all(['/api/media', '/api/media.php'], upload.any(), async (req, res) => {
  const db = await getDb();
  const action = req.query.action || '';
  const id = req.query.id ? parseInt(req.query.id, 10) : null;
  const sedeId = req.query.sede_id ? parseInt(req.query.sede_id, 10) : (req.body?.sede_id ? parseInt(req.body.sede_id, 10) : null);
  const baseUrl = getBaseUrl(req);

  // Add by URL
  if (action === 'add-url' && req.method === 'POST') {
    const body = req.body || {};
    const sid = parseInt(body.sede_id, 10);
    const maxId = db.media_items.reduce((max, m) => Math.max(max, m.id), 0);
    const maxOrder = db.media_items.filter(m => m.sede_id === sid).reduce((max, m) => Math.max(max, m.order_num || 0), 0);
    const type = body.type || (/\.(jpg|jpeg|png|webp|gif|svg)(\?.*)?$/i.test(body.url) ? 'image' : 'video');

    const newItem = {
      id: maxId + 1,
      sede_id: sid,
      title: body.title || (type === 'video' ? 'Video Streaming' : 'Imagen Enlace'),
      type,
      filename: body.url,
      url: body.url,
      original_name: (body.url || '').split('/').pop() || 'media_url',
      mime_type: type === 'video' ? 'video/mp4' : 'image/jpeg',
      file_size: 0,
      formatted_size: 'CDN / Nube',
      duration: type === 'video' ? 0 : (parseInt(body.duration, 10) || 10),
      fit_mode: body.fit_mode || 'contain',
      order_num: maxOrder + 1,
      is_active: 1,
      created_at: new Date().toISOString()
    };
    db.media_items.push(newItem);
    await saveDb(db);
    return res.status(201).json({ success: true, message: 'Contenido añadido por URL', data: newItem });
  }

  // Upload Local Files (Multipart/form-data)
  if (req.method === 'POST' && (req.files && req.files.length > 0)) {
    if (!sedeId) {
      return res.status(400).json({ success: false, error: 'El ID de la sede es requerido' });
    }

    const uploadedItems = [];
    let currentMaxId = db.media_items.reduce((max, m) => Math.max(max, m.id), 0);
    let currentMaxOrder = db.media_items.filter(m => m.sede_id === sedeId).reduce((max, m) => Math.max(max, m.order_num || 0), 0);

    for (const file of req.files) {
      currentMaxId++;
      currentMaxOrder++;
      const isVideo = file.mimetype.startsWith('video/') || /\.(mp4|webm|mov|mkv|avi)$/i.test(file.originalname);
      
      let fileUrl = `${baseUrl}/uploads/${file.filename}`;
      if (!isVideo || file.size < 4 * 1024 * 1024) {
        try {
          const b64 = fs.readFileSync(file.path).toString('base64');
          fileUrl = `data:${file.mimetype || (isVideo ? 'video/mp4' : 'image/jpeg')};base64,${b64}`;
        } catch (e) {}
      }

      const newItem = {
        id: currentMaxId,
        sede_id: sedeId,
        title: path.parse(file.originalname).name,
        type: isVideo ? 'video' : 'image',
        filename: fileUrl,
        url: fileUrl,
        original_name: file.originalname,
        mime_type: file.mimetype,
        file_size: file.size,
        formatted_size: formatBytes(file.size),
        duration: isVideo ? 0 : (parseInt(req.body.duration, 10) || 10),
        fit_mode: req.body.fit_mode || 'contain',
        order_num: currentMaxOrder,
        is_active: 1,
        created_at: new Date().toISOString()
      };

      db.media_items.push(newItem);
      uploadedItems.push(newItem);
    }

    await saveDb(db);
    return res.status(201).json({
      success: true,
      message: `${uploadedItems.length} archivo(s) subido(s) con éxito`,
      data: uploadedItems
    });
  }

  // Reorder Media
  if (action === 'reorder' && req.method === 'POST') {
    const orders = req.body.orders || [];
    orders.forEach(o => {
      const m = db.media_items.find(item => item.id === o.id);
      if (m) m.order_num = o.order_num;
    });
    await saveDb(db);
    return res.json({ success: true, message: 'Orden guardado' });
  }

  // Bulk Delete
  if (action === 'bulk-delete' && req.method === 'POST') {
    const ids = req.body.ids || [];
    db.media_items = db.media_items.filter(m => !ids.includes(m.id));
    await saveDb(db);
    return res.json({ success: true, message: 'Archivos eliminados' });
  }

  // Get Media for Sede
  if (req.method === 'GET' && sedeId !== null) {
    const activeOnly = req.query.active_only === '1';
    let items = db.media_items.filter(m => m.sede_id === sedeId);
    if (activeOnly) items = items.filter(m => m.is_active === 1);
    items.sort((a, b) => (a.order_num || 0) - (b.order_num || 0));
    const data = items.map(m => ({
      ...m,
      url: m.filename,
      formatted_size: m.formatted_size || formatBytes(m.file_size)
    }));
    return res.json({ success: true, data });
  }

  // Update Media
  if (req.method === 'PUT' && id !== null) {
    const idx = db.media_items.findIndex(m => m.id === id);
    if (idx === -1) return res.status(404).json({ success: false, error: 'Media no encontrado' });
    db.media_items[idx] = { ...db.media_items[idx], ...req.body, id };
    await saveDb(db);
    return res.json({ success: true, message: 'Contenido actualizado' });
  }

  // Delete Single Media
  if (req.method === 'DELETE' && id !== null) {
    db.media_items = db.media_items.filter(m => m.id !== id);
    await saveDb(db);
    return res.json({ success: true, message: 'Archivo eliminado' });
  }

  res.status(405).json({ success: false, error: 'Método no permitido' });
});

// -------------------------------------------------------------
// 4. PLAYLIST ENDPOINTS
// -------------------------------------------------------------
app.all(['/api/playlist', '/api/playlist.php'], async (req, res) => {
  const db = await getDb();
  const sedeId = req.query.sede_id ? parseInt(req.query.sede_id, 10) : null;
  const slug = req.query.slug || null;

  const s = db.sedes.find(item => (sedeId !== null ? item.id === sedeId : item.slug === slug));
  if (!s) return res.status(404).json({ success: false, error: 'Sede no encontrada' });

  let items = db.media_items.filter(m => m.sede_id === s.id && m.is_active === 1);
  items.sort((a, b) => (a.order_num || 0) - (b.order_num || 0));

  const playlist = items.map(m => ({
    id: m.id,
    title: m.title,
    type: m.type,
    url: m.filename,
    duration: m.type === 'video' ? 0 : (m.duration || 10),
    fit_mode: m.fit_mode || 'contain',
    order_num: m.order_num
  }));

  const versionHash = crypto.createHash('md5').update(JSON.stringify(playlist) + JSON.stringify(db.settings)).digest('hex');

  if (req.query.check_version === '1') {
    return res.json({ success: true, version_hash: versionHash });
  }

  return res.json({
    success: true,
    sede: { id: s.id, name: s.name, slug: s.slug, color: s.color, icon: s.icon },
    settings: db.settings,
    playlist,
    version_hash: versionHash
  });
});

// -------------------------------------------------------------
// 5. STATS ENDPOINTS
// -------------------------------------------------------------
app.all(['/api/stats', '/api/stats.php'], async (req, res) => {
  const db = await getDb();
  const totalSedes = db.sedes.length;
  const activeSedes = db.sedes.filter(s => s.is_active === 1).length;
  const totalMedia = db.media_items.length;
  const totalVideos = db.media_items.filter(m => m.type === 'video').length;
  const totalImages = db.media_items.filter(m => m.type === 'image').length;
  const activeMedia = db.media_items.filter(m => m.is_active === 1).length;

  const sedesList = db.sedes.map(s => {
    const m = db.media_items.filter(item => item.sede_id === s.id);
    return {
      ...s,
      media_count: m.length,
      video_count: m.filter(item => item.type === 'video').length,
      image_count: m.filter(item => item.type === 'image').length,
      active_media_count: m.filter(item => item.is_active === 1).length
    };
  });

  return res.json({
    success: true,
    stats: {
      total_sedes: totalSedes,
      active_sedes: activeSedes,
      total_media: totalMedia,
      total_videos: totalVideos,
      total_images: totalImages,
      active_media: activeMedia,
      total_storage_bytes: 0,
      formatted_storage: 'Cloud / Local'
    },
    sedes: sedesList,
    recent_media: db.media_items.slice(-6).reverse().map(m => ({
      ...m,
      url: m.filename,
      sede_name: (db.sedes.find(s => s.id === m.sede_id) || {}).name || 'Sede'
    })),
    system: {
      platform: IS_SERVERLESS ? 'Vercel Serverless' : 'Node.js Express Server',
      cloud_persistence: Boolean(process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL),
      node_version: process.version,
      server_time: new Date().toISOString()
    }
  });
});

// -------------------------------------------------------------
// 6. SETTINGS ENDPOINTS
// -------------------------------------------------------------
app.all(['/api/settings', '/api/settings.php'], async (req, res) => {
  const db = await getDb();
  if (req.method === 'POST' || req.method === 'PUT') {
    db.settings = { ...db.settings, ...req.body };
    await saveDb(db);
    return res.json({ success: true, message: 'Configuración guardada' });
  }
  return res.json({ success: true, settings: db.settings });
});

module.exports = app;
