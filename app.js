/* =========================================================
   لقطة يمن - المحرك الشامل النهائي (app.js v8)
   ========================================================= */

const SUPABASE_URL = 'https://zyhzliinjkpndtkggzye.supabase.co';
const SUPABASE_ANON_KEY = 'sb_publishable_9QckH-I84u-VA4aqzS8-mw_O8tpS2Z3';
const ADMIN_EMAIL = 'syzr77982748@gmail.com';
const SITE_URL = 'https://luqta-yemen.pages.dev';
const PAGE_SIZE = 16;
const AD_CARD_COLS = 'id,user_id,title,category,ad_type,governorate,district,price,currency,condition,images,is_sold,sold_at,is_pinned,pinned_until,pin_scope,is_urgent,is_negotiable,views,contact_clicks,created_at,bumped_at,status';

const sb = window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
  auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true }
});

const CURRENCIES = { YER: 'ريال يمني', SAR: 'ريال سعودي', USD: 'دولار', NEGOTIABLE: 'على السوم' };
const DEFAULT_CAT_ICONS = {
  cars: '🚗', vehicles: '🚗', real_estate: '🏠', realestate: '🏠',
  phones: '📱', electronics: '💻', solar: '☀️', furniture: '🛋️',
  jobs: '💼', services: '🛠️', animals: '🐑', clothes: '👕', other: '📦'
};

const GOOGLE_G_SVG = `<svg class="google-g-svg" viewBox="0 0 48 48" xmlns="http://www.w3.org/2000/svg"><path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"/><path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"/><path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"/><path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"/></svg>`;

const SVG = {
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
  list: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="8" y1="6" x2="21" y2="6"/><line x1="8" y1="12" x2="21" y2="12"/><line x1="8" y1="18" x2="21" y2="18"/><line x1="3" y1="6" x2="3.01" y2="6"/><line x1="3" y1="12" x2="3.01" y2="12"/><line x1="3" y1="18" x2="3.01" y2="18"/></svg>',
  percent: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="19" y1="5" x2="5" y2="19"/><circle cx="6.5" cy="6.5" r="2.5"/><circle cx="17.5" cy="17.5" r="2.5"/></svg>',
  flame: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M8.5 14.5A2.5 2.5 0 0 0 11 12c0-1.38-.5-2-1-3-1.072-2.143-.224-4.054 2-6 .5 2.5 2 4.9 4 6.5 2 1.6 3 3.5 3 5.5a7 7 0 1 1-14 0c0-1.153.433-2.294 1-3a2.5 2.5 0 0 0 2.5 2.5z"/></svg>',
  store: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/></svg>',
  pin: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 17v5"/><path d="M9 10.76a2 2 0 0 1-1.11 1.79l-1.78.9A2 2 0 0 0 5 15.24V16a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-.76a2 2 0 0 0-1.11-1.79l-1.78-.9A2 2 0 0 1 15 10.76V7a1 1 0 0 1 1-1 2 2 0 0 0 0-4H8a2 2 0 0 0 0 4 1 1 0 0 1 1 1z"/></svg>',
  share: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><line x1="8.59" y1="13.51" x2="15.42" y2="17.49"/><line x1="15.41" y1="6.51" x2="8.59" y2="10.49"/></svg>',
  msg: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>',
  window: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="4" width="18" height="16" rx="2"/><line x1="3" y1="10" x2="21" y2="10"/></svg>',
  ticker: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="17 1 21 5 17 9"/><path d="M3 11V9a4 4 0 0 1 4-4h14"/><polyline points="7 23 3 19 7 15"/><path d="M21 13v2a4 4 0 0 1-4 4H3"/></svg>'
};

const state = {
  user: null, profile: null, isSuperAdmin: false, modPerms: null, isStaff: false,
  categories: [], banners: [], settings: null, favorites: new Set(), notifications: [],
  ads: [], offset: 0, hasMore: false, loadingAds: false, isSubmitting: false,
  lightboxImages: [], lightboxIndex: 0, maintTimer: null,
  filters: { q: '', category: '', ad_type: '', governorate: '', district: '', currency: '', condition: '', price_min: '', price_max: '', hide_sold: false, sort: 'newest' },
  deferredPrompt: null
};

// =========================================================
// دوال مساعدة
// =========================================================
function el(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined && text !== null) node.textContent = String(text);
  return node;
}
function clearEl(node) { while (node && node.firstChild) node.removeChild(node.firstChild); }
function isSafeUrl(url) {
  if (!url) return false;
  try { const u = new URL(url, window.location.origin); return u.protocol === 'http:' || u.protocol === 'https:'; } catch (_) { return false; }
}
function showToast(message, type = 'success') {
  const c = document.getElementById('toastContainer');
  if (!c) return;
  const t = el('div', `toast ${type}`, message);
  c.appendChild(t);
  setTimeout(() => { if (t.parentNode) t.parentNode.removeChild(t); }, 3500);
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
  if (perm === 'marketing') return Boolean(state.modPerms.can_marketing);
  if (perm === 'maintenance') return Boolean(state.modPerms.can_access_maintenance);
  return false;
}
function getBannedWordsList() {
  const raw = state.settings?.banned_words || '';
  return raw.split(/[,،\n]+/).map((w) => w.trim()).filter(Boolean);
}
function containsBannedWord(text) {
  if (!text) return false;
  const lower = String(text).toLowerCase();
  return getBannedWordsList().some((w) => lower.includes(w.toLowerCase()));
}
async function logAudit(action, details = '') {
  if (!state.user || !state.isStaff) return;
  try {
    await sb.from('audit_logs').insert({
      actor_email: (state.user.email || '').toLowerCase(),
      actor_name: state.profile?.full_name || state.user.email || 'مشرف',
      action, details
    });
  } catch (_) {}
}
function formatPrice(price, currency) {
  if (currency === 'NEGOTIABLE' || price === null || price === undefined || Number(price) === 0) return 'على السوم';
  return `${Number(price).toLocaleString('en-US')} ${CURRENCIES[currency] || currency || ''}`.trim();
}
function formatYemeniPhone(raw) {
  if (!raw) return '';
  let d = String(raw).replace(/\D/g, '');
  if (d.startsWith('00967')) d = d.slice(2);
  else if (d.startsWith('0') && d.length === 10) d = '967' + d.slice(1);
  else if (!d.startsWith('967') && d.length >= 7 && d.length <= 9) d = '967' + d;
  return d;
}
function displayPhonePretty(phone) {
  const p = formatYemeniPhone(phone);
  if (!p.startsWith('967')) return phone || '';
  const l = p.slice(3);
  return `+967 ${l.slice(0, 3)} ${l.slice(3, 6)} ${l.slice(6)}`.trim();
}
function isNewAd(createdAt) { return createdAt && (Date.now() - new Date(createdAt).getTime()) < 48 * 60 * 60 * 1000; }
function timeAgo(dateStr) {
  if (!dateStr) return '';
  const s = Math.floor((Date.now() - new Date(dateStr).getTime()) / 1000);
  if (s < 60) return 'الآن';
  const m = Math.floor(s / 60);
  if (m < 60) return `منذ ${m} دقيقة`;
  const h = Math.floor(m / 60);
  if (h < 24) return `منذ ${h} ساعة`;
  const d = Math.floor(h / 24);
  if (d < 30) return `منذ ${d} يوم`;
  return new Date(dateStr).toLocaleDateString('ar-YE');
}
function getCategoryName(slug) { return state.categories.find((c) => c.slug === slug)?.name || slug || 'متفرقات'; }
function getCategoryIcon(cat) {
  if (cat?.icon && cat.icon.trim() && cat.icon.trim() !== '📦') return cat.icon.trim();
  const slug = (cat?.slug || '').toLowerCase();
  if (DEFAULT_CAT_ICONS[slug]) return DEFAULT_CAT_ICONS[slug];
  const n = cat?.name || '';
  if (n.includes('سيار')) return '🚗';
  if (n.includes('عقار') || n.includes('أراض')) return '🏠';
  if (n.includes('هاتف') || n.includes('هواتف') || n.includes('جوال') || n.includes('إلكترونيات')) return '📱';
  if (n.includes('طاقة') || n.includes('شمسي')) return '☀️';
  if (n.includes('أثاث')) return '🛋️';
  if (n.includes('وظائف')) return '💼';
  if (n.includes('خدم')) return '🛠️';
  if (n.includes('مواشي')) return '🐑';
  return '📦';
}
function buildCategoryIconEl(cat, isAdmin = false) {
  const val = getCategoryIcon(cat);
  if (/^https?:\/\//i.test(val)) {
    const img = el('img', isAdmin ? 'cat-admin-thumb' : 'cat-card-img');
    img.src = val; img.alt = cat?.name || ''; return img;
  }
  return el('span', isAdmin ? '' : 'cat-card-icon', val);
}
function isPinnedActive(ad) {
  if (!ad || !ad.is_pinned) return false;
  return !ad.pinned_until || new Date(ad.pinned_until).getTime() > Date.now();
}

// ضغط الصور إلى WebP مع بديل JPEG تلقائي لمتصفحات Safari القديمة
async function compressToWebP(file, targetKB = 100) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('تعذر قراءة الصورة'));
    reader.onload = (e) => {
      const img = new Image();
      img.onerror = () => reject(new Error('ملف صورة غير صالح'));
      img.onload = async () => {
        let maxDim = 1200, w = img.width, h = img.height;
        if (w > maxDim || h > maxDim) {
          if (w > h) { h = Math.round((h * maxDim) / w); w = maxDim; }
          else { w = Math.round((w * maxDim) / h); h = maxDim; }
        }
        const canvas = document.createElement('canvas');
        canvas.width = w; canvas.height = h;
        canvas.getContext('2d').drawImage(img, 0, 0, w, h);

        let mime = 'image/webp';
        let q = 0.82;
        let blob = await new Promise((res) => canvas.toBlob(res, mime, q));
        if (!blob || blob.type !== 'image/webp') {
          mime = 'image/jpeg';
          blob = await new Promise((res) => canvas.toBlob(res, mime, q));
        }
        while (blob && blob.size > targetKB * 1024 && q > 0.25) {
          q -= 0.1;
          blob = await new Promise((res) => canvas.toBlob(res, mime, q));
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
  const esc = (v) => `"${String(v ?? '').replace(/"/g, '""')}"`;
  const csv = '\uFEFF' + [headers.map(esc).join(','), ...rows.map((r) => r.map(esc).join(','))].join('\n');
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8;' }));
  a.download = filename; a.click();
}

// =========================================================
// شوهدت مؤخراً
// =========================================================
function getValidRecentAds() {
  if (state.settings && state.settings.recent_enabled === false) return [];
  const ttlMs = (Number(state.settings?.recent_ttl_minutes) || 1440) * 60 * 1000;
  try {
    const raw = JSON.parse(localStorage.getItem('luqta_recent') || '[]');
    const valid = raw.filter((item) => item && item.id && (!item.ts || (Date.now() - item.ts) < ttlMs));
    if (valid.length !== raw.length) localStorage.setItem('luqta_recent', JSON.stringify(valid));
    return valid;
  } catch (_) { return []; }
}
function saveRecentlyViewed(ad) {
  if (!ad || !ad.id || (state.settings && state.settings.recent_enabled === false)) return;
  try {
    let list = getValidRecentAds().filter((i) => i.id !== ad.id);
    list.unshift({
      id: ad.id, title: ad.title, price: ad.price, currency: ad.currency,
      governorate: ad.governorate, image: Array.isArray(ad.images) && ad.images[0] ? ad.images[0] : '',
      ts: Date.now()
    });
    localStorage.setItem('luqta_recent', JSON.stringify(list.slice(0, 10)));
    updateRecentButtonsUI();
  } catch (_) {}
}
function updateRecentButtonsUI() {
  const enabled = state.settings?.recent_enabled !== false;
  const list = getValidRecentAds();
  const sortBtn = document.getElementById('sortRecentBtn');
  const drawerBtn = document.getElementById('drawerRecentBtn');
  if (sortBtn) sortBtn.classList.toggle('hidden', !enabled || list.length === 0);
  if (drawerBtn) drawerBtn.classList.toggle('hidden', !enabled);
}
function openRecentlyViewedModal() {
  const list = getValidRecentAds();
  openModal('🕒 الإعلانات التي شاهدتها مؤخراً', () => {
    const box = el('div', 'flex-col-gap');
    if (!list.length) {
      box.appendChild(el('p', 'status-box', 'لا توجد إعلانات في السجل حالياً.'));
      return box;
    }
    list.forEach((item) => {
      const row = el('div', 'bank-card');
      row.style.cursor = 'pointer';
      const left = el('div', 'flex-row-gap');
      if (item.image) {
        const im = el('img'); im.src = item.image;
        im.style.cssText = 'width:46px;height:46px;border-radius:8px;object-fit:cover;';
        left.appendChild(im);
      }
      const txt = el('div');
      txt.appendChild(el('strong', '', item.title));
      txt.appendChild(el('div', 'hint-text', `${formatPrice(item.price, item.currency)} • ${item.governorate || ''}`));
      left.appendChild(txt);
      row.appendChild(left);
      row.onclick = () => { closeModal(); openAdDetail(item.id); };
      box.appendChild(row);
    });
    const clearBtn = el('button', 'btn btn-outline btn-sm btn-block', '🗑 مسح السجل');
    clearBtn.onclick = () => {
      localStorage.removeItem('luqta_recent');
      updateRecentButtonsUI();
      closeModal();
      showToast('تم مسح سجل المشاهدات');
    };
    box.appendChild(clearBtn);
    return box;
  });
}

// =========================================================
// التهيئة الآمنة + الإحالات + الصيانة
// =========================================================
document.addEventListener('DOMContentLoaded', async () => {
  initTheme();
  initPWA();
  initScrollTopButton();
  initLightbox();
  handleReferralIncoming();
  registerSW();
  bindGlobalEvents();
  populateGovernorates(document.getElementById('filterGovernorate'), 'كل المحافظات (22)');

  const params = new URLSearchParams(window.location.search);
  if (params.get('admin_login') === '1') loginWithGoogle();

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

  const initTasks = Promise.allSettled([
    loadCategories(), loadBanners(), loadSiteSettings(), syncAuthSession()
  ]);

  try { await handleInitialRoute(); } catch (_) { switchView('homeView'); }
  await initTasks;

  applyMaintenanceMode();
  applyOptionalFeaturesUI();
  updateRecentButtonsUI();

  sb.auth.onAuthStateChange(async (_event, session) => {
    state.user = session ? session.user : null;
    await loadUserProfileAndFavorites();
    updateAuthUI();
    applyMaintenanceMode();
  });
});

function handleReferralIncoming() {
  const ref = new URLSearchParams(window.location.search).get('ref');
  if (ref && /^[0-9a-f-]{36}$/i.test(ref)) {
    localStorage.setItem('luqta_ref', ref);
    if (!sessionStorage.getItem('ref_clicked_' + ref)) {
      sessionStorage.setItem('ref_clicked_' + ref, '1');
      sb.rpc('track_referral_click', { p_referrer_id: ref }).then(() => {});
    }
  }
}

function applyOptionalFeaturesUI() {
  const s = state.settings || {};
  const tickerBar = document.getElementById('tickerBar');
  const tickerText = document.getElementById('tickerText');
  const tickerLink = document.getElementById('tickerLink');
  if (tickerBar && s.ticker_enabled && s.ticker_text?.trim()) {
    tickerText.textContent = s.ticker_text;
    if (isSafeUrl(s.ticker_url)) {
      tickerLink.href = s.ticker_url;
      tickerLink.target = '_blank';
      tickerLink.classList.remove('no-link');
      tickerLink.onclick = null;
    } else {
      tickerLink.removeAttribute('href');
      tickerLink.removeAttribute('target');
      tickerLink.classList.add('no-link');
      tickerLink.onclick = (e) => e.preventDefault();
    }
    tickerBar.classList.remove('hidden');
  } else if (tickerBar) {
    tickerBar.classList.add('hidden');
  }

  const dealersBtn = document.getElementById('drawerDealersBtn');
  if (dealersBtn) dealersBtn.classList.toggle('hidden', !s.dealers_dir_enabled);

  if (s.popup_enabled && (s.popup_text || s.popup_image) && !state.settings?.maintenance_mode) {
    const todayKey = new Date().toISOString().slice(0, 10);
    if (localStorage.getItem('luqta_popup_seen') !== todayKey) {
      localStorage.setItem('luqta_popup_seen', todayKey);
      const ov = document.getElementById('popupAdOverlay');
      const title = document.getElementById('popupAdTitle');
      const body = document.getElementById('popupAdBody');
      if (ov && body) {
        title.textContent = s.popup_title || 'إعلان مميز';
        clearEl(body);
        if (s.popup_image) {
          const im = el('img'); im.src = s.popup_image; im.alt = title.textContent;
          body.appendChild(im);
        }
        if (s.popup_text) body.appendChild(el('p', 'mb-10', s.popup_text));
        if (isSafeUrl(s.popup_url)) {
          const a = el('a', 'btn btn-primary btn-block', 'التفاصيل والانتقال');
          a.href = s.popup_url; a.target = '_blank'; a.rel = 'noopener noreferrer';
          body.appendChild(a);
        }
        ov.classList.remove('hidden');
      }
    }
  }
}

function applyMaintenanceMode() {
  const overlay = document.getElementById('maintenanceOverlay');
  const msgEl = document.getElementById('maintenanceMsgText');
  const cdEl = document.getElementById('maintenanceCountdown');
  const adminBar = document.getElementById('adminMaintBar');
  const isMaint = Boolean(state.settings?.maintenance_mode);
  const canBypass = state.isSuperAdmin || Boolean(state.modPerms?.can_access_maintenance);

  if (msgEl && state.settings?.maintenance_message) msgEl.textContent = state.settings.maintenance_message;

  clearInterval(state.maintTimer);
  if (isMaint && !canBypass && state.settings?.maintenance_return_at && cdEl) {
    const target = new Date(state.settings.maintenance_return_at).getTime();
    const tick = () => {
      const diff = target - Date.now();
      if (diff <= 0) { cdEl.classList.add('hidden'); clearInterval(state.maintTimer); return; }
      const h = Math.floor(diff / 3600000);
      const m = Math.floor((diff % 3600000) / 60000);
      const s = Math.floor((diff % 60000) / 1000);
      cdEl.textContent = `⏳ العودة المتوقعة خلال: ${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
      cdEl.classList.remove('hidden');
    };
    tick();
    state.maintTimer = setInterval(tick, 1000);
  } else if (cdEl) {
    cdEl.classList.add('hidden');
  }

  if (isMaint) {
    overlay.classList.toggle('hidden', canBypass);
    adminBar.classList.toggle('hidden', !canBypass);
  } else {
    overlay.classList.add('hidden');
    adminBar.classList.add('hidden');
  }
}

function initScrollTopButton() {
  const btn = el('button', 'scroll-top-btn hidden', '⬆️');
  btn.type = 'button'; btn.title = 'العودة للأعلى';
  btn.onclick = () => window.scrollTo({ top: 0, behavior: 'smooth' });
  document.body.appendChild(btn);
  window.addEventListener('scroll', () => btn.classList.toggle('hidden', window.scrollY <= 360), { passive: true });
}
function initLightbox() {
  const ov = document.getElementById('lightboxOverlay');
  if (!ov) return;
  const update = () => {
    const imgs = state.lightboxImages;
    if (!imgs.length) return;
    document.getElementById('lightboxImg').src = imgs[state.lightboxIndex];
    document.getElementById('lightboxCounter').textContent = `${state.lightboxIndex + 1} / ${imgs.length}`;
    document.getElementById('lightboxPrev').classList.toggle('hidden', imgs.length <= 1);
    document.getElementById('lightboxNext').classList.toggle('hidden', imgs.length <= 1);
  };
  window.openLightbox = (images, idx = 0) => {
    if (!images?.length) return;
    state.lightboxImages = images; state.lightboxIndex = idx; update(); ov.classList.remove('hidden');
  };
  const close = () => ov.classList.add('hidden');
  document.getElementById('lightboxClose').onclick = close;
  ov.onclick = (e) => { if (e.target === ov) close(); };
  document.getElementById('lightboxPrev').onclick = () => { state.lightboxIndex = (state.lightboxIndex - 1 + state.lightboxImages.length) % state.lightboxImages.length; update(); };
  document.getElementById('lightboxNext').onclick = () => { state.lightboxIndex = (state.lightboxIndex + 1) % state.lightboxImages.length; update(); };
}
function initTheme() {
  if (localStorage.getItem('luqta_theme') === 'dark') {
    document.body.classList.add('dark');
    document.getElementById('themeToggleBtn').textContent = '☀️';
  }
}
function toggleTheme() {
  const isDark = document.body.classList.toggle('dark');
  localStorage.setItem('luqta_theme', isDark ? 'dark' : 'light');
  document.getElementById('themeToggleBtn').textContent = isDark ? '☀️' : '🌙';
}
function registerSW() { if ('serviceWorker' in navigator) navigator.serviceWorker.register('/sw.js').catch(() => {}); }
function initPWA() {
  const bar = document.getElementById('pwaInstallBar');
  const installBtn = document.getElementById('pwaInstallBtn');
  const closeBtn = document.getElementById('pwaCloseBtn');
  if (localStorage.getItem('luqta_pwa_dismissed') === '1') return;
  if (window.matchMedia('(display-mode: standalone)').matches || window.navigator.standalone) return;
  window.addEventListener('beforeinstallprompt', (e) => { e.preventDefault(); state.deferredPrompt = e; bar.classList.remove('hidden'); });
  installBtn.addEventListener('click', async () => {
    if (!state.deferredPrompt) return;
    state.deferredPrompt.prompt();
    const { outcome } = await state.deferredPrompt.userChoice;
    if (outcome === 'accepted') bar.classList.add('hidden');
    state.deferredPrompt = null;
  });
  closeBtn.addEventListener('click', () => { bar.classList.add('hidden'); localStorage.setItem('luqta_pwa_dismissed', '1'); });
}

// =========================================================
// المصادقة والملف الشخصي والإشعارات
// =========================================================
async function syncAuthSession() {
  try {
    const { data } = await sb.auth.getSession();
    state.user = data?.session ? data.session.user : null;
    await loadUserProfileAndFavorites();
    updateAuthUI();
  } catch (_) {}
}
async function loadUserProfileAndFavorites() {
  if (!state.user) {
    state.profile = null; state.isSuperAdmin = false; state.modPerms = null; state.isStaff = false;
    state.favorites.clear(); state.notifications = []; return;
  }
  const userEmail = (state.user.email || '').toLowerCase();
  if (userEmail && userEmail !== ADMIN_EMAIL.toLowerCase()) {
    const { data: banned } = await sb.from('banned_emails').select('email').eq('email', userEmail).maybeSingle();
    if (banned) {
      await sb.auth.signOut(); state.user = null; updateAuthUI();
      showToast('عذراً، تم حظر هذا الحساب لمخالفة شروط الموقع', 'error'); return;
    }
  }
  const defaultName = state.user.user_metadata?.full_name || state.user.user_metadata?.name || userEmail.split('@')[0] || 'مستخدم';
  let { data: prof } = await sb.from('profiles').select('*').eq('id', state.user.id).maybeSingle();
  if (!prof) {
    const { data: inserted } = await sb.from('profiles').upsert({ id: state.user.id, full_name: defaultName, email: userEmail, nickname_set: false }).select().maybeSingle();
    prof = inserted;
  } else if (!prof.email && userEmail) {
    await sb.from('profiles').update({ email: userEmail }).eq('id', state.user.id);
    prof.email = userEmail;
  }
  state.profile = prof || { id: state.user.id, full_name: defaultName, email: userEmail, nickname_set: false };
  state.isSuperAdmin = userEmail === ADMIN_EMAIL.toLowerCase();
  state.modPerms = null;
  if (!state.isSuperAdmin && userEmail) {
    const { data: modRow } = await sb.from('moderators').select('*').eq('email', userEmail).maybeSingle();
    if (modRow) state.modPerms = modRow;
  }
  state.isStaff = state.isSuperAdmin || Boolean(state.modPerms);

  const refId = localStorage.getItem('luqta_ref');
  if (refId && refId !== state.user.id && !state.profile.referred_by) {
    sb.rpc('register_referral_signup', { p_referrer_id: refId }).then(() => localStorage.removeItem('luqta_ref'));
  }

  const [{ data: favs }] = await Promise.all([
    sb.from('favorites').select('ad_id').eq('user_id', state.user.id),
    loadNotifications()
  ]);
  state.favorites = new Set((favs || []).map((f) => f.ad_id));
  if (!state.profile.nickname_set) openNicknameModal(true);
}

async function loadNotifications() {
  if (!state.user) return;
  const { data } = await sb.from('notifications').select('*').eq('user_id', state.user.id).order('created_at', { ascending: false }).limit(25);
  state.notifications = data || [];
  renderNotificationsUI();
}
function renderNotificationsUI() {
  const badge = document.getElementById('notifBadge');
  const list = document.getElementById('notifList');
  if (!badge || !list) return;
  const unread = state.notifications.filter((n) => !n.is_read).length;
  badge.textContent = unread > 9 ? '9+' : String(unread);
  badge.classList.toggle('hidden', unread === 0);
  clearEl(list);
  if (!state.notifications.length) return list.appendChild(el('p', 'status-box', 'لا توجد إشعارات حالياً.'));
  state.notifications.forEach((n) => {
    const item = el('button', `notif-item ${n.is_read ? '' : 'unread'}`);
    item.type = 'button';
    item.appendChild(el('span', '', n.message));
    item.appendChild(el('small', 'hint-text', timeAgo(n.created_at)));
    item.onclick = async () => {
      document.getElementById('notifDropdown').classList.add('hidden');
      if (!n.is_read) {
        await sb.from('notifications').update({ is_read: true }).eq('id', n.id);
        n.is_read = true; renderNotificationsUI();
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
  const bLabel = document.getElementById('bottomAccountLabel');
  const bIcon = document.getElementById('bottomAccountIcon');

  if (state.user) {
    loginBtn.classList.add('hidden'); menuWrap.classList.remove('hidden');
    if (notifWrap) notifWrap.classList.remove('hidden');
    document.getElementById('headerUserName').textContent = state.profile?.full_name || 'حسابي';
    adminBtn.classList.toggle('hidden', !state.isStaff);
  } else {
    loginBtn.classList.remove('hidden'); menuWrap.classList.add('hidden');
    if (notifWrap) notifWrap.classList.add('hidden');
    adminBtn.classList.add('hidden');
  }
  if (drawerAdminBtn) drawerAdminBtn.classList.toggle('hidden', !state.isStaff);
  if (bIcon && bLabel) {
    if (state.user) { bIcon.innerHTML = '<span class="blue-person-icon">👤</span>'; bLabel.textContent = 'حسابي'; }
    else { bIcon.innerHTML = GOOGLE_G_SVG; bLabel.textContent = 'دخول'; }
  }
}
function openLoginPromptModal(reason = 'سجّل الدخول بحساب Google للمتابعة') {
  openModal('تسجيل الدخول', () => {
    const box = el('div', 'flex-col-gap text-center');
    box.appendChild(el('p', '', reason));
    const btn = el('button', 'btn-google-login btn-block');
    btn.type = 'button';
    btn.innerHTML = `${GOOGLE_G_SVG}<span>تسجيل الدخول باستخدام Google</span>`;
    btn.onclick = () => { closeModal(); loginWithGoogle(); };
    box.appendChild(btn);
    return box;
  });
}
function openNicknameModal(isFirst = false) {
  openModal('اختر اسمك المستعار في الموقع', () => {
    const form = el('form', 'flex-col-gap');
    const inp = el('input', 'form-control');
    inp.required = true; inp.minLength = 2; inp.maxLength = 30;
    inp.placeholder = 'مثال: أبو محمد / معرض الأمل';
    inp.value = isFirst ? '' : (state.profile?.full_name || '');
    form.appendChild(inp);
    const btn = el('button', 'btn btn-primary btn-block', 'حفظ');
    btn.type = 'submit'; form.appendChild(btn);
    form.onsubmit = async (e) => {
      e.preventDefault();
      const nick = inp.value.trim();
      if (nick.length < 2) return showToast('اكتب اسماً لا يقل عن حرفين', 'error');
      if (containsBannedWord(nick)) return showToast('هذا الاسم يحتوي على كلمات غير مسموح بها', 'error');
      btn.disabled = true;
      const { error } = await sb.from('profiles').update({ full_name: nick, nickname_set: true }).eq('id', state.user.id);
      btn.disabled = false;
      if (error) showToast('تعذر حفظ الاسم', 'error');
      else { state.profile.full_name = nick; state.profile.nickname_set = true; updateAuthUI(); closeModal(); showToast('تم حفظ الاسم'); }
    };
    return form;
  });
}
async function loginWithGoogle() {
  const { error } = await sb.auth.signInWithOAuth({ provider: 'google', options: { redirectTo: window.location.origin } });
  if (error) showToast('تعذر بدء تسجيل الدخول عبر Google', 'error');
}
async function logoutUser() {
  await sb.auth.signOut();
  state.user = null; state.profile = null; state.isSuperAdmin = false; state.modPerms = null; state.isStaff = false;
  state.favorites.clear(); state.notifications = [];
  updateAuthUI(); applyMaintenanceMode(); showToast('تم تسجيل الخروج'); navigateHome();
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
  clearEl(grid); clearEl(filterSelect);
  const visibleCats = state.categories.filter((c) => c.is_visible || state.isStaff);

  const allCard = el('button', `cat-card ${state.filters.category === '' ? 'active' : ''}`);
  allCard.type = 'button'; allCard.appendChild(el('span', 'cat-card-icon', '⊞')); allCard.appendChild(el('span', 'cat-card-label', 'الكل'));
  allCard.onclick = () => selectCategory('');
  grid.appendChild(allCard);

  filterSelect.appendChild(el('option', '', 'كل الأقسام')).value = '';
  visibleCats.forEach((cat) => { const o = el('option', '', !cat.is_visible ? `${cat.name} (مخفي)` : cat.name); o.value = cat.slug; filterSelect.appendChild(o); });

  const maxDirect = visibleCats.length > 6 ? 6 : visibleCats.length;
  visibleCats.slice(0, maxDirect).forEach((cat) => {
    const card = el('button', `cat-card ${state.filters.category === cat.slug ? 'active' : ''}`);
    card.type = 'button'; card.appendChild(buildCategoryIconEl(cat)); card.appendChild(el('span', 'cat-card-label', cat.name));
    card.onclick = () => selectCategory(cat.slug);
    grid.appendChild(card);
  });
  if (visibleCats.length > maxDirect) {
    const more = el('button', 'cat-card');
    more.type = 'button'; more.appendChild(el('span', 'cat-card-icon', '⋯')); more.appendChild(el('span', 'cat-card-label', 'المزيد'));
    more.onclick = () => openModal('جميع الأقسام', () => {
      const g = el('div', 'cat-modal-grid');
      visibleCats.forEach((cat) => {
        const c = el('button', `cat-card ${state.filters.category === cat.slug ? 'active' : ''}`);
        c.type = 'button'; c.appendChild(buildCategoryIconEl(cat)); c.appendChild(el('span', 'cat-card-label', cat.name));
        c.onclick = () => { closeModal(); selectCategory(cat.slug); };
        g.appendChild(c);
      });
      return g;
    });
    grid.appendChild(more);
  }
}
function selectCategory(slug) {
  state.filters.category = slug;
  const fs = document.getElementById('filterCategory');
  if (fs) fs.value = slug;
  renderCategoriesUI(); updateActiveFiltersBadge(); navigateHome(true);
}
async function loadBanners() {
  const { data } = await sb.from('banners').select('*').eq('is_active', true).order('sort_order', { ascending: true });
  const now = Date.now();
  state.banners = (data || []).filter((b) => !b.expires_at || new Date(b.expires_at).getTime() > now);
}
async function loadSiteSettings() {
  const { data } = await sb.from('site_settings').select('*').eq('id', 1).maybeSingle();
  state.settings = data || {
    admin_whatsapp: '967770000000', recipient_name: 'إدارة لقطة يمن', pin_price: '2000 ريال', banner_price: '5000 ريال',
    maintenance_mode: false, maintenance_message: 'الموقع مغلق مؤقتاً لأعمال الصيانة والتحديث، سنعود خلال دقائق.',
    require_ad_approval: false, max_ad_images: 4, allow_ad_video: false, max_video_mb: 15,
    banned_words: '', banned_words_mode: 'review', auto_hide_sold_days: 0,
    recent_enabled: true, recent_ttl_minutes: 1440
  };
  const b = document.getElementById('seasonalBanner');
  if (b) {
    if (state.settings.seasonal_banner?.trim()) { b.textContent = state.settings.seasonal_banner; b.classList.remove('hidden'); }
    else b.classList.add('hidden');
  }
}
function populateGovernorates(sel, label = 'اختر المحافظة') {
  if (!sel || typeof YEMEN_LOCATIONS === 'undefined') return;
  clearEl(sel); sel.appendChild(el('option', '', label)).value = '';
  Object.keys(YEMEN_LOCATIONS).forEach((g) => { const o = el('option', '', g); o.value = g; sel.appendChild(o); });
}
function populateDistricts(gov, sel, label = 'اختر المديرية', includeOther = false) {
  if (!sel) return;
  clearEl(sel); sel.appendChild(el('option', '', label)).value = '';
  if (!gov || !YEMEN_LOCATIONS[gov]) { sel.disabled = true; return; }
  sel.disabled = false;
  YEMEN_LOCATIONS[gov].forEach((d) => { const o = el('option', '', d); o.value = d; sel.appendChild(o); });
  if (includeOther) { const o = el('option', '', 'حي آخر (اكتب يدوياً)'); o.value = '__other__'; sel.appendChild(o); }
}

// =========================================================
// جلب وعرض الإعلانات
// =========================================================
function renderSkeletons(grid, count = 8) {
  clearEl(grid);
  for (let i = 0; i < count; i++) {
    const c = el('div', 'skeleton-card');
    c.appendChild(el('div', 'skeleton-thumb'));
    const b = el('div', 'skeleton-body');
    b.appendChild(el('div', 'skeleton-line')); b.appendChild(el('div', 'skeleton-line short'));
    c.appendChild(b); grid.appendChild(c);
  }
}
async function fetchAds(reset = true) {
  if (state.loadingAds) return;
  state.loadingAds = true;
  const statusBox = document.getElementById('adsStatusMsg');
  const grid = document.getElementById('adsGrid');
  const loadMoreBtn = document.getElementById('loadMoreBtn');

  if (reset) { state.offset = 0; state.ads = []; statusBox.classList.add('hidden'); loadMoreBtn.classList.add('hidden'); renderSkeletons(grid, 8); }
  else { loadMoreBtn.disabled = true; loadMoreBtn.textContent = 'جاري التحميل...'; }

  let query = sb.from('ads').select(AD_CARD_COLS).or('status.eq.approved,status.is.null').order('is_pinned', { ascending: false });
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
  if (f.q?.trim()) {
    const term = f.q.trim().replace(/[%_,]/g, '');
    query = query.or(`title.ilike.%${term}%,description.ilike.%${term}%`);
    if (reset) sb.rpc('log_search_term', { p_term: term }).then(() => {});
  }
  if (f.sort === 'price_asc' && f.currency && f.currency !== 'NEGOTIABLE') query = query.order('price', { ascending: true, nullsFirst: false });
  else if (f.sort === 'price_desc' && f.currency && f.currency !== 'NEGOTIABLE') query = query.order('price', { ascending: false, nullsFirst: false });
  else if (f.sort === 'views') query = query.order('views', { ascending: false });
  else query = query.order('bumped_at', { ascending: false, nullsFirst: false }).order('created_at', { ascending: false });

  query = query.range(state.offset, state.offset + PAGE_SIZE - 1);
  const { data, error } = await query;
  state.loadingAds = false; loadMoreBtn.disabled = false; loadMoreBtn.textContent = 'عرض المزيد';

  if (error) { clearEl(grid); statusBox.textContent = 'حدث خطأ أثناء تحميل الإعلانات.'; statusBox.classList.remove('hidden'); return; }

  let rows = data || [];
  const hideDays = Number(state.settings?.auto_hide_sold_days) || 0;
  if (hideDays > 0 && !f.hide_sold) {
    const cutoff = Date.now() - hideDays * 86400000;
    rows = rows.filter((r) => !r.is_sold || !r.sold_at || new Date(r.sold_at).getTime() > cutoff);
  }
  state.ads = state.ads.concat(rows);
  state.offset += (data || []).length;
  state.hasMore = (data || []).length === PAGE_SIZE;

  if (!state.ads.length) {
    clearEl(grid); statusBox.textContent = 'لا توجد إعلانات مطابقة لخيارات البحث حالياً.';
    statusBox.classList.remove('hidden'); loadMoreBtn.classList.add('hidden'); return;
  }
  statusBox.classList.add('hidden');
  renderAdsGrid();
  loadMoreBtn.classList.toggle('hidden', !state.hasMore);
}

function renderAdsGrid() {
  const grid = document.getElementById('adsGrid');
  clearEl(grid);
  const homeBanners = state.banners.filter((b) => b.placement !== 'detail');
  let bIdx = 0;

  const sorted = [...state.ads].sort((a, b) => {
    const aPin = isPinnedActive(a) && (a.pin_scope !== 'category' || state.filters.category === a.category);
    const bPin = isPinnedActive(b) && (b.pin_scope !== 'category' || state.filters.category === b.category);
    if (aPin !== bPin) return aPin ? -1 : 1;
    return 0;
  });

  sorted.forEach((ad, i) => {
    grid.appendChild(buildAdCard(ad));
    if ((i + 1) % 6 === 0 && homeBanners.length > 0) {
      grid.appendChild(buildBannerElement(homeBanners[bIdx % homeBanners.length]));
      bIdx++;
    }
  });
}
function buildBannerElement(banner) {
  const wrap = el('div', 'grid-banner-item');
  const link = el('a');
  const valid = isSafeUrl(banner.link_url);
  link.href = valid ? banner.link_url : '#';
  if (valid) { link.target = '_blank'; link.rel = 'noopener noreferrer'; }
  link.onclick = (e) => {
    sb.rpc('increment_banner_clicks', { p_banner_id: String(banner.id) }).then(() => {});
    if (!valid) { e.preventDefault(); openSubPage('advertise'); }
  };
  const img = el('img'); img.src = banner.image_url; img.alt = banner.title || 'إعلان ممول'; img.loading = 'lazy';
  link.appendChild(img); wrap.appendChild(link);
  wrap.appendChild(el('span', 'grid-banner-label', banner.title || 'إعلان'));
  return wrap;
}
function buildAdCard(ad, options = {}) {
  const pinned = isPinnedActive(ad);
  const urgent = Boolean(ad.is_urgent) && Boolean(state.settings?.urgent_enabled);
  const card = el('article', `ad-card ${pinned ? 'is-pinned' : ''} ${urgent ? 'is-urgent' : ''}`);
  const thumb = el('div', 'ad-thumb-wrap');
  thumb.onclick = () => openAdDetail(ad.id);

  if (Array.isArray(ad.images) && ad.images.length > 0) {
    const img = el('img'); img.src = ad.images[0]; img.alt = ad.title; img.loading = 'lazy';
    thumb.appendChild(img);
  } else {
    const d = el('div', 'ad-default-thumb');
    d.appendChild(el('span', '', '📷')); d.appendChild(el('span', '', getCategoryName(ad.category)));
    thumb.appendChild(d);
  }

  const badges = el('div', 'ad-badges-top');
  if (ad.status === 'pending') badges.appendChild(el('span', 'badge badge-pending', 'قيد المراجعة'));
  if (ad.is_sold) badges.appendChild(el('span', 'badge badge-sold', 'تم البيع'));
  if (pinned) badges.appendChild(el('span', 'badge badge-pinned', ad.pin_scope === 'category' ? 'مثبت بالقسم' : 'مثبت'));
  if (urgent) badges.appendChild(el('span', 'badge badge-urgent', '🔥 عاجل'));
  if (!ad.is_sold && isNewAd(ad.created_at)) badges.appendChild(el('span', 'badge badge-new', 'جديد'));
  if (ad.ad_type === 'wanted') badges.appendChild(el('span', 'badge badge-wanted', 'مطلوب'));
  thumb.appendChild(badges);

  const isFav = state.favorites.has(ad.id);
  const favBtn = el('button', `fav-float-btn ${isFav ? 'active' : ''}`, isFav ? '❤️' : '🤍');
  favBtn.type = 'button';
  favBtn.onclick = async (e) => { e.stopPropagation(); await toggleFavorite(ad.id, favBtn); };
  thumb.appendChild(favBtn);
  card.appendChild(thumb);

  const body = el('div', 'ad-body');
  const title = el('h3', 'ad-title', ad.title);
  title.onclick = () => openAdDetail(ad.id);
  body.appendChild(title);
  const pStr = formatPrice(ad.price, ad.currency) + (ad.is_negotiable && ad.currency !== 'NEGOTIABLE' ? ' (قابل للتفاوض)' : '');
  body.appendChild(el('div', 'ad-price', pStr));
  body.appendChild(el('div', 'ad-time', `🕒 ${timeAgo(ad.bumped_at || ad.created_at)}`));
  const meta = el('div', 'ad-meta');
  meta.appendChild(el('span', '', `📍 ${ad.governorate}${ad.district ? ' - ' + ad.district : ''}`));
  meta.appendChild(el('span', '', `👁 ${ad.views || 0}`));
  body.appendChild(meta);
  card.appendChild(body);

  if (options.ownerControls) {
    const bar = el('div', 'admin-card-bar');
    const eB = el('button', 'btn btn-outline', '✏️ تعديل'); eB.onclick = () => openEditAdModal(ad); bar.appendChild(eB);
    const bB = el('button', 'btn btn-secondary', '🔄 تجديد'); bB.onclick = () => bumpAd(ad.id); bar.appendChild(bB);
    if (!ad.is_sold) { const sB = el('button', 'btn btn-gold', '✔ مباع'); sB.onclick = () => markAdSold(ad.id); bar.appendChild(sB); }
    const dB = el('button', 'btn btn-danger', '🗑'); dB.onclick = () => deleteAdWithImages(ad); bar.appendChild(dB);
    card.appendChild(bar);
  }
  return card;
}

// =========================================================
// نشر وتعديل الإعلان (مع حفظ المسودة تلقائياً وتعديل القسم والمكان)
// =========================================================
function openNewAdModal() {
  if (!state.user) return openLoginPromptModal('سجّل الدخول بحساب Google أولاً لنشر إعلانك مجاناً');
  const baseMax = Number(state.settings?.max_ad_images) || 4;
  const maxImages = state.profile?.is_dealer ? (Number(state.profile.dealer_max_images) || 8) : baseMax;
  const allowVideo = Boolean(state.settings?.allow_ad_video);
  const maxVideoMB = Number(state.settings?.max_video_mb) || 15;
  let selectedFiles = [];

  let draft = {};
  try { draft = JSON.parse(localStorage.getItem('luqta_ad_draft') || '{}'); } catch (_) {}

  openModal('نشر إعلان جديد', () => {
    const form = el('form', 'flex-col-gap');
    const selCat = el('select', 'form-control'); selCat.required = true;
    state.categories.filter((c) => (c.is_visible && c.allow_posting !== false) || state.isStaff).forEach((c) => {
      const o = el('option', '', c.name); o.value = c.slug; selCat.appendChild(o);
    });
    if (draft.category) selCat.value = draft.category;
    const gCat = el('div', 'form-group'); gCat.appendChild(el('label', '', 'القسم *')); gCat.appendChild(selCat); form.appendChild(gCat);

    const rowT = el('div', 'form-row-2');
    const selType = el('select', 'form-control'); selType.appendChild(el('option', '', 'للبيع')).value = 'sale'; selType.appendChild(el('option', '', 'مطلوب')).value = 'wanted';
    if (draft.ad_type) selType.value = draft.ad_type;
    const selCond = el('select', 'form-control'); selCond.appendChild(el('option', '', 'غير محدد')).value = ''; selCond.appendChild(el('option', '', 'جديد')).value = 'new'; selCond.appendChild(el('option', '', 'مستعمل')).value = 'used';
    if (draft.condition) selCond.value = draft.condition;
    const gT = el('div', 'form-group'); gT.appendChild(el('label', '', 'النوع *')); gT.appendChild(selType);
    const gC = el('div', 'form-group'); gC.appendChild(el('label', '', 'الحالة')); gC.appendChild(selCond);
    rowT.appendChild(gT); rowT.appendChild(gC); form.appendChild(rowT);

    const inpTitle = el('input', 'form-control'); inpTitle.required = true; inpTitle.minLength = 3; inpTitle.maxLength = 100; inpTitle.placeholder = 'مثال: تويوتا هايلوكس 2020 نظيف';
    if (draft.title) inpTitle.value = draft.title;
    const gTi = el('div', 'form-group'); gTi.appendChild(el('label', '', 'عنوان الإعلان *')); gTi.appendChild(inpTitle); form.appendChild(gTi);

    const rowP = el('div', 'form-row-2');
    const inpPrice = el('input', 'form-control'); inpPrice.type = 'number'; inpPrice.min = '0'; inpPrice.step = 'any';
    if (draft.price) inpPrice.value = draft.price;
    const selCurr = el('select', 'form-control');
    Object.entries(CURRENCIES).forEach(([k, v]) => { const o = el('option', '', v); o.value = k; selCurr.appendChild(o); });
    if (draft.currency) selCurr.value = draft.currency;
    selCurr.onchange = () => { inpPrice.disabled = selCurr.value === 'NEGOTIABLE'; if (inpPrice.disabled) inpPrice.value = ''; saveDraft(); };
    if (selCurr.value === 'NEGOTIABLE') inpPrice.disabled = true;
    const gP = el('div', 'form-group'); gP.appendChild(el('label', '', 'السعر')); gP.appendChild(inpPrice);
    const gCu = el('div', 'form-group'); gCu.appendChild(el('label', '', 'العملة *')); gCu.appendChild(selCurr);
    rowP.appendChild(gP); rowP.appendChild(gCu); form.appendChild(rowP);

    const negL = el('label', 'checkbox-label'); const chkNeg = el('input'); chkNeg.type = 'checkbox';
    negL.appendChild(chkNeg); negL.appendChild(el('span', '', 'السعر قابل للتفاوض')); form.appendChild(negL);

    const rowL = el('div', 'form-row-2');
    const selGov = el('select', 'form-control'); selGov.required = true; populateGovernorates(selGov, 'اختر المحافظة');
    const selDist = el('select', 'form-control'); selDist.required = true; selDist.disabled = true; selDist.appendChild(el('option', '', 'اختر المحافظة أولاً')).value = '';
    if (draft.governorate) {
      selGov.value = draft.governorate;
      populateDistricts(draft.governorate, selDist, 'اختر المديرية', true);
      if (draft.district) selDist.value = draft.district;
    }
    const gG = el('div', 'form-group'); gG.appendChild(el('label', '', 'المحافظة *')); gG.appendChild(selGov);
    const gD = el('div', 'form-group'); gD.appendChild(el('label', '', 'المديرية *')); gD.appendChild(selDist);
    rowL.appendChild(gG); rowL.appendChild(gD); form.appendChild(rowL);

    const inpCustomDist = el('input', 'form-control'); inpCustomDist.maxLength = 60;
    const gCD = el('div', 'form-group hidden'); gCD.appendChild(el('label', '', 'اكتب اسم الحي *')); gCD.appendChild(inpCustomDist); form.appendChild(gCD);
    selGov.onchange = () => { populateDistricts(selGov.value, selDist, 'اختر المديرية', true); gCD.classList.add('hidden'); inpCustomDist.required = false; saveDraft(); };
    selDist.onchange = () => { const isO = selDist.value === '__other__'; gCD.classList.toggle('hidden', !isO); inpCustomDist.required = isO; saveDraft(); };

    const inpPhone = el('input', 'form-control'); inpPhone.type = 'tel'; inpPhone.required = true; inpPhone.placeholder = 'مثال: 777123456';
    if (draft.phone) inpPhone.value = draft.phone;
    const gPh = el('div', 'form-group'); gPh.appendChild(el('label', '', 'رقم الهاتف / واتساب اليمني *')); gPh.appendChild(inpPhone); form.appendChild(gPh);

    const txtDesc = el('textarea', 'form-control'); txtDesc.rows = 4; txtDesc.required = true; txtDesc.maxLength = 2000;
    if (draft.description) txtDesc.value = draft.description;
    const gDe = el('div', 'form-group'); gDe.appendChild(el('label', '', 'تفاصيل الإعلان *')); gDe.appendChild(txtDesc); form.appendChild(gDe);

    const saveDraft = () => {
      try {
        localStorage.setItem('luqta_ad_draft', JSON.stringify({
          category: selCat.value, ad_type: selType.value, condition: selCond.value,
          title: inpTitle.value, price: inpPrice.value, currency: selCurr.value,
          governorate: selGov.value, district: selDist.value, phone: inpPhone.value, description: txtDesc.value
        }));
      } catch (_) {}
    };
    [selCat, selType, selCond, inpTitle, inpPrice, inpPhone, txtDesc].forEach((node) => node.addEventListener('input', saveDraft));

    const inpImgs = el('input', 'form-control'); inpImgs.type = 'file'; inpImgs.accept = 'image/*'; inpImgs.multiple = true;
    const prevWrap = el('div', 'image-previews');
    const renderPrev = () => {
      clearEl(prevWrap);
      selectedFiles.forEach((f, i) => {
        const it = el('div', 'preview-item'); const im = el('img'); im.src = URL.createObjectURL(f);
        const rm = el('button', '', '✕'); rm.type = 'button'; rm.onclick = () => { selectedFiles.splice(i, 1); renderPrev(); };
        it.appendChild(im); it.appendChild(rm); prevWrap.appendChild(it);
      });
    };
    inpImgs.onchange = () => {
      for (const f of Array.from(inpImgs.files || [])) {
        if (selectedFiles.length >= maxImages) { showToast(`الحد الأقصى ${maxImages} صور`, 'warn'); break; }
        selectedFiles.push(f);
      }
      inpImgs.value = ''; renderPrev();
    };
    const gIm = el('div', 'form-group'); gIm.appendChild(el('label', '', `صور السلعة (حتى ${maxImages} صور)`)); gIm.appendChild(inpImgs); gIm.appendChild(prevWrap); form.appendChild(gIm);

    let inpVid = null;
    if (allowVideo) {
      inpVid = el('input', 'form-control'); inpVid.type = 'file'; inpVid.accept = 'video/mp4,video/webm';
      const gV = el('div', 'form-group'); gV.appendChild(el('label', '', `فيديو قصير (حد أقصى ${maxVideoMB} ميجا)`)); gV.appendChild(inpVid); form.appendChild(gV);
    }

    const submitBtn = el('button', 'btn btn-primary btn-block', 'نشر الإعلان الآن');
    submitBtn.type = 'submit'; form.appendChild(submitBtn);

    form.onsubmit = async (e) => {
      e.preventDefault();
      if (state.isSubmitting) return;
      const phoneFormatted = formatYemeniPhone(inpPhone.value);
      if (!/^967[0-9]{7,9}$/.test(phoneFormatted)) return showToast('أدخل رقم هاتف يمني صحيح', 'error');

      const { data: bp } = await sb.from('banned_phones').select('phone').eq('phone', phoneFormatted).maybeSingle();
      if (bp) return showToast('عذراً، هذا الرقم محظور من النشر في الموقع', 'error');

      const hasBanned = containsBannedWord(inpTitle.value) || containsBannedWord(txtDesc.value);
      if (hasBanned && state.settings?.banned_words_mode === 'block' && !state.isStaff) {
        return showToast('يحتوي الإعلان على كلمات غير مسموح بها', 'error');
      }

      const finalDist = selDist.value === '__other__' ? inpCustomDist.value.trim() : selDist.value;
      if (!finalDist) return showToast('يرجى تحديد المديرية', 'error');

      state.isSubmitting = true; submitBtn.disabled = true; submitBtn.textContent = 'جاري الرفع والنشر...';
      try {
        const uploadedUrls = [];
        for (let i = 0; i < selectedFiles.length; i++) {
          const blob = await compressToWebP(selectedFiles[i], 100);
          const ext = blob.type === 'image/jpeg' ? 'jpg' : 'webp';
          const path = `${state.user.id}/${Date.now()}_${i}.${ext}`;
          const { error: uE } = await sb.storage.from('ad-images').upload(path, blob, { contentType: blob.type });
          if (uE) throw uE;
          uploadedUrls.push(sb.storage.from('ad-images').getPublicUrl(path).data.publicUrl);
        }
        let videoUrl = null;
        if (inpVid?.files?.[0]) {
          const vf = inpVid.files[0];
          if (vf.size > maxVideoMB * 1024 * 1024) throw new Error(`حجم الفيديو يتجاوز ${maxVideoMB} ميجا`);
          const vPath = `${state.user.id}/vid_${Date.now()}.mp4`;
          const { error: vE } = await sb.storage.from('ad-images').upload(vPath, vf, { contentType: vf.type || 'video/mp4' });
          if (vE) throw vE;
          videoUrl = sb.storage.from('ad-images').getPublicUrl(vPath).data.publicUrl;
        }
        const needsApproval = (Boolean(state.settings?.require_ad_approval) || hasBanned) && !state.isStaff;
        const { data: ins, error: iE } = await sb.from('ads').insert({
          user_id: state.user.id, title: inpTitle.value.trim(), description: txtDesc.value.trim(),
          category: selCat.value, ad_type: selType.value, governorate: selGov.value, district: finalDist,
          price: selCurr.value === 'NEGOTIABLE' ? null : Number(inpPrice.value), currency: selCurr.value,
          condition: selCond.value || null, is_negotiable: chkNeg.checked,
          images: uploadedUrls, video_url: videoUrl, phone: phoneFormatted,
          status: needsApproval ? 'pending' : 'approved'
        }).select().single();
        if (iE) throw iE;
        localStorage.removeItem('luqta_ad_draft');
        closeModal();
        if (needsApproval) { showToast('أُرسل إعلانك للمراجعة وسيظهر فور الموافقة', 'warn'); navigateHome(true); }
        else { showToast('تم نشر إعلانك بنجاح!'); openAdDetail(ins.id); }
      } catch (err) {
        showToast(err?.message || 'تعذر نشر الإعلان', 'error');
      } finally {
        state.isSubmitting = false; submitBtn.disabled = false; submitBtn.textContent = 'نشر الإعلان الآن';
      }
    };
    return form;
  });
}

function openEditAdModal(ad) {
  openModal('تعديل الإعلان', () => {
    const form = el('form', 'flex-col-gap');
    const selCat = el('select', 'form-control');
    state.categories.filter((c) => c.is_visible || state.isStaff).forEach((c) => {
      const o = el('option', '', c.name); o.value = c.slug; selCat.appendChild(o);
    });
    selCat.value = ad.category || '';

    const rowL = el('div', 'form-row-2');
    const selGov = el('select', 'form-control'); populateGovernorates(selGov, 'اختر المحافظة');
    selGov.value = ad.governorate || '';
    const selDist = el('select', 'form-control');
    populateDistricts(selGov.value, selDist, 'اختر المديرية', false);
    if (ad.district) {
      if (!Array.from(selDist.options).some((o) => o.value === ad.district)) {
        const customO = el('option', '', ad.district); customO.value = ad.district; selDist.appendChild(customO);
      }
      selDist.value = ad.district;
    }
    selGov.onchange = () => populateDistricts(selGov.value, selDist, 'اختر المديرية', false);
    rowL.appendChild(selGov); rowL.appendChild(selDist);

    const inpTitle = el('input', 'form-control'); inpTitle.required = true; inpTitle.value = ad.title || '';
    const inpPrice = el('input', 'form-control'); inpPrice.type = 'number'; inpPrice.value = ad.price || '';
    const selCurr = el('select', 'form-control');
    Object.entries(CURRENCIES).forEach(([k, v]) => { const o = el('option', '', v); o.value = k; selCurr.appendChild(o); });
    selCurr.value = ad.currency || 'YER';
    const inpPhone = el('input', 'form-control'); inpPhone.required = true; inpPhone.value = ad.phone || '';
    const txtDesc = el('textarea', 'form-control'); txtDesc.rows = 4; txtDesc.required = true; txtDesc.value = ad.description || '';

    form.appendChild(selCat); form.appendChild(rowL);
    form.appendChild(inpTitle); form.appendChild(inpPrice); form.appendChild(selCurr); form.appendChild(inpPhone); form.appendChild(txtDesc);
    const btn = el('button', 'btn btn-primary btn-block', 'حفظ التعديلات'); btn.type = 'submit'; form.appendChild(btn);

    form.onsubmit = async (e) => {
      e.preventDefault();
      const phoneFormatted = formatYemeniPhone(inpPhone.value);
      const newPrice = selCurr.value === 'NEGOTIABLE' ? null : Number(inpPrice.value);
      const { error } = await sb.from('ads').update({
        category: selCat.value, governorate: selGov.value, district: selDist.value || ad.district,
        title: inpTitle.value.trim(), description: txtDesc.value.trim(),
        price: newPrice, currency: selCurr.value, phone: phoneFormatted
      }).eq('id', ad.id);
      if (error) showToast('تعذر الحفظ', 'error');
      else {
        if (ad.price && newPrice && newPrice < Number(ad.price)) {
          sb.rpc('notify_price_drop', { p_ad_id: String(ad.id), p_message: `📉 تم تخفيض سعر "${inpTitle.value.trim()}" إلى ${formatPrice(newPrice, selCurr.value)}` }).then(() => {});
        }
        closeModal(); showToast('تم تحديث الإعلان'); openAdDetail(ad.id, false);
      }
    };
    return form;
  });
}

// =========================================================
// تفاصيل الإعلان + طلب التثبيت مع التحقق الفوري من الكوبون
// =========================================================
async function openAdDetail(adId, pushHistory = true) {
  if (pushHistory) window.history.pushState({ adId }, '', `/ad/${encodeURIComponent(adId)}`);
  switchView('adDetailView');
  const container = document.getElementById('adDetailView');
  clearEl(container); container.appendChild(el('div', 'status-box', 'جاري تحميل تفاصيل الإعلان...'));

  const { data: ad, error } = await sb.from('ads').select('*').eq('id', adId).maybeSingle();
  if (error || !ad) {
    clearEl(container);
    const b = el('div', 'card status-box flex-col-gap');
    b.appendChild(el('p', '', 'عذراً، هذا الإعلان غير موجود أو تم حذفه.'));
    const bk = el('button', 'btn btn-primary', 'العودة للرئيسية'); bk.onclick = () => navigateHome(true);
    b.appendChild(bk); container.appendChild(b); return;
  }

  document.title = `${ad.title} في ${ad.governorate} - لقطة يمن`;
  saveRecentlyViewed(ad);
  if (!sessionStorage.getItem(`viewed_${ad.id}`)) {
    sessionStorage.setItem(`viewed_${ad.id}`, '1');
    sb.rpc('increment_views', { p_ad: ad.id }).then(() => {}).catch(() => {});
  }
  const { data: seller } = await sb.from('profiles').select('*').eq('id', ad.user_id).maybeSingle();

  clearEl(container);
  const backBtn = el('button', 'btn btn-outline btn-sm mb-10', '→ العودة للإعلانات');
  backBtn.onclick = () => navigateHome(false);
  container.appendChild(backBtn);

  const layout = el('div', 'detail-layout');
  const leftCol = el('div');
  const galleryCard = el('div', 'card');
  const mainImgBox = el('div', 'gallery-main');

  if (Array.isArray(ad.images) && ad.images.length > 0) {
    let idx = 0;
    const im = el('img'); im.src = ad.images[0]; im.alt = ad.title;
    mainImgBox.appendChild(im);
    mainImgBox.onclick = () => window.openLightbox?.(ad.images, idx);
    galleryCard.appendChild(mainImgBox);
    if (ad.images.length > 1) {
      const th = el('div', 'gallery-thumbs');
      ad.images.forEach((u, i) => {
        const t = el('img', i === 0 ? 'active' : ''); t.src = u;
        t.onclick = () => { idx = i; im.src = u; th.querySelectorAll('img').forEach((x) => x.classList.remove('active')); t.classList.add('active'); };
        th.appendChild(t);
      });
      galleryCard.appendChild(th);
    }
  } else {
    const d = el('div', 'ad-default-thumb'); d.appendChild(el('span', '', '📷')); mainImgBox.appendChild(d); galleryCard.appendChild(mainImgBox);
  }
  if (ad.video_url) { const v = el('video', 'detail-video'); v.src = ad.video_url; v.controls = true; galleryCard.appendChild(v); }
  leftCol.appendChild(galleryCard);

  const detailBanner = state.banners.find((b) => b.placement === 'detail');
  if (detailBanner) leftCol.appendChild(buildBannerElement(detailBanner));

  const commentsCard = el('div', 'card comments-section');
  commentsCard.appendChild(el('h3', 'mb-10', '💬 التعليقات والسوم'));
  if (!ad.is_sold && state.user) {
    const cf = el('form', 'comment-form');
    const ci = el('textarea', 'form-control'); ci.rows = 2; ci.required = true; ci.placeholder = 'اكتب استفسارك أو سومتك...';
    const cb = el('button', 'btn btn-primary btn-sm', 'إرسال'); cb.type = 'submit';
    cf.appendChild(ci); cf.appendChild(cb);
    cf.onsubmit = async (e) => {
      e.preventDefault();
      if (/https?:\/\/|www\./i.test(ci.value)) return showToast('يُمنع إضافة روابط', 'error');
      if (containsBannedWord(ci.value)) return showToast('يحتوي التعليق على كلمات غير مسموح بها', 'error');
      const { error: cE } = await sb.from('comments').insert({ ad_id: ad.id, user_id: state.user.id, body: ci.value.trim() });
      if (cE) return showToast('انتظر 15 ثانية بين كل تعليق', 'error');
      ci.value = ''; showToast('تمت إضافة تعليقك'); loadCommentsList(ad.id, cList);
    };
    commentsCard.appendChild(cf);
  }
  const cList = el('div'); commentsCard.appendChild(cList); loadCommentsList(ad.id, cList);
  leftCol.appendChild(commentsCard);

  const rightCol = el('div');
  const infoCard = el('div', 'card');
  infoCard.appendChild(el('h1', 'detail-title', ad.title));
  infoCard.appendChild(el('div', 'detail-price', formatPrice(ad.price, ad.currency)));
  const ig = el('div', 'detail-info-list');
  ig.appendChild(el('div', '', `📂 القسم: ${getCategoryName(ad.category)}`));
  ig.appendChild(el('div', '', `📍 المكان: ${ad.governorate} - ${ad.district}`));
  ig.appendChild(el('div', '', `🕒 النشر: ${timeAgo(ad.bumped_at || ad.created_at)}`));
  ig.appendChild(el('div', '', `👁 المشاهدات: ${(ad.views || 0) + 1}`));
  infoCard.appendChild(ig);
  infoCard.appendChild(el('div', 'detail-description', ad.description));

  const sellerBox = el('div', 'seller-box');
  const sInfo = el('div', 'seller-info'); sInfo.onclick = () => openSellerPage(ad.user_id);
  sInfo.appendChild(el('strong', '', seller?.full_name || 'بائع في لقطة يمن'));
  if (seller?.is_verified) sInfo.appendChild(el('span', 'verified-badge', '✔ موثق'));
  if (seller?.is_dealer) sInfo.appendChild(el('span', 'badge badge-dealer', '🏪 معرض'));
  sellerBox.appendChild(sInfo);
  infoCard.appendChild(sellerBox);

  const shareUrl = `${SITE_URL}/ad/${ad.id}`;
  const trackContact = () => sb.rpc('increment_contact_clicks', { p_ad_id: String(ad.id) }).then(() => {}).catch(() => {});
  if (!ad.is_sold && state.user) {
    const cleanP = formatYemeniPhone(ad.phone);
    const cg = el('div', 'contact-actions');
    const wa = el('a', 'btn btn-whatsapp', `💬 واتساب (${displayPhonePretty(cleanP)})`);
    wa.href = `https://wa.me/${cleanP}?text=${encodeURIComponent(`السلام عليكم، بخصوص إعلانك في لقطة يمن: ${ad.title}\n${shareUrl}`)}`;
    wa.target = '_blank'; wa.onclick = trackContact;
    const ca = el('a', 'btn btn-call', '📞 اتصال مباشر'); ca.href = `tel:+${cleanP}`; ca.onclick = trackContact;
    cg.appendChild(wa); cg.appendChild(ca); infoCard.appendChild(cg);
  } else if (!ad.is_sold) {
    const gBtn = el('button', 'btn btn-whatsapp btn-block mb-10', '💬 سجّل الدخول للتواصل مع البائع');
    gBtn.onclick = () => openLoginPromptModal('سجّل الدخول بحساب Google لإظهار رقم البائع');
    infoCard.appendChild(gBtn);
  }

  if (state.user && state.user.id === ad.user_id && !isPinnedActive(ad) && !ad.is_sold) {
    if (state.settings?.pin_requests_enabled) {
      const reqBtn = el('button', 'btn btn-gold btn-block mb-10', '📌 اطلب تثبيت الإعلان وارفع الإيصال');
      reqBtn.onclick = () => openPinRequestModal(ad);
      infoCard.appendChild(reqBtn);
    } else {
      const adminWa = formatYemeniPhone(state.settings?.admin_whatsapp || '967770000000');
      const a = el('a', 'btn btn-gold btn-block mb-10', '📌 اطلب تثبيت هذا الإعلان');
      a.href = `https://wa.me/${adminWa}?text=${encodeURIComponent(`مرحباً، أريد تثبيت إعلاني: ${ad.title}\n${shareUrl}`)}`;
      a.target = '_blank'; infoCard.appendChild(a);
    }
  }

  const ag = el('div', 'detail-action-grid');
  const cpB = el('button', 'btn', '🔗 نسخ الرابط'); cpB.onclick = async () => { await navigator.clipboard.writeText(shareUrl); showToast('تم النسخ'); };
  const shB = el('button', 'btn', '📤 مشاركة واتساب'); shB.onclick = () => window.open(`https://wa.me/?text=${encodeURIComponent(`🔥 *${ad.title}*\n💰 ${formatPrice(ad.price, ad.currency)}\n📍 ${ad.governorate}\n🔗 ${shareUrl}`)}`, '_blank');
  const fvB = el('button', 'btn', state.favorites.has(ad.id) ? '❤️ محفوظ' : '🤍 حفظ');
  fvB.onclick = async () => { await toggleFavorite(ad.id); fvB.textContent = state.favorites.has(ad.id) ? '❤️ محفوظ' : '🤍 حفظ'; };
  const rpB = el('button', 'btn', '🚩 إبلاغ'); rpB.onclick = () => openReportModal(ad.id, null);
  ag.appendChild(cpB); ag.appendChild(shB); ag.appendChild(fvB); ag.appendChild(rpB);
  infoCard.appendChild(ag);

  if (state.user && (state.user.id === ad.user_id || state.isStaff)) {
    const cr = el('div', 'share-actions');
    if (state.user.id === ad.user_id || hasPerm('reports')) {
      const eB = el('button', 'btn btn-outline btn-sm', '✏️ تعديل'); eB.onclick = () => openEditAdModal(ad); cr.appendChild(eB);
    }
    if (hasPerm('pin')) {
      const pB = el('button', 'btn btn-gold btn-sm', isPinnedActive(ad) ? 'إلغاء التثبيت' : '📌 تثبيت'); pB.onclick = () => openPinDurationModal(ad, true); cr.appendChild(pB);
      const uB = el('button', 'btn btn-danger btn-sm', ad.is_urgent ? 'إزالة عاجل' : '🔥 عاجل');
      uB.onclick = async () => { await sb.from('ads').update({ is_urgent: !ad.is_urgent }).eq('id', ad.id); showToast('تم تحديث شارة عاجل'); openAdDetail(ad.id, false); };
      cr.appendChild(uB);
    }
    if (state.isStaff) {
      const cardB = el('button', 'btn btn-secondary btn-sm', '🎨 بطاقة نشر');
      cardB.onclick = () => generateShareCard(ad);
      cr.appendChild(cardB);
    }
    if (state.user.id === ad.user_id || hasPerm('reports')) {
      const dB = el('button', 'btn btn-danger btn-sm', '🗑 حذف'); dB.onclick = async () => { await deleteAdWithImages(ad); navigateHome(true); }; cr.appendChild(dB);
    }
    infoCard.appendChild(cr);
  }
  rightCol.appendChild(infoCard);
  layout.appendChild(leftCol); layout.appendChild(rightCol);
  container.appendChild(layout);
}

function openPinRequestModal(ad) {
  openModal('📌 طلب تثبيت الإعلان ورفع الإيصال', () => {
    const form = el('form', 'flex-col-gap');
    const s = state.settings || {};
    form.appendChild(el('p', 'hint-text', `رسوم التثبيت: ${s.pin_price || 'تواصل معنا'} | حساب الكريمي: ${s.kuraimi_account || '-'}`));
    const selPkg = el('select', 'form-control');
    ['تثبيت أسبوع (الرئيسية)', 'تثبيت أسبوع (القسم)', 'شارة عاجل 🔥'].forEach((p) => { const o = el('option', '', p); o.value = p; selPkg.appendChild(o); });
    form.appendChild(selPkg);

    let verifiedCoupon = null;
    if (s.coupons_enabled) {
      const cpRow = el('div', 'form-row-2');
      const inpCoupon = el('input', 'form-control'); inpCoupon.placeholder = 'كود الخصم (اختياري)';
      const checkBtn = el('button', 'btn btn-secondary btn-sm', 'تحقق من الكوبون'); checkBtn.type = 'button';
      const cpMsg = el('div', 'hint-text');
      checkBtn.onclick = async () => {
        const code = inpCoupon.value.trim().toUpperCase();
        if (!code) return;
        const { data } = await sb.from('coupons').select('*').eq('code', code).eq('is_active', true).maybeSingle();
        if (data) {
          verifiedCoupon = data.code;
          cpMsg.style.color = '#16a34a';
          cpMsg.textContent = `✔ تم تفعيل كوبون ${data.code} — خصم ${data.discount_percent}%`;
        } else {
          verifiedCoupon = null;
          cpMsg.style.color = '#dc2626';
          cpMsg.textContent = '✕ كود الخصم غير صالح أو منتهي الصلاحية';
        }
      };
      cpRow.appendChild(inpCoupon); cpRow.appendChild(checkBtn);
      form.appendChild(cpRow); form.appendChild(cpMsg);
    }
    const inpFile = el('input', 'form-control'); inpFile.type = 'file'; inpFile.accept = 'image/*'; inpFile.required = true;
    form.appendChild(el('label', '', 'صورة إيصال التحويل *'));
    form.appendChild(inpFile);

    const btn = el('button', 'btn btn-gold btn-block', 'إرسال الطلب للإدارة'); btn.type = 'submit'; form.appendChild(btn);
    form.onsubmit = async (e) => {
      e.preventDefault();
      btn.disabled = true; btn.textContent = 'جاري الرفع...';
      try {
        const blob = await compressToWebP(inpFile.files[0], 150);
        const ext = blob.type === 'image/jpeg' ? 'jpg' : 'webp';
        const path = `receipts/${state.user.id}_${Date.now()}.${ext}`;
        const { error: uE } = await sb.storage.from('ad-images').upload(path, blob, { contentType: blob.type });
        if (uE) throw uE;
        const receiptUrl = sb.storage.from('ad-images').getPublicUrl(path).data.publicUrl;
        const { error } = await sb.from('pin_requests').insert({
          ad_id: String(ad.id), user_id: state.user.id, ad_title: ad.title,
          package_name: selPkg.value, receipt_url: receiptUrl, coupon_code: verifiedCoupon
        });
        if (error) throw error;
        closeModal(); showToast('تم إرسال طلب التثبيت والإيصال بنجاح!');
      } catch (_) {
        showToast('تعذر إرسال الطلب', 'error'); btn.disabled = false; btn.textContent = 'إرسال الطلب للإدارة';
      }
    };
    return form;
  });
}

function generateShareCard(ad) {
  const canvas = document.createElement('canvas');
  canvas.width = 800; canvas.height = 800;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#0f5132'; ctx.fillRect(0, 0, 800, 800);
  ctx.fillStyle = '#ffffff'; ctx.font = 'bold 42px Cairo, sans-serif'; ctx.textAlign = 'center';
  ctx.fillText('لقطة يمن - حراج اليمن', 400, 75);
  ctx.fillStyle = '#eab308'; ctx.font = 'bold 34px Cairo, sans-serif';
  ctx.fillText(ad.title.slice(0, 36), 400, 620);
  ctx.fillStyle = '#ffffff'; ctx.font = 'bold 38px Cairo, sans-serif';
  ctx.fillText(formatPrice(ad.price, ad.currency), 400, 685);
  ctx.font = '26px Cairo, sans-serif'; ctx.fillStyle = '#cbd5e1';
  ctx.fillText(`📍 ${ad.governorate} - ${ad.district || ''} | luqta-yemen.pages.dev`, 400, 745);

  const finish = () => {
    const a = document.createElement('a'); a.download = `luqta_${ad.id}.png`; a.href = canvas.toDataURL('image/png'); a.click();
    showToast('تم تحميل بطاقة الإعلان الجاهزة للنشر');
  };
  if (ad.images?.[0]) {
    const im = new Image(); im.crossOrigin = 'anonymous';
    im.onload = () => { ctx.drawImage(im, 80, 110, 640, 440); finish(); };
    im.onerror = finish; im.src = ad.images[0];
  } else finish();
}

async function loadCommentsList(adId, container) {
  clearEl(container);
  const { data } = await sb.from('comments').select('*').eq('ad_id', adId).order('created_at', { ascending: false });
  if (!data?.length) return container.appendChild(el('p', 'status-box', 'لا توجد تعليقات بعد.'));
  data.forEach((c) => {
    const it = el('div', 'comment-item');
    it.appendChild(el('p', '', c.body));
    it.appendChild(el('small', 'hint-text', timeAgo(c.created_at)));
    container.appendChild(it);
  });
}

// =========================================================
// الإجراءات الأساسية
// =========================================================
async function toggleFavorite(adId, btnEl = null) {
  if (!state.user) return openLoginPromptModal('سجّل الدخول لحفظ الإعلانات في المفضلة');
  if (state.favorites.has(adId)) {
    await sb.from('favorites').delete().eq('user_id', state.user.id).eq('ad_id', adId);
    state.favorites.delete(adId); if (btnEl) { btnEl.classList.remove('active'); btnEl.textContent = '🤍'; }
  } else {
    await sb.from('favorites').insert({ user_id: state.user.id, ad_id: adId });
    state.favorites.add(adId); if (btnEl) { btnEl.classList.add('active'); btnEl.textContent = '❤️'; }
  }
}
async function bumpAd(adId) {
  const { error } = await sb.from('ads').update({ bumped_at: new Date().toISOString() }).eq('id', adId);
  showToast(error ? 'يمكنك التجديد مرة كل 7 أيام فقط' : 'تم تجديد الإعلان ورفعه للأعلى!', error ? 'warn' : 'success');
}
async function markAdSold(adId) {
  await sb.from('ads').update({ is_sold: true, sold_at: new Date().toISOString() }).eq('id', adId);
  showToast('تم وضع علامة تم البيع');
}
async function deleteAdWithImages(ad) {
  if (!window.confirm('حذف هذا الإعلان نهائياً؟')) return;
  const paths = [];
  const ext = (u) => { const i = u ? u.indexOf('/ad-images/') : -1; return i !== -1 ? decodeURIComponent(u.slice(i + 11)) : null; };
  if (Array.isArray(ad.images)) ad.images.forEach((u) => { const p = ext(u); if (p) paths.push(p); });
  if (ad.video_url) { const vp = ext(ad.video_url); if (vp) paths.push(vp); }
  if (paths.length) await sb.storage.from('ad-images').remove(paths);
  await sb.from('ads').delete().eq('id', ad.id);
  showToast('تم حذف الإعلان');
  if (!document.getElementById('homeView').classList.contains('hidden')) fetchAds(true);
}
function openPinDurationModal(ad, reloadDetail = false) {
  if (isPinnedActive(ad)) {
    if (!window.confirm('إلغاء التثبيت؟')) return;
    sb.from('ads').update({ is_pinned: false, pinned_until: null, pin_scope: 'home' }).eq('id', ad.id).then(() => {
      showToast('تم إلغاء التثبيت'); reloadDetail ? openAdDetail(ad.id, false) : fetchAds(true);
    });
    return;
  }
  openModal('تثبيت الإعلان', () => {
    const box = el('div', 'flex-col-gap');
    const selScope = el('select', 'form-control');
    selScope.appendChild(el('option', '', '📌 الرئيسية + القسم')).value = 'home';
    selScope.appendChild(el('option', '', '📂 القسم فقط')).value = 'category';
    const selDays = el('select', 'form-control');
    [3, 7, 15, 30].forEach((d) => { const o = el('option', '', `${d} أيام`); o.value = String(d); selDays.appendChild(o); });
    const btn = el('button', 'btn btn-gold btn-block', 'تثبيت الآن');
    btn.onclick = async () => {
      const until = new Date(Date.now() + Number(selDays.value) * 86400000).toISOString();
      await sb.from('ads').update({ is_pinned: true, pinned_until: until, pin_scope: selScope.value }).eq('id', ad.id);
      closeModal(); showToast('تم التثبيت'); reloadDetail ? openAdDetail(ad.id, false) : fetchAds(true);
    };
    box.appendChild(selScope); box.appendChild(selDays); box.appendChild(btn);
    return box;
  });
}
function openReportModal(adId, commentId) {
  if (!state.user) return openLoginPromptModal('سجّل الدخول للإبلاغ');
  openModal('الإبلاغ عن مخالفة', () => {
    const form = el('form', 'flex-col-gap');
    const txt = el('textarea', 'form-control'); txt.rows = 3; txt.required = true; txt.placeholder = 'سبب البلاغ...';
    const btn = el('button', 'btn btn-danger btn-block', 'إرسال البلاغ'); btn.type = 'submit';
    form.appendChild(txt); form.appendChild(btn);
    form.onsubmit = async (e) => {
      e.preventDefault();
      await sb.from('reports').insert({ ad_id: adId, comment_id: commentId, reporter_id: state.user.id, reason: txt.value.trim() });
      closeModal(); showToast('تم إرسال البلاغ للإدارة');
    };
    return form;
  });
}

// =========================================================
// الصفحات الفرعية (حسابي + الإحالات + دليل المعارض + البائع)
// =========================================================
async function openSellerPage(sellerId) {
  switchView('sellerView');
  const c = document.getElementById('sellerView'); clearEl(c);
  const [{ data: seller }, { data: ads }] = await Promise.all([
    sb.from('profiles').select('*').eq('id', sellerId).maybeSingle(),
    sb.from('ads').select(AD_CARD_COLS).eq('user_id', sellerId).order('created_at', { ascending: false })
  ]);
  const bk = el('button', 'btn btn-outline btn-sm mb-10', '→ الرئيسية'); bk.onclick = () => navigateHome(false); c.appendChild(bk);
  const hc = el('div', 'card mb-10');
  hc.appendChild(el('h2', '', `${seller?.full_name || 'بائع'} ${seller?.is_verified ? '✔' : ''} ${seller?.is_dealer ? '🏪' : ''}`));
  c.appendChild(hc);
  const g = el('div', 'ads-grid'); (ads || []).forEach((a) => g.appendChild(buildAdCard(a))); c.appendChild(g);
}

async function openSubPage(pageKey) {
  switchView('subPageView');
  const c = document.getElementById('subPageView'); clearEl(c);
  const bk = el('button', 'btn btn-outline btn-sm mb-10', '→ العودة للرئيسية'); bk.onclick = () => navigateHome(false); c.appendChild(bk);

  if (pageKey === 'my-ads') {
    if (!state.user) return openLoginPromptModal();
    const { data } = await sb.from('ads').select(AD_CARD_COLS).eq('user_id', state.user.id).order('created_at', { ascending: false });
    const g = el('div', 'ads-grid'); (data || []).forEach((a) => g.appendChild(buildAdCard(a, { ownerControls: true }))); c.appendChild(g); return;
  }
  if (pageKey === 'favorites') {
    if (!state.user) return openLoginPromptModal();
    const ids = Array.from(state.favorites);
    if (!ids.length) return c.appendChild(el('div', 'card status-box', 'المفضلة فارغة.'));
    const { data } = await sb.from('ads').select(AD_CARD_COLS).in('id', ids);
    const g = el('div', 'ads-grid'); (data || []).forEach((a) => g.appendChild(buildAdCard(a))); c.appendChild(g); return;
  }
  if (pageKey === 'dealers') {
    const card = el('div', 'card flex-col-gap');
    card.appendChild(el('h2', '', '🏪 دليل المعارض والمحلات الموثقة'));
    const { data } = await sb.from('profiles').select('*').eq('is_dealer', true);
    if (!data?.length) card.appendChild(el('p', 'status-box', 'لا توجد معارض مسجلة حالياً.'));
    else data.forEach((d) => {
      const r = el('div', 'bank-card');
      r.appendChild(el('strong', '', `🏪 ${d.full_name || 'معرض موثق'} ${d.is_verified ? '✔' : ''}`));
      const b = el('button', 'btn btn-primary btn-sm', 'عرض الإعلانات'); b.onclick = () => openSellerPage(d.id);
      r.appendChild(b); card.appendChild(r);
    });
    c.appendChild(card); return;
  }
  if (pageKey === 'account') {
    if (!state.user) return openLoginPromptModal();
    const card = el('div', 'card flex-col-gap');
    card.appendChild(el('h2', '', '⚙️ حسابي'));
    card.appendChild(el('p', '', `الاسم المستعار: ${state.profile?.full_name || ''}`));
    const en = el('button', 'btn btn-secondary btn-sm', '✏️ تغيير الاسم'); en.onclick = () => openNicknameModal(false); card.appendChild(en);

    if (state.settings?.referrals_enabled) {
      const refBox = el('div', 'admin-panel-box flex-col-gap');
      refBox.appendChild(el('h4', '', '🤝 ادعُ أصدقاءك واحصل على مكافآت'));
      refBox.appendChild(el('p', 'hint-text', state.settings.referral_reward_text || 'شارك رابطك مع أصدقائك'));
      const refLink = `${SITE_URL}/?ref=${state.user.id}`;
      const inp = el('input', 'form-control'); inp.readOnly = true; inp.value = refLink;
      const cp = el('button', 'btn btn-primary btn-sm', '📋 نسخ رابط الإحالة الخاص بي');
      cp.onclick = async () => { await navigator.clipboard.writeText(refLink); showToast('تم نسخ رابط الإحالة'); };
      refBox.appendChild(inp); refBox.appendChild(cp);
      refBox.appendChild(el('p', '', `👆 الزيارات: ${state.profile?.referral_clicks || 0} • 👥 المسجلون الجدد: ${state.profile?.referral_signups || 0} / ${state.settings.referral_target || 10}`));
      card.appendChild(refBox);
    }

    if (state.isStaff) {
      const ga = el('button', 'btn btn-gold', '🛡️ فتح لوحة الإدارة'); ga.onclick = () => openSubPage('admin'); card.appendChild(ga);
    }
    const out = el('button', 'btn btn-outline btn-sm', '🚪 تسجيل الخروج'); out.onclick = logoutUser; card.appendChild(out);
    c.appendChild(card); return;
  }
  if (pageKey === 'pin-info' || pageKey === 'advertise' || pageKey === 'contact') {
    const s = state.settings || {};
    const card = el('div', 'card flex-col-gap');
    card.appendChild(el('h2', '', pageKey === 'pin-info' ? '📌 ثبّت إعلانك' : pageKey === 'advertise' ? '📢 أعلن معنا' : '📞 تواصل معنا'));
    const adminWa = formatYemeniPhone(s.admin_whatsapp || '967770000000');
    const a = el('a', 'btn btn-whatsapp', '💬 مراسلة الإدارة عبر واتساب');
    a.href = `https://wa.me/${adminWa}`; a.target = '_blank'; card.appendChild(a);
    c.appendChild(card); return;
  }
  if (pageKey === 'terms' || pageKey === 'privacy') {
    const doc = typeof LEGAL_CONTENT !== 'undefined' ? LEGAL_CONTENT[pageKey] : null;
    const card = el('div', 'card flex-col-gap');
    if (doc) { card.appendChild(el('h2', '', doc.title)); doc.sections.forEach((s) => { card.appendChild(el('h4', '', s.heading)); card.appendChild(el('p', '', s.body)); }); }
    c.appendChild(card); return;
  }
  if (pageKey === 'admin') {
    if (!state.isStaff) { showToast('للإدارة فقط', 'error'); return navigateHome(false); }
    renderAdminDashboard(c);
  }
}

// =========================================================
// لوحة المدير العام والمشرفين
// =========================================================
async function renderAdminDashboard(container) {
  const card = el('div', 'card');
  const titleRow = el('div', 'admin-title-row');
  titleRow.innerHTML = `${SVG.shield}<h2>${state.isSuperAdmin ? 'لوحة المدير العام — لقطة يمن' : 'لوحة المشرف — لقطة يمن'}</h2>`;
  card.appendChild(titleRow);

  const statsGrid = el('div', 'stats-grid');
  card.appendChild(statsGrid);
  const todayISO = new Date(new Date().setHours(0, 0, 0, 0)).toISOString();
  Promise.all([
    sb.from('profiles').select('id', { count: 'exact', head: true }),
    sb.from('ads').select('id', { count: 'exact', head: true }).eq('is_sold', false),
    sb.from('ads').select('id', { count: 'exact', head: true }).gte('created_at', todayISO),
    sb.from('reports').select('id', { count: 'exact', head: true }).eq('status', 'open')
  ]).then(([uR, aR, tR, rR]) => {
    clearEl(statsGrid);
    [
      { icon: SVG.users, num: uR.count ?? 0, label: 'إجمالي الأعضاء' },
      { icon: SVG.ads, num: aR.count ?? 0, label: 'الإعلانات النشطة' },
      { icon: SVG.clock, num: tR.count ?? 0, label: 'إعلانات اليوم' },
      { icon: SVG.flag, num: rR.count ?? 0, label: 'بلاغات مفتوحة' }
    ].forEach((st) => {
      const box = el('div', 'stat-card');
      const ic = el('div', 'stat-icon'); ic.innerHTML = st.icon;
      box.appendChild(ic); box.appendChild(el('div', 'stat-num', st.num)); box.appendChild(el('div', 'stat-label', st.label));
      statsGrid.appendChild(box);
    });
  });

  const panelBox = el('div', 'admin-panel-box hidden');
  const sections = [
    {
      title: '💰 ميزات الأرباح والدخل المباشر', cls: 'sec-profit',
      tiles: [
        { id: 'banners', label: 'البنرات', icon: SVG.image, color: 'tile-purple', show: hasPerm('banners') },
        { id: 'ticker', label: 'الشريط المتحرك', icon: SVG.ticker, color: 'tile-blue', show: hasPerm('banners') },
        { id: 'popup', label: 'إعلان منبثق', icon: SVG.window, color: 'tile-indigo', show: hasPerm('banners') },
        { id: 'coupons', label: 'الكوبونات', icon: SVG.percent, color: 'tile-pink', show: hasPerm('banners') }
      ]
    },
    {
      title: '🔥 تمييز الإعلانات والتثبيت', cls: 'sec-highlight',
      tiles: [
        { id: 'urgent', label: 'شارة عاجل', icon: SVG.flame, color: 'tile-red', show: hasPerm('pin') },
        { id: 'pin_requests', label: 'طلبات التثبيت', icon: SVG.pin, color: 'tile-gold', show: hasPerm('pin') },
        { id: 'dealers', label: 'المعارض', icon: SVG.store, color: 'tile-orange', show: hasPerm('users') },
        { id: 'analytics', label: 'التحليلات', icon: SVG.chart, color: 'tile-cyan', show: hasPerm('reports') }
      ]
    },
    {
      title: '🤝 التسويق والنمو والإحالات', cls: 'sec-marketing',
      tiles: [
        { id: 'referrals', label: 'نظام الإحالات', icon: SVG.share, color: 'tile-teal', show: hasPerm('marketing') },
        { id: 'broadcast', label: 'إشعار جماعي', icon: SVG.bell, color: 'tile-purple', show: hasPerm('marketing') },
        { id: 'wa_templates', label: 'قوالب واتساب', icon: SVG.msg, color: 'tile-green', show: hasPerm('any') },
        { id: 'recent_ctrl', label: 'شوهدت مؤخراً', icon: SVG.clock, color: 'tile-blue', show: hasPerm('settings') }
      ]
    },
    {
      title: '🛡️ الإدارة والأمان والتحكم', cls: 'sec-control',
      tiles: [
        { id: 'users', label: 'الأعضاء', icon: SVG.users, color: 'tile-green', show: hasPerm('users') },
        { id: 'pending', label: 'المراجعة', icon: SVG.clock, color: 'tile-orange', show: hasPerm('reports') },
        { id: 'reports', label: 'البلاغات', icon: SVG.flag, color: 'tile-red', show: hasPerm('reports') },
        { id: 'categories', label: 'الأقسام', icon: SVG.grid, color: 'tile-gold', show: hasPerm('banners') },
        { id: 'banned_words', label: 'الكلمات الممنوعة', emoji: '🤬', color: 'tile-rose', show: hasPerm('reports') },
        { id: 'banned_phones', label: 'حظر الأرقام', icon: SVG.ban, color: 'tile-slate', show: hasPerm('users') },
        { id: 'moderators', label: 'المشرفون', icon: SVG.shield, color: 'tile-pink', show: state.isSuperAdmin },
        { id: 'settings', label: 'الإعدادات والصيانة', icon: SVG.settings, color: 'tile-teal', show: hasPerm('settings') },
        { id: 'audit', label: 'سجل النشاط', icon: SVG.list, color: 'tile-indigo', show: state.isSuperAdmin }
      ]
    }
  ];

  const openTile = async (tileId, btnEl) => {
    card.querySelectorAll('.admin-tile').forEach((b) => b.classList.remove('active'));
    if (btnEl) btnEl.classList.add('active');
    panelBox.classList.remove('hidden');
    clearEl(panelBox);
    panelBox.scrollIntoView({ behavior: 'smooth', block: 'nearest' });

    const s = state.settings || {};

    if (tileId === 'ticker') {
      const f = el('form', 'flex-col-gap');
      f.appendChild(el('h3', '', '📢 الشريط النصي المتحرك أعلى الموقع'));
      const chk = el('input'); chk.type = 'checkbox'; chk.checked = Boolean(s.ticker_enabled);
      const l = el('label', 'checkbox-label'); l.appendChild(chk); l.appendChild(el('span', '', 'تفعيل وإظهار الشريط المتحرك للزوار (ON / OFF)'));
      const txt = el('input', 'form-control'); txt.placeholder = 'اكتب نص الإعلان المتحرك هنا...'; txt.value = s.ticker_text || '';
      const url = el('input', 'form-control'); url.placeholder = 'رابط عند الضغط (اختياري https://...)'; url.value = s.ticker_url || '';
      const btn = el('button', 'btn btn-primary', 'حفظ التغييرات'); btn.type = 'submit';
      f.appendChild(l); f.appendChild(txt); f.appendChild(url); f.appendChild(btn);
      f.onsubmit = async (e) => {
        e.preventDefault();
        await sb.from('site_settings').update({ ticker_enabled: chk.checked, ticker_text: txt.value.trim(), ticker_url: url.value.trim() }).eq('id', 1);
        await loadSiteSettings(); applyOptionalFeaturesUI(); showToast('تم حفظ إعدادات الشريط المتحرك');
      };
      panelBox.appendChild(f);
    }

    if (tileId === 'popup') {
      const f = el('form', 'flex-col-gap');
      f.appendChild(el('h3', '', '🪟 الإعلان المنبثق الترحيبي (مرة يومياً)'));
      const chk = el('input'); chk.type = 'checkbox'; chk.checked = Boolean(s.popup_enabled);
      const l = el('label', 'checkbox-label'); l.appendChild(chk); l.appendChild(el('span', '', 'تفعيل الإعلان المنبثق (ON / OFF)'));
      const ti = el('input', 'form-control'); ti.placeholder = 'عنوان النافذة'; ti.value = s.popup_title || '';
      const tx = el('textarea', 'form-control'); tx.rows = 3; tx.placeholder = 'نص الإعلان...'; tx.value = s.popup_text || '';
      const im = el('input', 'form-control'); im.placeholder = 'رابط صورة (اختياري)'; im.value = s.popup_image || '';
      const ur = el('input', 'form-control'); ur.placeholder = 'رابط التوجيه (اختياري)'; ur.value = s.popup_url || '';
      const btn = el('button', 'btn btn-primary', 'حفظ'); btn.type = 'submit';
      f.appendChild(l); f.appendChild(ti); f.appendChild(tx); f.appendChild(im); f.appendChild(ur); f.appendChild(btn);
      f.onsubmit = async (e) => {
        e.preventDefault();
        await sb.from('site_settings').update({
          popup_enabled: chk.checked, popup_title: ti.value.trim(), popup_text: tx.value.trim(),
          popup_image: im.value.trim(), popup_url: ur.value.trim()
        }).eq('id', 1);
        await loadSiteSettings(); showToast('تم حفظ الإعلان المنبثق');
      };
      panelBox.appendChild(f);
    }

    if (tileId === 'urgent') {
      const f = el('form', 'flex-col-gap');
      f.appendChild(el('h3', '', '🔥 إعدادات شارة «عاجل»'));
      const chk = el('input'); chk.type = 'checkbox'; chk.checked = Boolean(s.urgent_enabled);
      const l = el('label', 'checkbox-label'); l.appendChild(chk); l.appendChild(el('span', '', 'تفعيل شارة عاجل والإطار الأحمر (ON / OFF)'));
      const pr = el('input', 'form-control'); pr.placeholder = 'سعر الباقة'; pr.value = s.urgent_price || '500 ريال';
      const btn = el('button', 'btn btn-primary', 'حفظ'); btn.type = 'submit';
      f.appendChild(l); f.appendChild(pr); f.appendChild(btn);
      f.onsubmit = async (e) => {
        e.preventDefault();
        await sb.from('site_settings').update({ urgent_enabled: chk.checked, urgent_price: pr.value.trim() }).eq('id', 1);
        await loadSiteSettings(); showToast('تم الحفظ');
      };
      panelBox.appendChild(f);
    }

    if (tileId === 'coupons') {
      const wrap = el('div', 'flex-col-gap');
      wrap.appendChild(el('h3', '', '🎟️ كوبونات الخصم'));
      const chk = el('input'); chk.type = 'checkbox'; chk.checked = Boolean(s.coupons_enabled);
      chk.onchange = async () => { await sb.from('site_settings').update({ coupons_enabled: chk.checked }).eq('id', 1); await loadSiteSettings(); showToast('تم التحديث'); };
      const l = el('label', 'checkbox-label'); l.appendChild(chk); l.appendChild(el('span', '', 'إظهار خانة كوبون الخصم للمعلنين (ON / OFF)'));
      wrap.appendChild(l);

      const f = el('form', 'form-row-2');
      const code = el('input', 'form-control'); code.placeholder = 'الكود (مثل LUQTA50)'; code.required = true;
      const pct = el('input', 'form-control'); pct.type = 'number'; pct.placeholder = 'نسبة الخصم %'; pct.value = '20';
      const addB = el('button', 'btn btn-primary btn-sm', '+ إضافة كوبون'); addB.type = 'button';
      f.appendChild(code); f.appendChild(pct); wrap.appendChild(f); wrap.appendChild(addB);
      addB.onclick = async () => {
        if (!code.value.trim()) return;
        await sb.from('coupons').upsert({ code: code.value.trim().toUpperCase(), discount_percent: Number(pct.value) || 20, is_active: true });
        showToast('تمت إضافة الكوبون'); openTile('coupons', btnEl);
      };
      const { data: list } = await sb.from('coupons').select('*');
      (list || []).forEach((cp) => {
        const r = el('div', 'bank-card');
        r.appendChild(el('strong', '', `${cp.code} — خصم ${cp.discount_percent}%`));
        const d = el('button', 'btn btn-danger btn-sm', 'حذف');
        d.onclick = async () => { await sb.from('coupons').delete().eq('code', cp.code); openTile('coupons', btnEl); };
        r.appendChild(d); wrap.appendChild(r);
      });
      panelBox.appendChild(wrap);
    }

    if (tileId === 'pin_requests') {
      const wrap = el('div', 'flex-col-gap');
      wrap.appendChild(el('h3', '', '📌 طلبات التثبيت ورفع الإيصالات'));
      const chk = el('input'); chk.type = 'checkbox'; chk.checked = Boolean(s.pin_requests_enabled);
      chk.onchange = async () => { await sb.from('site_settings').update({ pin_requests_enabled: chk.checked }).eq('id', 1); await loadSiteSettings(); showToast('تم التحديث'); };
      const l = el('label', 'checkbox-label'); l.appendChild(chk); l.appendChild(el('span', '', 'تفعيل رفع الإيصالات من داخل الموقع (ON / OFF)'));
      wrap.appendChild(l);
      const { data: reqs } = await sb.from('pin_requests').select('*').order('created_at', { ascending: false }).limit(30);
      if (!reqs?.length) wrap.appendChild(el('p', 'status-box', 'لا توجد طلبات تثبيت حالياً.'));
      else reqs.forEach((rq) => {
        const r = el('div', 'bank-card');
        r.appendChild(el('span', '', `${rq.ad_title || rq.ad_id} (${rq.package_name}) ${rq.coupon_code ? '🎟️ ' + rq.coupon_code : ''}`));
        const bs = el('div', 'flex-row-gap');
        if (rq.receipt_url) { const a = el('a', 'btn btn-outline btn-sm', 'الإيصال'); a.href = rq.receipt_url; a.target = '_blank'; bs.appendChild(a); }
        const ok = el('button', 'btn btn-primary btn-sm', '✔ تثبيت أسبوع');
        ok.onclick = async () => {
          const until = new Date(Date.now() + 7 * 86400000).toISOString();
          await sb.from('ads').update({ is_pinned: true, pinned_until: until }).eq('id', rq.ad_id);
          await sb.from('pin_requests').update({ status: 'approved' }).eq('id', rq.id);
          showToast('تم التثبيت بنجاح'); openTile('pin_requests', btnEl);
        };
        bs.appendChild(ok); r.appendChild(bs); wrap.appendChild(r);
      });
      panelBox.appendChild(wrap);
    }

    if (tileId === 'referrals') {
      const wrap = el('div', 'flex-col-gap');
      wrap.appendChild(el('h3', '', '🤝 نظام الإحالات (دعوة الأصدقاء)'));
      const chk = el('input'); chk.type = 'checkbox'; chk.checked = Boolean(s.referrals_enabled);
      const l = el('label', 'checkbox-label'); l.appendChild(chk); l.appendChild(el('span', '', 'إظهار رابط الإحالة في حسابات الأعضاء (ON / OFF)'));
      const tgt = el('input', 'form-control'); tgt.type = 'number'; tgt.value = s.referral_target || 10;
      const rw = el('input', 'form-control'); rw.value = s.referral_reward_text || '';
      const saveB = el('button', 'btn btn-primary btn-sm', 'حفظ إعدادات الإحالات');
      saveB.onclick = async () => {
        await sb.from('site_settings').update({ referrals_enabled: chk.checked, referral_target: Number(tgt.value) || 10, referral_reward_text: rw.value.trim() }).eq('id', 1);
        await loadSiteSettings(); showToast('تم حفظ نظام الإحالات');
      };
      wrap.appendChild(l); wrap.appendChild(el('label', '', 'الهدف (عدد المسجلين الجدد):')); wrap.appendChild(tgt);
      wrap.appendChild(el('label', '', 'نص العرض والمكافأة:')); wrap.appendChild(rw); wrap.appendChild(saveB);

      wrap.appendChild(el('h4', 'mt-10', '🏆 أفضل المسوقين:'));
      const { data: top } = await sb.from('profiles').select('*').gt('referral_clicks', 0).order('referral_signups', { ascending: false }).limit(20);
      if (!top?.length) wrap.appendChild(el('p', 'hint-text', 'لا توجد إحالات مسجلة بعد.'));
      else top.forEach((u) => {
        const r = el('div', 'bank-card');
        r.appendChild(el('span', '', `${u.full_name || u.email} — 👆 ${u.referral_clicks || 0} زيارة | 👥 ${u.referral_signups || 0} مسجل`));
        const doneB = el('button', 'btn btn-gold btn-sm', '✔ تسليم المكافأة');
        doneB.onclick = async () => {
          await sb.from('profiles').update({ referral_signups: 0, referral_rewarded_count: (u.referral_rewarded_count || 0) + 1 }).eq('id', u.id);
          showToast('تم توثيق تسليم المكافأة وتصفير العدّاد'); openTile('referrals', btnEl);
        };
        r.appendChild(doneB); wrap.appendChild(r);
      });
      panelBox.appendChild(wrap);
    }

    if (tileId === 'recent_ctrl') {
      const f = el('form', 'flex-col-gap');
      f.appendChild(el('h3', '', '🕒 التحكم في زر «شوهدت مؤخراً»'));
      const chk = el('input'); chk.type = 'checkbox'; chk.checked = s.recent_enabled !== false;
      const l = el('label', 'checkbox-label'); l.appendChild(chk); l.appendChild(el('span', '', 'تفعيل ميزة شوهدت مؤخراً للجميع (ON / OFF)'));
      const row = el('div', 'form-row-2');
      const num = el('input', 'form-control'); num.type = 'number'; num.min = '1'; num.value = String(s.recent_ttl_minutes || 1440);
      const unit = el('select', 'form-control');
      unit.appendChild(el('option', '', 'بالدقائق')).value = '1';
      unit.appendChild(el('option', '', 'بالساعات')).value = '60';
      unit.appendChild(el('option', '', 'بالأيام')).value = '1440';
      row.appendChild(num); row.appendChild(unit);
      const btn = el('button', 'btn btn-primary', 'حفظ المدة'); btn.type = 'submit';
      f.appendChild(l); f.appendChild(el('label', '', 'مدة اختفاء الإعلانات المشاهدة تلقائياً:')); f.appendChild(row); f.appendChild(btn);
      f.onsubmit = async (e) => {
        e.preventDefault();
        const mins = Math.max(1, (Number(num.value) || 1) * Number(unit.value));
        await sb.from('site_settings').update({ recent_enabled: chk.checked, recent_ttl_minutes: mins }).eq('id', 1);
        await loadSiteSettings(); updateRecentButtonsUI(); showToast('تم تحديث مدة شوهدت مؤخراً');
      };
      panelBox.appendChild(f);
    }

    if (tileId === 'banned_words') {
      const wrap = el('div', 'flex-col-gap');
      wrap.appendChild(el('h3', '', '🤬 الكلمات الممنوعة (الإعلانات + الأسماء + التعليقات)'));
      const selMode = el('select', 'form-control');
      selMode.appendChild(el('option', '', 'تحويل الإعلان للمراجعة تلقائياً')).value = 'review';
      selMode.appendChild(el('option', '', 'منع النشر نهائياً')).value = 'block';
      selMode.value = s.banned_words_mode || 'review';
      selMode.onchange = async () => { await sb.from('site_settings').update({ banned_words_mode: selMode.value }).eq('id', 1); await loadSiteSettings(); showToast('تم تحديث وضع الفلتر'); };
      wrap.appendChild(selMode);

      const row = el('div', 'form-row-2');
      const inp = el('input', 'form-control'); inp.placeholder = 'أضف كلمة ممنوعة...';
      const addB = el('button', 'btn btn-danger btn-sm', '+ إضافة');
      row.appendChild(inp); row.appendChild(addB); wrap.appendChild(row);

      const tagsWrap = el('div', 'word-tags-wrap');
      const renderTags = () => {
        clearEl(tagsWrap);
        getBannedWordsList().forEach((w) => {
          const tag = el('span', 'word-tag'); tag.appendChild(el('span', '', w));
          const rm = el('button', '', '✕'); rm.type = 'button';
          rm.onclick = async () => {
            const next = getBannedWordsList().filter((x) => x !== w).join(', ');
            await sb.from('site_settings').update({ banned_words: next }).eq('id', 1);
            await loadSiteSettings(); renderTags();
          };
          tag.appendChild(rm); tagsWrap.appendChild(tag);
        });
      };
      addB.onclick = async () => {
        const w = inp.value.trim(); if (!w) return;
        const list = [...new Set([...getBannedWordsList(), w])].join(', ');
        await sb.from('site_settings').update({ banned_words: list }).eq('id', 1);
        inp.value = ''; await loadSiteSettings(); renderTags(); showToast('تمت إضافة الكلمة');
      };
      renderTags(); wrap.appendChild(tagsWrap); panelBox.appendChild(wrap);
    }

    if (tileId === 'banned_phones') {
      const wrap = el('div', 'flex-col-gap');
      wrap.appendChild(el('h3', '', '🚫 حظر أرقام الهواتف'));
      const row = el('div', 'form-row-2');
      const inp = el('input', 'form-control'); inp.placeholder = 'رقم الهاتف (777...)';
      const addB = el('button', 'btn btn-danger btn-sm', 'حظر الرقم');
      row.appendChild(inp); row.appendChild(addB); wrap.appendChild(row);
      addB.onclick = async () => {
        const p = formatYemeniPhone(inp.value); if (!p) return;
        await sb.from('banned_phones').upsert({ phone: p }); showToast('تم حظر الرقم'); openTile('banned_phones', btnEl);
      };
      const { data: bps } = await sb.from('banned_phones').select('*');
      (bps || []).forEach((b) => {
        const r = el('div', 'bank-card'); r.appendChild(el('span', '', displayPhonePretty(b.phone)));
        const d = el('button', 'btn btn-secondary btn-sm', 'فك الحظر');
        d.onclick = async () => { await sb.from('banned_phones').delete().eq('phone', b.phone); openTile('banned_phones', btnEl); };
        r.appendChild(d); wrap.appendChild(r);
      });
      panelBox.appendChild(wrap);
    }

    if (tileId === 'dealers') {
      const wrap = el('div', 'flex-col-gap');
      wrap.appendChild(el('h3', '', '🏪 دليل المعارض والمحلات'));
      const chk = el('input'); chk.type = 'checkbox'; chk.checked = Boolean(s.dealers_dir_enabled);
      chk.onchange = async () => { await sb.from('site_settings').update({ dealers_dir_enabled: chk.checked }).eq('id', 1); await loadSiteSettings(); applyOptionalFeaturesUI(); showToast('تم التحديث'); };
      const l = el('label', 'checkbox-label'); l.appendChild(chk); l.appendChild(el('span', '', 'إظهار قسم «دليل المعارض» في القائمة الجانبية (ON / OFF)'));
      wrap.appendChild(l);
      const { data: ds } = await sb.from('profiles').select('*').eq('is_dealer', true);
      if (!ds?.length) wrap.appendChild(el('p', 'hint-text', 'يمكنك ترقية أي عضو إلى معرض من مربع «الأعضاء».'));
      else ds.forEach((u) => wrap.appendChild(el('div', 'bank-card', `🏪 ${u.full_name || u.email}`)));
      panelBox.appendChild(wrap);
    }

    if (tileId === 'wa_templates') {
      const wrap = el('div', 'flex-col-gap');
      wrap.appendChild(el('h3', '', '💬 قوالب رسائل واتساب السريعة'));
      const ph = el('input', 'form-control'); ph.placeholder = 'رقم العميل (777...)';
      wrap.appendChild(ph);
      [
        { l: '📌 عرض تثبيت إعلان', t: 'مرحباً بك في لقطة يمن! لاحظنا إعلانك المميز ونقترح عليك تثبيته في الأعلى لمضاعفة المشاهدات.' },
        { l: '⏰ تذكير تجديد تثبيت', t: 'مرحباً، نود تذكيرك بأن مدة تثبيت إعلانك في لقطة يمن أوشكت على الانتهاء. هل ترغب بتجديده؟' },
        { l: '🏪 دعوة لمعرض موثق', t: 'مرحباً! ندعوك للاشتراك في باقة المعارض الموثقة في لقطة يمن (شارة معرض + 8 صور لكل إعلان).' }
      ].forEach((tpl) => {
        const b = el('button', 'btn btn-whatsapp btn-sm', tpl.l);
        b.onclick = () => {
          const p = formatYemeniPhone(ph.value);
          if (!p) return showToast('أدخل رقم العميل أولاً', 'warn');
          window.open(`https://wa.me/${p}?text=${encodeURIComponent(tpl.t)}`, '_blank');
        };
        wrap.appendChild(b);
      });
      panelBox.appendChild(wrap);
    }

    if (tileId === 'analytics') {
      const wrap = el('div', 'flex-col-gap');
      const expB = el('button', 'btn btn-secondary btn-sm', '📥 تصدير الإعلانات (CSV)');
      expB.onclick = async () => {
        const { data } = await sb.from('ads').select('id,title,category,governorate,price,currency,views,contact_clicks').limit(1000);
        downloadCSV('luqta_ads.csv', ['ID', 'العنوان', 'القسم', 'المحافظة', 'السعر', 'العملة', 'المشاهدات', 'التواصل'], (data || []).map((a) => [a.id, a.title, a.category, a.governorate, a.price, a.currency, a.views, a.contact_clicks]));
      };
      wrap.appendChild(expB);
      const { data: terms } = await sb.from('search_logs').select('*').order('search_count', { ascending: false }).limit(10);
      wrap.appendChild(el('h4', '', '🔍 أكثر الكلمات التي يبحث عنها الزوار:'));
      if (!terms?.length) wrap.appendChild(el('p', 'hint-text', 'لا توجد عمليات بحث مسجلة بعد.'));
      else terms.forEach((t) => wrap.appendChild(el('div', 'bank-card', `"${t.term}" — ${t.search_count} مرة`)));
      panelBox.appendChild(wrap);
    }

    if (tileId === 'banners') {
      const wrap = el('div', 'flex-col-gap');
      const f = el('form', 'flex-col-gap');
      const bT = el('input', 'form-control'); bT.placeholder = 'عنوان البنر'; bT.required = true;
      const bF = el('input', 'form-control'); bF.type = 'file'; bF.accept = 'image/*';
      const bL = el('input', 'form-control'); bL.placeholder = 'رابط التوجيه (اختياري)';
      const bP = el('select', 'form-control');
      bP.appendChild(el('option', '', 'الصفحة الرئيسية')).value = 'home';
      bP.appendChild(el('option', '', 'داخل صفحة الإعلان')).value = 'detail';
      const bD = el('input', 'form-control'); bD.type = 'number'; bD.placeholder = 'مدة العرض بالأيام (اختياري)';
      const addB = el('button', 'btn btn-primary btn-sm', '+ إضافة بنر'); addB.type = 'submit';
      f.appendChild(bT); f.appendChild(bF); f.appendChild(bL); f.appendChild(bP); f.appendChild(bD); f.appendChild(addB);
      f.onsubmit = async (e) => {
        e.preventDefault();
        if (!bF.files?.[0]) return showToast('اختر صورة للبنر', 'error');
        const blob = await compressToWebP(bF.files[0], 180);
        const ext = blob.type === 'image/jpeg' ? 'jpg' : 'webp';
        const path = `banners/${Date.now()}.${ext}`;
        await sb.storage.from('ad-images').upload(path, blob, { contentType: blob.type });
        const imgUrl = sb.storage.from('ad-images').getPublicUrl(path).data.publicUrl;
        const exp = bD.value ? new Date(Date.now() + Number(bD.value) * 86400000).toISOString() : null;
        await sb.from('banners').insert({ title: bT.value.trim(), image_url: imgUrl, link_url: bL.value.trim() || null, placement: bP.value, expires_at: exp, is_active: true });
        await loadBanners(); showToast('تمت إضافة البنر'); openTile('banners', btnEl);
      };
      wrap.appendChild(f);
      const { data: bs } = await sb.from('banners').select('*');
      (bs || []).forEach((b) => {
        const r = el('div', 'bank-card');
        r.appendChild(el('span', '', `${b.title} (${b.placement === 'detail' ? 'داخل إعلان' : 'الرئيسية'}) • 👆 ${b.clicks || 0}`));
        const d = el('button', 'btn btn-danger btn-sm', 'حذف');
        d.onclick = async () => { await sb.from('banners').delete().eq('id', b.id); await loadBanners(); openTile('banners', btnEl); };
        r.appendChild(d); wrap.appendChild(r);
      });
      panelBox.appendChild(wrap);
    }

    if (tileId === 'broadcast') {
      const f = el('form', 'flex-col-gap');
      const txt = el('textarea', 'form-control'); txt.rows = 3; txt.required = true; txt.placeholder = 'نص الإشعار الجماعي...';
      const b = el('button', 'btn btn-gold', 'إرسال لجميع الأعضاء'); b.type = 'submit';
      f.appendChild(txt); f.appendChild(b);
      f.onsubmit = async (e) => {
        e.preventDefault();
        const { data, error } = await sb.rpc('broadcast_notification', { p_message: txt.value.trim() });
        if (error) showToast(error.message, 'error');
        else { txt.value = ''; showToast(`تم الإرسال إلى ${data ?? ''} عضو`); }
      };
      panelBox.appendChild(f);
    }

    if (tileId === 'users') {
      const { data: users } = await sb.from('profiles').select('*').limit(50);
      const wrap = el('div', 'flex-col-gap');
      (users || []).forEach((u) => {
        const r = el('div', 'bank-card');
        const info = el('div');
        info.appendChild(el('strong', '', `${u.full_name || 'مستخدم'} ${u.is_verified ? '✔' : ''} ${u.is_dealer ? '🏪' : ''}`));
        if (u.admin_note) info.appendChild(el('div', 'hint-text', `📝 ${u.admin_note}`));
        r.appendChild(info);
        const bs = el('div', 'flex-row-gap');
        const vB = el('button', 'btn btn-primary btn-sm', u.is_verified ? 'إلغاء توثيق' : 'توثيق');
        vB.onclick = async () => { await sb.from('profiles').update({ is_verified: !u.is_verified }).eq('id', u.id); openTile('users', btnEl); };
        const dB = el('button', 'btn btn-gold btn-sm', u.is_dealer ? 'إلغاء معرض' : '🏪 معرض');
        dB.onclick = async () => { await sb.from('profiles').update({ is_dealer: !u.is_dealer, dealer_max_images: 8 }).eq('id', u.id); openTile('users', btnEl); };
        const nB = el('button', 'btn btn-outline btn-sm', '📝 ملاحظة');
        nB.onclick = async () => {
          const note = window.prompt('ملاحظة سرية على العضو:', u.admin_note || '');
          if (note !== null) { await sb.from('profiles').update({ admin_note: note.trim() }).eq('id', u.id); openTile('users', btnEl); }
        };
        bs.appendChild(vB); bs.appendChild(dB); bs.appendChild(nB);
        r.appendChild(bs); wrap.appendChild(r);
      });
      panelBox.appendChild(wrap);
    }

    if (tileId === 'pending') {
      const { data } = await sb.from('ads').select('*').eq('status', 'pending');
      if (!data?.length) panelBox.appendChild(el('p', 'status-box', 'لا توجد إعلانات بانتظار المراجعة.'));
      else data.forEach((ad) => {
        const r = el('div', 'bank-card mb-10'); r.appendChild(el('span', '', ad.title));
        const ok = el('button', 'btn btn-primary btn-sm', '✔ موافقة');
        ok.onclick = async () => { await sb.from('ads').update({ status: 'approved' }).eq('id', ad.id); openTile('pending', btnEl); };
        r.appendChild(ok); panelBox.appendChild(r);
      });
    }
    if (tileId === 'reports') {
      const { data } = await sb.from('reports').select('*').order('status', { ascending: true });
      if (!data?.length) panelBox.appendChild(el('p', 'status-box', 'لا توجد بلاغات.'));
      else data.forEach((rep) => {
        const r = el('div', 'bank-card mb-10'); r.appendChild(el('span', '', `${rep.reason} (${rep.status})`));
        if (rep.status === 'open') {
          const cB = el('button', 'btn btn-primary btn-sm', 'إغلاق');
          cB.onclick = async () => { await sb.from('reports').update({ status: 'resolved' }).eq('id', rep.id); openTile('reports', btnEl); };
          r.appendChild(cB);
        }
        panelBox.appendChild(r);
      });
    }
    if (tileId === 'categories') {
      state.categories.forEach((cat) => {
        const r = el('div', 'bank-card mb-10');
        r.appendChild(el('span', '', `${cat.name} (${cat.allow_posting === false ? 'النشر متوقف' : 'مفتوح'})`));
        const bs = el('div', 'flex-row-gap');
        const pB = el('button', 'btn btn-outline btn-sm', cat.allow_posting === false ? 'فتح النشر' : 'إيقاف النشر');
        pB.onclick = async () => { await sb.from('categories').update({ allow_posting: cat.allow_posting === false }).eq('slug', cat.slug); await loadCategories(); openTile('categories', btnEl); };
        const vB = el('button', 'btn btn-secondary btn-sm', cat.is_visible ? 'إخفاء' : 'إظهار');
        vB.onclick = async () => { await sb.from('categories').update({ is_visible: !cat.is_visible }).eq('slug', cat.slug); await loadCategories(); openTile('categories', btnEl); };
        bs.appendChild(pB); bs.appendChild(vB); r.appendChild(bs); panelBox.appendChild(r);
      });
    }
    if (tileId === 'settings') {
      const f = el('form', 'flex-col-gap');
      const chkM = el('input'); chkM.type = 'checkbox'; chkM.checked = Boolean(s.maintenance_mode);
      const lM = el('label', 'checkbox-label'); lM.appendChild(chkM); lM.appendChild(el('span', '', '🛠️ تفعيل وضع الصيانة (إغلاق الموقع للزوار)'));
      const msgM = el('input', 'form-control'); msgM.placeholder = 'رسالة الصيانة'; msgM.value = s.maintenance_message || '';
      const retM = el('input', 'form-control'); retM.type = 'datetime-local';
      const chkA = el('input'); chkA.type = 'checkbox'; chkA.checked = Boolean(s.require_ad_approval);
      const lA = el('label', 'checkbox-label'); lA.appendChild(chkA); lA.appendChild(el('span', '', '⏳ مراجعة الإعلانات قبل النشر'));
      const wa = el('input', 'form-control'); wa.placeholder = 'واتساب الإدارة'; wa.value = s.admin_whatsapp || '';
      const btn = el('button', 'btn btn-primary', 'حفظ الإعدادات'); btn.type = 'submit';
      f.appendChild(lM); f.appendChild(msgM); f.appendChild(el('label', '', 'وقت العودة المتوقع (عدّاد تنازلي اختياري):')); f.appendChild(retM); f.appendChild(lA); f.appendChild(wa); f.appendChild(btn);
      f.onsubmit = async (e) => {
        e.preventDefault();
        await sb.from('site_settings').update({
          maintenance_mode: chkM.checked, maintenance_message: msgM.value.trim(),
          maintenance_return_at: retM.value ? new Date(retM.value).toISOString() : null,
          require_ad_approval: chkA.checked, admin_whatsapp: wa.value.trim()
        }).eq('id', 1);
        await loadSiteSettings(); applyMaintenanceMode(); showToast('تم حفظ الإعدادات');
      };
      panelBox.appendChild(f);
    }
    if (tileId === 'moderators' && state.isSuperAdmin) {
      const f = el('form', 'flex-col-gap mb-10');
      const em = el('input', 'form-control'); em.type = 'email'; em.required = true; em.placeholder = 'بريد Google للمشرف';
      const mk = (lbl, def = false) => { const l = el('label', 'checkbox-label'); const c = el('input'); c.type = 'checkbox'; c.checked = def; l.appendChild(c); l.appendChild(el('span', '', lbl)); f.appendChild(l); return c; };
      f.appendChild(em);
      const pRep = mk('🚩 المراجعة والبلاغات والكلمات الممنوعة', true);
      const pPin = mk('📌 التثبيت وشارة عاجل وطلبات التثبيت');
      const pUsr = mk('👥 الأعضاء والمعارض وحظر الأرقام');
      const pBan = mk('🖼️ البنرات والشريط والمنبثق والكوبونات والأقسام');
      const pMkt = mk('🤝 التسويق (الإشعار الجماعي ونظام الإحالات)');
      const pSet = mk('⚙️ الإعدادات وشوهدت مؤخراً');
      const pMnt = mk('🛠️ دخول الموقع ومراجعته أثناء وضع الصيانة');
      const b = el('button', 'btn btn-primary btn-sm', 'حفظ صلاحيات المشرف'); b.type = 'submit'; f.appendChild(b);
      f.onsubmit = async (e) => {
        e.preventDefault();
        await sb.from('moderators').upsert({
          email: em.value.trim().toLowerCase(), can_reports: pRep.checked, can_pin: pPin.checked,
          can_users: pUsr.checked, can_banners: pBan.checked, can_marketing: pMkt.checked,
          can_settings: pSet.checked, can_access_maintenance: pMnt.checked
        });
        showToast('تم حفظ المشرف'); openTile('moderators', btnEl);
      };
      panelBox.appendChild(f);
      const { data: mods } = await sb.from('moderators').select('*');
      (mods || []).forEach((m) => {
        const r = el('div', 'bank-card mb-10');
        r.appendChild(el('span', '', `${m.email} ${m.can_access_maintenance ? '(يدخل أثناء الصيانة)' : ''}`));
        const d = el('button', 'btn btn-danger btn-sm', 'سحب');
        d.onclick = async () => { await sb.from('moderators').delete().eq('email', m.email); openTile('moderators', btnEl); };
        r.appendChild(d); panelBox.appendChild(r);
      });
    }
    if (tileId === 'audit' && state.isSuperAdmin) {
      const { data: logs } = await sb.from('audit_logs').select('*').order('created_at', { ascending: false }).limit(40);
      (logs || []).forEach((l) => panelBox.appendChild(el('div', 'comment-item', `${l.action} — ${l.actor_name} (${timeAgo(l.created_at)})`)));
    }
  };

  sections.forEach((sec) => {
    const visibleTiles = sec.tiles.filter((t) => t.show);
    if (!visibleTiles.length) return;
    card.appendChild(el('div', `admin-section-bar ${sec.cls}`, sec.title));
    const grid = el('div', 'admin-tiles-grid');
    visibleTiles.forEach((t) => {
      const b = el('button', `admin-tile ${t.color}`);
      b.type = 'button';
      b.innerHTML = `${t.emoji ? `<span class="tile-emoji">${t.emoji}</span>` : t.icon}<span>${t.label}</span>`;
      b.onclick = () => openTile(t.id, b);
      grid.appendChild(b);
    });
    card.appendChild(grid);
  });

  card.appendChild(panelBox);

  if (state.isSuperAdmin) {
    card.appendChild(el('div', 'admin-section-bar sec-danger', '🚨 منطقة التصفير والانطلاق من الصفر'));
    const resetBtn = el('button', 'admin-reset-btn', '⚠️ إعادة تعيين وتصفير الموقع بالكامل');
    resetBtn.type = 'button';
    resetBtn.onclick = () => openResetSiteModal();
    card.appendChild(resetBtn);
  }
  container.appendChild(card);
}

// التصفير النهائي: يحذف الصور والفيديوهات والإيصالات من Storage أولاً ثم يصفر الجداول
function openResetSiteModal() {
  openModal('⚠️ تحذير خطير: تصفير الموقع بالكامل', () => {
    const box = el('div', 'flex-col-gap');
    box.appendChild(el('p', '', 'سيتم مسح جميع الإعلانات، الصور، الفيديوهات، التعليقات، البلاغات، الإشعارات، وطلبات التثبيت نهائياً ليعود الموقع نظيفاً من الصفر (مع الإبقاء على الأقسام والإعدادات وحسابك).'));
    const cdText = el('strong', 'text-center', '⏳ يرجى الانتظار 120 ثانية قبل تفعيل زر التصفير...');
    box.appendChild(cdText);
    const inp = el('input', 'form-control'); inp.placeholder = 'اكتب كلمة: تصفير';
    const execBtn = el('button', 'btn btn-danger btn-block', 'تنفيذ التصفير النهائي (مغلق)');
    execBtn.disabled = true;
    box.appendChild(inp); box.appendChild(execBtn);

    let left = 120;
    const timer = setInterval(() => {
      left--;
      if (left <= 0) {
        clearInterval(timer);
        cdText.textContent = '✅ انتهى وقت الانتظار. اكتب "تصفير" واضغط للتنفيذ.';
        execBtn.disabled = false; execBtn.textContent = '🗑 تنفيذ التصفير النهائي الآن';
      } else {
        cdText.textContent = `⏳ يرجى الانتظار ${left} ثانية قبل تفعيل الزر...`;
      }
    }, 1000);

    execBtn.onclick = async () => {
      if (inp.value.trim() !== 'تصفير') return showToast('اكتب كلمة "تصفير" للتأكيد', 'error');
      execBtn.disabled = true;
      execBtn.textContent = 'جاري مسح الصور والملفات...';
      try {
        const paths = [];
        const ext = (u) => { const i = u ? u.indexOf('/ad-images/') : -1; return i !== -1 ? decodeURIComponent(u.slice(i + 11)) : null; };

        const [{ data: allAds }, { data: allReqs }] = await Promise.all([
          sb.from('ads').select('images,video_url'),
          sb.from('pin_requests').select('receipt_url')
        ]);
        (allAds || []).forEach((a) => {
          if (Array.isArray(a.images)) a.images.forEach((u) => { const p = ext(u); if (p) paths.push(p); });
          if (a.video_url) { const vp = ext(a.video_url); if (vp) paths.push(vp); }
        });
        (allReqs || []).forEach((r) => { const rp = ext(r.receipt_url); if (rp) paths.push(rp); });

        for (let i = 0; i < paths.length; i += 100) {
          await sb.storage.from('ad-images').remove(paths.slice(i, i + 100));
        }

        execBtn.textContent = 'جاري تصفير قاعدة البيانات...';
        const { error } = await sb.rpc('admin_reset_site');
        if (error) throw error;

        localStorage.removeItem('luqta_recent');
        closeModal();
        showToast(`تم تصفير الموقع ومسح ${paths.length} ملف بنجاح!`);
        navigateHome(true);
      } catch (err) {
        showToast(err?.message || 'حدث خطأ أثناء التصفير', 'error');
        execBtn.disabled = false;
        execBtn.textContent = '🗑 تنفيذ التصفير النهائي الآن';
      }
    };
    return box;
  });
}

// =========================================================
// التنقل وإدارة الأحداث
// =========================================================
function switchView(id) {
  ['homeView', 'adDetailView', 'sellerView', 'subPageView'].forEach((v) => document.getElementById(v).classList.toggle('hidden', v !== id));
  window.scrollTo({ top: 0, behavior: 'smooth' });
}
function navigateHome(reload = false) {
  document.title = 'لقطة يمن - حراج وإعلانات اليمن المبوبة';
  if (window.location.pathname !== '/') window.history.pushState({}, '', '/');
  switchView('homeView');
  updateRecentButtonsUI();
  if (reload || !state.ads.length) fetchAds(true);
}
async function handleInitialRoute() {
  const m = window.location.pathname.match(/^\/ad\/([^/]+)\/?$/);
  if (m) return openAdDetail(decodeURIComponent(m[1]), false);
  const q = new URLSearchParams(window.location.search).get('q');
  if (q) { state.filters.q = q; document.getElementById('searchInput').value = q; }
  switchView('homeView');
  await fetchAds(true);
}
function openModal(title, builder) {
  document.getElementById('modalTitle').textContent = title;
  const b = document.getElementById('modalBody'); clearEl(b); b.appendChild(builder());
  document.getElementById('modalOverlay').classList.remove('hidden');
}
function closeModal() { document.getElementById('modalOverlay').classList.add('hidden'); }
function updateActiveFiltersBadge() {
  const f = state.filters;
  let c = ['category', 'ad_type', 'governorate', 'district', 'currency', 'condition', 'price_min', 'price_max'].filter((k) => f[k] !== '').length + (f.hide_sold ? 1 : 0);
  const b = document.getElementById('activeFiltersBadge'); b.textContent = String(c); b.classList.toggle('hidden', c === 0);
}

function bindGlobalEvents() {
  document.getElementById('themeToggleBtn').onclick = toggleTheme;
  document.getElementById('googleLoginBtn').onclick = () => openLoginPromptModal();
  document.getElementById('logoutBtn').onclick = logoutUser;
  const openNewBtn = document.getElementById('openNewAdBtn');
  if (openNewBtn) openNewBtn.onclick = openNewAdModal;
  document.getElementById('closeModalBtn').onclick = closeModal;
  document.getElementById('loadMoreBtn').onclick = () => fetchAds(false);
  document.getElementById('brandHomeLink').onclick = (e) => { e.preventDefault(); selectCategory(''); };

  const closePopup = document.getElementById('closePopupAdBtn');
  if (closePopup) closePopup.onclick = () => document.getElementById('popupAdOverlay').classList.add('hidden');

  const sortRecent = document.getElementById('sortRecentBtn');
  if (sortRecent) sortRecent.onclick = openRecentlyViewedModal;
  const drawerRecent = document.getElementById('drawerRecentBtn');
  if (drawerRecent) drawerRecent.onclick = () => {
    document.getElementById('sideDrawer').classList.add('hidden');
    document.getElementById('sideDrawerBackdrop').classList.add('hidden');
    openRecentlyViewedModal();
  };

  const myGovBtn = document.getElementById('myGovBtn');
  if (myGovBtn) myGovBtn.onclick = () => openModal('اختر محافظتك الافتراضية', () => {
    const box = el('div', 'flex-col-gap');
    const sel = el('select', 'form-control'); populateGovernorates(sel, 'كل المحافظات');
    sel.value = localStorage.getItem('luqta_my_gov') || '';
    const btn = el('button', 'btn btn-primary btn-block', 'حفظ وتطبيق');
    btn.onclick = () => {
      if (sel.value) { localStorage.setItem('luqta_my_gov', sel.value); myGovBtn.textContent = `📍 ${sel.value}`; }
      else { localStorage.removeItem('luqta_my_gov'); myGovBtn.textContent = '📍 محافظتي'; }
      state.filters.governorate = sel.value; state.filters.district = '';
      document.getElementById('filterGovernorate').value = sel.value;
      populateDistricts(sel.value, document.getElementById('filterDistrict'), 'كل المديريات', false);
      updateActiveFiltersBadge(); closeModal(); fetchAds(true);
    };
    box.appendChild(sel); box.appendChild(btn); return box;
  });

  const notifBtn = document.getElementById('notifBtn');
  const notifDropdown = document.getElementById('notifDropdown');
  if (notifBtn && notifDropdown) {
    notifBtn.onclick = (e) => { e.stopPropagation(); notifDropdown.classList.toggle('hidden'); document.getElementById('userDropdown').classList.add('hidden'); };
    notifDropdown.onclick = (e) => e.stopPropagation();
  }
  const markAll = document.getElementById('markAllReadBtn');
  if (markAll) markAll.onclick = async (e) => {
    e.stopPropagation(); if (!state.user) return;
    await sb.from('notifications').update({ is_read: true }).eq('user_id', state.user.id).eq('is_read', false);
    state.notifications.forEach((n) => (n.is_read = true)); renderNotificationsUI();
  };

  const userBtn = document.getElementById('userMenuBtn');
  const userDrop = document.getElementById('userDropdown');
  userBtn.onclick = (e) => { e.stopPropagation(); userDrop.classList.toggle('hidden'); notifDropdown?.classList.add('hidden'); };
  document.addEventListener('click', () => { userDrop.classList.add('hidden'); notifDropdown?.classList.add('hidden'); });
  userDrop.querySelectorAll('[data-nav]').forEach((b) => b.onclick = () => { userDrop.classList.add('hidden'); openSubPage(b.dataset.nav); });

  document.getElementById('toggleFiltersBtn').onclick = () => document.getElementById('filtersBox').classList.toggle('hidden');
  let st = null;
  document.getElementById('searchInput').oninput = (e) => { clearTimeout(st); st = setTimeout(() => { state.filters.q = e.target.value; fetchAds(true); }, 350); };

  const fg = document.getElementById('filterGovernorate'), fd = document.getElementById('filterDistrict');
  fg.onchange = () => { state.filters.governorate = fg.value; state.filters.district = ''; populateDistricts(fg.value, fd, 'كل المديريات', false); updateActiveFiltersBadge(); fetchAds(true); };
  fd.onchange = () => { state.filters.district = fd.value; updateActiveFiltersBadge(); fetchAds(true); };
  document.getElementById('filterCategory').onchange = (e) => { state.filters.category = e.target.value; renderCategoriesUI(); updateActiveFiltersBadge(); fetchAds(true); };
  document.getElementById('filterAdType').onchange = (e) => { state.filters.ad_type = e.target.value; updateActiveFiltersBadge(); fetchAds(true); };
  document.getElementById('filterCurrency').onchange = (e) => { state.filters.currency = e.target.value; updateActiveFiltersBadge(); fetchAds(true); };
  document.getElementById('filterCondition').onchange = (e) => { state.filters.condition = e.target.value; updateActiveFiltersBadge(); fetchAds(true); };
  document.getElementById('filterHideSold').onchange = (e) => { state.filters.hide_sold = e.target.checked; updateActiveFiltersBadge(); fetchAds(true); };

  document.getElementById('resetFiltersBtn').onclick = () => {
    state.filters = { q: '', category: '', ad_type: '', governorate: '', district: '', currency: '', condition: '', price_min: '', price_max: '', hide_sold: false, sort: 'newest' };
    ['searchInput', 'filterCategory', 'filterAdType', 'filterGovernorate', 'filterCurrency', 'filterCondition', 'filterPriceMin', 'filterPriceMax'].forEach((id) => (document.getElementById(id).value = ''));
    populateDistricts('', fd, 'كل المديريات', false);
    document.getElementById('filterHideSold').checked = false;
    renderCategoriesUI(); updateActiveFiltersBadge(); fetchAds(true);
  };

  document.querySelectorAll('.sort-btn[data-sort]').forEach((b) => b.onclick = () => {
    state.filters.sort = b.dataset.sort;
    document.querySelectorAll('.sort-btn[data-sort]').forEach((x) => x.classList.remove('active'));
    b.classList.add('active'); fetchAds(true);
  });

  window.addEventListener('popstate', () => handleInitialRoute());
}

(function initDrawerAndBottomNav() {
  const dr = document.getElementById('sideDrawer'), bd = document.getElementById('sideDrawerBackdrop');
  const open = () => { dr.classList.remove('hidden'); bd.classList.remove('hidden'); };
  const close = () => { dr.classList.add('hidden'); bd.classList.add('hidden'); };
  document.getElementById('openDrawerBtn').onclick = open;
  document.getElementById('closeDrawerBtn').onclick = close;
  bd.onclick = close;
  document.getElementById('drawerHomeBtn').onclick = () => { close(); selectCategory(''); };
  dr.querySelectorAll('[data-page]').forEach((b) => b.onclick = () => { close(); openSubPage(b.dataset.page); });

  const grid = document.getElementById('adsGrid'), vg = document.getElementById('viewGridBtn'), vl = document.getElementById('viewListBtn');
  const applyMode = (m) => { grid.classList.toggle('list-view', m === 'list'); vg.classList.toggle('active', m !== 'list'); vl.classList.toggle('active', m === 'list'); localStorage.setItem('luqta_view_mode', m); };
  applyMode(localStorage.getItem('luqta_view_mode') || 'grid');
  vg.onclick = () => applyMode('grid'); vl.onclick = () => applyMode('list');

  document.getElementById('bottomHomeBtn').onclick = () => navigateHome(false);
  document.getElementById('bottomFavBtn').onclick = () => openSubPage('favorites');
  document.getElementById('bottomAddBtn').onclick = openNewAdModal;
  document.getElementById('bottomMyAdsBtn').onclick = () => openSubPage('my-ads');
  document.getElementById('bottomAccountBtn').onclick = () => state.user ? openSubPage('account') : openLoginPromptModal();
})();
