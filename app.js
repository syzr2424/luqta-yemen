/* =========================================================
   لقطة يمن - المحرك الشامل المطور (app.js)
   إصلاح الصفحة البيضاء + تقليل Egress + أمان + الميزات الـ 20
   ========================================================= */

const SUPABASE_URL = 'https://zyhzliinjkpndtkggzye.supabase.co';
const SUPABASE_ANON_KEY = 'sb_publishable_9QckH-I84u-VA4aqzS8-mw_O8tpS2Z3';
const ADMIN_EMAIL = 'syzr77982748@gmail.com';
const SITE_URL = 'https://luqta-yemen.pages.dev';
const PAGE_SIZE = 16;
const AD_CARD_COLS = 'id,user_id,title,category,ad_type,governorate,district,price,currency,condition,images,is_sold,sold_at,is_pinned,pinned_until,pin_scope,is_negotiable,views,contact_clicks,created_at,bumped_at,status';

const sb = window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
  auth: {
    persistSession: true,
    autoRefreshToken: true,
    detectSessionInUrl: true
  }
});

const CURRENCIES = {
  YER: 'ريال يمني',
  SAR: 'ريال سعودي',
  USD: 'دولار',
  NEGOTIABLE: 'على السوم'
};

const DEFAULT_CAT_ICONS = {
  cars: '🚗', vehicles: '🚗', real_estate: '🏠', realestate: '🏠',
  phones: '📱', electronics: '💻', solar: '☀️', furniture: '🛋️',
  jobs: '💼', services: '🛠️', animals: '🐑', clothes: '👕', other: '📦'
};

// أيقونات SVG احترافية للوحة المدير
const SVG_ICONS = {
  users: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>',
  ads: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="3" width="18" height="18" rx="2"/><path d="M3 9h18M9 21V9"/></svg>',
  clock: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/></svg>',
  flag: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M4 15s1-1 4-1 5 2 8 2 4-1 4-1V3s-1 1-4 1-5-2-8-2-4 1-4 1z"/><line x1="4" y1="22" x2="4" y2="15"/></svg>',
  ban: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><line x1="4.93" y1="4.93" x2="19.07" y2="19.07"/></svg>',
  grid: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/><rect x="14" y="14" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/></svg>',
  image: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="8.5" cy="8.5" r="1.5"/><path d="M21 15l-5-5L5 21"/></svg>',
  settings: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9c.26.6.85 1 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/></svg>',
  shield: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>',
  bell: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.73 21a2 2 0 0 1-3.46 0"/></svg>',
  chart: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="18" y1="20" x2="18" y2="10"/><line x1="12" y1="20" x2="12" y2="4"/><line x1="6" y1="20" x2="6" y2="14"/></svg>',
  list: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="8" y1="6" x2="21" y2="6"/><line x1="8" y1="12" x2="21" y2="12"/><line x1="8" y1="18" x2="21" y2="18"/><line x1="3" y1="6" x2="3.01" y2="6"/><line x1="3" y1="12" x2="3.01" y2="12"/><line x1="3" y1="18" x2="3.01" y2="18"/></svg>'
};

const state = {
  user: null,
  profile: null,
  isSuperAdmin: false,
  modPerms: null,
  isStaff: false,
  categories: [],
  banners: [],
  settings: null,
  favorites: new Set(),
  notifications: [],
  ads: [],
  offset: 0,
  hasMore: false,
  loadingAds: false,
  isSubmitting: false,
  lightboxImages: [],
  lightboxIndex: 0,
  filters: {
    q: '',
    category: '',
    ad_type: '',
    governorate: '',
    district: '',
    currency: '',
    condition: '',
    price_min: '',
    price_max: '',
    hide_sold: false,
    sort: 'newest'
  },
  deferredPrompt: null
};

// =========================================================
// دوال مساعدة عامة
// =========================================================
function el(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined && text !== null) node.textContent = String(text);
  return node;
}

function clearEl(node) {
  while (node && node.firstChild) node.removeChild(node.firstChild);
}

function isSafeUrl(url) {
  if (!url) return false;
  try {
    const u = new URL(url, window.location.origin);
    return u.protocol === 'http:' || u.protocol === 'https:';
  } catch (_) {
    return false;
  }
}

function showToast(message, type = 'success') {
  const container = document.getElementById('toastContainer');
  if (!container) return;
  const toast = el('div', `toast ${type}`, message);
  container.appendChild(toast);
  setTimeout(() => {
    if (toast.parentNode) toast.parentNode.removeChild(toast);
  }, 3500);
}

function hasPerm(perm) {
  if (state.isSuperAdmin) return true;
  if (!state.modPerms) return false;
  if (perm === 'any') return true;
  if (perm === 'reports') return Boolean(state.modPerms.can_reports);
  if (perm === 'pin') return Boolean(state.modPerms.can_pin);
  if (perm === 'move_category') return Boolean(state.modPerms.can_move_category);
  if (perm === 'users') return Boolean(state.modPerms.can_users);
  if (perm === 'banners') return Boolean(state.modPerms.can_banners);
  if (perm === 'settings') return Boolean(state.modPerms.can_settings);
  return false;
}

function containsBannedWord(text) {
  const raw = state.settings?.banned_words || '';
  if (!raw.trim() || !text) return false;
  const words = raw.split(/[,،\n]+/).map((w) => w.trim().toLowerCase()).filter(Boolean);
  const lower = String(text).toLowerCase();
  return words.some((w) => lower.includes(w));
}

async function logAudit(action, details = '') {
  if (!state.user || !state.isStaff) return;
  try {
    await sb.from('audit_logs').insert({
      actor_email: (state.user.email || '').toLowerCase(),
      actor_name: state.profile?.full_name || state.user.email || 'مشرف',
      action,
      details
    });
  } catch (_) {}
}

function formatPrice(price, currency) {
  if (currency === 'NEGOTIABLE' || price === null || price === undefined || Number(price) === 0) {
    return 'على السوم';
  }
  const num = Number(price).toLocaleString('en-US');
  return `${num} ${CURRENCIES[currency] || currency || ''}`.trim();
}

function formatYemeniPhone(raw) {
  if (!raw) return '';
  let digits = String(raw).replace(/\D/g, '');
  if (digits.startsWith('00967')) digits = digits.slice(2);
  else if (digits.startsWith('0') && digits.length === 10) digits = '967' + digits.slice(1);
  else if (!digits.startsWith('967') && digits.length >= 7 && digits.length <= 9) digits = '967' + digits;
  return digits;
}

function displayPhonePretty(phone) {
  const p = formatYemeniPhone(phone);
  if (!p.startsWith('967')) return phone || '';
  const local = p.slice(3);
  return `+967 ${local.slice(0, 3)} ${local.slice(3, 6)} ${local.slice(6)}`.trim();
}

function isNewAd(createdAt) {
  if (!createdAt) return false;
  return (Date.now() - new Date(createdAt).getTime()) < 48 * 60 * 60 * 1000;
}

function timeAgo(dateStr) {
  if (!dateStr) return '';
  const sec = Math.floor((Date.now() - new Date(dateStr).getTime()) / 1000);
  if (sec < 60) return 'الآن';
  const min = Math.floor(sec / 60);
  if (min < 60) return `منذ ${min} دقيقة`;
  const hr = Math.floor(min / 60);
  if (hr < 24) return `منذ ${hr} ساعة`;
  const days = Math.floor(hr / 24);
  if (days < 30) return `منذ ${days} يوم`;
  return new Date(dateStr).toLocaleDateString('ar-YE');
}

function getCategoryName(slug) {
  const found = state.categories.find((c) => c.slug === slug);
  return found ? found.name : slug || 'متفرقات';
}

function getCategoryIcon(cat) {
  if (cat && cat.icon && cat.icon.trim() && cat.icon.trim() !== '📦') return cat.icon.trim();
  const slug = (cat?.slug || '').toLowerCase();
  if (DEFAULT_CAT_ICONS[slug]) return DEFAULT_CAT_ICONS[slug];
  const name = cat?.name || '';
  if (name.includes('سيار')) return '🚗';
  if (name.includes('عقار') || name.includes('أراض')) return '🏠';
  if (name.includes('هاتف') || name.includes('هواتف') || name.includes('جوال')) return '📱';
  if (name.includes('طاقة') || name.includes('شمسي')) return '☀️';
  if (name.includes('أثاث') || name.includes('منزل')) return '🛋️';
  if (name.includes('وظائف') || name.includes('عمل')) return '💼';
  if (name.includes('خدم')) return '🛠️';
  if (name.includes('مواشي') || name.includes('حيوان')) return '🐑';
  return '📦';
}

function buildCategoryIconEl(cat, isAdmin = false) {
  const val = getCategoryIcon(cat);
  if (/^https?:\/\//i.test(val)) {
    const img = el('img', isAdmin ? 'cat-admin-thumb' : 'cat-card-img');
    img.src = val;
    img.alt = cat?.name || '';
    return img;
  }
  return el('span', isAdmin ? '' : 'cat-card-icon', val);
}

function isPinnedActive(ad) {
  if (!ad || !ad.is_pinned) return false;
  if (!ad.pinned_until) return true;
  return new Date(ad.pinned_until).getTime() > Date.now();
}

function saveRecentlyViewed(ad) {
  if (!ad || !ad.id) return;
  try {
    let list = JSON.parse(localStorage.getItem('luqta_recent') || '[]');
    list = list.filter((item) => item.id !== ad.id);
    list.unshift({
      id: ad.id,
      title: ad.title,
      price: ad.price,
      currency: ad.currency,
      governorate: ad.governorate,
      category: ad.category,
      image: Array.isArray(ad.images) && ad.images[0] ? ad.images[0] : ''
    });
    localStorage.setItem('luqta_recent', JSON.stringify(list.slice(0, 6)));
  } catch (_) {}
}

function renderRecentlyViewed() {
  const sec = document.getElementById('recentlyViewedSection');
  const grid = document.getElementById('recentlyViewedGrid');
  if (!sec || !grid) return;
  try {
    const list = JSON.parse(localStorage.getItem('luqta_recent') || '[]');
    if (!list.length) {
      sec.classList.add('hidden');
      return;
    }
    clearEl(grid);
    list.forEach((item) => {
      const card = el('article', 'ad-card');
      card.onclick = () => openAdDetail(item.id);
      const thumb = el('div', 'ad-thumb-wrap');
      if (item.image) {
        const img = el('img');
        img.src = item.image;
        img.alt = item.title;
        img.loading = 'lazy';
        thumb.appendChild(img);
      } else {
        const d = el('div', 'ad-default-thumb');
        d.appendChild(el('span', '', '📷'));
        thumb.appendChild(d);
      }
      card.appendChild(thumb);
      const body = el('div', 'ad-body');
      body.appendChild(el('h4', 'ad-title', item.title));
      body.appendChild(el('div', 'ad-price', formatPrice(item.price, item.currency)));
      card.appendChild(body);
      grid.appendChild(card);
    });
    sec.classList.remove('hidden');
  } catch (_) {
    sec.classList.add('hidden');
  }
}

async function compressToWebP(file, targetKB = 100) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('تعذر قراءة الصورة'));
    reader.onload = (e) => {
      const img = new Image();
      img.onerror = () => reject(new Error('ملف صورة غير صالح'));
      img.onload = async () => {
        let maxDim = 1200;
        let width = img.width;
        let height = img.height;
        if (width > maxDim || height > maxDim) {
          if (width > height) {
            height = Math.round((height * maxDim) / width);
            width = maxDim;
          } else {
            width = Math.round((width * maxDim) / height);
            height = maxDim;
          }
        }
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0, width, height);

        let quality = 0.82;
        let blob = await new Promise((res) => canvas.toBlob(res, 'image/webp', quality));
        while (blob && blob.size > targetKB * 1024 && quality > 0.25) {
          quality -= 0.1;
          blob = await new Promise((res) => canvas.toBlob(res, 'image/webp', quality));
        }
        if (blob && blob.size > 450 * 1024) {
          canvas.width = Math.round(width * 0.7);
          canvas.height = Math.round(height * 0.7);
          ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
          blob = await new Promise((res) => canvas.toBlob(res, 'image/webp', 0.65));
        }
        if (!blob) return reject(new Error('فشل ضغط الصورة'));
        resolve(blob);
      };
      img.src = e.target.result;
    };
    reader.readAsDataURL(file);
  });
}

function downloadCSV(filename, headers, rows) {
  const escapeCsv = (v) => `"${String(v ?? '').replace(/"/g, '""')}"`;
  const csvContent = '\uFEFF' + [headers.map(escapeCsv).join(','), ...rows.map((r) => r.map(escapeCsv).join(','))].join('\n');
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const link = document.createElement('a');
  link.href = URL.createObjectURL(blob);
  link.download = filename;
  link.click();
}

// =========================================================
// التهيئة الآمنة (منع الصفحة البيضاء)
// =========================================================
document.addEventListener('DOMContentLoaded', async () => {
  initTheme();
  initPWA();
  initScrollTopButton();
  initLightbox();
  initSecretAdminAccess();
  registerSW();
  bindGlobalEvents();
  populateGovernorates(document.getElementById('filterGovernorate'), 'كل المحافظات (22)');

  // استرجاع محافظتي المحفوظة للزائر
  const savedGov = localStorage.getItem('luqta_my_gov');
  if (savedGov && typeof YEMEN_LOCATIONS !== 'undefined' && YEMEN_LOCATIONS[savedGov]) {
    state.filters.governorate = savedGov;
    const fg = document.getElementById('filterGovernorate');
    if (fg) fg.value = savedGov;
    populateDistricts(savedGov, document.getElementById('filterDistrict'), 'كل المديريات', false);
    const myGovBtn = document.getElementById('myGovBtn');
    if (myGovBtn) myGovBtn.textContent = `📍 ${savedGov}`;
    updateActiveFiltersBadge();
  }

  // تشغيل التوجيه فوراً بالتوازي مع تحميل البيانات الأساسية لمنع أي تأخير أو صفحة بيضاء
  const initTasks = Promise.allSettled([
    loadCategories(),
    loadBanners(),
    loadSiteSettings(),
    syncAuthSession()
  ]);

  try {
    await handleInitialRoute();
  } catch (_) {
    switchView('homeView');
  }

  await initTasks;
  applyMaintenanceMode();
  renderRecentlyViewed();

  sb.auth.onAuthStateChange(async (_event, session) => {
    state.user = session ? session.user : null;
    await loadUserProfileAndFavorites();
    updateAuthUI();
    applyMaintenanceMode();
  });
});

// مدخل سري للإدارة عند الصيانة (رابط ?admin_login=1 أو 5 ضغطات على أيقونة الصيانة)
function initSecretAdminAccess() {
  const params = new URLSearchParams(window.location.search);
  if (params.get('admin_login') === '1') {
    loginWithGoogle();
  }
  const icon = document.getElementById('maintenanceIcon');
  if (icon) {
    let taps = 0;
    let timer = null;
    icon.addEventListener('click', () => {
      taps++;
      clearTimeout(timer);
      if (taps >= 5) {
        taps = 0;
        loginWithGoogle();
      } else {
        timer = setTimeout(() => { taps = 0; }, 1800);
      }
    });
  }
}

function initScrollTopButton() {
  const btn = el('button', 'scroll-top-btn hidden', '⬆️');
  btn.type = 'button';
  btn.title = 'العودة للأعلى';
  btn.setAttribute('aria-label', 'العودة للأعلى');
  btn.onclick = () => window.scrollTo({ top: 0, behavior: 'smooth' });
  document.body.appendChild(btn);

  window.addEventListener('scroll', () => {
    btn.classList.toggle('hidden', window.scrollY <= 360);
  }, { passive: true });
}

function initLightbox() {
  const overlay = document.getElementById('lightboxOverlay');
  const closeBtn = document.getElementById('lightboxClose');
  const prevBtn = document.getElementById('lightboxPrev');
  const nextBtn = document.getElementById('lightboxNext');
  if (!overlay) return;

  const update = () => {
    const imgs = state.lightboxImages;
    if (!imgs.length) return;
    document.getElementById('lightboxImg').src = imgs[state.lightboxIndex];
    document.getElementById('lightboxCounter').textContent = `${state.lightboxIndex + 1} / ${imgs.length}`;
    prevBtn.classList.toggle('hidden', imgs.length <= 1);
    nextBtn.classList.toggle('hidden', imgs.length <= 1);
  };

  window.openLightbox = (images, startIdx = 0) => {
    if (!images || !images.length) return;
    state.lightboxImages = images;
    state.lightboxIndex = startIdx;
    update();
    overlay.classList.remove('hidden');
  };

  const close = () => overlay.classList.add('hidden');
  closeBtn.onclick = close;
  overlay.onclick = (e) => { if (e.target === overlay) close(); };
  prevBtn.onclick = () => {
    state.lightboxIndex = (state.lightboxIndex - 1 + state.lightboxImages.length) % state.lightboxImages.length;
    update();
  };
  nextBtn.onclick = () => {
    state.lightboxIndex = (state.lightboxIndex + 1) % state.lightboxImages.length;
    update();
  };
}

function initTheme() {
  const saved = localStorage.getItem('luqta_theme');
  if (saved === 'dark') {
    document.body.classList.add('dark');
    document.getElementById('themeToggleBtn').textContent = '☀️';
  }
}

function toggleTheme() {
  const isDark = document.body.classList.toggle('dark');
  localStorage.setItem('luqta_theme', isDark ? 'dark' : 'light');
  document.getElementById('themeToggleBtn').textContent = isDark ? '☀️' : '🌙';
}

function registerSW() {
  if ('serviceWorker' in navigator) {
    navigator.serviceWorker.register('/sw.js').catch(() => {});
  }
}

function initPWA() {
  const bar = document.getElementById('pwaInstallBar');
  const subText = document.getElementById('pwaSubText');
  const installBtn = document.getElementById('pwaInstallBtn');
  const closeBtn = document.getElementById('pwaCloseBtn');

  if (localStorage.getItem('luqta_pwa_dismissed') === '1') return;
  const isStandalone = window.matchMedia('(display-mode: standalone)').matches || window.navigator.standalone;
  if (isStandalone) return;

  const isIOS = /iPad|iPhone|iPod/.test(navigator.userAgent) && !window.MSStream;
  if (isIOS) {
    subText.textContent = 'لتثبيت التطبيق على آيفون: اضغط مشاركة ثم "إضافة إلى الصفحة الرئيسية"';
    installBtn.textContent = 'الطريقة';
    bar.classList.remove('hidden');
    installBtn.onclick = () => {
      openModal('تثبيت لقطة يمن على آيفون (iOS)', () => {
        const box = el('div', 'flex-col-gap');
        box.appendChild(el('p', '', '1. اضغط على أيقونة المشاركة في أسفل متصفح Safari.'));
        box.appendChild(el('p', '', '2. اختر "إضافة إلى الصفحة الرئيسية" (Add to Home Screen).'));
        box.appendChild(el('p', '', '3. اضغط "إضافة" ليظهر التطبيق على شاشتك.'));
        return box;
      });
    };
  }

  window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault();
    state.deferredPrompt = e;
    bar.classList.remove('hidden');
  });

  installBtn.addEventListener('click', async () => {
    if (!state.deferredPrompt) return;
    state.deferredPrompt.prompt();
    const { outcome } = await state.deferredPrompt.userChoice;
    if (outcome === 'accepted') bar.classList.add('hidden');
    state.deferredPrompt = null;
  });

  closeBtn.addEventListener('click', () => {
    bar.classList.add('hidden');
    localStorage.setItem('luqta_pwa_dismissed', '1');
  });
}

function applyMaintenanceMode() {
  const overlay = document.getElementById('maintenanceOverlay');
  const msgEl = document.getElementById('maintenanceMsgText');
  const adminBar = document.getElementById('adminMaintBar');
  const isMaint = Boolean(state.settings?.maintenance_mode);

  if (msgEl && state.settings?.maintenance_message) {
    msgEl.textContent = state.settings.maintenance_message;
  }

  if (isMaint) {
    overlay.classList.toggle('hidden', state.isStaff);
    adminBar.classList.toggle('hidden', !state.isStaff);
  } else {
    overlay.classList.add('hidden');
    adminBar.classList.add('hidden');
  }
}

// =========================================================
// المصادقة والملف الشخصي والإشعارات
// =========================================================
async function syncAuthSession() {
  try {
    const { data } = await sb.auth.getSession();
    state.user = data && data.session ? data.session.user : null;
    await loadUserProfileAndFavorites();
    updateAuthUI();
  } catch (_) {}
}

async function loadUserProfileAndFavorites() {
  if (!state.user) {
    state.profile = null;
    state.isSuperAdmin = false;
    state.modPerms = null;
    state.isStaff = false;
    state.favorites.clear();
    state.notifications = [];
    return;
  }

  const userEmail = (state.user.email || '').toLowerCase();

  if (userEmail && userEmail !== ADMIN_EMAIL.toLowerCase()) {
    const { data: banned } = await sb.from('banned_emails').select('email').eq('email', userEmail).maybeSingle();
    if (banned) {
      await sb.auth.signOut();
      state.user = null;
      state.profile = null;
      state.isSuperAdmin = false;
      state.modPerms = null;
      state.isStaff = false;
      state.favorites.clear();
      updateAuthUI();
      showToast('عذراً، تم حظر هذا الحساب لمخالفة شروط الموقع', 'error');
      return;
    }
  }

  const defaultName =
    state.user.user_metadata?.full_name ||
    state.user.user_metadata?.name ||
    userEmail.split('@')[0] ||
    'مستخدم';

  let { data: prof } = await sb.from('profiles').select('*').eq('id', state.user.id).maybeSingle();

  if (!prof) {
    const { data: inserted } = await sb
      .from('profiles')
      .upsert({ id: state.user.id, full_name: defaultName, email: userEmail, nickname_set: false })
      .select()
      .maybeSingle();
    prof = inserted;
  } else if (!prof.email && userEmail) {
    await sb.from('profiles').update({ email: userEmail }).eq('id', state.user.id);
    prof.email = userEmail;
  }

  state.profile = prof || { id: state.user.id, full_name: defaultName, email: userEmail, nickname_set: false, is_verified: false, is_dealer: false };
  state.isSuperAdmin = userEmail === ADMIN_EMAIL.toLowerCase();
  state.modPerms = null;

  if (!state.isSuperAdmin && userEmail) {
    const { data: modRow } = await sb.from('moderators').select('*').eq('email', userEmail).maybeSingle();
    if (modRow) state.modPerms = modRow;
  }

  state.isStaff = state.isSuperAdmin || Boolean(state.modPerms);

  const [{ data: favs }] = await Promise.all([
    sb.from('favorites').select('ad_id').eq('user_id', state.user.id),
    loadNotifications()
  ]);

  state.favorites = new Set((favs || []).map((f) => f.ad_id));
  if (!state.profile.nickname_set) openNicknameModal(true);
}

async function loadNotifications() {
  if (!state.user) return;
  const { data } = await sb
    .from('notifications')
    .select('*')
    .eq('user_id', state.user.id)
    .order('created_at', { ascending: false })
    .limit(25);
  state.notifications = data || [];
  renderNotificationsUI();
}

function renderNotificationsUI() {
  const badge = document.getElementById('notifBadge');
  const list = document.getElementById('notifList');
  if (!badge || !list) return;

  const unreadCount = state.notifications.filter((n) => !n.is_read).length;
  if (unreadCount > 0) {
    badge.textContent = unreadCount > 9 ? '9+' : String(unreadCount);
    badge.classList.remove('hidden');
  } else {
    badge.classList.add('hidden');
  }

  clearEl(list);
  if (!state.notifications.length) {
    list.appendChild(el('p', 'status-box', 'لا توجد إشعارات حالياً.'));
    return;
  }

  state.notifications.forEach((n) => {
    const item = el('button', `notif-item ${n.is_read ? '' : 'unread'}`);
    item.type = 'button';
    item.appendChild(el('span', '', n.message));
    item.appendChild(el('small', 'hint-text', timeAgo(n.created_at)));
    item.onclick = async () => {
      document.getElementById('notifDropdown').classList.add('hidden');
      if (!n.is_read) {
        await sb.from('notifications').update({ is_read: true }).eq('id', n.id);
        n.is_read = true;
        renderNotificationsUI();
      }
      if (n.ad_id) openAdDetail(n.ad_id);
    };
    list.appendChild(item);
  });
}

function updateAuthUI() {
  const loginBtn = document.getElementById('googleLoginBtn');
  const menuWrap = document.getElementById('userMenuWrap');
  const notifWrap = document.getElementById('notifWrap');
  const adminBtn = document.getElementById('adminMenuBtn');
  const drawerAdminBtn = document.getElementById('drawerAdminBtn');
  const bottomAccountLabel = document.getElementById('bottomAccountLabel');
  const bottomAccountIcon = document.getElementById('bottomAccountIcon');

  if (state.user) {
    loginBtn.classList.add('hidden');
    menuWrap.classList.remove('hidden');
    if (notifWrap) notifWrap.classList.remove('hidden');
    document.getElementById('headerUserName').textContent = state.profile?.full_name || 'حسابي';
    adminBtn.classList.toggle('hidden', !state.isStaff);
  } else {
    loginBtn.classList.remove('hidden');
    menuWrap.classList.add('hidden');
    if (notifWrap) notifWrap.classList.add('hidden');
    adminBtn.classList.add('hidden');
  }

  if (drawerAdminBtn) drawerAdminBtn.classList.toggle('hidden', !state.isStaff);

  if (bottomAccountIcon && bottomAccountLabel) {
    if (state.user) {
      bottomAccountIcon.innerHTML = '<span class="blue-person-icon">👤</span>';
      bottomAccountLabel.textContent = 'حسابي';
    } else {
      bottomAccountIcon.innerHTML =
        '<svg class="bnav-google-svg" viewBox="0 0 24 24" aria-hidden="true"><path fill="#EA4335" d="M12 5c1.6 0 3 .6 4.1 1.7l3.1-3.1C17.3 1.8 14.8 1 12 1 7.4 1 3.5 3.6 1.6 7.4l3.7 2.8C6.2 7.2 8.9 5 12 5z"/><path fill="#4285F4" d="M23.5 12.3c0-.8-.1-1.7-.2-2.5H12v4.8h6.5c-.3 1.5-1.1 2.8-2.4 3.6l3.7 2.9c2.2-2 3.7-5 3.7-8.8z"/><path fill="#FBBC05" d="M5.3 14.8c-.2-.8-.4-1.6-.4-2.5s.2-1.7.4-2.5L1.6 7C.6 9 0 11.2 0 13.5s.6 4.5 1.6 6.5l3.7-2.8z"/><path fill="#34A853" d="M12 24c3.2 0 6-1.1 8-3l-3.7-2.9c-1.1.7-2.5 1.2-4.3 1.2-3.1 0-5.8-2.1-6.7-5l-3.7 2.8C3.5 20.9 7.4 24 12 24z"/></svg>';
      bottomAccountLabel.textContent = 'دخول Google';
    }
  }
}

function openLoginPromptModal(reasonText = 'سجّل الدخول بحساب Google للمتابعة') {
  openModal('تسجيل الدخول', () => {
    const box = el('div', 'flex-col-gap text-center');
    box.appendChild(el('p', '', reasonText));
    const gBtn = el('button', 'google-login-big-btn');
    gBtn.type = 'button';
    gBtn.innerHTML =
      '<svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true"><path fill="#EA4335" d="M12 5c1.6 0 3 .6 4.1 1.7l3.1-3.1C17.3 1.8 14.8 1 12 1 7.4 1 3.5 3.6 1.6 7.4l3.7 2.8C6.2 7.2 8.9 5 12 5z"/><path fill="#4285F4" d="M23.5 12.3c0-.8-.1-1.7-.2-2.5H12v4.8h6.5c-.3 1.5-1.1 2.8-2.4 3.6l3.7 2.9c2.2-2 3.7-5 3.7-8.8z"/><path fill="#FBBC05" d="M5.3 14.8c-.2-.8-.4-1.6-.4-2.5s.2-1.7.4-2.5L1.6 7C.6 9 0 11.2 0 13.5s.6 4.5 1.6 6.5l3.7-2.8z"/><path fill="#34A853" d="M12 24c3.2 0 6-1.1 8-3l-3.7-2.9c-1.1.7-2.5 1.2-4.3 1.2-3.1 0-5.8-2.1-6.7-5l-3.7 2.8C3.5 20.9 7.4 24 12 24z"/></svg><span>تسجيل الدخول عبر Google</span>';
    gBtn.onclick = () => { closeModal(); loginWithGoogle(); };
    box.appendChild(gBtn);
    return box;
  });
}

function openNicknameModal(isFirstTime = false) {
  openModal('اختر اسمك المستعار في الموقع', () => {
    const form = el('form', 'flex-col-gap');
    const g = el('div', 'form-group');
    g.appendChild(el('label', '', 'الاسم المستعار الذي ستستخدمه في «لقطة يمن» *'));
    const inp = el('input', 'form-control');
    inp.required = true;
    inp.minLength = 2;
    inp.maxLength = 30;
    inp.placeholder = 'مثال: أبو محمد / معرض الأمل';
    inp.value = isFirstTime ? '' : (state.profile?.full_name || '');
    g.appendChild(inp);
    form.appendChild(g);

    const btn = el('button', 'btn btn-primary btn-block', 'حفظ');
    btn.type = 'submit';
    form.appendChild(btn);

    form.onsubmit = async (e) => {
      e.preventDefault();
      const nick = inp.value.trim();
      if (nick.length < 2) return showToast('اكتب اسماً لا يقل عن حرفين', 'error');
      btn.disabled = true;
      const { error } = await sb.from('profiles').update({ full_name: nick, nickname_set: true }).eq('id', state.user.id);
      btn.disabled = false;
      if (error) showToast('تعذر حفظ الاسم المستعار', 'error');
      else {
        state.profile.full_name = nick;
        state.profile.nickname_set = true;
        updateAuthUI();
        closeModal();
        showToast('تم حفظ اسمك المستعار بنجاح');
      }
    };
    return form;
  });
}

async function loginWithGoogle() {
  const { error } = await sb.auth.signInWithOAuth({
    provider: 'google',
    options: { redirectTo: window.location.origin }
  });
  if (error) showToast('تعذر بدء تسجيل الدخول عبر Google', 'error');
}

async function logoutUser() {
  await sb.auth.signOut();
  state.user = null;
  state.profile = null;
  state.isSuperAdmin = false;
  state.modPerms = null;
  state.isStaff = false;
  state.favorites.clear();
  state.notifications = [];
  updateAuthUI();
  applyMaintenanceMode();
  showToast('تم تسجيل الخروج');
  navigateHome();
}

// =========================================================
// الأقسام والبنرات والإعدادات
// =========================================================
async function loadCategories() {
  const { data } = await sb.from('categories').select('*').order('sort_order', { ascending: true });
  state.categories = data || [];
  renderCategoriesUI();
}

function renderCategoriesUI() {
  const grid = document.getElementById('categoriesGrid');
  const filterSelect = document.getElementById('filterCategory');
  if (!grid || !filterSelect) return;

  clearEl(grid);
  clearEl(filterSelect);

  const visibleCats = state.categories.filter((c) => c.is_visible || state.isStaff);

  const allCard = el('button', `cat-card ${state.filters.category === '' ? 'active' : ''}`);
  allCard.type = 'button';
  allCard.appendChild(el('span', 'cat-card-icon', '⊞'));
  allCard.appendChild(el('span', 'cat-card-label', 'الكل'));
  allCard.onclick = () => selectCategory('');
  grid.appendChild(allCard);

  filterSelect.appendChild(el('option', '', 'كل الأقسام')).value = '';
  visibleCats.forEach((cat) => {
    const opt = el('option', '', !cat.is_visible ? `${cat.name} (مخفي)` : cat.name);
    opt.value = cat.slug;
    filterSelect.appendChild(opt);
  });

  const maxDirect = visibleCats.length > 7 ? 6 : visibleCats.length;
  const directCats = visibleCats.slice(0, maxDirect);
  const extraCats = visibleCats.slice(maxDirect);

  directCats.forEach((cat) => {
    const card = el('button', `cat-card ${state.filters.category === cat.slug ? 'active' : ''}`);
    card.type = 'button';
    card.appendChild(buildCategoryIconEl(cat));
    card.appendChild(el('span', 'cat-card-label', cat.name));
    card.onclick = () => selectCategory(cat.slug);
    grid.appendChild(card);
  });

  if (extraCats.length > 0) {
    const isExtraActive = extraCats.some((c) => c.slug === state.filters.category);
    const moreCard = el('button', `cat-card ${isExtraActive ? 'active' : ''}`);
    moreCard.type = 'button';
    moreCard.appendChild(el('span', 'cat-card-icon', '⋯'));
    moreCard.appendChild(el('span', 'cat-card-label', 'المزيد'));
    moreCard.onclick = () => openMoreCategoriesModal(visibleCats);
    grid.appendChild(moreCard);
  }
}

function selectCategory(slug) {
  state.filters.category = slug;
  const filterSelect = document.getElementById('filterCategory');
  if (filterSelect) filterSelect.value = slug;
  renderCategoriesUI();
  updateActiveFiltersBadge();
  navigateHome(true);
}

function openMoreCategoriesModal(cats) {
  openModal('جميع الأقسام', () => {
    const grid = el('div', 'cat-modal-grid');
    cats.forEach((cat) => {
      const card = el('button', `cat-card ${state.filters.category === cat.slug ? 'active' : ''}`);
      card.type = 'button';
      card.appendChild(buildCategoryIconEl(cat));
      card.appendChild(el('span', 'cat-card-label', cat.name));
      card.onclick = () => { closeModal(); selectCategory(cat.slug); };
      grid.appendChild(card);
    });
    return grid;
  });
}

async function loadBanners() {
  const { data } = await sb.from('banners').select('*').eq('is_active', true).order('sort_order', { ascending: true });
  state.banners = data || [];
}

async function loadSiteSettings() {
  const { data } = await sb.from('site_settings').select('*').eq('id', 1).maybeSingle();
  state.settings = data || {
    admin_whatsapp: '967770000000',
    recipient_name: 'إدارة لقطة يمن',
    kuraimi_account: '', qutaibi_account: '', e_wallets: '',
    pin_price: '2000 ريال', banner_price: '5000 ريال',
    seasonal_banner: '', maintenance_mode: false,
    maintenance_message: 'الموقع مغلق مؤقتاً لأعمال الصيانة والتحديث، سنعود خلال دقائق.',
    require_ad_approval: false, max_ad_images: 4,
    allow_ad_video: false, max_video_mb: 15,
    banned_words: '', auto_hide_sold_days: 0
  };

  const bannerDiv = document.getElementById('seasonalBanner');
  if (state.settings.seasonal_banner && state.settings.seasonal_banner.trim()) {
    bannerDiv.textContent = state.settings.seasonal_banner;
    bannerDiv.classList.remove('hidden');
  } else {
    bannerDiv.classList.add('hidden');
  }
}

function populateGovernorates(selectEl, defaultLabel = 'اختر المحافظة') {
  if (!selectEl || typeof YEMEN_LOCATIONS === 'undefined') return;
  clearEl(selectEl);
  selectEl.appendChild(el('option', '', defaultLabel)).value = '';
  Object.keys(YEMEN_LOCATIONS).forEach((gov) => {
    const opt = el('option', '', gov);
    opt.value = gov;
    selectEl.appendChild(opt);
  });
}

function populateDistricts(govName, selectEl, defaultLabel = 'اختر المديرية', includeOther = false) {
  if (!selectEl) return;
  clearEl(selectEl);
  selectEl.appendChild(el('option', '', defaultLabel)).value = '';
  if (!govName || !YEMEN_LOCATIONS[govName]) {
    selectEl.disabled = true;
    return;
  }
  selectEl.disabled = false;
  YEMEN_LOCATIONS[govName].forEach((dist) => {
    const opt = el('option', '', dist);
    opt.value = dist;
    selectEl.appendChild(opt);
  });
  if (includeOther) {
    const otherOpt = el('option', '', 'حي آخر (اكتب يدوياً)');
    otherOpt.value = '__other__';
    selectEl.appendChild(otherOpt);
  }
}

// =========================================================
// جلب وعرض الإعلانات (مع Skeleton Loading وتقليل Egress)
// =========================================================
function renderSkeletons(grid, count = 8) {
  clearEl(grid);
  for (let i = 0; i < count; i++) {
    const card = el('div', 'skeleton-card');
    card.appendChild(el('div', 'skeleton-thumb'));
    const body = el('div', 'skeleton-body');
    body.appendChild(el('div', 'skeleton-line'));
    body.appendChild(el('div', 'skeleton-line short'));
    card.appendChild(body);
    grid.appendChild(card);
  }
}

async function fetchAds(reset = true) {
  if (state.loadingAds) return;
  state.loadingAds = true;

  const statusBox = document.getElementById('adsStatusMsg');
  const grid = document.getElementById('adsGrid');
  const loadMoreBtn = document.getElementById('loadMoreBtn');

  if (reset) {
    state.offset = 0;
    state.ads = [];
    statusBox.classList.add('hidden');
    loadMoreBtn.classList.add('hidden');
    renderSkeletons(grid, 8);
  } else {
    loadMoreBtn.disabled = true;
    loadMoreBtn.textContent = 'جاري التحميل...';
  }

  let query = sb
    .from('ads')
    .select(AD_CARD_COLS)
    .or('status.eq.approved,status.is.null')
    .order('is_pinned', { ascending: false });

  const f = state.filters;
  if (f.category) query = query.eq('category', f.category);
  if (f.ad_type) query = query.eq('ad_type', f.ad_type);
  if (f.governorate) query = query.eq('governorate', f.governorate);
  if (f.district) query = query.eq('district', f.district);
  if (f.currency) query = query.eq('currency', f.currency);
  if (f.condition) query = query.eq('condition', f.condition);
  if (f.price_min !== '' && !isNaN(Number(f.price_min))) query = query.gte('price', Number(f.price_min));
  if (f.price_max !== '' && !isNaN(Number(f.price_max))) query = query.lte('price', Number(f.price_max));
  if (f.hide_sold) query = query.eq('is_sold', false);
  if (f.q && f.q.trim()) {
    const term = f.q.trim().replace(/[%_,]/g, '');
    query = query.or(`title.ilike.%${term}%,description.ilike.%${term}%`);
  }

  if (f.sort === 'price_asc' && f.currency && f.currency !== 'NEGOTIABLE') {
    query = query.order('price', { ascending: true, nullsFirst: false });
  } else if (f.sort === 'price_desc' && f.currency && f.currency !== 'NEGOTIABLE') {
    query = query.order('price', { ascending: false, nullsFirst: false });
  } else if (f.sort === 'views') {
    query = query.order('views', { ascending: false });
  } else {
    query = query.order('bumped_at', { ascending: false, nullsFirst: false }).order('created_at', { ascending: false });
  }

  query = query.range(state.offset, state.offset + PAGE_SIZE - 1);

  const { data, error } = await query;
  state.loadingAds = false;
  loadMoreBtn.disabled = false;
  loadMoreBtn.textContent = 'عرض المزيد';

  if (error) {
    clearEl(grid);
    statusBox.textContent = 'حدث خطأ أثناء تحميل الإعلانات. حاول تحديث الصفحة.';
    statusBox.classList.remove('hidden');
    return;
  }

  let rows = data || [];
  // إخفاء الإعلانات المباعة تلقائياً بعد المدة المحددة في الإعدادات
  const hideDays = Number(state.settings?.auto_hide_sold_days) || 0;
  if (hideDays > 0 && !f.hide_sold) {
    const cutoff = Date.now() - hideDays * 24 * 60 * 60 * 1000;
    rows = rows.filter((r) => !r.is_sold || !r.sold_at || new Date(r.sold_at).getTime() > cutoff);
  }

  state.ads = state.ads.concat(rows);
  state.offset += (data || []).length;
  state.hasMore = (data || []).length === PAGE_SIZE;

  if (state.ads.length === 0) {
    clearEl(grid);
    statusBox.textContent = 'لا توجد إعلانات مطابقة لخيارات البحث حالياً.';
    statusBox.classList.remove('hidden');
    loadMoreBtn.classList.add('hidden');
    return;
  }

  statusBox.classList.add('hidden');
  renderAdsGrid();
  loadMoreBtn.classList.toggle('hidden', !state.hasMore);
}

function renderAdsGrid() {
  const grid = document.getElementById('adsGrid');
  clearEl(grid);
  let bannerIdx = 0;

  // ترتيب ذكي: المثبت في الرئيسية يظهر أولاً، والمثبت في قسم يظهر أولاً داخل قسمه
  const sorted = [...state.ads].sort((a, b) => {
    const aPin = isPinnedActive(a) && (a.pin_scope !== 'category' || state.filters.category === a.category);
    const bPin = isPinnedActive(b) && (b.pin_scope !== 'category' || state.filters.category === b.category);
    if (aPin !== bPin) return aPin ? -1 : 1;
    return 0;
  });

  sorted.forEach((ad, index) => {
    grid.appendChild(buildAdCard(ad));
    if ((index + 1) % 6 === 0 && state.banners.length > 0) {
      const banner = state.banners[bannerIdx % state.banners.length];
      bannerIdx++;
      grid.appendChild(buildBannerElement(banner));
    }
  });
}

function buildBannerElement(banner) {
  const wrap = el('div', 'grid-banner-item');
  const link = el('a');
  const validLink = isSafeUrl(banner.link_url);
  link.href = validLink ? banner.link_url : '#';
  if (validLink) {
    link.target = '_blank';
    link.rel = 'noopener noreferrer';
  }
  link.onclick = (e) => {
    sb.rpc('increment_banner_clicks', { p_banner_id: String(banner.id) }).then(() => {});
    if (!validLink) {
      e.preventDefault();
      openSubPage('advertise');
    }
  };

  const img = el('img');
  img.src = banner.image_url;
  img.alt = banner.title || 'إعلان ممول';
  img.loading = 'lazy';
  link.appendChild(img);

  wrap.appendChild(link);
  wrap.appendChild(el('span', 'grid-banner-label', banner.title || 'إعلان'));
  return wrap;
}

function buildAdCard(ad, options = {}) {
  const pinned = isPinnedActive(ad);
  const card = el('article', `ad-card ${pinned ? 'is-pinned' : ''}`);

  const thumbWrap = el('div', 'ad-thumb-wrap');
  thumbWrap.onclick = () => openAdDetail(ad.id);

  if (Array.isArray(ad.images) && ad.images.length > 0) {
    const img = el('img');
    img.src = ad.images[0];
    img.alt = ad.title;
    img.loading = 'lazy';
    thumbWrap.appendChild(img);
  } else {
    const defThumb = el('div', 'ad-default-thumb');
    defThumb.appendChild(el('span', '', '📷'));
    defThumb.appendChild(el('span', '', getCategoryName(ad.category)));
    thumbWrap.appendChild(defThumb);
  }

  const badges = el('div', 'ad-badges-top');
  if (ad.status === 'pending') badges.appendChild(el('span', 'badge badge-pending', 'قيد المراجعة'));
  if (ad.is_sold) badges.appendChild(el('span', 'badge badge-sold', 'تم البيع'));
  if (pinned) badges.appendChild(el('span', 'badge badge-pinned', ad.pin_scope === 'category' ? 'مثبت بالقسم' : 'مثبت'));
  if (!ad.is_sold && isNewAd(ad.created_at)) badges.appendChild(el('span', 'badge badge-new', 'جديد'));
  if (ad.ad_type === 'wanted') badges.appendChild(el('span', 'badge badge-wanted', 'مطلوب'));
  if (ad.condition === 'new') badges.appendChild(el('span', 'badge badge-cond', 'جديد'));
  if (ad.condition === 'used') badges.appendChild(el('span', 'badge badge-cond', 'مستعمل'));
  thumbWrap.appendChild(badges);

  const isFav = state.favorites.has(ad.id);
  const favBtn = el('button', `fav-float-btn ${isFav ? 'active' : ''}`, isFav ? '❤️' : '🤍');
  favBtn.type = 'button';
  favBtn.title = 'المفضلة';
  favBtn.onclick = async (e) => {
    e.stopPropagation();
    await toggleFavorite(ad.id, favBtn);
  };
  thumbWrap.appendChild(favBtn);
  card.appendChild(thumbWrap);

  const body = el('div', 'ad-body');
  const title = el('h3', 'ad-title', ad.title);
  title.onclick = () => openAdDetail(ad.id);
  body.appendChild(title);

  const priceStr = formatPrice(ad.price, ad.currency) + (ad.is_negotiable && ad.currency !== 'NEGOTIABLE' ? ' (قابل للتفاوض)' : '');
  body.appendChild(el('div', 'ad-price', priceStr));
  body.appendChild(el('div', 'ad-time', `🕒 ${timeAgo(ad.bumped_at || ad.created_at)}`));

  const meta = el('div', 'ad-meta');
  const loc = `${ad.governorate}${ad.district ? ' - ' + ad.district : ''}`;
  meta.appendChild(el('span', '', `📍 ${loc}`));
  meta.appendChild(el('span', '', `👁 ${ad.views || 0}`));
  body.appendChild(meta);
  card.appendChild(body);

  if (options.ownerControls) {
    const ownerBar = el('div', 'admin-card-bar');
    const editBtn = el('button', 'btn btn-outline', '✏️ تعديل');
    editBtn.onclick = () => openEditAdModal(ad);
    ownerBar.appendChild(editBtn);

    const bumpBtn = el('button', 'btn btn-secondary', '🔄 تجديد');
    bumpBtn.onclick = () => bumpAd(ad.id);
    ownerBar.appendChild(bumpBtn);

    if (!ad.is_sold) {
      const soldBtn = el('button', 'btn btn-gold', '✔ مباع');
      soldBtn.onclick = () => markAdSold(ad.id);
      ownerBar.appendChild(soldBtn);
    }
    const delBtn = el('button', 'btn btn-danger', '🗑');
    delBtn.onclick = () => deleteAdWithImages(ad);
    ownerBar.appendChild(delBtn);
    card.appendChild(ownerBar);
  }

  if (state.isStaff && !options.ownerControls && (hasPerm('pin') || hasPerm('reports'))) {
    const adminBar = el('div', 'admin-card-bar');
    if (hasPerm('pin')) {
      const pinBtn = el('button', 'btn btn-gold', pinned ? 'إلغاء التثبيت' : '📌 تثبيت');
      pinBtn.onclick = () => openPinDurationModal(ad);
      adminBar.appendChild(pinBtn);
    }
    if (hasPerm('reports')) {
      const delBtn = el('button', 'btn btn-danger', '🗑 حذف');
      delBtn.onclick = () => deleteAdWithImages(ad);
      adminBar.appendChild(delBtn);
    }
    card.appendChild(adminBar);
  }

  return card;
}

// =========================================================
// نشر وتعديل الإعلان
// =========================================================
function openNewAdModal() {
  if (!state.user) {
    return openLoginPromptModal('سجّل الدخول بحساب Google أولاً لنشر إعلانك مجاناً في لقطة يمن');
  }

  const baseMax = Number(state.settings?.max_ad_images) || 4;
  const maxImages = state.profile?.is_dealer ? (Number(state.profile.dealer_max_images) || 8) : baseMax;
  const allowVideo = Boolean(state.settings?.allow_ad_video);
  const maxVideoMB = Number(state.settings?.max_video_mb) || 15;
  let selectedFiles = [];

  openModal('نشر إعلان جديد', () => {
    const form = el('form', 'flex-col-gap');

    const gCat = el('div', 'form-group');
    gCat.appendChild(el('label', '', 'القسم *'));
    const selCat = el('select', 'form-control');
    selCat.required = true;
    state.categories.filter((c) => c.is_visible || state.isStaff).forEach((c) => {
      const o = el('option', '', c.name);
      o.value = c.slug;
      selCat.appendChild(o);
    });
    gCat.appendChild(selCat);
    form.appendChild(gCat);

    const rowType = el('div', 'form-row-2');
    const gType = el('div', 'form-group');
    gType.appendChild(el('label', '', 'نوع الإعلان *'));
    const selType = el('select', 'form-control');
    selType.appendChild(el('option', '', 'للبيع')).value = 'sale';
    selType.appendChild(el('option', '', 'مطلوب')).value = 'wanted';
    gType.appendChild(selType);

    const gCond = el('div', 'form-group');
    gCond.appendChild(el('label', '', 'الحالة'));
    const selCond = el('select', 'form-control');
    selCond.appendChild(el('option', '', 'غير محدد')).value = '';
    selCond.appendChild(el('option', '', 'جديد')).value = 'new';
    selCond.appendChild(el('option', '', 'مستعمل')).value = 'used';
    gCond.appendChild(selCond);
    rowType.appendChild(gType);
    rowType.appendChild(gCond);
    form.appendChild(rowType);

    const gTitle = el('div', 'form-group');
    gTitle.appendChild(el('label', '', 'عنوان الإعلان (3 إلى 100 حرف) *'));
    const inpTitle = el('input', 'form-control');
    inpTitle.required = true;
    inpTitle.minLength = 3;
    inpTitle.maxLength = 100;
    inpTitle.placeholder = 'مثال: تويوتا هايلوكس 2020 نظيف جداً';
    gTitle.appendChild(inpTitle);
    form.appendChild(gTitle);

    const rowPrice = el('div', 'form-row-2');
    const gPrice = el('div', 'form-group');
    gPrice.appendChild(el('label', '', 'السعر'));
    const inpPrice = el('input', 'form-control');
    inpPrice.type = 'number';
    inpPrice.min = '0';
    inpPrice.step = 'any';
    inpPrice.placeholder = 'أدخل السعر';
    gPrice.appendChild(inpPrice);

    const gCurr = el('div', 'form-group');
    gCurr.appendChild(el('label', '', 'العملة *'));
    const selCurr = el('select', 'form-control');
    Object.entries(CURRENCIES).forEach(([k, v]) => {
      const o = el('option', '', v);
      o.value = k;
      selCurr.appendChild(o);
    });
    selCurr.onchange = () => {
      inpPrice.disabled = selCurr.value === 'NEGOTIABLE';
      if (inpPrice.disabled) inpPrice.value = '';
    };
    gCurr.appendChild(selCurr);
    rowPrice.appendChild(gPrice);
    rowPrice.appendChild(gCurr);
    form.appendChild(rowPrice);

    const negLabel = el('label', 'checkbox-label');
    const chkNeg = el('input');
    chkNeg.type = 'checkbox';
    negLabel.appendChild(chkNeg);
    negLabel.appendChild(el('span', '', 'السعر قابل للتفاوض'));
    form.appendChild(negLabel);

    const rowLoc = el('div', 'form-row-2');
    const gGov = el('div', 'form-group');
    gGov.appendChild(el('label', '', 'المحافظة *'));
    const selGov = el('select', 'form-control');
    selGov.required = true;
    populateGovernorates(selGov, 'اختر المحافظة');
    gGov.appendChild(selGov);

    const gDist = el('div', 'form-group');
    gDist.appendChild(el('label', '', 'المديرية / الحي *'));
    const selDist = el('select', 'form-control');
    selDist.required = true;
    selDist.disabled = true;
    selDist.appendChild(el('option', '', 'اختر المحافظة أولاً')).value = '';
    gDist.appendChild(selDist);
    rowLoc.appendChild(gGov);
    rowLoc.appendChild(gDist);
    form.appendChild(rowLoc);

    const gCustomDist = el('div', 'form-group hidden');
    gCustomDist.appendChild(el('label', '', 'اكتب اسم الحي أو المنطقة *'));
    const inpCustomDist = el('input', 'form-control');
    inpCustomDist.maxLength = 60;
    gCustomDist.appendChild(inpCustomDist);
    form.appendChild(gCustomDist);

    selGov.onchange = () => {
      populateDistricts(selGov.value, selDist, 'اختر المديرية', true);
      gCustomDist.classList.add('hidden');
      inpCustomDist.required = false;
    };
    selDist.onchange = () => {
      const isOther = selDist.value === '__other__';
      gCustomDist.classList.toggle('hidden', !isOther);
      inpCustomDist.required = isOther;
    };

    const gPhone = el('div', 'form-group');
    gPhone.appendChild(el('label', '', 'رقم الهاتف / واتساب اليمني *'));
    const inpPhone = el('input', 'form-control');
    inpPhone.type = 'tel';
    inpPhone.required = true;
    inpPhone.placeholder = 'مثال: 777123456';
    gPhone.appendChild(inpPhone);
    form.appendChild(gPhone);

    const gDesc = el('div', 'form-group');
    gDesc.appendChild(el('label', '', 'تفاصيل الإعلان (حتى 2000 حرف) *'));
    const txtDesc = el('textarea', 'form-control');
    txtDesc.rows = 4;
    txtDesc.required = true;
    txtDesc.maxLength = 2000;
    gDesc.appendChild(txtDesc);
    form.appendChild(gDesc);

    const gImgs = el('div', 'form-group');
    gImgs.appendChild(el('label', '', `صور السلعة (حتى ${maxImages} صور، تُضغط تلقائياً)`));
    const inpImgs = el('input', 'form-control');
    inpImgs.type = 'file';
    inpImgs.accept = 'image/*';
    inpImgs.multiple = true;
    const previewWrap = el('div', 'image-previews');

    const renderPreviews = () => {
      clearEl(previewWrap);
      selectedFiles.forEach((file, idx) => {
        const item = el('div', 'preview-item');
        const img = el('img');
        img.src = URL.createObjectURL(file);
        const rm = el('button', '', '✕');
        rm.type = 'button';
        rm.onclick = () => { selectedFiles.splice(idx, 1); renderPreviews(); };
        item.appendChild(img);
        item.appendChild(rm);
        previewWrap.appendChild(item);
      });
    };

    inpImgs.onchange = () => {
      for (const f of Array.from(inpImgs.files || [])) {
        if (selectedFiles.length >= maxImages) {
          showToast(`الحد الأقصى ${maxImages} صور فقط`, 'warn');
          break;
        }
        selectedFiles.push(f);
      }
      inpImgs.value = '';
      renderPreviews();
    };
    gImgs.appendChild(inpImgs);
    gImgs.appendChild(previewWrap);
    form.appendChild(gImgs);

    let inpVideo = null;
    if (allowVideo) {
      const gVid = el('div', 'form-group');
      gVid.appendChild(el('label', '', `فيديو قصير (اختياري — بحد أقصى ${maxVideoMB} ميجابايت)`));
      inpVideo = el('input', 'form-control');
      inpVideo.type = 'file';
      inpVideo.accept = 'video/mp4,video/webm,video/quicktime';
      gVid.appendChild(inpVideo);
      form.appendChild(gVid);
    }

    const agreeLabel = el('label', 'checkbox-label');
    const agreeCheck = el('input');
    agreeCheck.type = 'checkbox';
    agreeCheck.required = true;
    agreeLabel.appendChild(agreeCheck);
    agreeLabel.appendChild(el('span', '', 'أتعهد بأن الإعلان حقيقي ولا يخالف شروط الاستخدام والقوانين.'));
    form.appendChild(agreeLabel);

    const submitBtn = el('button', 'btn btn-primary btn-block', 'نشر الإعلان الآن');
    submitBtn.type = 'submit';
    form.appendChild(submitBtn);

    form.onsubmit = async (e) => {
      e.preventDefault();
      if (state.isSubmitting) return;

      const phoneFormatted = formatYemeniPhone(inpPhone.value);
      if (!/^967[0-9]{7,9}$/.test(phoneFormatted)) return showToast('يرجى إدخال رقم هاتف يمني صحيح', 'error');

      const finalDistrict = selDist.value === '__other__' ? inpCustomDist.value.trim() : selDist.value;
      if (!finalDistrict) return showToast('يرجى تحديد المديرية أو الحي', 'error');
      if (selCurr.value !== 'NEGOTIABLE' && (!inpPrice.value || Number(inpPrice.value) <= 0)) {
        return showToast('أدخل السعر أو اختر "على السوم"', 'error');
      }

      const videoFile = inpVideo?.files?.[0] || null;
      if (videoFile && videoFile.size > maxVideoMB * 1024 * 1024) {
        return showToast(`حجم الفيديو يجب ألا يتجاوز ${maxVideoMB} ميجابايت`, 'error');
      }

      state.isSubmitting = true;
      submitBtn.disabled = true;
      submitBtn.textContent = 'جاري رفع الملفات ونشر الإعلان...';

      try {
        const uploadedUrls = [];
        for (let i = 0; i < selectedFiles.length; i++) {
          const webpBlob = await compressToWebP(selectedFiles[i], 100);
          const path = `${state.user.id}/${Date.now()}_${i}_${Math.random().toString(36).slice(2, 7)}.webp`;
          const { error: upErr } = await sb.storage.from('ad-images').upload(path, webpBlob, { contentType: 'image/webp' });
          if (upErr) throw new Error('فشل رفع إحدى الصور: ' + upErr.message);
          const { data: pub } = sb.storage.from('ad-images').getPublicUrl(path);
          if (pub?.publicUrl) uploadedUrls.push(pub.publicUrl);
        }

        let uploadedVideoUrl = null;
        if (videoFile) {
          const ext = videoFile.name.split('.').pop() || 'mp4';
          const vPath = `${state.user.id}/vid_${Date.now()}.${ext}`;
          const { error: vErr } = await sb.storage.from('ad-images').upload(vPath, videoFile, { contentType: videoFile.type || 'video/mp4' });
          if (vErr) throw new Error('فشل رفع الفيديو: ' + vErr.message);
          const { data: vPub } = sb.storage.from('ad-images').getPublicUrl(vPath);
          uploadedVideoUrl = vPub?.publicUrl || null;
        }

        const hasBanned = containsBannedWord(inpTitle.value) || containsBannedWord(txtDesc.value);
        const needsApproval = (Boolean(state.settings?.require_ad_approval) || hasBanned) && !state.isStaff;

        const { data: inserted, error: insErr } = await sb
          .from('ads')
          .insert({
            user_id: state.user.id,
            title: inpTitle.value.trim(),
            description: txtDesc.value.trim(),
            category: selCat.value,
            ad_type: selType.value,
            governorate: selGov.value,
            district: finalDistrict,
            price: selCurr.value === 'NEGOTIABLE' ? null : Number(inpPrice.value),
            currency: selCurr.value,
            condition: selCond.value || null,
            is_negotiable: chkNeg.checked,
            images: uploadedUrls,
            video_url: uploadedVideoUrl,
            phone: phoneFormatted,
            status: needsApproval ? 'pending' : 'approved'
          })
          .select()
          .single();

        if (insErr) throw insErr;

        closeModal();
        if (needsApproval) {
          showToast('تم إرسال إعلانك للمراجعة، وسيظهر فور موافقة الإدارة', 'warn');
          navigateHome(true);
        } else {
          showToast('تم نشر إعلانك بنجاح!');
          if (inserted?.id) openAdDetail(inserted.id);
          else navigateHome(true);
        }
      } catch (err) {
        const msg = err?.message || 'تعذر نشر الإعلان';
        showToast(msg.includes('24') || msg.includes('limit') ? 'وصلت للحد الأقصى (3 إعلانات كل 24 ساعة)' : msg, 'error');
      } finally {
        state.isSubmitting = false;
        submitBtn.disabled = false;
        submitBtn.textContent = 'نشر الإعلان الآن';
      }
    };
    return form;
  });
}

function openEditAdModal(ad) {
  openModal('تعديل الإعلان', () => {
    const form = el('form', 'flex-col-gap');

    const gTitle = el('div', 'form-group');
    gTitle.appendChild(el('label', '', 'عنوان الإعلان *'));
    const inpTitle = el('input', 'form-control');
    inpTitle.required = true;
    inpTitle.minLength = 3;
    inpTitle.maxLength = 100;
    inpTitle.value = ad.title || '';
    gTitle.appendChild(inpTitle);
    form.appendChild(gTitle);

    const rowPrice = el('div', 'form-row-2');
    const gPrice = el('div', 'form-group');
    gPrice.appendChild(el('label', '', 'السعر'));
    const inpPrice = el('input', 'form-control');
    inpPrice.type = 'number';
    inpPrice.min = '0';
    inpPrice.step = 'any';
    inpPrice.value = ad.price || '';
    gPrice.appendChild(inpPrice);

    const gCurr = el('div', 'form-group');
    gCurr.appendChild(el('label', '', 'العملة *'));
    const selCurr = el('select', 'form-control');
    Object.entries(CURRENCIES).forEach(([k, v]) => {
      const o = el('option', '', v);
      o.value = k;
      selCurr.appendChild(o);
    });
    selCurr.value = ad.currency || 'YER';
    inpPrice.disabled = selCurr.value === 'NEGOTIABLE';
    selCurr.onchange = () => {
      inpPrice.disabled = selCurr.value === 'NEGOTIABLE';
      if (inpPrice.disabled) inpPrice.value = '';
    };
    gCurr.appendChild(selCurr);
    rowPrice.appendChild(gPrice);
    rowPrice.appendChild(gCurr);
    form.appendChild(rowPrice);

    const negLabel = el('label', 'checkbox-label');
    const chkNeg = el('input');
    chkNeg.type = 'checkbox';
    chkNeg.checked = Boolean(ad.is_negotiable);
    negLabel.appendChild(chkNeg);
    negLabel.appendChild(el('span', '', 'السعر قابل للتفاوض'));
    form.appendChild(negLabel);

    const gPhone = el('div', 'form-group');
    gPhone.appendChild(el('label', '', 'رقم الهاتف / واتساب *'));
    const inpPhone = el('input', 'form-control');
    inpPhone.type = 'tel';
    inpPhone.required = true;
    inpPhone.value = ad.phone || '';
    gPhone.appendChild(inpPhone);
    form.appendChild(gPhone);

    const gDesc = el('div', 'form-group');
    gDesc.appendChild(el('label', '', 'تفاصيل الإعلان *'));
    const txtDesc = el('textarea', 'form-control');
    txtDesc.rows = 4;
    txtDesc.required = true;
    txtDesc.maxLength = 2000;
    txtDesc.value = ad.description || '';
    gDesc.appendChild(txtDesc);
    form.appendChild(gDesc);

    const saveBtn = el('button', 'btn btn-primary btn-block', 'حفظ التعديلات');
    saveBtn.type = 'submit';
    form.appendChild(saveBtn);

    form.onsubmit = async (e) => {
      e.preventDefault();
      const phoneFormatted = formatYemeniPhone(inpPhone.value);
      if (!/^967[0-9]{7,9}$/.test(phoneFormatted)) return showToast('يرجى إدخال رقم هاتف يمني صحيح', 'error');

      const newPrice = selCurr.value === 'NEGOTIABLE' ? null : Number(inpPrice.value);
      saveBtn.disabled = true;
      const { error } = await sb
        .from('ads')
        .update({
          title: inpTitle.value.trim(),
          description: txtDesc.value.trim(),
          price: newPrice,
          currency: selCurr.value,
          is_negotiable: chkNeg.checked,
          phone: phoneFormatted
        })
        .eq('id', ad.id);
      saveBtn.disabled = false;

      if (error) {
        showToast('تعذر حفظ التعديلات', 'error');
      } else {
        // تنبيه تخفيض السعر لمن حفظ الإعلان في المفضلة
        if (ad.price && newPrice && newPrice < Number(ad.price)) {
          sb.rpc('notify_price_drop', {
            p_ad_id: String(ad.id),
            p_message: `📉 تم تخفيض سعر "${inpTitle.value.trim()}" إلى ${formatPrice(newPrice, selCurr.value)}`
          }).then(() => {});
        }
        if (state.isStaff && state.user.id !== ad.user_id) {
          await logAudit('تعديل إعلان', inpTitle.value.trim());
        }
        closeModal();
        showToast('تم تحديث الإعلان بنجاح');
        openAdDetail(ad.id, false);
      }
    };
    return form;
  });
}

// =========================================================
// تفاصيل الإعلان + Lightbox + مشاركة واتساب + نقرات التواصل
// =========================================================
async function openAdDetail(adId, pushHistory = true) {
  if (pushHistory) {
    window.history.pushState({ adId }, '', `/ad/${encodeURIComponent(adId)}`);
  }

  switchView('adDetailView');
  const container = document.getElementById('adDetailView');
  clearEl(container);
  container.appendChild(el('div', 'status-box', 'جاري تحميل تفاصيل الإعلان...'));

  const { data: ad, error } = await sb.from('ads').select('*').eq('id', adId).maybeSingle();

  if (error || !ad) {
    clearEl(container);
    const errBox = el('div', 'card status-box flex-col-gap');
    errBox.appendChild(el('p', '', 'عذراً، هذا الإعلان غير موجود أو تم حذفه.'));
    const back = el('button', 'btn btn-primary', 'العودة للرئيسية');
    back.onclick = () => navigateHome(true);
    errBox.appendChild(back);
    container.appendChild(errBox);
    return;
  }

  document.title = `${ad.title} في ${ad.governorate} - لقطة يمن`;
  saveRecentlyViewed(ad);

  // منع تضخيم المشاهدات بتحديث الصفحة
  const viewKey = `viewed_${ad.id}`;
  if (!sessionStorage.getItem(viewKey)) {
    sessionStorage.setItem(viewKey, '1');
    sb.rpc('increment_views', { p_ad: ad.id }).then(() => {});
  }

  const { data: seller } = await sb.from('profiles').select('*').eq('id', ad.user_id).maybeSingle();

  clearEl(container);
  const topBar = el('div', 'share-actions');
  const backBtn = el('button', 'btn btn-outline btn-sm', '→ العودة للإعلانات');
  backBtn.onclick = () => navigateHome(false);
  topBar.appendChild(backBtn);
  container.appendChild(topBar);

  const layout = el('div', 'detail-layout');
  const leftCol = el('div');

  const galleryCard = el('div', 'card');
  const mainImgBox = el('div', 'gallery-main');

  if (Array.isArray(ad.images) && ad.images.length > 0) {
    let currentImgIdx = 0;
    const activeImg = el('img');
    activeImg.src = ad.images[0];
    activeImg.alt = ad.title;
    mainImgBox.appendChild(activeImg);
    mainImgBox.onclick = () => window.openLightbox && window.openLightbox(ad.images, currentImgIdx);
    galleryCard.appendChild(mainImgBox);

    if (ad.images.length > 1) {
      const thumbsRow = el('div', 'gallery-thumbs');
      ad.images.forEach((url, idx) => {
        const t = el('img', idx === 0 ? 'active' : '');
        t.src = url;
        t.alt = `صورة ${idx + 1}`;
        t.onclick = () => {
          currentImgIdx = idx;
          activeImg.src = url;
          thumbsRow.querySelectorAll('img').forEach((im) => im.classList.remove('active'));
          t.classList.add('active');
        };
        thumbsRow.appendChild(t);
      });
      galleryCard.appendChild(thumbsRow);
    }
  } else {
    const defThumb = el('div', 'ad-default-thumb');
    defThumb.appendChild(el('span', '', '📷'));
    defThumb.appendChild(el('span', '', getCategoryName(ad.category)));
    mainImgBox.appendChild(defThumb);
    galleryCard.appendChild(mainImgBox);
  }

  if (ad.video_url) {
    const vid = el('video', 'detail-video');
    vid.src = ad.video_url;
    vid.controls = true;
    vid.preload = 'metadata';
    galleryCard.appendChild(vid);
  }
  leftCol.appendChild(galleryCard);

  // التعليقات والسوم
  const commentsCard = el('div', 'card comments-section');
  commentsCard.appendChild(el('h3', 'mb-10', '💬 التعليقات والسوم'));

  if (ad.is_sold) {
    commentsCard.appendChild(el('div', 'safety-strip', 'تم بيع هذه السلعة — التعليقات والسوم مغلقة.'));
  } else if (state.user) {
    const cForm = el('form', 'comment-form');
    const cInput = el('textarea', 'form-control');
    cInput.rows = 2;
    cInput.maxLength = 500;
    cInput.required = true;
    cInput.placeholder = 'اكتب استفسارك أو سومتك (يُمنع وضع الروابط)...';

    const offerRow = el('div', 'offer-row');
    const offerPrice = el('input', 'form-control');
    offerPrice.type = 'number';
    offerPrice.min = '1';
    offerPrice.placeholder = 'سعر السوم (اختياري)';

    const offerCurr = el('select', 'form-control');
    ['YER', 'SAR', 'USD'].forEach((c) => {
      const o = el('option', '', CURRENCIES[c]);
      o.value = c;
      offerCurr.appendChild(o);
    });
    offerRow.appendChild(offerPrice);
    offerRow.appendChild(offerCurr);

    const cBtn = el('button', 'btn btn-primary btn-sm', 'إرسال التعليق');
    cBtn.type = 'submit';
    cForm.appendChild(cInput);
    cForm.appendChild(offerRow);
    cForm.appendChild(cBtn);

    cForm.onsubmit = async (e) => {
      e.preventDefault();
      const bodyText = cInput.value.trim();
      if (!bodyText) return;
      if (/https?:\/\/|www\./i.test(bodyText)) return showToast('يُمنع إضافة روابط في التعليقات', 'error');
      if (containsBannedWord(bodyText)) return showToast('يحتوي التعليق على كلمات غير مسموح بها', 'error');

      cBtn.disabled = true;
      const { error: cErr } = await sb.from('comments').insert({
        ad_id: ad.id,
        user_id: state.user.id,
        body: bodyText,
        offer_price: offerPrice.value ? Number(offerPrice.value) : null,
        offer_currency: offerPrice.value ? offerCurr.value : null
      });
      cBtn.disabled = false;

      if (cErr) return showToast('يرجى الانتظار 15 ثانية بين كل تعليق وآخر', 'error');
      cInput.value = '';
      offerPrice.value = '';
      showToast('تم إضافة تعليقك');
      loadCommentsList(ad.id, commentsListDiv);
    };
    commentsCard.appendChild(cForm);
  } else {
    const loginPrompt = el('button', 'btn btn-primary btn-sm', 'سجّل الدخول بحساب Google لإضافة تعليق أو سوم');
    loginPrompt.onclick = () => openLoginPromptModal('سجّل الدخول بحساب Google لإضافة تعليق أو سومة');
    commentsCard.appendChild(loginPrompt);
  }

  const commentsListDiv = el('div');
  commentsCard.appendChild(commentsListDiv);
  loadCommentsList(ad.id, commentsListDiv);
  leftCol.appendChild(commentsCard);

  const rightCol = el('div');
  const infoCard = el('div', 'card');

  const badges = el('div', 'detail-header-badges');
  if (ad.status === 'pending') badges.appendChild(el('span', 'badge badge-pending', 'قيد المراجعة'));
  if (ad.is_sold) badges.appendChild(el('span', 'badge badge-sold', 'تم البيع'));
  if (isPinnedActive(ad)) badges.appendChild(el('span', 'badge badge-pinned', ad.pin_scope === 'category' ? 'مثبت بالقسم' : 'إعلان مثبت'));
  if (isNewAd(ad.created_at)) badges.appendChild(el('span', 'badge badge-new', 'جديد'));
  badges.appendChild(el('span', 'badge badge-wanted', ad.ad_type === 'wanted' ? 'مطلوب' : 'للبيع'));
  if (ad.condition) badges.appendChild(el('span', 'badge badge-cond', ad.condition === 'new' ? 'جديد' : 'مستعمل'));
  if (ad.currency !== 'NEGOTIABLE') {
    badges.appendChild(el('span', 'badge badge-cond', ad.is_negotiable ? 'قابل للتفاوض' : 'سعر نهائي'));
  }
  infoCard.appendChild(badges);

  infoCard.appendChild(el('h1', 'detail-title', ad.title));
  infoCard.appendChild(el('div', 'detail-price', formatPrice(ad.price, ad.currency)));

  const infoGrid = el('div', 'detail-info-list');
  infoGrid.appendChild(el('div', '', `📂 القسم: ${getCategoryName(ad.category)}`));
  infoGrid.appendChild(el('div', '', `📍 المكان: ${ad.governorate} - ${ad.district}`));
  infoGrid.appendChild(el('div', '', `🕒 النشر: ${timeAgo(ad.bumped_at || ad.created_at)}`));
  infoGrid.appendChild(el('div', '', `👁 المشاهدات: ${(ad.views || 0) + 1}`));
  if (state.isStaff || (state.user && state.user.id === ad.user_id)) {
    infoGrid.appendChild(el('div', '', `📞 نقرات التواصل: ${ad.contact_clicks || 0}`));
  }
  infoCard.appendChild(infoGrid);
  infoCard.appendChild(el('div', 'detail-description', ad.description));

  const sellerBox = el('div', 'seller-box');
  const sellerInfo = el('div', 'seller-info');
  sellerInfo.onclick = () => openSellerPage(ad.user_id);

  const sAvatar = el('span', 'blue-person-icon', '👤');
  sAvatar.style.width = '38px';
  sAvatar.style.height = '38px';
  sAvatar.style.fontSize = '1.2rem';
  sellerInfo.appendChild(sAvatar);

  const sText = el('div');
  const sNameRow = el('div', '', seller?.full_name || 'مستخدم لقطة يمن');
  sNameRow.style.fontWeight = '700';
  sText.appendChild(sNameRow);
  const sBadges = el('div', 'flex-row-gap');
  if (seller?.is_verified) sBadges.appendChild(el('span', 'verified-badge', '✔ بائع موثق'));
  if (seller?.is_dealer) sBadges.appendChild(el('span', 'badge badge-dealer', '🏪 معرض موثق'));
  sText.appendChild(sBadges);
  sellerInfo.appendChild(sText);
  sellerBox.appendChild(sellerInfo);

  const allSellerAdsBtn = el('button', 'btn btn-outline btn-sm', 'إعلانات البائع');
  allSellerAdsBtn.onclick = () => openSellerPage(ad.user_id);
  sellerBox.appendChild(allSellerAdsBtn);
  infoCard.appendChild(sellerBox);

  const shareUrl = `${SITE_URL}/ad/${ad.id}`;
  const trackContact = () => sb.rpc('increment_contact_clicks', { p_ad_id: String(ad.id) }).then(() => {});

  if (ad.is_sold) {
    infoCard.appendChild(el('div', 'safety-strip', '🔴 تم بيع هذه السلعة — تم إخفاء رقم الهاتف والواتساب.'));
  } else if (!state.user) {
    const contactGrid = el('div', 'contact-actions');
    const waGuest = el('button', 'btn btn-whatsapp', '💬 واتساب (سجّل الدخول)');
    waGuest.onclick = () => openLoginPromptModal('سجّل الدخول بحساب Google للتواصل مع المعلن عبر واتساب');
    const callGuest = el('button', 'btn btn-call', '📞 اتصال مباشر');
    callGuest.onclick = () => openLoginPromptModal('سجّل الدخول بحساب Google لإظهار رقم هاتف المعلن');
    contactGrid.appendChild(waGuest);
    contactGrid.appendChild(callGuest);
    infoCard.appendChild(contactGrid);
  } else {
    const cleanPhone = formatYemeniPhone(ad.phone);
    const contactGrid = el('div', 'contact-actions');

    const waBtn = el('a', 'btn btn-whatsapp', `💬 واتساب (${displayPhonePretty(cleanPhone)})`);
    waBtn.href = `https://wa.me/${cleanPhone}?text=${encodeURIComponent(`السلام عليكم، بخصوص إعلانك في لقطة يمن: ${ad.title}\n${shareUrl}`)}`;
    waBtn.target = '_blank';
    waBtn.rel = 'noopener noreferrer';
    waBtn.onclick = trackContact;
    contactGrid.appendChild(waBtn);

    const callBtn = el('a', 'btn btn-call', '📞 اتصال مباشر');
    callBtn.href = `tel:+${cleanPhone}`;
    callBtn.onclick = trackContact;
    contactGrid.appendChild(callBtn);

    const copyPhoneBtn = el('button', 'btn btn-secondary btn-full-row', `📋 نسخ رقم البائع (${displayPhonePretty(cleanPhone)})`);
    copyPhoneBtn.onclick = async () => {
      trackContact();
      await navigator.clipboard.writeText(cleanPhone);
      showToast('تم نسخ رقم هاتف البائع');
    };
    contactGrid.appendChild(copyPhoneBtn);
    infoCard.appendChild(contactGrid);
  }

  if (state.user && state.user.id === ad.user_id && !isPinnedActive(ad) && !ad.is_sold) {
    const adminWa = formatYemeniPhone(state.settings?.admin_whatsapp || '967770000000');
    const reqPinMsg = encodeURIComponent(`مرحباً إدارة لقطة يمن، حاب أثبّت إعلاني:\n📌 ${ad.title}\n🔗 ${shareUrl}`);
    const reqPinBtn = el('a', 'btn btn-gold btn-block mb-10', '📌 اطلب تثبيت هذا الإعلان في الأعلى');
    reqPinBtn.href = `https://wa.me/${adminWa}?text=${reqPinMsg}`;
    reqPinBtn.target = '_blank';
    reqPinBtn.rel = 'noopener noreferrer';
    infoCard.appendChild(reqPinBtn);
  }

  // الأزرار الأربعة المتساوية + مشاركة واتساب المنسقة
  const actionGrid = el('div', 'detail-action-grid');

  const copyBtn = el('button', 'btn', '🔗 نسخ الرابط');
  copyBtn.onclick = async () => {
    await navigator.clipboard.writeText(shareUrl);
    showToast('تم نسخ رابط الإعلان');
  };
  actionGrid.appendChild(copyBtn);

  const shareBtn = el('button', 'btn', '📤 مشاركة واتساب');
  shareBtn.onclick = async () => {
    const formatted = `🔥 *${ad.title}*\n💰 السعر: ${formatPrice(ad.price, ad.currency)}\n📍 الموقع: ${ad.governorate} - ${ad.district}\n🔗 شاهد التفاصيل والصور:\n${shareUrl}`;
    if (navigator.share) {
      navigator.share({ title: ad.title, text: formatted, url: shareUrl }).catch(() => {});
    } else {
      window.open(`https://wa.me/?text=${encodeURIComponent(formatted)}`, '_blank', 'noopener');
    }
  };
  actionGrid.appendChild(shareBtn);

  const isFav = state.favorites.has(ad.id);
  const favBtn = el('button', 'btn', isFav ? '❤️ محفوظ بالمفضلة' : '🤍 حفظ بالمفضلة');
  favBtn.onclick = async () => {
    await toggleFavorite(ad.id);
    favBtn.textContent = state.favorites.has(ad.id) ? '❤️ محفوظ بالمفضلة' : '🤍 حفظ بالمفضلة';
  };
  actionGrid.appendChild(favBtn);

  const reportBtn = el('button', 'btn', '🚩 إبلاغ');
  reportBtn.onclick = () => openReportModal(ad.id, null);
  actionGrid.appendChild(reportBtn);
  infoCard.appendChild(actionGrid);

  // أزرار التحكم للمالك وللمدير/المشرفين
  if (state.user && (state.user.id === ad.user_id || state.isStaff)) {
    const ctrlRow = el('div', 'share-actions');

    if (state.user.id === ad.user_id || hasPerm('reports')) {
      const editBtn = el('button', 'btn btn-outline btn-sm', '✏️ تعديل');
      editBtn.onclick = () => openEditAdModal(ad);
      ctrlRow.appendChild(editBtn);
    }

    if (state.user.id === ad.user_id) {
      const bumpBtn = el('button', 'btn btn-secondary btn-sm', '🔄 تجديد');
      bumpBtn.onclick = () => bumpAd(ad.id);
      ctrlRow.appendChild(bumpBtn);
    }

    if (!ad.is_sold && (state.user.id === ad.user_id || hasPerm('reports'))) {
      const soldBtn = el('button', 'btn btn-gold btn-sm', '✔ تم البيع');
      soldBtn.onclick = async () => { await markAdSold(ad.id); openAdDetail(ad.id, false); };
      ctrlRow.appendChild(soldBtn);
    }

    if (ad.status === 'pending' && hasPerm('reports')) {
      const appBtn = el('button', 'btn btn-primary btn-sm', '✔ موافقة ونشر');
      appBtn.onclick = async () => {
        await sb.from('ads').update({ status: 'approved' }).eq('id', ad.id);
        await logAudit('موافقة على إعلان', ad.title);
        showToast('تمت الموافقة ونشر الإعلان');
        openAdDetail(ad.id, false);
      };
      ctrlRow.appendChild(appBtn);
    }

    if (hasPerm('pin')) {
      const pinBtn = el('button', 'btn btn-gold btn-sm', isPinnedActive(ad) ? 'إلغاء التثبيت' : '📌 تثبيت');
      pinBtn.onclick = () => openPinDurationModal(ad, true);
      ctrlRow.appendChild(pinBtn);
    }

    if (hasPerm('move_category')) {
      const moveBtn = el('button', 'btn btn-secondary btn-sm', '📂 نقل القسم');
      moveBtn.onclick = () => openMoveCategoryModal(ad);
      ctrlRow.appendChild(moveBtn);
    }

    if (state.user.id === ad.user_id || hasPerm('reports')) {
      const delBtn = el('button', 'btn btn-danger btn-sm', '🗑 حذف');
      delBtn.onclick = async () => { await deleteAdWithImages(ad); navigateHome(true); };
      ctrlRow.appendChild(delBtn);
    }
    infoCard.appendChild(ctrlRow);
  }

  infoCard.appendChild(el('div', 'safety-strip', '⚠️ نصيحة أمان: افحص السلعة جيداً يداً بيد في مكان عام قبل تسليم أي مبلغ، ولا تحوّل أموالاً مسبقاً لأشخاص مجهولين.'));
  rightCol.appendChild(infoCard);

  layout.appendChild(leftCol);
  layout.appendChild(rightCol);
  container.appendChild(layout);

  const { data: similar } = await sb
    .from('ads')
    .select(AD_CARD_COLS)
    .eq('category', ad.category)
    .or('status.eq.approved,status.is.null')
    .eq('is_sold', false)
    .neq('id', ad.id)
    .order('created_at', { ascending: false })
    .limit(4);

  if (similar && similar.length > 0) {
    const simSection = el('div', 'comments-section');
    simSection.appendChild(el('h3', 'section-heading', 'إعلانات مشابهة'));
    const simGrid = el('div', 'ads-grid');
    similar.forEach((item) => simGrid.appendChild(buildAdCard(item)));
    simSection.appendChild(simGrid);
    container.appendChild(simSection);
  }
}

async function loadCommentsList(adId, listContainer) {
  clearEl(listContainer);
  const { data: comments } = await sb.from('comments').select('*').eq('ad_id', adId).order('created_at', { ascending: false });
  if (!comments || !comments.length) {
    listContainer.appendChild(el('p', 'status-box', 'لا توجد تعليقات أو سومات بعد. كن أول من يعلق!'));
    return;
  }

  const userIds = [...new Set(comments.map((c) => c.user_id))];
  const { data: profiles } = await sb.from('profiles').select('id, full_name, is_verified').in('id', userIds);
  const profMap = new Map((profiles || []).map((p) => [p.id, p]));

  comments.forEach((c) => {
    const p = profMap.get(c.user_id);
    const item = el('div', 'comment-item');
    const top = el('div', 'comment-top');
    const author = el('div', 'comment-author');
    author.appendChild(el('span', 'blue-person-icon', '👤'));
    author.appendChild(el('span', '', p?.full_name || 'مستخدم'));
    if (p?.is_verified) author.appendChild(el('span', 'verified-badge', '✔'));
    top.appendChild(author);

    const actions = el('div', 'flex-row-gap');
    actions.appendChild(el('small', 'hint-text', timeAgo(c.created_at)));

    if (state.user && (state.user.id === c.user_id || hasPerm('reports'))) {
      const delC = el('button', 'btn btn-danger btn-sm', 'حذف');
      delC.onclick = async () => {
        await sb.from('comments').delete().eq('id', c.id);
        if (state.user.id !== c.user_id) await logAudit('حذف تعليق', c.body.slice(0, 60));
        showToast('تم حذف التعليق');
        loadCommentsList(adId, listContainer);
      };
      actions.appendChild(delC);
    } else {
      const repC = el('button', 'btn btn-outline btn-sm', '🚩');
      repC.title = 'إبلاغ عن التعليق';
      repC.onclick = () => openReportModal(adId, c.id);
      actions.appendChild(repC);
    }

    top.appendChild(actions);
    item.appendChild(top);
    if (c.offer_price) item.appendChild(el('span', 'offer-pill', `💰 سومة: ${formatPrice(c.offer_price, c.offer_currency)}`));
    item.appendChild(el('p', '', c.body));
    listContainer.appendChild(item);
  });
}

// =========================================================
// الإجراءات الأساسية
// =========================================================
async function toggleFavorite(adId, btnEl = null) {
  if (!state.user) return openLoginPromptModal('سجّل الدخول بحساب Google لحفظ الإعلانات في المفضلة');

  if (state.favorites.has(adId)) {
    const { error } = await sb.from('favorites').delete().eq('user_id', state.user.id).eq('ad_id', adId);
    if (!error) {
      state.favorites.delete(adId);
      if (btnEl) { btnEl.classList.remove('active'); btnEl.textContent = '🤍'; }
      showToast('أُزيل من المفضلة');
    }
  } else {
    const { error } = await sb.from('favorites').insert({ user_id: state.user.id, ad_id: adId });
    if (!error) {
      state.favorites.add(adId);
      if (btnEl) { btnEl.classList.add('active'); btnEl.textContent = '❤️'; }
      showToast('تمت الإضافة إلى المفضلة');
    }
  }
}

async function bumpAd(adId) {
  const { error } = await sb.from('ads').update({ bumped_at: new Date().toISOString() }).eq('id', adId);
  if (error) showToast('يمكنك تجديد الإعلان مرة واحدة كل 7 أيام فقط', 'warn');
  else showToast('تم تجديد الإعلان ورفعه للأعلى!');
}

async function markAdSold(adId) {
  const { error } = await sb.from('ads').update({ is_sold: true, sold_at: new Date().toISOString() }).eq('id', adId);
  if (error) showToast('تعذر تحديث حالة الإعلان', 'error');
  else showToast('تم وضع علامة "تم البيع"');
}

async function deleteAdWithImages(ad) {
  if (!window.confirm('هل أنت متأكد من حذف هذا الإعلان نهائياً؟')) return;

  const paths = [];
  const extractPath = (url) => {
    const marker = '/ad-images/';
    const idx = url ? url.indexOf(marker) : -1;
    return idx !== -1 ? decodeURIComponent(url.slice(idx + marker.length)) : null;
  };

  if (Array.isArray(ad.images)) ad.images.forEach((u) => { const p = extractPath(u); if (p) paths.push(p); });
  if (ad.video_url) { const vp = extractPath(ad.video_url); if (vp) paths.push(vp); }
  if (paths.length > 0) await sb.storage.from('ad-images').remove(paths);

  const { error } = await sb.from('ads').delete().eq('id', ad.id);
  if (error) showToast('تعذر حذف الإعلان', 'error');
  else {
    if (state.isStaff && state.user.id !== ad.user_id) await logAudit('حذف إعلان', ad.title);
    showToast('تم حذف الإعلان وجميع ملفاته');
    if (!document.getElementById('homeView').classList.contains('hidden')) fetchAds(true);
  }
}

function openPinDurationModal(ad, reloadDetail = false) {
  if (isPinnedActive(ad)) {
    if (!window.confirm('هل تريد إلغاء تثبيت هذا الإعلان؟')) return;
    sb.from('ads').update({ is_pinned: false, pinned_until: null, pin_scope: 'home' }).eq('id', ad.id).then(async ({ error }) => {
      if (error) return showToast('تعذر إلغاء التثبيت', 'error');
      await logAudit('إلغاء تثبيت إعلان', ad.title);
      showToast('تم إلغاء التثبيت');
      if (reloadDetail) openAdDetail(ad.id, false);
      else fetchAds(true);
    });
    return;
  }

  openModal('تثبيت الإعلان', () => {
    const box = el('div', 'flex-col-gap');
    box.appendChild(el('p', '', `تثبيت إعلان: ${ad.title}`));

    const selScope = el('select', 'form-control');
    selScope.appendChild(el('option', '', '📌 تثبيت في الصفحة الرئيسية + القسم')).value = 'home';
    selScope.appendChild(el('option', '', `📂 تثبيت داخل قسم (${getCategoryName(ad.category)}) فقط`)).value = 'category';
    box.appendChild(selScope);

    const selDays = el('select', 'form-control');
    [{ d: 3, l: '3 أيام' }, { d: 7, l: '7 أيام (أسبوع)' }, { d: 15, l: '15 يوماً' }, { d: 30, l: '30 يوماً (شهر)' }].forEach((o) => {
      const opt = el('option', '', o.l);
      opt.value = String(o.d);
      selDays.appendChild(opt);
    });
    selDays.value = '7';
    box.appendChild(selDays);

    const btn = el('button', 'btn btn-gold btn-block', '📌 تثبيت الآن');
    btn.onclick = async () => {
      const days = Number(selDays.value);
      const until = new Date(Date.now() + days * 24 * 60 * 60 * 1000).toISOString();
      const { error } = await sb.from('ads').update({ is_pinned: true, pinned_until: until, pin_scope: selScope.value }).eq('id', ad.id);
      if (error) showToast('تعذر تثبيت الإعلان', 'error');
      else {
        await logAudit('تثبيت إعلان', `${ad.title} (${selScope.value}) لمدة ${days} أيام`);
        closeModal();
        showToast(`تم تثبيت الإعلان لمدة ${days} أيام`);
        if (reloadDetail) openAdDetail(ad.id, false);
        else fetchAds(true);
      }
    };
    box.appendChild(btn);
    return box;
  });
}

function openMoveCategoryModal(ad) {
  openModal('نقل الإعلان لقسم آخر', () => {
    const box = el('div', 'flex-col-gap');
    box.appendChild(el('p', '', `القسم الحالي: ${getCategoryName(ad.category)}`));
    const sel = el('select', 'form-control');
    state.categories.forEach((c) => { const o = el('option', '', c.name); o.value = c.slug; sel.appendChild(o); });
    sel.value = ad.category;
    box.appendChild(sel);

    const btn = el('button', 'btn btn-primary btn-block', 'نقل الآن');
    btn.onclick = async () => {
      const { error } = await sb.from('ads').update({ category: sel.value }).eq('id', ad.id);
      if (error) showToast('تعذر نقل الإعلان', 'error');
      else {
        await logAudit('نقل قسم إعلان', `${ad.title} -> ${getCategoryName(sel.value)}`);
        closeModal();
        showToast('تم نقل الإعلان للقسم الجديد');
        openAdDetail(ad.id, false);
      }
    };
    box.appendChild(btn);
    return box;
  });
}

function openReportModal(adId, commentId) {
  if (!state.user) return openLoginPromptModal('سجّل الدخول بحساب Google للإبلاغ عن مخالفة');
  openModal(commentId ? 'الإبلاغ عن تعليق مخالف' : 'الإبلاغ عن إعلان مخالف', () => {
    const form = el('form', 'flex-col-gap');
    const g = el('div', 'form-group');
    g.appendChild(el('label', '', 'سبب البلاغ *'));
    const txt = el('textarea', 'form-control');
    txt.rows = 3;
    txt.required = true;
    txt.minLength = 3;
    txt.maxLength = 300;
    g.appendChild(txt);
    form.appendChild(g);

    const btn = el('button', 'btn btn-danger btn-block', 'إرسال البلاغ');
    btn.type = 'submit';
    form.appendChild(btn);

    form.onsubmit = async (e) => {
      e.preventDefault();
      btn.disabled = true;
      const { error } = await sb.from('reports').insert({ ad_id: adId, comment_id: commentId, reporter_id: state.user.id, reason: txt.value.trim() });
      btn.disabled = false;
      if (error) showToast('تعذر إرسال البلاغ', 'error');
      else { closeModal(); showToast('تم إرسال بلاغك للإدارة'); }
    };
    return form;
  });
}

// =========================================================
// صفحة البائع والصفحات الفرعية
// =========================================================
async function openSellerPage(sellerId) {
  switchView('sellerView');
  const container = document.getElementById('sellerView');
  clearEl(container);
  container.appendChild(el('div', 'status-box', 'جاري تحميل صفحة البائع...'));

  const [{ data: seller }, { data: ads }] = await Promise.all([
    sb.from('profiles').select('*').eq('id', sellerId).maybeSingle(),
    sb.from('ads').select(AD_CARD_COLS).eq('user_id', sellerId).order('created_at', { ascending: false })
  ]);

  clearEl(container);
  const backBtn = el('button', 'btn btn-outline btn-sm mb-10', '→ العودة للرئيسية');
  backBtn.onclick = () => navigateHome(false);
  container.appendChild(backBtn);

  const soldCount = (ads || []).filter((a) => a.is_sold).length;
  const joinDate = seller?.created_at ? new Date(seller.created_at).toLocaleDateString('ar-YE') : '';

  const headerCard = el('div', 'card seller-box');
  const info = el('div', 'seller-info');
  const icon = el('span', 'blue-person-icon', '👤');
  icon.style.width = '42px';
  icon.style.height = '42px';
  icon.style.fontSize = '1.3rem';
  info.appendChild(icon);

  const meta = el('div');
  const nameEl = el('h2', '', seller?.full_name || 'بائع في لقطة يمن');
  nameEl.style.fontSize = '1.2rem';
  meta.appendChild(nameEl);
  const bRow = el('div', 'flex-row-gap');
  if (seller?.is_verified) bRow.appendChild(el('span', 'verified-badge', '✔ حساب موثق'));
  if (seller?.is_dealer) bRow.appendChild(el('span', 'badge badge-dealer', '🏪 معرض / تاجر موثق'));
  meta.appendChild(bRow);
  meta.appendChild(el('p', 'hint-text', `الإعلانات: ${(ads || []).length} • المباعة: ${soldCount}${joinDate ? ' • عضو منذ ' + joinDate : ''}`));
  info.appendChild(meta);
  headerCard.appendChild(info);

  if (hasPerm('users') && seller) {
    const adminBtns = el('div', 'flex-row-gap');
    const verBtn = el('button', 'btn btn-primary btn-sm', seller.is_verified ? 'إلغاء التوثيق' : '✔ توثيق');
    verBtn.onclick = async () => {
      await sb.from('profiles').update({ is_verified: !seller.is_verified }).eq('id', seller.id);
      await logAudit(seller.is_verified ? 'إلغاء توثيق' : 'توثيق بائع', seller.full_name || seller.email);
      openSellerPage(sellerId);
    };
    adminBtns.appendChild(verBtn);

    if (seller.id !== state.user?.id) {
      const banBtn = el('button', 'btn btn-danger btn-sm', '🚫 حظر نهائي');
      banBtn.onclick = async () => { await adminBanUser(seller.id, seller.email, seller.full_name); navigateHome(true); };
      adminBtns.appendChild(banBtn);
    }
    headerCard.appendChild(adminBtns);
  }
  container.appendChild(headerCard);

  const grid = el('div', 'ads-grid');
  (ads || []).forEach((ad) => grid.appendChild(buildAdCard(ad)));
  container.appendChild(grid);
}

async function openSubPage(pageKey) {
  switchView('subPageView');
  const container = document.getElementById('subPageView');
  clearEl(container);

  const backBtn = el('button', 'btn btn-outline btn-sm mb-10', '→ العودة للرئيسية');
  backBtn.onclick = () => navigateHome(false);
  container.appendChild(backBtn);

  if (pageKey === 'my-ads') {
    if (!state.user) return openLoginPromptModal('سجّل الدخول بحساب Google لعرض إعلاناتك');
    const card = el('div', 'card');
    card.appendChild(el('h2', 'mb-10', '📋 إعلاناتي'));
    const { data } = await sb.from('ads').select(AD_CARD_COLS).eq('user_id', state.user.id).order('created_at', { ascending: false });
    if (!data || !data.length) card.appendChild(el('p', 'status-box', 'لم تقم بنشر أي إعلان بعد.'));
    else {
      const grid = el('div', 'ads-grid');
      data.forEach((ad) => grid.appendChild(buildAdCard(ad, { ownerControls: true })));
      card.appendChild(grid);
    }
    container.appendChild(card);
    return;
  }

  if (pageKey === 'favorites') {
    if (!state.user) return openLoginPromptModal('سجّل الدخول بحساب Google لعرض المفضلة');
    const card = el('div', 'card');
    card.appendChild(el('h2', 'mb-10', '❤️ المفضلة'));
    const ids = Array.from(state.favorites);
    if (!ids.length) card.appendChild(el('p', 'status-box', 'قائمة المفضلة فارغة حالياً.'));
    else {
      const { data } = await sb.from('ads').select(AD_CARD_COLS).in('id', ids);
      const grid = el('div', 'ads-grid');
      (data || []).forEach((ad) => grid.appendChild(buildAdCard(ad)));
      card.appendChild(grid);
    }
    container.appendChild(card);
    return;
  }

  if (pageKey === 'account') {
    if (!state.user) return openLoginPromptModal('سجّل الدخول بحساب Google للوصول لحسابك');
    const card = el('div', 'card flex-col-gap');
    card.appendChild(el('h2', '', '⚙️ إعدادات حسابي'));
    card.appendChild(el('p', '', `الاسم المستعار: ${state.profile?.full_name || ''}`));
    const editNickBtn = el('button', 'btn btn-secondary btn-sm', '✏️ تغيير الاسم المستعار');
    editNickBtn.onclick = () => openNicknameModal(false);
    card.appendChild(editNickBtn);

    card.appendChild(el('p', '', `البريد الإلكتروني: ${state.user.email || ''}`));
    if (state.profile?.is_verified) card.appendChild(el('span', 'verified-badge', '✔ حساب موثق'));
    if (state.profile?.is_dealer) card.appendChild(el('span', 'badge badge-dealer', '🏪 معرض / تاجر موثق'));

    if (state.isStaff) {
      const goAdmin = el('button', 'btn btn-gold btn-sm', '🛡️ فتح لوحة الإدارة');
      goAdmin.onclick = () => openSubPage('admin');
      card.appendChild(goAdmin);
    }

    const outBtn = el('button', 'btn btn-outline btn-sm', '🚪 تسجيل الخروج');
    outBtn.onclick = logoutUser;
    card.appendChild(outBtn);

    const dangerBox = el('div', 'safety-strip');
    dangerBox.appendChild(el('strong', '', 'منطقة الخطر: حذف الحساب نهائياً'));
    dangerBox.appendChild(el('p', '', 'سيتم حذف حسابك وجميع إعلاناتك وصورك وتعليقاتك نهائياً.'));
    const delAccBtn = el('button', 'btn btn-danger btn-sm mt-10', '🗑 حذف الحساب نهائياً');
    delAccBtn.onclick = async () => {
      if (!window.confirm('تحذير أخير: هل تريد حذف حسابك وجميع بياناتك وصورك نهائياً؟')) return;
      delAccBtn.disabled = true;
      try {
        const { data: files } = await sb.storage.from('ad-images').list(state.user.id, { limit: 100 });
        if (files && files.length > 0) await sb.storage.from('ad-images').remove(files.map((f) => `${state.user.id}/${f.name}`));
        const { error } = await sb.rpc('delete_my_account');
        if (error) throw error;
        await sb.auth.signOut();
        showToast('تم حذف حسابك بنجاح');
        window.location.href = '/';
      } catch (err) {
        delAccBtn.disabled = false;
        showToast('حدث خطأ أثناء حذف الحساب', 'error');
      }
    };
    dangerBox.appendChild(delAccBtn);
    card.appendChild(dangerBox);
    container.appendChild(card);
    return;
  }

  if (pageKey === 'pin-info' || pageKey === 'advertise' || pageKey === 'contact') {
    const s = state.settings || {};
    const card = el('div', 'card flex-col-gap');
    if (pageKey === 'pin-info') {
      card.appendChild(el('h2', '', '📌 ثبّت إعلانك في المقدمة'));
      card.appendChild(el('p', '', `اجعل إعلانك يظهر أولاً في أعلى القائمة مع إطار ذهبي مميز. رسوم التثبيت: ${s.pin_price || 'تواصل معنا'}`));
    } else if (pageKey === 'advertise') {
      card.appendChild(el('h2', '', '📢 أعلن معنا (بنرات إعلانية)'));
      card.appendChild(el('p', '', `اعرض بنر متجرك أو شركتك بين الإعلانات لجميع زوار لقطة يمن. رسوم البنر: ${s.banner_price || 'تواصل معنا'}`));
    } else {
      card.appendChild(el('h2', '', '📞 تواصل مع إدارة لقطة يمن'));
      card.appendChild(el('p', '', 'للاستفسارات، التوثيق، باقات المعارض، أو الإبلاغ عن مشاكل تقنية، تواصل معنا عبر واتساب.'));
    }

    const accounts = [
      { label: 'اسم المستلم', val: s.recipient_name },
      { label: 'حساب الكريمي', val: s.kuraimi_account },
      { label: 'حساب القطيبي', val: s.qutaibi_account },
      { label: 'المحافظ الإلكترونية', val: s.e_wallets }
    ].filter((a) => a.val && a.val.trim());

    if (accounts.length > 0 && pageKey !== 'contact') {
      card.appendChild(el('h4', '', 'بيانات التحويل الرسمية:'));
      accounts.forEach((acc) => {
        const row = el('div', 'bank-card');
        const info = el('div');
        info.appendChild(el('strong', '', `${acc.label}: `));
        info.appendChild(el('span', '', acc.val));
        row.appendChild(info);
        const copyB = el('button', 'btn btn-secondary btn-sm', 'نسخ');
        copyB.onclick = async () => { await navigator.clipboard.writeText(acc.val); showToast(`تم نسخ ${acc.label}`); };
        row.appendChild(copyB);
        card.appendChild(row);
      });
    }

    const waMessages = {
      'pin-info': 'مرحباً إدارة لقطة يمن، حاب أثبّت إعلاني، يا ليت تفاصيل التثبيت.',
      'advertise': 'مرحباً إدارة لقطة يمن، حاب أعلن معكم عبر البنرات الإعلانية.',
      'contact': 'مرحباً إدارة لقطة يمن، لدي استفسار بخصوص الموقع.'
    };
    const adminWa = formatYemeniPhone(s.admin_whatsapp || '967770000000');
    const waLink = el('a', 'btn btn-whatsapp', pageKey === 'contact' ? '💬 مراسلة الإدارة عبر واتساب' : '💬 مراسلة الإدارة وإرسال الإيصال');
    waLink.href = `https://wa.me/${adminWa}?text=${encodeURIComponent(waMessages[pageKey] || waMessages.contact)}`;
    waLink.target = '_blank';
    waLink.rel = 'noopener noreferrer';
    card.appendChild(waLink);
    container.appendChild(card);
    return;
  }

  if (pageKey === 'terms' || pageKey === 'privacy') {
    const doc = typeof LEGAL_CONTENT !== 'undefined' ? LEGAL_CONTENT[pageKey] : null;
    const card = el('div', 'card flex-col-gap');
    if (doc) {
      card.appendChild(el('h2', '', doc.title));
      card.appendChild(el('small', 'hint-text', doc.updated));
      doc.sections.forEach((sec) => {
        const box = el('div');
        box.appendChild(el('h4', '', sec.heading));
        box.appendChild(el('p', '', sec.body));
        card.appendChild(box);
      });
    }
    container.appendChild(card);
    return;
  }

  if (pageKey === 'admin') {
    if (!state.isStaff) {
      showToast('هذه الصفحة مخصصة للإدارة والمشرفين فقط', 'error');
      return navigateHome(false);
    }
    renderAdminDashboard(container);
  }
}

// =========================================================
// لوحة الإدارة المتكاملة (بأيقونات SVG + الميزات الـ 10 للمدير)
// =========================================================
async function renderAdminDashboard(container) {
  const card = el('div', 'card');
  const titleRow = el('div', 'flex-row-gap mb-10');
  titleRow.innerHTML = `<span class="stat-icon">${SVG_ICONS.shield}</span><h2>${state.isSuperAdmin ? 'لوحة المدير العام — لقطة يمن' : 'لوحة المشرف — لقطة يمن'}</h2>`;
  card.appendChild(titleRow);

  const statsGrid = el('div', 'stats-grid');
  card.appendChild(statsGrid);

  const todayISO = new Date(new Date().setHours(0, 0, 0, 0)).toISOString();
  Promise.all([
    sb.from('profiles').select('id', { count: 'exact', head: true }),
    sb.from('ads').select('id', { count: 'exact', head: true }).eq('is_sold', false),
    sb.from('ads').select('id', { count: 'exact', head: true }).gte('created_at', todayISO),
    sb.from('reports').select('id', { count: 'exact', head: true }).eq('status', 'open')
  ]).then(([uRes, aRes, tRes, rRes]) => {
    clearEl(statsGrid);
    [
      { icon: SVG_ICONS.users, num: uRes.count ?? 0, label: 'إجمالي الأعضاء' },
      { icon: SVG_ICONS.ads, num: aRes.count ?? 0, label: 'الإعلانات النشطة' },
      { icon: SVG_ICONS.clock, num: tRes.count ?? 0, label: 'إعلانات اليوم' },
      { icon: SVG_ICONS.flag, num: rRes.count ?? 0, label: 'بلاغات مفتوحة' }
    ].forEach((st) => {
      const box = el('div', 'stat-card');
      const ic = el('div', 'stat-icon');
      ic.innerHTML = st.icon;
      box.appendChild(ic);
      box.appendChild(el('div', 'stat-num', st.num));
      box.appendChild(el('div', 'stat-label', st.label));
      statsGrid.appendChild(box);
    });
  });

  const tabsBar = el('div', 'tabs-bar');
  const contentArea = el('div');

  const tabs = [];
  if (hasPerm('reports')) {
    tabs.push({ id: 'analytics', label: 'التحليلات والتثبيت', icon: SVG_ICONS.chart });
    tabs.push({ id: 'pending', label: 'قيد المراجعة', icon: SVG_ICONS.clock });
    tabs.push({ id: 'reports', label: 'البلاغات', icon: SVG_ICONS.flag });
  }
  if (hasPerm('users')) {
    tabs.push({ id: 'users', label: 'الأعضاء والمعارض', icon: SVG_ICONS.users });
    tabs.push({ id: 'banned', label: 'المحظورون', icon: SVG_ICONS.ban });
  }
  if (hasPerm('banners')) {
    tabs.push({ id: 'categories', label: 'الأقسام', icon: SVG_ICONS.grid });
    tabs.push({ id: 'banners', label: 'البنرات والنقرات', icon: SVG_ICONS.image });
  }
  if (hasPerm('settings')) {
    tabs.push({ id: 'broadcast', label: 'إشعار جماعي', icon: SVG_ICONS.bell });
    tabs.push({ id: 'settings', label: 'الإعدادات والصيانة', icon: SVG_ICONS.settings });
  }
  if (state.isSuperAdmin) {
    tabs.push({ id: 'moderators', label: 'المشرفون', icon: SVG_ICONS.shield });
    tabs.push({ id: 'audit', label: 'سجل النشاط', icon: SVG_ICONS.list });
  }

  const activateTab = async (tabId) => {
    tabsBar.querySelectorAll('.tab-btn').forEach((b) => b.classList.toggle('active', b.dataset.tab === tabId));
    clearEl(contentArea);

    if (tabId === 'analytics') {
      const wrap = el('div', 'flex-col-gap');
      const exportRow = el('div', 'flex-row-gap');
      const expAdsBtn = el('button', 'btn btn-secondary btn-sm', '📥 تصدير الإعلانات (CSV)');
      expAdsBtn.onclick = async () => {
        const { data } = await sb.from('ads').select('id,title,category,governorate,price,currency,views,contact_clicks,created_at').limit(1000);
        downloadCSV('luqta_ads.csv', ['ID', 'العنوان', 'القسم', 'المحافظة', 'السعر', 'العملة', 'المشاهدات', 'نقرات التواصل', 'التاريخ'], (data || []).map((a) => [a.id, a.title, a.category, a.governorate, a.price, a.currency, a.views, a.contact_clicks, a.created_at]));
      };
      const expUsersBtn = el('button', 'btn btn-outline btn-sm', '📥 تصدير الأعضاء (CSV)');
      expUsersBtn.onclick = async () => {
        const { data } = await sb.from('profiles').select('id,full_name,email,is_verified,is_dealer,created_at').limit(1000);
        downloadCSV('luqta_users.csv', ['ID', 'الاسم', 'البريد', 'موثق', 'معرض', 'التاريخ'], (data || []).map((u) => [u.id, u.full_name, u.email, u.is_verified, u.is_dealer, u.created_at]));
      };
      exportRow.appendChild(expAdsBtn);
      exportRow.appendChild(expUsersBtn);
      wrap.appendChild(exportRow);

      // تنبيه الإعلانات المثبتة التي قاربت على الانتهاء (خلال 3 أيام)
      const in3Days = new Date(Date.now() + 3 * 24 * 60 * 60 * 1000).toISOString();
      const { data: expPins } = await sb.from('ads').select('id,title,pinned_until,phone').eq('is_pinned', true).lte('pinned_until', in3Days).gte('pinned_until', new Date().toISOString());
      wrap.appendChild(el('h4', '', '⏰ إعلانات مثبتة قاربت على الانتهاء (خلال 3 أيام):'));
      if (!expPins || !expPins.length) {
        wrap.appendChild(el('p', 'hint-text', 'لا توجد إعلانات مثبتة توشك على الانتهاء حالياً.'));
      } else {
        expPins.forEach((a) => {
          const row = el('div', 'bank-card');
          row.appendChild(el('span', '', `${a.title} — ينتهي: ${new Date(a.pinned_until).toLocaleDateString('ar-YE')}`));
          const wa = el('a', 'btn btn-whatsapp btn-sm', 'تذكير واتساب');
          wa.href = `https://wa.me/${formatYemeniPhone(a.phone)}?text=${encodeURIComponent(`مرحباً، نود تذكيرك بأن تثبيت إعلانك "${a.title}" في لقطة يمن أوشك على الانتهاء. هل ترغب بتجديده؟`)}`;
          wa.target = '_blank';
          row.appendChild(wa);
          wrap.appendChild(row);
        });
      }

      // تحليل أكثر المحافظات والأقسام نشاطاً
      const { data: allAds } = await sb.from('ads').select('governorate,category,views').limit(500);
      const govMap = {};
      const catMap = {};
      (allAds || []).forEach((a) => {
        govMap[a.governorate] = (govMap[a.governorate] || 0) + 1;
        catMap[a.category] = (catMap[a.category] || 0) + 1;
      });
      const topGovs = Object.entries(govMap).sort((a, b) => b[1] - a[1]).slice(0, 5);
      const topCats = Object.entries(catMap).sort((a, b) => b[1] - a[1]).slice(0, 5);

      wrap.appendChild(el('h4', 'mt-10', '📊 أكثر المحافظات نشاطاً:'));
      topGovs.forEach(([g, c]) => wrap.appendChild(el('div', 'bank-card', `${g}: ${c} إعلان`)));
      wrap.appendChild(el('h4', 'mt-10', '📂 أكثر الأقسام طلباً:'));
      topCats.forEach(([slug, c]) => wrap.appendChild(el('div', 'bank-card', `${getCategoryName(slug)}: ${c} إعلان`)));

      contentArea.appendChild(wrap);
    }

    if (tabId === 'pending') {
      const { data: pendingAds } = await sb.from('ads').select('*').eq('status', 'pending').order('created_at', { ascending: false });
      if (!pendingAds || !pendingAds.length) return contentArea.appendChild(el('p', 'status-box', 'لا توجد إعلانات بانتظار المراجعة.'));
      pendingAds.forEach((ad) => {
        const row = el('div', 'bank-card mb-10');
        row.appendChild(el('span', '', `${ad.title} — ${ad.governorate}`));
        const btns = el('div', 'flex-row-gap');
        const viewB = el('button', 'btn btn-outline btn-sm', 'معاينة');
        viewB.onclick = () => openAdDetail(ad.id);
        const appB = el('button', 'btn btn-primary btn-sm', '✔ موافقة');
        appB.onclick = async () => {
          await sb.from('ads').update({ status: 'approved' }).eq('id', ad.id);
          await logAudit('موافقة على إعلان', ad.title);
          showToast('تمت الموافقة ونشر الإعلان');
          activateTab('pending');
        };
        const delB = el('button', 'btn btn-danger btn-sm', 'حذف');
        delB.onclick = async () => { await deleteAdWithImages(ad); activateTab('pending'); };
        btns.appendChild(viewB); btns.appendChild(appB); btns.appendChild(delB);
        row.appendChild(btns);
        contentArea.appendChild(row);
      });
    }

    if (tabId === 'reports') {
      const { data: reps } = await sb.from('reports').select('*').order('status', { ascending: true });
      if (!reps || !reps.length) return contentArea.appendChild(el('p', 'status-box', 'لا توجد بلاغات حالياً.'));
      reps.forEach((r) => {
        const item = el('div', 'comment-item');
        item.appendChild(el('strong', '', `الحالة: ${r.status === 'open' ? '🔴 مفتوح' : '🟢 تم الحل'}`));
        item.appendChild(el('p', '', `السبب: ${r.reason}`));
        const row = el('div', 'share-actions');
        if (r.ad_id) {
          const viewAd = el('button', 'btn btn-outline btn-sm', 'فتح الإعلان');
          viewAd.onclick = () => openAdDetail(r.ad_id);
          row.appendChild(viewAd);
        }
        if (r.status === 'open') {
          const resBtn = el('button', 'btn btn-primary btn-sm', '✔ إغلاق البلاغ');
          resBtn.onclick = async () => {
            await sb.from('reports').update({ status: 'resolved' }).eq('id', r.id);
            await logAudit('إغلاق بلاغ', r.reason.slice(0, 60));
            showToast('تم إغلاق البلاغ');
            activateTab('reports');
          };
          row.appendChild(resBtn);
        }
        item.appendChild(row);
        contentArea.appendChild(item);
      });
    }

    if (tabId === 'users') {
      const searchInp = el('input', 'form-control mb-10');
      searchInp.placeholder = 'ابحث بالاسم المستعار أو البريد الإلكتروني...';
      contentArea.appendChild(searchInp);
      const listWrap = el('div', 'flex-col-gap');
      contentArea.appendChild(listWrap);

      const loadUsers = async (term = '') => {
        clearEl(listWrap);
        let q = sb.from('profiles').select('*').limit(50);
        if (term.trim()) {
          const t = term.trim().replace(/[%_,]/g, '');
          q = q.or(`full_name.ilike.%${t}%,email.ilike.%${t}%`);
        }
        const { data: users } = await q;
        if (!users || !users.length) return listWrap.appendChild(el('p', 'status-box', 'لا توجد نتائج.'));

        users.forEach((u) => {
          const row = el('div', 'bank-card');
          const info = el('div');
          info.appendChild(el('strong', '', `${u.full_name || 'مستخدم'} ${u.is_verified ? '✔' : ''} ${u.is_dealer ? '🏪' : ''}`));
          if (u.email) info.appendChild(el('div', 'hint-text', u.email));
          row.appendChild(info);

          const btns = el('div', 'flex-row-gap');
          const verBtn = el('button', 'btn btn-primary btn-sm', u.is_verified ? 'إلغاء التوثيق' : 'توثيق');
          verBtn.onclick = async () => {
            await sb.from('profiles').update({ is_verified: !u.is_verified }).eq('id', u.id);
            await logAudit(u.is_verified ? 'إلغاء توثيق' : 'توثيق عضو', u.full_name || u.email);
            loadUsers(searchInp.value);
          };
          btns.appendChild(verBtn);

          const dealerBtn = el('button', 'btn btn-gold btn-sm', u.is_dealer ? 'إلغاء المعرض' : '🏪 ترقية لمعرض');
          dealerBtn.onclick = async () => {
            await sb.from('profiles').update({ is_dealer: !u.is_dealer, dealer_max_images: 8 }).eq('id', u.id);
            await logAudit(u.is_dealer ? 'إلغاء باقة معرض' : 'تفعيل باقة معرض', u.full_name || u.email);
            showToast('تم تحديث باقة المعرض');
            loadUsers(searchInp.value);
          };
          btns.appendChild(dealerBtn);

          if (u.id !== state.user.id && (u.email || '').toLowerCase() !== ADMIN_EMAIL.toLowerCase()) {
            const banBtn = el('button', 'btn btn-danger btn-sm', '🚫 حظر');
            banBtn.onclick = async () => { await adminBanUser(u.id, u.email, u.full_name); loadUsers(searchInp.value); };
            btns.appendChild(banBtn);
          }
          row.appendChild(btns);
          listWrap.appendChild(row);
        });
      };

      let uTimer = null;
      searchInp.oninput = () => { clearTimeout(uTimer); uTimer = setTimeout(() => loadUsers(searchInp.value), 300); };
      loadUsers('');
    }

    if (tabId === 'banned') {
      const { data: bannedList } = await sb.from('banned_emails').select('*').order('banned_at', { ascending: false });
      if (!bannedList || !bannedList.length) return contentArea.appendChild(el('p', 'status-box', 'لا توجد حسابات محظورة.'));
      bannedList.forEach((b) => {
        const row = el('div', 'bank-card mb-10');
        row.appendChild(el('span', '', `${b.email} (${b.reason || 'محظور'})`));
        const unbanBtn = el('button', 'btn btn-secondary btn-sm', 'فك الحظر');
        unbanBtn.onclick = async () => {
          await sb.from('banned_emails').delete().eq('email', b.email);
          await logAudit('فك حظر حساب', b.email);
          showToast('تم فك الحظر');
          activateTab('banned');
        };
        row.appendChild(unbanBtn);
        contentArea.appendChild(row);
      });
    }

    if (tabId === 'categories') {
      const uploadCatIcon = async (file) => {
        const ext = (file.name.split('.').pop() || 'png').toLowerCase();
        const path = `category-icons/${Date.now()}_${Math.random().toString(36).slice(2, 6)}.${ext}`;
        const { error } = await sb.storage.from('ad-images').upload(path, file, { contentType: file.type || 'image/png' });
        if (error) throw error;
        return sb.storage.from('ad-images').getPublicUrl(path).data?.publicUrl || '';
      };

      const addForm = el('form', 'flex-col-gap mb-10');
      addForm.appendChild(el('h4', '', '+ إضافة قسم جديد'));
      const inpName = el('input', 'form-control');
      inpName.placeholder = 'اسم القسم';
      inpName.required = true;
      const inpIconFile = el('input', 'form-control');
      inpIconFile.type = 'file';
      inpIconFile.accept = 'image/png,image/webp,image/svg+xml,image/jpeg';
      const addBtn = el('button', 'btn btn-primary btn-sm', '+ إضافة القسم');
      addBtn.type = 'submit';
      addForm.appendChild(inpName); addForm.appendChild(inpIconFile); addForm.appendChild(addBtn);

      addForm.onsubmit = async (e) => {
        e.preventDefault();
        addBtn.disabled = true;
        try {
          let iconVal = '📦';
          if (inpIconFile.files?.[0]) iconVal = await uploadCatIcon(inpIconFile.files[0]);
          const { error } = await sb.from('categories').insert({ slug: 'cat_' + Date.now(), name: inpName.value.trim(), icon: iconVal, is_visible: true, sort_order: state.categories.length + 1 });
          if (error) throw error;
          await loadCategories();
          showToast('تمت إضافة القسم');
          activateTab('categories');
        } catch (err) {
          showToast('تعذر إضافة القسم', 'error');
          addBtn.disabled = false;
        }
      };
      contentArea.appendChild(addForm);

      state.categories.forEach((cat) => {
        const row = el('div', 'bank-card mb-10');
        const left = el('div', 'flex-row-gap');
        left.appendChild(buildCategoryIconEl(cat, true));
        left.appendChild(el('span', '', `${cat.name} — ${cat.is_visible ? 'ظاهر' : 'مخفي'}`));
        row.appendChild(left);

        const btns = el('div', 'flex-row-gap');
        const editN = el('button', 'btn btn-outline btn-sm', '✏️ الاسم');
        editN.onclick = async () => {
          const n = window.prompt('الاسم الجديد:', cat.name);
          if (!n || !n.trim()) return;
          await sb.from('categories').update({ name: n.trim() }).eq('slug', cat.slug);
          await loadCategories();
          activateTab('categories');
        };
        const chIcon = el('button', 'btn btn-outline btn-sm', '🖼️ الأيقونة');
        chIcon.onclick = () => {
          const p = document.createElement('input');
          p.type = 'file';
          p.accept = 'image/*';
          p.onchange = async () => {
            if (!p.files?.[0]) return;
            const url = await uploadCatIcon(p.files[0]);
            await sb.from('categories').update({ icon: url }).eq('slug', cat.slug);
            await loadCategories();
            activateTab('categories');
          };
          p.click();
        };
        const tog = el('button', 'btn btn-secondary btn-sm', cat.is_visible ? 'إخفاء' : 'إظهار');
        tog.onclick = async () => {
          await sb.from('categories').update({ is_visible: !cat.is_visible }).eq('slug', cat.slug);
          await loadCategories();
          activateTab('categories');
        };
        btns.appendChild(editN); btns.appendChild(chIcon); btns.appendChild(tog);
        row.appendChild(btns);
        contentArea.appendChild(row);
      });
    }

    if (tabId === 'banners') {
      const form = el('form', 'flex-col-gap mb-10');
      const bTitle = el('input', 'form-control');
      bTitle.placeholder = 'عنوان البنر';
      bTitle.required = true;
      const bImgFile = el('input', 'form-control');
      bImgFile.type = 'file';
      bImgFile.accept = 'image/*';
      const bImgUrl = el('input', 'form-control');
      bImgUrl.placeholder = 'أو الصق رابط صورة البنر (https://...)';
      const bLink = el('input', 'form-control');
      bLink.placeholder = 'رابط التوجيه عند الضغط (اختياري)';
      const addB = el('button', 'btn btn-primary btn-sm', '+ إضافة بنر');
      addB.type = 'submit';
      form.appendChild(bTitle); form.appendChild(bImgFile); form.appendChild(bImgUrl); form.appendChild(bLink); form.appendChild(addB);

      form.onsubmit = async (e) => {
        e.preventDefault();
        addB.disabled = true;
        try {
          let finalImg = bImgUrl.value.trim();
          if (bImgFile.files?.[0]) {
            const blob = await compressToWebP(bImgFile.files[0], 180);
            const path = `banners/${Date.now()}.webp`;
            const { error: uErr } = await sb.storage.from('ad-images').upload(path, blob, { contentType: 'image/webp' });
            if (uErr) throw uErr;
            finalImg = sb.storage.from('ad-images').getPublicUrl(path).data?.publicUrl || '';
          }
          if (!finalImg) return showToast('ارفع صورة للبنر أو أدخل رابطها', 'error');
          await sb.from('banners').insert({ title: bTitle.value.trim(), image_url: finalImg, link_url: bLink.value.trim() || null, is_active: true, sort_order: 1 });
          await logAudit('إضافة بنر', bTitle.value.trim());
          await loadBanners();
          showToast('تمت إضافة البنر');
          activateTab('banners');
        } catch (_) {
          showToast('تعذر رفع البنر', 'error');
          addB.disabled = false;
        }
      };
      contentArea.appendChild(form);

      const { data: allBanners } = await sb.from('banners').select('*').order('sort_order');
      (allBanners || []).forEach((b) => {
        const row = el('div', 'bank-card mb-10');
        row.appendChild(el('span', '', `${b.title} (${b.is_active ? 'مفعّل' : 'متوقف'}) • 👆 ${b.clicks || 0} نقرة`));
        const btns = el('div', 'flex-row-gap');
        const tog = el('button', 'btn btn-outline btn-sm', b.is_active ? 'إيقاف' : 'تفعيل');
        tog.onclick = async () => { await sb.from('banners').update({ is_active: !b.is_active }).eq('id', b.id); await loadBanners(); activateTab('banners'); };
        const del = el('button', 'btn btn-danger btn-sm', 'حذف');
        del.onclick = async () => { await sb.from('banners').delete().eq('id', b.id); await loadBanners(); activateTab('banners'); };
        btns.appendChild(tog); btns.appendChild(del);
        row.appendChild(btns);
        contentArea.appendChild(row);
      });
    }

    if (tabId === 'broadcast') {
      const form = el('form', 'flex-col-gap');
      form.appendChild(el('h4', '', '📢 إرسال إشعار جماعي لجميع أعضاء الموقع'));
      const txt = el('textarea', 'form-control');
      txt.rows = 3;
      txt.required = true;
      txt.placeholder = 'مثال: خصم 50% على تثبيت الإعلانات هذا الأسبوع...';
      form.appendChild(txt);
      const sendBtn = el('button', 'btn btn-gold', 'إرسال الإشعار للجميع الآن');
      sendBtn.type = 'submit';
      form.appendChild(sendBtn);

      form.onsubmit = async (e) => {
        e.preventDefault();
        if (!window.confirm('هل تريد إرسال هذا الإشعار لجميع الأعضاء المسجلين؟')) return;
        sendBtn.disabled = true;
        const { data, error } = await sb.rpc('broadcast_notification', { p_message: txt.value.trim() });
        sendBtn.disabled = false;
        if (error) showToast('تعذر إرسال الإشعار: ' + error.message, 'error');
        else {
          await logAudit('إشعار جماعي', txt.value.trim().slice(0, 60));
          txt.value = '';
          showToast(`تم إرسال الإشعار إلى ${data ?? ''} عضو بنجاح`);
        }
      };
      contentArea.appendChild(form);
    }

    if (tabId === 'settings') {
      const s = state.settings || {};
      const form = el('form', 'flex-col-gap');
      const togglesBox = el('div', 'perm-grid');
      const mkCheck = (label, checked) => {
        const l = el('label', 'checkbox-label');
        const c = el('input'); c.type = 'checkbox'; c.checked = Boolean(checked);
        l.appendChild(c); l.appendChild(el('span', '', label));
        togglesBox.appendChild(l);
        return c;
      };
      const chkMaint = mkCheck('🛠️ تفعيل وضع الصيانة (إغلاق للزوار)', s.maintenance_mode);
      const chkApproval = mkCheck('⏳ مراجعة الإعلانات قبل النشر', s.require_ad_approval);
      const chkVideo = mkCheck('🎬 السماح برفع فيديو في الإعلانات', s.allow_ad_video);
      form.appendChild(togglesBox);

      const fields = [
        { key: 'maintenance_message', label: 'رسالة وضع الصيانة للزوار', val: s.maintenance_message },
        { key: 'banned_words', label: 'فلتر الكلمات الممنوعة (افصل بينها بفاصلة)', val: s.banned_words },
        { key: 'auto_hide_sold_days', label: 'إخفاء الإعلانات المباعة تلقائياً بعد (أيام — 0 للتعطيل)', val: s.auto_hide_sold_days ?? 0, type: 'number' },
        { key: 'max_ad_images', label: 'الحد الأقصى لصور الإعلان العادي', val: s.max_ad_images ?? 4, type: 'number' },
        { key: 'max_video_mb', label: 'الحد الأقصى لحجم الفيديو (ميجابايت)', val: s.max_video_mb ?? 15, type: 'number' },
        { key: 'admin_whatsapp', label: 'واتساب الإدارة (967...)', val: s.admin_whatsapp },
        { key: 'recipient_name', label: 'اسم المستلم للتحويلات', val: s.recipient_name },
        { key: 'kuraimi_account', label: 'رقم حساب الكريمي', val: s.kuraimi_account },
        { key: 'qutaibi_account', label: 'رقم حساب القطيبي', val: s.qutaibi_account },
        { key: 'e_wallets', label: 'المحافظ الإلكترونية', val: s.e_wallets },
        { key: 'pin_price', label: 'سعر تثبيت الإعلان', val: s.pin_price },
        { key: 'banner_price', label: 'سعر البنر الإعلاني', val: s.banner_price },
        { key: 'seasonal_banner', label: 'شريط التنبيه الموسمي أعلى الموقع', val: s.seasonal_banner }
      ];

      const inputs = {};
      fields.forEach((f) => {
        const g = el('div', 'form-group');
        g.appendChild(el('label', '', f.label));
        const inp = el('input', 'form-control');
        if (f.type) inp.type = f.type;
        inp.value = f.val ?? '';
        inputs[f.key] = inp;
        g.appendChild(inp);
        form.appendChild(g);
      });

      const saveBtn = el('button', 'btn btn-primary', 'حفظ الإعدادات');
      saveBtn.type = 'submit';
      form.appendChild(saveBtn);

      form.onsubmit = async (e) => {
        e.preventDefault();
        const upd = {
          updated_at: new Date().toISOString(),
          maintenance_mode: chkMaint.checked,
          require_ad_approval: chkApproval.checked,
          allow_ad_video: chkVideo.checked
        };
        Object.keys(inputs).forEach((k) => {
          if (k === 'max_ad_images' || k === 'max_video_mb') upd[k] = Math.max(1, Number(inputs[k].value) || 4);
          else if (k === 'auto_hide_sold_days') upd[k] = Math.max(0, Number(inputs[k].value) || 0);
          else upd[k] = inputs[k].value.trim();
        });
        const { error } = await sb.from('site_settings').update(upd).eq('id', 1);
        if (error) showToast('تعذر حفظ الإعدادات', 'error');
        else {
          await logAudit('تحديث إعدادات الموقع', upd.maintenance_mode ? 'وضع الصيانة مفعّل' : 'تم الحفظ');
          await loadSiteSettings();
          applyMaintenanceMode();
          showToast('تم حفظ الإعدادات بنجاح');
        }
      };
      contentArea.appendChild(form);
    }

    if (tabId === 'moderators' && state.isSuperAdmin) {
      const form = el('form', 'flex-col-gap mb-10');
      form.appendChild(el('h4', '', '+ إضافة أو تحديث صلاحيات مشرف'));
      const inpEmail = el('input', 'form-control');
      inpEmail.type = 'email'; inpEmail.required = true;
      inpEmail.placeholder = 'بريد Google للمشرف (example@gmail.com)';
      form.appendChild(inpEmail);

      const permGrid = el('div', 'perm-grid');
      const mkP = (label, def = false) => {
        const l = el('label', 'checkbox-label');
        const c = el('input'); c.type = 'checkbox'; c.checked = def;
        l.appendChild(c); l.appendChild(el('span', '', label));
        permGrid.appendChild(l);
        return c;
      };
      const pRep = mkP('🚩 البلاغات وحذف الإعلانات', true);
      const pPin = mkP('📌 تثبيت الإعلانات');
      const pMove = mkP('📂 نقل القسم');
      const pUsers = mkP('👥 الأعضاء والحظر');
      const pBan = mkP('🖼 الأقسام والبنرات');
      const pSet = mkP('⚙️ الإعدادات');
      form.appendChild(permGrid);

      const saveModBtn = el('button', 'btn btn-primary btn-sm', 'حفظ المشرف');
      saveModBtn.type = 'submit';
      form.appendChild(saveModBtn);

      form.onsubmit = async (e) => {
        e.preventDefault();
        const email = inpEmail.value.trim().toLowerCase();
        const { error } = await sb.from('moderators').upsert({
          email, can_reports: pRep.checked, can_pin: pPin.checked,
          can_move_category: pMove.checked, can_users: pUsers.checked,
          can_banners: pBan.checked, can_settings: pSet.checked
        });
        if (error) showToast('تعذر حفظ المشرف', 'error');
        else { await logAudit('حفظ مشرف', email); showToast('تم حفظ المشرف'); activateTab('moderators'); }
      };
      contentArea.appendChild(form);

      const { data: mods } = await sb.from('moderators').select('*').order('added_at', { ascending: false });
      (mods || []).forEach((m) => {
        const row = el('div', 'bank-card mb-10');
        row.appendChild(el('strong', '', m.email));
        const delM = el('button', 'btn btn-danger btn-sm', 'سحب الصلاحية');
        delM.onclick = async () => {
          if (!window.confirm(`سحب صلاحيات ${m.email}؟`)) return;
          await sb.from('moderators').delete().eq('email', m.email);
          activateTab('moderators');
        };
        row.appendChild(delM);
        contentArea.appendChild(row);
      });
    }

    if (tabId === 'audit' && state.isSuperAdmin) {
      const { data: logs } = await sb.from('audit_logs').select('*').order('created_at', { ascending: false }).limit(60);
      if (!logs || !logs.length) return contentArea.appendChild(el('p', 'status-box', 'سجل النشاط فارغ.'));
      logs.forEach((l) => {
        const item = el('div', 'comment-item');
        item.appendChild(el('strong', '', `${l.action} — ${l.actor_name || l.actor_email}`));
        if (l.details) item.appendChild(el('p', '', l.details));
        item.appendChild(el('small', 'hint-text', timeAgo(l.created_at)));
        contentArea.appendChild(item);
      });
    }
  };

  tabs.forEach((t) => {
    const b = el('button', 'tab-btn');
    b.type = 'button';
    b.dataset.tab = t.id;
    b.innerHTML = `${t.icon}<span>${t.label}</span>`;
    b.onclick = () => activateTab(t.id);
    tabsBar.appendChild(b);
  });

  card.appendChild(tabsBar);
  card.appendChild(contentArea);
  container.appendChild(card);
  if (tabs.length > 0) activateTab(tabs[0].id);
}

async function adminBanUser(userId, email, userName) {
  if (!window.confirm(`حظر "${userName || email}" نهائياً ومسح جميع إعلاناته؟`)) return;
  const { error } = await sb.rpc('admin_ban_user', { p_user_id: userId, p_email: email || '', p_reason: 'مخالفة شروط الموقع' });
  if (error) showToast('تعذر حظر الحساب', 'error');
  else { await logAudit('حظر نهائي', `${userName || ''} (${email || ''})`); showToast('تم الحظر بنجاح'); }
}

// =========================================================
// التنقل وإدارة الأحداث
// =========================================================
function switchView(viewId) {
  ['homeView', 'adDetailView', 'sellerView', 'subPageView'].forEach((id) => {
    document.getElementById(id).classList.toggle('hidden', id !== viewId);
  });
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

function navigateHome(reloadAds = false) {
  document.title = 'لقطة يمن - حراج وإعلانات اليمن المبوبة';
  if (window.location.pathname !== '/') window.history.pushState({}, '', '/');
  switchView('homeView');
  renderRecentlyViewed();
  if (reloadAds || state.ads.length === 0) fetchAds(true);
}

async function handleInitialRoute() {
  const adMatch = window.location.pathname.match(/^\/ad\/([^/]+)\/?$/);
  if (adMatch) {
    await openAdDetail(decodeURIComponent(adMatch[1]), false);
    return;
  }
  const qParam = new URLSearchParams(window.location.search).get('q');
  if (qParam) {
    state.filters.q = qParam;
    document.getElementById('searchInput').value = qParam;
  }
  switchView('homeView');
  await fetchAds(true);
}

function openModal(title, contentBuilder) {
  document.getElementById('modalTitle').textContent = title;
  const body = document.getElementById('modalBody');
  clearEl(body);
  body.appendChild(contentBuilder());
  document.getElementById('modalOverlay').classList.remove('hidden');
}

function closeModal() {
  document.getElementById('modalOverlay').classList.add('hidden');
}

function updateActiveFiltersBadge() {
  const f = state.filters;
  let count = 0;
  ['category', 'ad_type', 'governorate', 'district', 'currency', 'condition', 'price_min', 'price_max'].forEach((k) => { if (f[k] !== '') count++; });
  if (f.hide_sold) count++;
  const badge = document.getElementById('activeFiltersBadge');
  badge.textContent = String(count);
  badge.classList.toggle('hidden', count === 0);
}

function bindGlobalEvents() {
  document.getElementById('themeToggleBtn').onclick = toggleTheme;
  document.getElementById('googleLoginBtn').onclick = loginWithGoogle;
  document.getElementById('logoutBtn').onclick = logoutUser;
  document.getElementById('openNewAdBtn').onclick = openNewAdModal;
  document.getElementById('closeModalBtn').onclick = closeModal;
  document.getElementById('loadMoreBtn').onclick = () => fetchAds(false);

  document.getElementById('brandHomeLink').onclick = (e) => { e.preventDefault(); selectCategory(''); };

  // زر محافظتي السريع
  const myGovBtn = document.getElementById('myGovBtn');
  if (myGovBtn) {
    myGovBtn.onclick = () => {
      openModal('اختر محافظتك الافتراضية', () => {
        const box = el('div', 'flex-col-gap');
        const sel = el('select', 'form-control');
        populateGovernorates(sel, 'كل المحافظات (إلغاء التخصيص)');
        sel.value = localStorage.getItem('luqta_my_gov') || '';
        box.appendChild(sel);
        const btn = el('button', 'btn btn-primary btn-block', 'حفظ وتطبيق');
        btn.onclick = () => {
          const val = sel.value;
          if (val) {
            localStorage.setItem('luqta_my_gov', val);
            myGovBtn.textContent = `📍 ${val}`;
          } else {
            localStorage.removeItem('luqta_my_gov');
            myGovBtn.textContent = '📍 محافظتي';
          }
          state.filters.governorate = val;
          state.filters.district = '';
          document.getElementById('filterGovernorate').value = val;
          populateDistricts(val, document.getElementById('filterDistrict'), 'كل المديريات', false);
          updateActiveFiltersBadge();
          closeModal();
          fetchAds(true);
        };
        box.appendChild(btn);
        return box;
      });
    };
  }

  const notifBtn = document.getElementById('notifBtn');
  const notifDropdown = document.getElementById('notifDropdown');
  if (notifBtn && notifDropdown) {
    notifBtn.onclick = (e) => {
      e.stopPropagation();
      notifDropdown.classList.toggle('hidden');
      document.getElementById('userDropdown').classList.add('hidden');
    };
    notifDropdown.onclick = (e) => e.stopPropagation();
  }

  const markAllReadBtn = document.getElementById('markAllReadBtn');
  if (markAllReadBtn) {
    markAllReadBtn.onclick = async (e) => {
      e.stopPropagation();
      if (!state.user) return;
      await sb.from('notifications').update({ is_read: true }).eq('user_id', state.user.id).eq('is_read', false);
      state.notifications.forEach((n) => (n.is_read = true));
      renderNotificationsUI();
      showToast('تم تحديد جميع الإشعارات كمقروءة');
    };
  }

  const userMenuBtn = document.getElementById('userMenuBtn');
  const userDropdown = document.getElementById('userDropdown');
  userMenuBtn.onclick = (e) => {
    e.stopPropagation();
    userDropdown.classList.toggle('hidden');
    if (notifDropdown) notifDropdown.classList.add('hidden');
  };

  document.addEventListener('click', () => {
    userDropdown.classList.add('hidden');
    if (notifDropdown) notifDropdown.classList.add('hidden');
  });

  userDropdown.querySelectorAll('[data-nav]').forEach((btn) => {
    btn.onclick = () => { userDropdown.classList.add('hidden'); openSubPage(btn.dataset.nav); };
  });

  document.getElementById('toggleFiltersBtn').onclick = () => document.getElementById('filtersBox').classList.toggle('hidden');

  let searchTimer = null;
  document.getElementById('searchInput').oninput = (e) => {
    clearTimeout(searchTimer);
    searchTimer = setTimeout(() => { state.filters.q = e.target.value; fetchAds(true); }, 350);
  };

  const filterGov = document.getElementById('filterGovernorate');
  const filterDist = document.getElementById('filterDistrict');
  filterGov.onchange = () => {
    state.filters.governorate = filterGov.value;
    state.filters.district = '';
    populateDistricts(filterGov.value, filterDist, 'كل المديريات', false);
    updateActiveFiltersBadge();
    fetchAds(true);
  };
  filterDist.onchange = () => { state.filters.district = filterDist.value; updateActiveFiltersBadge(); fetchAds(true); };
  document.getElementById('filterCategory').onchange = (e) => { state.filters.category = e.target.value; renderCategoriesUI(); updateActiveFiltersBadge(); fetchAds(true); };
  document.getElementById('filterAdType').onchange = (e) => { state.filters.ad_type = e.target.value; updateActiveFiltersBadge(); fetchAds(true); };

  const filterCurr = document.getElementById('filterCurrency');
  const priceHint = document.getElementById('priceSortHint');
  filterCurr.onchange = () => {
    state.filters.currency = filterCurr.value;
    if ((!filterCurr.value || filterCurr.value === 'NEGOTIABLE') && (state.filters.sort === 'price_asc' || state.filters.sort === 'price_desc')) {
      state.filters.sort = 'newest';
      document.querySelectorAll('.sort-btn').forEach((b) => b.classList.toggle('active', b.dataset.sort === 'newest'));
    }
    priceHint.classList.add('hidden');
    updateActiveFiltersBadge();
    fetchAds(true);
  };

  document.getElementById('filterCondition').onchange = (e) => { state.filters.condition = e.target.value; updateActiveFiltersBadge(); fetchAds(true); };
  let priceTimer = null;
  const onPriceChange = () => {
    clearTimeout(priceTimer);
    priceTimer = setTimeout(() => {
      state.filters.price_min = document.getElementById('filterPriceMin').value;
      state.filters.price_max = document.getElementById('filterPriceMax').value;
      updateActiveFiltersBadge();
      fetchAds(true);
    }, 400);
  };
  document.getElementById('filterPriceMin').oninput = onPriceChange;
  document.getElementById('filterPriceMax').oninput = onPriceChange;
  document.getElementById('filterHideSold').onchange = (e) => { state.filters.hide_sold = e.target.checked; updateActiveFiltersBadge(); fetchAds(true); };

  document.getElementById('resetFiltersBtn').onclick = () => {
    state.filters = { q: '', category: '', ad_type: '', governorate: '', district: '', currency: '', condition: '', price_min: '', price_max: '', hide_sold: false, sort: 'newest' };
    ['searchInput', 'filterCategory', 'filterAdType', 'filterGovernorate', 'filterCurrency', 'filterCondition', 'filterPriceMin', 'filterPriceMax'].forEach((id) => { document.getElementById(id).value = ''; });
    populateDistricts('', filterDist, 'كل المديريات', false);
    document.getElementById('filterHideSold').checked = false;
    priceHint.classList.add('hidden');
    renderCategoriesUI();
    updateActiveFiltersBadge();
    document.querySelectorAll('.sort-btn').forEach((b) => b.classList.toggle('active', b.dataset.sort === 'newest'));
    fetchAds(true);
  };

  document.querySelectorAll('.sort-btn').forEach((btn) => {
    btn.onclick = () => {
      const sortMode = btn.dataset.sort;
      if ((sortMode === 'price_asc' || sortMode === 'price_desc') && (!state.filters.currency || state.filters.currency === 'NEGOTIABLE')) {
        priceHint.classList.remove('hidden');
        document.getElementById('filtersBox').classList.remove('hidden');
        return showToast('اختر عملة محددة لترتيب الأسعار بدقة', 'warn');
      }
      priceHint.classList.add('hidden');
      state.filters.sort = sortMode;
      document.querySelectorAll('.sort-btn').forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      fetchAds(true);
    };
  });

  window.addEventListener('popstate', () => handleInitialRoute());
}

// القائمة الجانبية
(function initSideDrawer() {
  const openBtn = document.getElementById('openDrawerBtn');
  const closeBtn = document.getElementById('closeDrawerBtn');
  const drawer = document.getElementById('sideDrawer');
  const backdrop = document.getElementById('sideDrawerBackdrop');
  const homeBtn = document.getElementById('drawerHomeBtn');
  if (!openBtn || !drawer || !backdrop) return;

  const openDrawer = () => { drawer.classList.remove('hidden'); backdrop.classList.remove('hidden'); };
  const closeDrawer = () => { drawer.classList.add('hidden'); backdrop.classList.add('hidden'); };
  openBtn.addEventListener('click', openDrawer);
  if (closeBtn) closeBtn.addEventListener('click', closeDrawer);
  backdrop.addEventListener('click', closeDrawer);
  if (homeBtn) homeBtn.addEventListener('click', () => { closeDrawer(); selectCategory(''); });
  drawer.querySelectorAll('[data-page]').forEach((btn) => btn.addEventListener('click', () => { closeDrawer(); openSubPage(btn.dataset.page); }));
})();

// الشريط السفلي وتبديل العرض
(function initSmartGridUI() {
  const adsGrid = document.getElementById('adsGrid');
  const viewGridBtn = document.getElementById('viewGridBtn');
  const viewListBtn = document.getElementById('viewListBtn');
  const applyViewMode = (mode) => {
    if (!adsGrid) return;
    const isList = mode === 'list';
    adsGrid.classList.toggle('list-view', isList);
    if (viewGridBtn) viewGridBtn.classList.toggle('active', !isList);
    if (viewListBtn) viewListBtn.classList.toggle('active', isList);
    localStorage.setItem('luqta_view_mode', isList ? 'list' : 'grid');
  };
  if (viewGridBtn && viewListBtn) {
    applyViewMode(localStorage.getItem('luqta_view_mode') || 'grid');
    viewGridBtn.addEventListener('click', () => applyViewMode('grid'));
    viewListBtn.addEventListener('click', () => applyViewMode('list'));
  }

  const setBottomActive = (activeBtn) => document.querySelectorAll('.bottom-nav-item').forEach((btn) => btn.classList.toggle('active', btn === activeBtn));
  const bHome = document.getElementById('bottomHomeBtn');
  const bFav = document.getElementById('bottomFavBtn');
  const bAdd = document.getElementById('bottomAddBtn');
  const bMy = document.getElementById('bottomMyAdsBtn');
  const bAcc = document.getElementById('bottomAccountBtn');

  if (bHome) bHome.addEventListener('click', () => { setBottomActive(bHome); navigateHome(false); });
  if (bFav) bFav.addEventListener('click', () => { if (state.user) setBottomActive(bFav); openSubPage('favorites'); });
  if (bAdd) bAdd.addEventListener('click', () => openNewAdModal());
  if (bMy) bMy.addEventListener('click', () => { if (state.user) setBottomActive(bMy); openSubPage('my-ads'); });
  if (bAcc) bAcc.addEventListener('click', () => {
    if (state.user) { setBottomActive(bAcc); openSubPage('account'); }
    else openLoginPromptModal('سجّل الدخول بحساب Google للوصول إلى حسابك');
  });
})();
