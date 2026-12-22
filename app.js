/* =========================================================
   لقطة يمن - المحرك الشامل النهائي (app.js)
   شبكة الأقسام + رفع أيقونات الأقسام + تعديل الأسماء + الإشعارات
   + الصيانة + المشرفين + طلب التثبيت السريع + نسخ الرقم + العودة للأعلى
   ========================================================= */

const SUPABASE_URL = 'https://zyhzliinjkpndtkggzye.supabase.co';
const SUPABASE_ANON_KEY = 'sb_publishable_9QckH-I84u-VA4aqzS8-mw_O8tpS2Z3';
const ADMIN_EMAIL = 'syzr77982748@gmail.com';
const SITE_URL = 'https://luqta-yemen.pages.dev';
const PAGE_SIZE = 16;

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
  cars: '🚗',
  vehicles: '🚗',
  real_estate: '🏠',
  realestate: '🏠',
  phones: '📱',
  electronics: '💻',
  solar: '☀️',
  furniture: '🛋️',
  jobs: '💼',
  services: '🛠️',
  animals: '🐑',
  clothes: '👕',
  other: '📦'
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
  while (node && node.firstChild) {
    node.removeChild(node.firstChild);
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
  const diff = Date.now() - new Date(createdAt).getTime();
  return diff < 48 * 60 * 60 * 1000;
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
  if (cat && cat.icon && cat.icon.trim() && cat.icon.trim() !== '📦') {
    return cat.icon.trim();
  }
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

// =========================================================
// التهيئة والمصادقة (Google Auth + الصيانة + الإشعارات)
// =========================================================
document.addEventListener('DOMContentLoaded', async () => {
  initTheme();
  initPWA();
  initScrollTopButton();
  registerSW();
  bindGlobalEvents();
  populateGovernorates(document.getElementById('filterGovernorate'), 'كل المحافظات (22)');

  await Promise.all([
    loadCategories(),
    loadBanners(),
    loadSiteSettings(),
    syncAuthSession()
  ]);

  applyMaintenanceMode();

  sb.auth.onAuthStateChange(async (_event, session) => {
    state.user = session ? session.user : null;
    await loadUserProfileAndFavorites();
    updateAuthUI();
    applyMaintenanceMode();
  });

  await handleInitialRoute();
});

function initScrollTopButton() {
  const btn = el('button', 'scroll-top-btn hidden', '⬆️');
  btn.type = 'button';
  btn.title = 'العودة للأعلى';
  btn.setAttribute('aria-label', 'العودة للأعلى');
  btn.onclick = () => window.scrollTo({ top: 0, behavior: 'smooth' });
  document.body.appendChild(btn);

  window.addEventListener('scroll', () => {
    if (window.scrollY > 360) btn.classList.remove('hidden');
    else btn.classList.add('hidden');
  }, { passive: true });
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
        const box = el('div');
        box.appendChild(el('p', '', '1. اضغط على أيقونة المشاركة (المربع الذي يخرج منه سهم) في أسفل متصفح Safari.'));
        box.appendChild(el('p', '', '2. مرر للأسفل واختر "إضافة إلى الصفحة الرئيسية" (Add to Home Screen).'));
        box.appendChild(el('p', '', '3. اضغط "إضافة" في الأعلى ليظهر التطبيق على شاشتك.'));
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
    if (state.isStaff) {
      overlay.classList.add('hidden');
      adminBar.classList.remove('hidden');
    } else {
      overlay.classList.remove('hidden');
      adminBar.classList.add('hidden');
    }
  } else {
    overlay.classList.add('hidden');
    adminBar.classList.add('hidden');
  }
}

async function syncAuthSession() {
  const { data } = await sb.auth.getSession();
  state.user = data && data.session ? data.session.user : null;
  await loadUserProfileAndFavorites();
  updateAuthUI();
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
    const { data: banned } = await sb
      .from('banned_emails')
      .select('email, reason')
      .eq('email', userEmail)
      .maybeSingle();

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

  let { data: prof } = await sb
    .from('profiles')
    .select('*')
    .eq('id', state.user.id)
    .maybeSingle();

  if (!prof) {
    const { data: inserted } = await sb
      .from('profiles')
      .upsert({
        id: state.user.id,
        full_name: defaultName,
        email: userEmail,
        nickname_set: false
      })
      .select()
      .maybeSingle();
    prof = inserted;
  } else if (!prof.email && userEmail) {
    await sb.from('profiles').update({ email: userEmail }).eq('id', state.user.id);
    prof.email = userEmail;
  }

  state.profile = prof || {
    id: state.user.id,
    full_name: defaultName,
    email: userEmail,
    nickname_set: false,
    is_admin: false,
    is_verified: false
  };

  state.isSuperAdmin = userEmail === ADMIN_EMAIL.toLowerCase();
  state.modPerms = null;

  if (!state.isSuperAdmin && userEmail) {
    const { data: modRow } = await sb
      .from('moderators')
      .select('*')
      .eq('email', userEmail)
      .maybeSingle();
    if (modRow) state.modPerms = modRow;
  }

  state.isStaff = state.isSuperAdmin || Boolean(state.modPerms);

  const [{ data: favs }] = await Promise.all([
    sb.from('favorites').select('ad_id').eq('user_id', state.user.id),
    loadNotifications()
  ]);

  state.favorites = new Set((favs || []).map((f) => f.ad_id));

  if (!state.profile.nickname_set) {
    openNicknameModal(true);
  }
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
  if (state.notifications.length === 0) {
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

  if (drawerAdminBtn) {
    drawerAdminBtn.classList.toggle('hidden', !state.isStaff);
  }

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
    const box = el('div');
    box.style.display = 'flex';
    box.style.flexDirection = 'column';
    box.style.gap = '14px';
    box.style.textAlign = 'center';
    box.style.padding = '8px 0';

    box.appendChild(el('p', '', reasonText));

    const gBtn = el('button', 'google-login-big-btn');
    gBtn.type = 'button';
    gBtn.innerHTML =
      '<svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true"><path fill="#EA4335" d="M12 5c1.6 0 3 .6 4.1 1.7l3.1-3.1C17.3 1.8 14.8 1 12 1 7.4 1 3.5 3.6 1.6 7.4l3.7 2.8C6.2 7.2 8.9 5 12 5z"/><path fill="#4285F4" d="M23.5 12.3c0-.8-.1-1.7-.2-2.5H12v4.8h6.5c-.3 1.5-1.1 2.8-2.4 3.6l3.7 2.9c2.2-2 3.7-5 3.7-8.8z"/><path fill="#FBBC05" d="M5.3 14.8c-.2-.8-.4-1.6-.4-2.5s.2-1.7.4-2.5L1.6 7C.6 9 0 11.2 0 13.5s.6 4.5 1.6 6.5l3.7-2.8z"/><path fill="#34A853" d="M12 24c3.2 0 6-1.1 8-3l-3.7-2.9c-1.1.7-2.5 1.2-4.3 1.2-3.1 0-5.8-2.1-6.7-5l-3.7 2.8C3.5 20.9 7.4 24 12 24z"/></svg><span>تسجيل الدخول عبر Google</span>';
    gBtn.onclick = () => {
      closeModal();
      loginWithGoogle();
    };
    box.appendChild(gBtn);
    return box;
  });
}

function openNicknameModal(isFirstTime = false) {
  openModal('اختر اسمك المستعار في الموقع', () => {
    const form = el('form');
    const g = el('div', 'form-group');
    g.appendChild(el('label', '', 'الاسم المستعار الذي ستستخدمه في «لقطة يمن» *'));
    const inp = el('input', 'form-control');
    inp.required = true;
    inp.minLength = 2;
    inp.maxLength = 30;
    inp.placeholder = 'مثال: أبو محمد / متجر الأمل';
    inp.value = isFirstTime ? '' : (state.profile?.full_name || '');
    g.appendChild(inp);
    form.appendChild(g);

    const btn = el('button', 'btn btn-primary btn-block', 'تم');
    btn.type = 'submit';
    form.appendChild(btn);

    form.onsubmit = async (e) => {
      e.preventDefault();
      const nick = inp.value.trim();
      if (nick.length < 2) {
        showToast('اكتب اسماً مستعاراً لا يقل عن حرفين', 'error');
        return;
      }
      btn.disabled = true;
      const { error } = await sb
        .from('profiles')
        .update({ full_name: nick, nickname_set: true })
        .eq('id', state.user.id);
      btn.disabled = false;

      if (error) {
        showToast('تعذر حفظ الاسم المستعار', 'error');
      } else {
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
    options: {
      redirectTo: window.location.origin
    }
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
// الأقسام (شبكة 4×2 بصور الأيقونات المخصصة + نافذة المزيد)
// =========================================================
async function loadCategories() {
  const { data } = await sb
    .from('categories')
    .select('*')
    .order('sort_order', { ascending: true });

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
  allCard.dataset.slug = '';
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
    card.dataset.slug = cat.slug;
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
      card.onclick = () => {
        closeModal();
        selectCategory(cat.slug);
      };
      grid.appendChild(card);
    });
    return grid;
  });
}

async function loadBanners() {
  const { data } = await sb
    .from('banners')
    .select('*')
    .eq('is_active', true)
    .order('sort_order', { ascending: true });
  state.banners = data || [];
}

async function loadSiteSettings() {
  const { data } = await sb
    .from('site_settings')
    .select('*')
    .eq('id', 1)
    .maybeSingle();

  state.settings = data || {
    admin_whatsapp: '967770000000',
    recipient_name: 'إدارة لقطة يمن',
    kuraimi_account: '',
    qutaibi_account: '',
    e_wallets: '',
    pin_price: '2000 ريال',
    banner_price: '5000 ريال',
    seasonal_banner: '',
    maintenance_mode: false,
    maintenance_message: 'الموقع متوقف مؤقتاً لأعمال الصيانة والتحديث، سنعود خلال دقائق.',
    require_ad_approval: false,
    max_ad_images: 4,
    allow_ad_video: false,
    max_video_mb: 15
  };

  const bannerDiv = document.getElementById('seasonalBanner');
  if (state.settings.seasonal_banner && state.settings.seasonal_banner.trim()) {
    bannerDiv.textContent = state.settings.seasonal_banner;
    bannerDiv.classList.remove('hidden');
  } else {
    bannerDiv.classList.add('hidden');
  }
}

// =========================================================
// القوائم المتتابعة للمحافظات الـ 22 والمديريات
// =========================================================
function populateGovernorates(selectEl, defaultLabel = 'اختر المحافظة') {
  if (!selectEl || typeof YEMEN_LOCATIONS === 'undefined') return;
  clearEl(selectEl);
  const def = el('option', '', defaultLabel);
  def.value = '';
  selectEl.appendChild(def);

  Object.keys(YEMEN_LOCATIONS).forEach((gov) => {
    const opt = el('option', '', gov);
    opt.value = gov;
    selectEl.appendChild(opt);
  });
}

function populateDistricts(govName, selectEl, defaultLabel = 'اختر المديرية', includeOther = false) {
  if (!selectEl) return;
  clearEl(selectEl);
  const def = el('option', '', defaultLabel);
  def.value = '';
  selectEl.appendChild(def);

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
// جلب وعرض الإعلانات
// =========================================================
async function fetchAds(reset = true) {
  if (state.loadingAds) return;
  state.loadingAds = true;

  const statusBox = document.getElementById('adsStatusMsg');
  const grid = document.getElementById('adsGrid');
  const loadMoreBtn = document.getElementById('loadMoreBtn');

  if (reset) {
    state.offset = 0;
    state.ads = [];
    clearEl(grid);
    statusBox.textContent = 'جاري تحميل الإعلانات...';
    statusBox.classList.remove('hidden');
    loadMoreBtn.classList.add('hidden');
  } else {
    loadMoreBtn.disabled = true;
    loadMoreBtn.textContent = 'جاري التحميل...';
  }

  let query = sb
    .from('ads')
    .select('*')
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
    statusBox.textContent = 'حدث خطأ أثناء تحميل الإعلانات. حاول تحديث الصفحة.';
    statusBox.classList.remove('hidden');
    return;
  }

  const rows = data || [];
  state.ads = state.ads.concat(rows);
  state.offset += rows.length;
  state.hasMore = rows.length === PAGE_SIZE;

  if (state.ads.length === 0) {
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

  state.ads.forEach((ad, index) => {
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
  link.href = banner.link_url || '#';
  if (banner.link_url) {
    link.target = '_blank';
    link.rel = 'noopener noreferrer';
  } else {
    link.onclick = (e) => {
      e.preventDefault();
      openSubPage('advertise');
    };
  }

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
  if (pinned) badges.appendChild(el('span', 'badge badge-pinned', 'مثبت'));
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

  body.appendChild(el('div', 'ad-price', formatPrice(ad.price, ad.currency)));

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
// نشر إعلان جديد (بحد الصور الديناميكي + الفيديو الاختياري + المراجعة)
// =========================================================
function openNewAdModal() {
  if (!state.user) {
    openLoginPromptModal('سجّل الدخول بحساب Google أولاً لنشر إعلانك مجاناً في لقطة يمن');
    return;
  }

  const maxImages = Number(state.settings?.max_ad_images) || 4;
  const allowVideo = Boolean(state.settings?.allow_ad_video);
  const maxVideoMB = Number(state.settings?.max_video_mb) || 15;
  let selectedFiles = [];

  openModal('نشر إعلان جديد', () => {
    const form = el('form');

    const gCat = el('div', 'form-group');
    gCat.appendChild(el('label', '', 'القسم *'));
    const selCat = el('select', 'form-control');
    selCat.required = true;
    state.categories
      .filter((c) => c.is_visible || state.isStaff)
      .forEach((c) => {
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
      if (selCurr.value === 'NEGOTIABLE') {
        inpPrice.value = '';
        inpPrice.disabled = true;
      } else {
        inpPrice.disabled = false;
      }
    };
    gCurr.appendChild(selCurr);
    rowPrice.appendChild(gPrice);
    rowPrice.appendChild(gCurr);
    form.appendChild(rowPrice);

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
    inpCustomDist.placeholder = 'مثال: حي الأصبحي / شارع الستين';
    gCustomDist.appendChild(inpCustomDist);
    form.appendChild(gCustomDist);

    selGov.onchange = () => {
      populateDistricts(selGov.value, selDist, 'اختر المديرية', true);
      gCustomDist.classList.add('hidden');
      inpCustomDist.required = false;
    };

    selDist.onchange = () => {
      if (selDist.value === '__other__') {
        gCustomDist.classList.remove('hidden');
        inpCustomDist.required = true;
      } else {
        gCustomDist.classList.add('hidden');
        inpCustomDist.required = false;
      }
    };

    const gPhone = el('div', 'form-group');
    gPhone.appendChild(el('label', '', 'رقم الهاتف / واتساب اليمني *'));
    const inpPhone = el('input', 'form-control');
    inpPhone.type = 'tel';
    inpPhone.required = true;
    inpPhone.placeholder = 'مثال: 777123456 أو 967777123456';
    gPhone.appendChild(inpPhone);
    form.appendChild(gPhone);

    const gDesc = el('div', 'form-group');
    gDesc.appendChild(el('label', '', 'تفاصيل الإعلان (حتى 2000 حرف) *'));
    const txtDesc = el('textarea', 'form-control');
    txtDesc.rows = 4;
    txtDesc.required = true;
    txtDesc.maxLength = 2000;
    txtDesc.placeholder = 'اكتب مواصفات السلعة وحالتها ومكان المعاينة...';
    gDesc.appendChild(txtDesc);
    form.appendChild(gDesc);

    const gImgs = el('div', 'form-group');
    gImgs.appendChild(el('label', '', `صور السلعة (اختياري — حتى ${maxImages} صور، تُضغط تلقائياً)`));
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
        rm.onclick = () => {
          selectedFiles.splice(idx, 1);
          renderPreviews();
        };
        item.appendChild(img);
        item.appendChild(rm);
        previewWrap.appendChild(item);
      });
    };

    inpImgs.onchange = () => {
      const files = Array.from(inpImgs.files || []);
      for (const f of files) {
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
      gVid.appendChild(el('label', '', `فيديو قصير للسلعة (اختياري — بحد أقصى ${maxVideoMB} ميجابايت)`));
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
    agreeLabel.appendChild(
      el('span', '', 'أتعهد بأن الإعلان حقيقي ولا يخالف شروط الاستخدام والقوانين، وأتحمل مسؤوليته الكاملة.')
    );
    form.appendChild(agreeLabel);

    const submitBtn = el('button', 'btn btn-primary btn-block', 'نشر الإعلان الآن');
    submitBtn.type = 'submit';
    form.appendChild(submitBtn);

    form.onsubmit = async (e) => {
      e.preventDefault();
      if (state.isSubmitting) return;

      const phoneFormatted = formatYemeniPhone(inpPhone.value);
      if (!/^967[0-9]{7,9}$/.test(phoneFormatted)) {
        showToast('يرجى إدخال رقم هاتف يمني صحيح', 'error');
        return;
      }

      const finalDistrict = selDist.value === '__other__' ? inpCustomDist.value.trim() : selDist.value;
      if (!finalDistrict) {
        showToast('يرجى تحديد المديرية أو الحي', 'error');
        return;
      }

      if (selCurr.value !== 'NEGOTIABLE' && (!inpPrice.value || Number(inpPrice.value) <= 0)) {
        showToast('أدخل السعر أو اختر "على السوم"', 'error');
        return;
      }

      let videoFile = inpVideo && inpVideo.files && inpVideo.files[0] ? inpVideo.files[0] : null;
      if (videoFile && videoFile.size > maxVideoMB * 1024 * 1024) {
        showToast(`حجم الفيديو يجب ألا يتجاوز ${maxVideoMB} ميجابايت`, 'error');
        return;
      }

      state.isSubmitting = true;
      submitBtn.disabled = true;
      submitBtn.textContent = 'جاري رفع الملفات ونشر الإعلان...';

      try {
        const uploadedUrls = [];
        for (let i = 0; i < selectedFiles.length; i++) {
          const webpBlob = await compressToWebP(selectedFiles[i], 100);
          const fileName = `${Date.now()}_${i}_${Math.random().toString(36).slice(2, 7)}.webp`;
          const path = `${state.user.id}/${fileName}`;

          const { error: upErr } = await sb.storage
            .from('ad-images')
            .upload(path, webpBlob, { contentType: 'image/webp', upsert: false });

          if (upErr) throw new Error('فشل رفع إحدى الصور: ' + upErr.message);

          const { data: pubData } = sb.storage.from('ad-images').getPublicUrl(path);
          if (pubData?.publicUrl) uploadedUrls.push(pubData.publicUrl);
        }

        let uploadedVideoUrl = null;
        if (videoFile) {
          const ext = videoFile.name.split('.').pop() || 'mp4';
          const vPath = `${state.user.id}/vid_${Date.now()}.${ext}`;
          const { error: vErr } = await sb.storage
            .from('ad-images')
            .upload(vPath, videoFile, { contentType: videoFile.type || 'video/mp4', upsert: false });
          if (vErr) throw new Error('فشل رفع الفيديو: ' + vErr.message);
          const { data: vPub } = sb.storage.from('ad-images').getPublicUrl(vPath);
          uploadedVideoUrl = vPub?.publicUrl || null;
        }

        const needsApproval = Boolean(state.settings?.require_ad_approval) && !state.isStaff;

        const payload = {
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
          images: uploadedUrls,
          video_url: uploadedVideoUrl,
          phone: phoneFormatted,
          status: needsApproval ? 'pending' : 'approved'
        };

        const { data: inserted, error: insErr } = await sb
          .from('ads')
          .insert(payload)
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
        if (msg.includes('24') || msg.includes('limit') || msg.includes('3')) {
          showToast('وصلت للحد الأقصى (3 إعلانات كل 24 ساعة)', 'error');
        } else {
          showToast(msg, 'error');
        }
      } finally {
        state.isSubmitting = false;
        submitBtn.disabled = false;
        submitBtn.textContent = 'نشر الإعلان الآن';
      }
    };

    return form;
  });
}

// =========================================================
// تعديل الإعلان بعد نشره (لصاحب الإعلان)
// =========================================================
function openEditAdModal(ad) {
  openModal('تعديل الإعلان', () => {
    const form = el('form');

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
    if (selCurr.value === 'NEGOTIABLE') inpPrice.disabled = true;
    selCurr.onchange = () => {
      if (selCurr.value === 'NEGOTIABLE') {
        inpPrice.value = '';
        inpPrice.disabled = true;
      } else {
        inpPrice.disabled = false;
      }
    };
    gCurr.appendChild(selCurr);
    rowPrice.appendChild(gPrice);
    rowPrice.appendChild(gCurr);
    form.appendChild(rowPrice);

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
      if (!/^967[0-9]{7,9}$/.test(phoneFormatted)) {
        showToast('يرجى إدخال رقم هاتف يمني صحيح', 'error');
        return;
      }
      saveBtn.disabled = true;
      const { error } = await sb
        .from('ads')
        .update({
          title: inpTitle.value.trim(),
          description: txtDesc.value.trim(),
          price: selCurr.value === 'NEGOTIABLE' ? null : Number(inpPrice.value),
          currency: selCurr.value,
          phone: phoneFormatted
        })
        .eq('id', ad.id);
      saveBtn.disabled = false;

      if (error) {
        showToast('تعذر حفظ التعديلات', 'error');
      } else {
        closeModal();
        showToast('تم تحديث إعلانك بنجاح');
        openAdDetail(ad.id, false);
      }
    };

    return form;
  });
}

// =========================================================
// تفاصيل الإعلان + نسخ الرقم + طلب التثبيت السريع + الأزرار الأربعة
// =========================================================
async function openAdDetail(adId, pushHistory = true) {
  if (pushHistory) {
    window.history.pushState({ adId }, '', `/ad/${encodeURIComponent(adId)}`);
  }

  switchView('adDetailView');
  const container = document.getElementById('adDetailView');
  clearEl(container);
  container.appendChild(el('div', 'status-box', 'جاري تحميل تفاصيل الإعلان...'));

  const { data: ad, error } = await sb
    .from('ads')
    .select('*')
    .eq('id', adId)
    .maybeSingle();

  if (error || !ad) {
    clearEl(container);
    const errBox = el('div', 'card status-box');
    errBox.appendChild(el('p', '', 'عذراً، هذا الإعلان غير موجود أو تم حذفه.'));
    const back = el('button', 'btn btn-primary', 'العودة للرئيسية');
    back.onclick = () => navigateHome(true);
    errBox.appendChild(back);
    container.appendChild(errBox);
    return;
  }

  document.title = `${ad.title} في ${ad.governorate} - لقطة يمن`;
  sb.rpc('increment_views', { p_ad: ad.id }).then(() => {});

  const { data: seller } = await sb
    .from('profiles')
    .select('*')
    .eq('id', ad.user_id)
    .maybeSingle();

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
    const activeImg = el('img');
    activeImg.src = ad.images[0];
    activeImg.alt = ad.title;
    mainImgBox.appendChild(activeImg);
    galleryCard.appendChild(mainImgBox);

    if (ad.images.length > 1) {
      const thumbsRow = el('div', 'gallery-thumbs');
      ad.images.forEach((url, idx) => {
        const t = el('img', idx === 0 ? 'active' : '');
        t.src = url;
        t.alt = `صورة ${idx + 1}`;
        t.onclick = () => {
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
  commentsCard.appendChild(el('h3', '', '💬 التعليقات والسوم'));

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
      if (/https?:\/\/|www\./i.test(bodyText)) {
        showToast('يُمنع إضافة روابط في التعليقات', 'error');
        return;
      }

      cBtn.disabled = true;
      const payload = {
        ad_id: ad.id,
        user_id: state.user.id,
        body: bodyText,
        offer_price: offerPrice.value ? Number(offerPrice.value) : null,
        offer_currency: offerPrice.value ? offerCurr.value : null
      };

      const { error: cErr } = await sb.from('comments').insert(payload);
      cBtn.disabled = false;

      if (cErr) {
        showToast('يرجى الانتظار 15 ثانية بين كل تعليق وآخر أو التحقق من النص', 'error');
        return;
      }

      cInput.value = '';
      offerPrice.value = '';
      showToast('تم إضافة تعليقك');
      loadCommentsList(ad.id, commentsListDiv);
    };

    commentsCard.appendChild(cForm);
  } else {
    const loginPrompt = el('button', 'btn btn-primary btn-sm', 'سجّل الدخول بحساب Google لإضافة تعليق أو سوم');
    loginPrompt.onclick = () => openLoginPromptModal('سجّل الدخول بحساب Google لإضافة تعليق أو سومة على هذا الإعلان');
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
  if (isPinnedActive(ad)) badges.appendChild(el('span', 'badge badge-pinned', 'إعلان مثبت'));
  if (isNewAd(ad.created_at)) badges.appendChild(el('span', 'badge badge-new', 'جديد'));
  badges.appendChild(el('span', 'badge badge-wanted', ad.ad_type === 'wanted' ? 'مطلوب' : 'للبيع'));
  if (ad.condition) {
    badges.appendChild(el('span', 'badge badge-cond', ad.condition === 'new' ? 'جديد' : 'مستعمل'));
  }
  infoCard.appendChild(badges);

  infoCard.appendChild(el('h1', 'detail-title', ad.title));
  infoCard.appendChild(el('div', 'detail-price', formatPrice(ad.price, ad.currency)));

  const infoGrid = el('div', 'detail-info-list');
  infoGrid.appendChild(el('div', '', `📂 القسم: ${getCategoryName(ad.category)}`));
  infoGrid.appendChild(el('div', '', `📍 المكان: ${ad.governorate} - ${ad.district}`));
  infoGrid.appendChild(el('div', '', `🕒 النشر: ${timeAgo(ad.bumped_at || ad.created_at)}`));
  infoGrid.appendChild(el('div', '', `👁 المشاهدات: ${(ad.views || 0) + 1}`));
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
  if (seller?.is_verified) {
    sText.appendChild(el('span', 'verified-badge', '✔ بائع موثق'));
  }
  sellerInfo.appendChild(sText);
  sellerBox.appendChild(sellerInfo);

  const allSellerAdsBtn = el('button', 'btn btn-outline btn-sm', 'إعلانات البائع');
  allSellerAdsBtn.onclick = () => openSellerPage(ad.user_id);
  sellerBox.appendChild(allSellerAdsBtn);
  infoCard.appendChild(sellerBox);

  const shareUrl = `${SITE_URL}/ad/${ad.id}`;

  // أزرار التواصل + زر نسخ الرقم (محمية بتسجيل الدخول للزوار)
  if (ad.is_sold) {
    infoCard.appendChild(el('div', 'safety-strip', '🔴 تم بيع هذه السلعة — تم إخفاء رقم الهاتف والواتساب.'));
  } else if (!state.user) {
    const contactGrid = el('div', 'contact-actions');
    const waGuest = el('button', 'btn btn-whatsapp', '💬 واتساب (سجّل الدخول للتواصل)');
    waGuest.onclick = () => openLoginPromptModal('سجّل الدخول بحساب Google للتواصل مع المعلن عبر واتساب');
    const callGuest = el('button', 'btn btn-call', '📞 اتصال مباشر');
    callGuest.onclick = () => openLoginPromptModal('سجّل الدخول بحساب Google لإظهار رقم هاتف المعلن والاتصال به');
    contactGrid.appendChild(waGuest);
    contactGrid.appendChild(callGuest);
    infoCard.appendChild(contactGrid);
  } else {
    const cleanPhone = formatYemeniPhone(ad.phone);
    const contactGrid = el('div', 'contact-actions');

    const waBtn = el('a', 'btn btn-whatsapp', `💬 واتساب (${displayPhonePretty(cleanPhone)})`);
    const waText = encodeURIComponent(`السلام عليكم، بخصوص إعلانك في لقطة يمن: ${ad.title}\n${shareUrl}`);
    waBtn.href = `https://wa.me/${cleanPhone}?text=${waText}`;
    waBtn.target = '_blank';
    waBtn.rel = 'noopener noreferrer';
    contactGrid.appendChild(waBtn);

    const callBtn = el('a', 'btn btn-call', '📞 اتصال مباشر');
    callBtn.href = `tel:+${cleanPhone}`;
    contactGrid.appendChild(callBtn);

    const copyPhoneBtn = el('button', 'btn btn-secondary btn-full-row', `📋 نسخ رقم البائع (${displayPhonePretty(cleanPhone)})`);
    copyPhoneBtn.onclick = async () => {
      await navigator.clipboard.writeText(cleanPhone);
      showToast('تم نسخ رقم هاتف البائع');
    };
    contactGrid.appendChild(copyPhoneBtn);

    infoCard.appendChild(contactGrid);
  }

  // زر طلب تثبيت هذا الإعلان (يظهر لصاحب الإعلان إذا لم يكن مثبتاً ولا مباعاً)
  if (state.user && state.user.id === ad.user_id && !isPinnedActive(ad) && !ad.is_sold) {
    const adminWa = formatYemeniPhone(state.settings?.admin_whatsapp || '967770000000');
    const reqPinMsg = encodeURIComponent(
      `مرحباً إدارة لقطة يمن، حاب أثبّت إعلاني عشان يظهر في الأعلى، يا ليت ترسلون لي الأسعار وتفاصيل التثبيت.\n\n📌 الإعلان: ${ad.title}\n🔗 الرابط: ${shareUrl}`
    );
    const reqPinBtn = el('a', 'btn btn-gold btn-block', '📌 اطلب تثبيت هذا الإعلان في الأعلى');
    reqPinBtn.style.marginBottom = '12px';
    reqPinBtn.href = `https://wa.me/${adminWa}?text=${reqPinMsg}`;
    reqPinBtn.target = '_blank';
    reqPinBtn.rel = 'noopener noreferrer';
    infoCard.appendChild(reqPinBtn);
  }

  // الأزرار الأربعة المتساوية باللون الأخضر (2×2)
  const actionGrid = el('div', 'detail-action-grid');

  const copyBtn = el('button', 'btn', '🔗 نسخ الرابط');
  copyBtn.onclick = async () => {
    await navigator.clipboard.writeText(shareUrl);
    showToast('تم نسخ رابط الإعلان');
  };
  actionGrid.appendChild(copyBtn);

  const shareBtn = el('button', 'btn', '📤 مشاركة');
  shareBtn.onclick = async () => {
    const text = `${ad.title} — ${formatPrice(ad.price, ad.currency)} (${ad.governorate})`;
    if (navigator.share) {
      navigator.share({ title: ad.title, text, url: shareUrl }).catch(() => {});
    } else {
      await navigator.clipboard.writeText(`${text}\n${shareUrl}`);
      showToast('تم نسخ تفاصيل ورابط الإعلان للمشاركة');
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

  // أزرار التحكم (للمالك وللمدير/المشرفين)
  if (state.user && (state.user.id === ad.user_id || state.isStaff)) {
    const ctrlRow = el('div', 'share-actions');

    if (state.user.id === ad.user_id) {
      const editBtn = el('button', 'btn btn-outline btn-sm', '✏️ تعديل');
      editBtn.onclick = () => openEditAdModal(ad);
      ctrlRow.appendChild(editBtn);

      const bumpBtn = el('button', 'btn btn-secondary btn-sm', '🔄 تجديد');
      bumpBtn.onclick = () => bumpAd(ad.id);
      ctrlRow.appendChild(bumpBtn);
    }

    if (!ad.is_sold && (state.user.id === ad.user_id || hasPerm('reports'))) {
      const soldBtn = el('button', 'btn btn-gold btn-sm', '✔ تم البيع');
      soldBtn.onclick = async () => {
        await markAdSold(ad.id);
        openAdDetail(ad.id, false);
      };
      ctrlRow.appendChild(soldBtn);
    }

    if (ad.status === 'pending' && hasPerm('reports')) {
      const appBtn = el('button', 'btn btn-primary btn-sm', '✔ موافقة ونشر');
      appBtn.onclick = async () => {
        await sb.from('ads').update({ status: 'approved' }).eq('id', ad.id);
        await logAudit('موافقة على إعلان', ad.title);
        showToast('تمت الموافقة على الإعلان ونشره');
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
      const delBtn = el('button', 'btn btn-danger btn-sm', '🗑 حذف الإعلان');
      delBtn.onclick = async () => {
        await deleteAdWithImages(ad);
        navigateHome(true);
      };
      ctrlRow.appendChild(delBtn);
    }

    infoCard.appendChild(ctrlRow);
  }

  infoCard.appendChild(
    el(
      'div',
      'safety-strip',
      '⚠️ نصيحة أمان: افحص السلعة جيداً يداً بيد في مكان عام قبل تسليم أي مبلغ، ولا تقم بتحويل أموال مسبقاً لأشخاص مجهولين.'
    )
  );

  rightCol.appendChild(infoCard);

  layout.appendChild(leftCol);
  layout.appendChild(rightCol);
  container.appendChild(layout);

  const { data: similar } = await sb
    .from('ads')
    .select('*')
    .eq('category', ad.category)
    .or('status.eq.approved,status.is.null')
    .eq('is_sold', false)
    .neq('id', ad.id)
    .order('created_at', { ascending: false })
    .limit(4);

  if (similar && similar.length > 0) {
    const simSection = el('div', 'comments-section');
    const simTitle = el('h3', '', 'إعلانات مشابهة');
    simTitle.style.marginBottom = '10px';
    simSection.appendChild(simTitle);

    const simGrid = el('div', 'ads-grid');
    similar.forEach((item) => simGrid.appendChild(buildAdCard(item)));
    simSection.appendChild(simGrid);
    container.appendChild(simSection);
  }
}

async function loadCommentsList(adId, listContainer) {
  clearEl(listContainer);
  const { data: comments } = await sb
    .from('comments')
    .select('*')
    .eq('ad_id', adId)
    .order('created_at', { ascending: false });

  if (!comments || comments.length === 0) {
    listContainer.appendChild(el('p', 'status-box', 'لا توجد تعليقات أو سومات بعد. كن أول من يعلق!'));
    return;
  }

  const userIds = [...new Set(comments.map((c) => c.user_id))];
  const { data: profiles } = await sb
    .from('profiles')
    .select('id, full_name, is_verified')
    .in('id', userIds);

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

    const actions = el('div');
    actions.style.display = 'flex';
    actions.style.gap = '6px';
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

    if (c.offer_price) {
      item.appendChild(el('span', 'offer-pill', `💰 سومة: ${formatPrice(c.offer_price, c.offer_currency)}`));
    }

    item.appendChild(el('p', '', c.body));
    listContainer.appendChild(item);
  });
}

// =========================================================
// الإجراءات (المفضلة، التجديد، تم البيع، الحذف، الإبلاغ، التثبيت، نقل القسم)
// =========================================================
async function toggleFavorite(adId, btnEl = null) {
  if (!state.user) {
    openLoginPromptModal('سجّل الدخول بحساب Google لحفظ الإعلانات في المفضلة');
    return;
  }

  if (state.favorites.has(adId)) {
    const { error } = await sb.from('favorites').delete().eq('user_id', state.user.id).eq('ad_id', adId);
    if (!error) {
      state.favorites.delete(adId);
      if (btnEl) {
        btnEl.classList.remove('active');
        btnEl.textContent = '🤍';
      }
      showToast('أُزيل من المفضلة');
    }
  } else {
    const { error } = await sb.from('favorites').insert({ user_id: state.user.id, ad_id: adId });
    if (!error) {
      state.favorites.add(adId);
      if (btnEl) {
        btnEl.classList.add('active');
        btnEl.textContent = '❤️';
      }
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

  if (Array.isArray(ad.images) && ad.images.length > 0) {
    const paths = ad.images
      .map((url) => {
        const marker = '/ad-images/';
        const idx = url.indexOf(marker);
        return idx !== -1 ? decodeURIComponent(url.slice(idx + marker.length)) : null;
      })
      .filter(Boolean);
    if (paths.length > 0) await sb.storage.from('ad-images').remove(paths);
  }

  const { error } = await sb.from('ads').delete().eq('id', ad.id);
  if (error) {
    showToast('تعذر حذف الإعلان', 'error');
  } else {
    if (state.isStaff && state.user.id !== ad.user_id) {
      await logAudit('حذف إعلان', ad.title);
    }
    showToast('تم حذف الإعلان وصوره');
    if (!document.getElementById('homeView').classList.contains('hidden')) fetchAds(true);
  }
}

function openPinDurationModal(ad, reloadDetail = false) {
  if (isPinnedActive(ad)) {
    if (!window.confirm('هل تريد إلغاء تثبيت هذا الإعلان؟')) return;
    sb.from('ads').update({ is_pinned: false, pinned_until: null }).eq('id', ad.id).then(async ({ error }) => {
      if (error) return showToast('تعذر إلغاء التثبيت', 'error');
      await logAudit('إلغاء تثبيت إعلان', ad.title);
      showToast('تم إلغاء التثبيت');
      if (reloadDetail) openAdDetail(ad.id, false);
      else fetchAds(true);
    });
    return;
  }

  openModal('تثبيت الإعلان', () => {
    const box = el('div');
    box.style.display = 'flex';
    box.style.flexDirection = 'column';
    box.style.gap = '10px';
    box.appendChild(el('p', '', `اختر مدة التثبيت لإعلان: ${ad.title}`));

    const sel = el('select', 'form-control');
    [
      { days: 3, label: '3 أيام' },
      { days: 7, label: '7 أيام (أسبوع)' },
      { days: 15, label: '15 يوماً' },
      { days: 30, label: '30 يوماً (شهر)' }
    ].forEach((opt) => {
      const o = el('option', '', opt.label);
      o.value = String(opt.days);
      sel.appendChild(o);
    });
    sel.value = '7';
    box.appendChild(sel);

    const btn = el('button', 'btn btn-gold btn-block', '📌 تثبيت الآن');
    btn.onclick = async () => {
      const days = Number(sel.value);
      const until = new Date(Date.now() + days * 24 * 60 * 60 * 1000).toISOString();
      const { error } = await sb.from('ads').update({ is_pinned: true, pinned_until: until }).eq('id', ad.id);
      if (error) {
        showToast('تعذر تثبيت الإعلان', 'error');
      } else {
        await logAudit('تثبيت إعلان', `${ad.title} لمدة ${days} أيام`);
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
    const box = el('div');
    box.style.display = 'flex';
    box.style.flexDirection = 'column';
    box.style.gap = '10px';
    box.appendChild(el('p', '', `القسم الحالي: ${getCategoryName(ad.category)}`));

    const sel = el('select', 'form-control');
    state.categories.forEach((c) => {
      const o = el('option', '', c.name);
      o.value = c.slug;
      sel.appendChild(o);
    });
    sel.value = ad.category;
    box.appendChild(sel);

    const btn = el('button', 'btn btn-primary btn-block', 'نقل الآن');
    btn.onclick = async () => {
      const { error } = await sb.from('ads').update({ category: sel.value }).eq('id', ad.id);
      if (error) {
        showToast('تعذر نقل الإعلان', 'error');
      } else {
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
  if (!state.user) {
    openLoginPromptModal('سجّل الدخول بحساب Google للإبلاغ عن مخالفة');
    return;
  }

  openModal(commentId ? 'الإبلاغ عن تعليق مخالف' : 'الإبلاغ عن إعلان مخالف', () => {
    const form = el('form');
    const g = el('div', 'form-group');
    g.appendChild(el('label', '', 'سبب البلاغ (3 إلى 300 حرف) *'));
    const txt = el('textarea', 'form-control');
    txt.rows = 3;
    txt.required = true;
    txt.minLength = 3;
    txt.maxLength = 300;
    txt.placeholder = 'اكتب سبب المخالفة بوضوح...';
    g.appendChild(txt);
    form.appendChild(g);

    const btn = el('button', 'btn btn-danger btn-block', 'إرسال البلاغ');
    btn.type = 'submit';
    form.appendChild(btn);

    form.onsubmit = async (e) => {
      e.preventDefault();
      btn.disabled = true;
      const { error } = await sb.from('reports').insert({
        ad_id: adId,
        comment_id: commentId,
        reporter_id: state.user.id,
        reason: txt.value.trim()
      });
      btn.disabled = false;
      if (error) {
        showToast('تعذر إرسال البلاغ', 'error');
      } else {
        closeModal();
        showToast('تم إرسال بلاغك للإدارة، شكراً لتعاونك');
      }
    };
    return form;
  });
}

// =========================================================
// صفحة البائع + الصفحات الفرعية + لوحة الإدارة والمشرفين
// =========================================================
async function openSellerPage(sellerId) {
  switchView('sellerView');
  const container = document.getElementById('sellerView');
  clearEl(container);
  container.appendChild(el('div', 'status-box', 'جاري تحميل صفحة البائع...'));

  const [{ data: seller }, { data: ads }] = await Promise.all([
    sb.from('profiles').select('*').eq('id', sellerId).maybeSingle(),
    sb.from('ads').select('*').eq('user_id', sellerId).order('created_at', { ascending: false })
  ]);

  clearEl(container);

  const backBtn = el('button', 'btn btn-outline btn-sm', '→ العودة للرئيسية');
  backBtn.style.marginBottom = '12px';
  backBtn.onclick = () => navigateHome(false);
  container.appendChild(backBtn);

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
  if (seller?.is_verified) meta.appendChild(el('span', 'verified-badge', '✔ حساب موثق'));
  meta.appendChild(el('p', 'hint-text', `عدد الإعلانات: ${(ads || []).length}`));
  info.appendChild(meta);
  headerCard.appendChild(info);

  if (hasPerm('users') && seller) {
    const adminBtns = el('div');
    adminBtns.style.display = 'flex';
    adminBtns.style.gap = '6px';
    adminBtns.style.flexWrap = 'wrap';

    const verBtn = el('button', 'btn btn-primary btn-sm', seller.is_verified ? 'إلغاء التوثيق' : '✔ توثيق البائع');
    verBtn.onclick = async () => {
      await sb.from('profiles').update({ is_verified: !seller.is_verified }).eq('id', seller.id);
      await logAudit(seller.is_verified ? 'إلغاء توثيق' : 'توثيق بائع', seller.full_name || seller.email);
      showToast('تم تحديث حالة توثيق البائع');
      openSellerPage(sellerId);
    };
    adminBtns.appendChild(verBtn);

    if (seller.id !== state.user?.id) {
      const banBtn = el('button', 'btn btn-danger btn-sm', '🚫 حظر نهائي');
      banBtn.onclick = async () => {
        await adminBanUser(seller.id, seller.email, seller.full_name);
        navigateHome(true);
      };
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

  const backBtn = el('button', 'btn btn-outline btn-sm', '→ العودة للرئيسية');
  backBtn.style.marginBottom = '12px';
  backBtn.onclick = () => navigateHome(false);
  container.appendChild(backBtn);

  if (pageKey === 'my-ads') {
    if (!state.user) return openLoginPromptModal('سجّل الدخول بحساب Google لعرض وإدارة إعلاناتك');
    const card = el('div', 'card');
    card.appendChild(el('h2', '', '📋 إعلاناتي'));
    const { data } = await sb
      .from('ads')
      .select('*')
      .eq('user_id', state.user.id)
      .order('created_at', { ascending: false });

    if (!data || data.length === 0) {
      card.appendChild(el('p', 'status-box', 'لم تقم بنشر أي إعلان بعد.'));
    } else {
      const grid = el('div', 'ads-grid');
      data.forEach((ad) => grid.appendChild(buildAdCard(ad, { ownerControls: true })));
      card.appendChild(grid);
    }
    container.appendChild(card);
    return;
  }

  if (pageKey === 'favorites') {
    if (!state.user) return openLoginPromptModal('سجّل الدخول بحساب Google لعرض إعلاناتك المفضلة');
    const card = el('div', 'card');
    card.appendChild(el('h2', '', '❤️ المفضلة'));
    const ids = Array.from(state.favorites);
    if (ids.length === 0) {
      card.appendChild(el('p', 'status-box', 'قائمة المفضلة فارغة حالياً.'));
    } else {
      const { data } = await sb.from('ads').select('*').in('id', ids);
      const grid = el('div', 'ads-grid');
      (data || []).forEach((ad) => grid.appendChild(buildAdCard(ad)));
      card.appendChild(grid);
    }
    container.appendChild(card);
    return;
  }

  if (pageKey === 'account') {
    if (!state.user) return openLoginPromptModal('سجّل الدخول بحساب Google للوصول إلى إعدادات حسابك');
    const card = el('div', 'card');
    card.style.display = 'flex';
    card.style.flexDirection = 'column';
    card.style.gap = '12px';

    card.appendChild(el('h2', '', '⚙️ إعدادات حسابي'));
    card.appendChild(el('p', '', `الاسم المستعار: ${state.profile?.full_name || ''}`));

    const editNickBtn = el('button', 'btn btn-secondary btn-sm', '✏️ تغيير الاسم المستعار');
    editNickBtn.onclick = () => openNicknameModal(false);
    card.appendChild(editNickBtn);

    card.appendChild(el('p', '', `البريد الإلكتروني: ${state.user.email || ''}`));
    if (state.profile?.is_verified) {
      card.appendChild(el('span', 'verified-badge', '✔ حساب موثق'));
    }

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
    dangerBox.appendChild(
      el('p', '', 'سيؤدي هذا الإجراء إلى حذف حسابك وجميع إعلاناتك وصورك وتعليقاتك بشكل نهائي لا يمكن التراجع عنه.')
    );

    const delAccBtn = el('button', 'btn btn-danger btn-sm', '🗑 حذف الحساب نهائياً مع جميع الصور');
    delAccBtn.style.marginTop = '8px';
    delAccBtn.onclick = async () => {
      if (!window.confirm('تحذير أخير: هل تريد حذف حسابك وجميع بياناتك وصورك نهائياً؟')) return;
      delAccBtn.disabled = true;
      delAccBtn.textContent = 'جاري حذف الصور والحساب...';
      try {
        const { data: files } = await sb.storage.from('ad-images').list(state.user.id, { limit: 100 });
        if (files && files.length > 0) {
          const paths = files.map((f) => `${state.user.id}/${f.name}`);
          await sb.storage.from('ad-images').remove(paths);
        }
        const { error } = await sb.rpc('delete_my_account');
        if (error) throw error;
        await sb.auth.signOut();
        showToast('تم حذف حسابك وجميع صورك بنجاح');
        window.location.href = '/';
      } catch (err) {
        delAccBtn.disabled = false;
        delAccBtn.textContent = '🗑 حذف الحساب نهائياً مع جميع الصور';
        showToast('حدث خطأ أثناء حذف الحساب: ' + (err.message || ''), 'error');
      }
    };

    dangerBox.appendChild(delAccBtn);
    card.appendChild(dangerBox);
    container.appendChild(card);
    return;
  }

  if (pageKey === 'pin-info' || pageKey === 'advertise' || pageKey === 'contact') {
    const s = state.settings || {};
    const card = el('div', 'card');
    card.style.display = 'flex';
    card.style.flexDirection = 'column';
    card.style.gap = '12px';

    if (pageKey === 'pin-info') {
      card.appendChild(el('h2', '', '📌 ثبّت إعلانك في المقدمة'));
      card.appendChild(el('p', '', `اجعل إعلانك يظهر أولاً في أعلى القائمة مع إطار ذهبي مميز. رسوم التثبيت: ${s.pin_price || 'تواصل معنا'}`));
    } else if (pageKey === 'advertise') {
      card.appendChild(el('h2', '', '📢 أعلن معنا (بنرات إعلانية)'));
      card.appendChild(el('p', '', `اعرض بنر متجرك أو شركتك بين الإعلانات لجميع زوار لقطة يمن. رسوم البنر: ${s.banner_price || 'تواصل معنا'}`));
    } else {
      card.appendChild(el('h2', '', '📞 تواصل مع إدارة لقطة يمن'));
      card.appendChild(el('p', '', 'للاستفسارات، التوثيق، تثبيت الإعلانات، أو الإبلاغ عن مشاكل تقنية، تواصل معنا مباشرة عبر واتساب.'));
    }

    const accounts = [
      { label: 'اسم المستلم', val: s.recipient_name },
      { label: 'حساب الكريمي', val: s.kuraimi_account },
      { label: 'حساب القطيبي', val: s.qutaibi_account },
      { label: 'المحافظ الإلكترونية (جيب / ون كاش / فلوسك)', val: s.e_wallets }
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
        copyB.onclick = async () => {
          await navigator.clipboard.writeText(acc.val);
          showToast(`تم نسخ ${acc.label}`);
        };
        row.appendChild(copyB);
        card.appendChild(row);
      });
    }

    const waMessages = {
      'pin-info': 'مرحباً إدارة لقطة يمن، حاب أثبّت إعلاني عشان يظهر في الأعلى، يا ليت ترسلون لي الأسعار وتفاصيل التثبيت.',
      'advertise': 'مرحباً إدارة لقطة يمن، حاب أعلن معكم عبر البنرات الإعلانية في الموقع، يا ليت ترسلون لي الأسعار والتفاصيل.',
      'contact': 'مرحباً إدارة لقطة يمن، لدي استفسار بخصوص الموقع.'
    };
    const waBtnLabel = pageKey === 'contact'
      ? '💬 مراسلة الإدارة عبر واتساب'
      : '💬 مراسلة الإدارة عبر واتساب وإرسال الإيصال';

    const adminWa = formatYemeniPhone(s.admin_whatsapp || '967770000000');
    const waLink = el('a', 'btn btn-whatsapp', waBtnLabel);
    waLink.href = `https://wa.me/${adminWa}?text=${encodeURIComponent(waMessages[pageKey] || waMessages.contact)}`;
    waLink.target = '_blank';
    waLink.rel = 'noopener noreferrer';
    card.appendChild(waLink);

    container.appendChild(card);
    return;
  }

  if (pageKey === 'terms' || pageKey === 'privacy') {
    const doc = typeof LEGAL_CONTENT !== 'undefined' ? LEGAL_CONTENT[pageKey] : null;
    const card = el('div', 'card');
    card.style.display = 'flex';
    card.style.flexDirection = 'column';
    card.style.gap = '12px';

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

async function renderAdminDashboard(container) {
  const card = el('div', 'card');
  card.appendChild(el('h2', '', state.isSuperAdmin ? '🛡️ لوحة المدير العام — لقطة يمن' : '🛡️ لوحة المشرف — لقطة يمن'));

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
      { num: uRes.count ?? 0, label: 'إجمالي الأعضاء' },
      { num: aRes.count ?? 0, label: 'الإعلانات النشطة' },
      { num: tRes.count ?? 0, label: 'إعلانات اليوم' },
      { num: rRes.count ?? 0, label: 'بلاغات مفتوحة' }
    ].forEach((st) => {
      const box = el('div', 'stat-card');
      box.appendChild(el('div', 'stat-num', st.num));
      box.appendChild(el('div', 'stat-label', st.label));
      statsGrid.appendChild(box);
    });
  });

  const tabsBar = el('div', 'tabs-bar');
  const contentArea = el('div');

  const tabs = [];
  if (hasPerm('reports')) {
    tabs.push({ id: 'pending', label: '⏳ قيد المراجعة' });
    tabs.push({ id: 'reports', label: '🚩 البلاغات' });
  }
  if (hasPerm('users')) {
    tabs.push({ id: 'users', label: '👥 الأعضاء والحظر' });
    tabs.push({ id: 'banned', label: '🚫 المحظورون' });
  }
  if (hasPerm('banners')) {
    tabs.push({ id: 'categories', label: '📂 الأقسام' });
    tabs.push({ id: 'banners', label: '🖼 البنرات' });
  }
  if (hasPerm('settings')) {
    tabs.push({ id: 'settings', label: '⚙️ الإعدادات والصيانة' });
  }
  if (state.isSuperAdmin) {
    tabs.push({ id: 'moderators', label: '👮 المشرفون' });
    tabs.push({ id: 'audit', label: '📜 سجل النشاط' });
  }

  const activateTab = async (tabId) => {
    tabsBar.querySelectorAll('.tab-btn').forEach((b) => {
      b.classList.toggle('active', b.dataset.tab === tabId);
    });
    clearEl(contentArea);

    if (tabId === 'pending') {
      const { data: pendingAds } = await sb
        .from('ads')
        .select('*')
        .eq('status', 'pending')
        .order('created_at', { ascending: false });

      if (!pendingAds || pendingAds.length === 0) {
        contentArea.appendChild(el('p', 'status-box', 'لا توجد إعلانات بانتظار المراجعة حالياً.'));
        return;
      }

      pendingAds.forEach((ad) => {
        const row = el('div', 'bank-card');
        row.style.marginBottom = '8px';
        row.appendChild(el('span', '', `${ad.title} — ${ad.governorate}`));
        const btns = el('div');
        btns.style.display = 'flex';
        btns.style.gap = '6px';

        const viewB = el('button', 'btn btn-outline btn-sm', 'معاينة');
        viewB.onclick = () => openAdDetail(ad.id);
        const appB = el('button', 'btn btn-primary btn-sm', '✔ موافقة');
        appB.onclick = async () => {
          await sb.from('ads').update({ status: 'approved' }).eq('id', ad.id);
          await logAudit('موافقة على إعلان', ad.title);
          showToast('تمت الموافقة ونشر الإعلان');
          activateTab('pending');
        };
        const delB = el('button', 'btn btn-danger btn-sm', 'رفض وحذف');
        delB.onclick = async () => {
          await deleteAdWithImages(ad);
          activateTab('pending');
        };

        btns.appendChild(viewB);
        btns.appendChild(appB);
        btns.appendChild(delB);
        row.appendChild(btns);
        contentArea.appendChild(row);
      });
    }

    if (tabId === 'reports') {
      const { data: reps } = await sb.from('reports').select('*').order('status', { ascending: true });
      if (!reps || reps.length === 0) {
        contentArea.appendChild(el('p', 'status-box', 'لا توجد بلاغات حالياً.'));
        return;
      }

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
      const searchInp = el('input', 'form-control');
      searchInp.placeholder = 'ابحث بالاسم المستعار أو البريد الإلكتروني...';
      searchInp.style.marginBottom = '10px';
      contentArea.appendChild(searchInp);

      const listWrap = el('div');
      contentArea.appendChild(listWrap);

      const loadUsers = async (term = '') => {
        clearEl(listWrap);
        let q = sb.from('profiles').select('*').limit(50);
        if (term.trim()) {
          const t = term.trim().replace(/[%_,]/g, '');
          q = q.or(`full_name.ilike.%${t}%,email.ilike.%${t}%`);
        }
        const { data: users } = await q;
        if (!users || users.length === 0) {
          listWrap.appendChild(el('p', 'status-box', 'لا توجد نتائج مطابقة.'));
          return;
        }

        users.forEach((u) => {
          const row = el('div', 'bank-card');
          row.style.marginBottom = '8px';

          const info = el('div');
          info.appendChild(el('strong', '', `${u.full_name || 'مستخدم'} ${u.is_verified ? '✔' : ''}`));
          if (u.email) info.appendChild(el('div', 'hint-text', u.email));
          row.appendChild(info);

          const btns = el('div');
          btns.style.display = 'flex';
          btns.style.gap = '6px';

          const verBtn = el('button', 'btn btn-primary btn-sm', u.is_verified ? 'إلغاء التوثيق' : 'توثيق');
          verBtn.onclick = async () => {
            await sb.from('profiles').update({ is_verified: !u.is_verified }).eq('id', u.id);
            await logAudit(u.is_verified ? 'إلغاء توثيق' : 'توثيق عضو', u.full_name || u.email);
            showToast('تم تحديث التوثيق');
            loadUsers(searchInp.value);
          };
          btns.appendChild(verBtn);

          if (u.id !== state.user.id && (u.email || '').toLowerCase() !== ADMIN_EMAIL.toLowerCase()) {
            const banBtn = el('button', 'btn btn-danger btn-sm', '🚫 حظر نهائي');
            banBtn.onclick = async () => {
              await adminBanUser(u.id, u.email, u.full_name);
              loadUsers(searchInp.value);
            };
            btns.appendChild(banBtn);
          }

          row.appendChild(btns);
          listWrap.appendChild(row);
        });
      };

      let uTimer = null;
      searchInp.oninput = () => {
        clearTimeout(uTimer);
        uTimer = setTimeout(() => loadUsers(searchInp.value), 300);
      };
      loadUsers('');
    }

    if (tabId === 'banned') {
      const { data: bannedList } = await sb.from('banned_emails').select('*').order('banned_at', { ascending: false });
      if (!bannedList || bannedList.length === 0) {
        contentArea.appendChild(el('p', 'status-box', 'لا توجد حسابات محظورة حالياً.'));
        return;
      }

      bannedList.forEach((b) => {
        const row = el('div', 'bank-card');
        row.style.marginBottom = '8px';
        row.appendChild(el('span', '', `${b.email} (${b.reason || 'محظور'})`));
        const unbanBtn = el('button', 'btn btn-secondary btn-sm', 'فك الحظر');
        unbanBtn.onclick = async () => {
          await sb.from('banned_emails').delete().eq('email', b.email);
          await logAudit('فك حظر حساب', b.email);
          showToast('تم فك الحظر عن الحساب');
          activateTab('banned');
        };
        row.appendChild(unbanBtn);
        contentArea.appendChild(row);
      });
    }

    if (tabId === 'categories') {
      const tipBox = el('div', 'safety-strip');
      tipBox.style.marginBottom = '12px';
      tipBox.textContent = '📐 تنبيه مقاس الأيقونات: المقاس المثالي هو صورة مربعة (1:1) بدقة 128×128 بكسل (أو 256×256) بصيغة PNG بخلفية شفافة لتظهر مرتبة وواضحة في الوضعين النهاري والليلي.';
      contentArea.appendChild(tipBox);

      const uploadCatIcon = async (file) => {
        const ext = (file.name.split('.').pop() || 'png').toLowerCase();
        const path = `category-icons/${Date.now()}_${Math.random().toString(36).slice(2, 6)}.${ext}`;
        const { error: upErr } = await sb.storage
          .from('ad-images')
          .upload(path, file, { contentType: file.type || 'image/png', upsert: false });
        if (upErr) throw upErr;
        const { data: pub } = sb.storage.from('ad-images').getPublicUrl(path);
        return pub?.publicUrl || '';
      };

      const addForm = el('form');
      addForm.style.display = 'flex';
      addForm.style.flexDirection = 'column';
      addForm.style.gap = '8px';
      addForm.style.marginBottom = '16px';
      addForm.appendChild(el('h4', '', '+ إضافة قسم جديد'));

      const inpName = el('input', 'form-control');
      inpName.placeholder = 'اسم القسم (مثال: دراجات نارية)';
      inpName.required = true;
      addForm.appendChild(inpName);

      const gFile = el('div', 'form-group');
      gFile.appendChild(el('label', '', 'رفع صورة أيقونة القسم (PNG شفاف 128×128 — اختياري):'));
      const inpIconFile = el('input', 'form-control');
      inpIconFile.type = 'file';
      inpIconFile.accept = 'image/png,image/webp,image/svg+xml,image/jpeg';
      gFile.appendChild(inpIconFile);
      addForm.appendChild(gFile);

      const addBtn = el('button', 'btn btn-primary btn-sm', '+ إضافة القسم');
      addBtn.type = 'submit';
      addForm.appendChild(addBtn);

      addForm.onsubmit = async (e) => {
        e.preventDefault();
        addBtn.disabled = true;
        addBtn.textContent = 'جاري الإضافة...';
        try {
          let iconVal = '📦';
          if (inpIconFile.files && inpIconFile.files[0]) {
            iconVal = await uploadCatIcon(inpIconFile.files[0]);
          }
          const slug = 'cat_' + Date.now();
          const nextOrder = state.categories.length + 1;
          const { error } = await sb.from('categories').insert({
            slug,
            name: inpName.value.trim(),
            icon: iconVal,
            is_visible: true,
            sort_order: nextOrder
          });
          if (error) throw error;
          await logAudit('إضافة قسم جديد', inpName.value.trim());
          await loadCategories();
          showToast('تمت إضافة القسم بنجاح');
          activateTab('categories');
        } catch (err) {
          showToast('تعذر إضافة القسم: ' + (err.message || ''), 'error');
          addBtn.disabled = false;
          addBtn.textContent = '+ إضافة القسم';
        }
      };
      contentArea.appendChild(addForm);

      state.categories.forEach((cat) => {
        const row = el('div', 'bank-card');
        row.style.marginBottom = '8px';

        const leftInfo = el('div');
        leftInfo.style.display = 'flex';
        leftInfo.style.alignItems = 'center';
        leftInfo.style.gap = '6px';
        leftInfo.appendChild(buildCategoryIconEl(cat, true));
        leftInfo.appendChild(el('span', '', `${cat.name} — ${cat.is_visible ? 'ظاهر' : 'مخفي'}`));
        row.appendChild(leftInfo);

        const btns = el('div');
        btns.style.display = 'flex';
        btns.style.flexWrap = 'wrap';
        btns.style.gap = '6px';

        const editNameBtn = el('button', 'btn btn-outline btn-sm', '✏️ الاسم');
        editNameBtn.onclick = async () => {
          const newName = window.prompt('أدخل الاسم الجديد للقسم:', cat.name);
          if (!newName || !newName.trim() || newName.trim() === cat.name) return;
          const { error } = await sb.from('categories').update({ name: newName.trim() }).eq('slug', cat.slug);
          if (error) return showToast('تعذر تعديل اسم القسم', 'error');
          await logAudit('تعديل اسم قسم', `${cat.name} -> ${newName.trim()}`);
          await loadCategories();
          showToast('تم تعديل اسم القسم');
          activateTab('categories');
        };

        const changeIconBtn = el('button', 'btn btn-outline btn-sm', '🖼️ الأيقونة');
        changeIconBtn.onclick = () => {
          const picker = document.createElement('input');
          picker.type = 'file';
          picker.accept = 'image/png,image/webp,image/svg+xml,image/jpeg';
          picker.onchange = async () => {
            if (!picker.files || !picker.files[0]) return;
            changeIconBtn.disabled = true;
            changeIconBtn.textContent = 'جاري الرفع...';
            try {
              const url = await uploadCatIcon(picker.files[0]);
              const { error } = await sb.from('categories').update({ icon: url }).eq('slug', cat.slug);
              if (error) throw error;
              await logAudit('تغيير أيقونة قسم', cat.name);
              await loadCategories();
              showToast(`تم تحديث أيقونة قسم "${cat.name}"`);
              activateTab('categories');
            } catch (err) {
              showToast('فشل رفع الأيقونة: ' + (err.message || ''), 'error');
              changeIconBtn.disabled = false;
              changeIconBtn.textContent = '🖼️ الأيقونة';
            }
          };
          picker.click();
        };

        const tog = el('button', 'btn btn-secondary btn-sm', cat.is_visible ? 'إخفاء' : 'إظهار');
        tog.onclick = async () => {
          await sb.from('categories').update({ is_visible: !cat.is_visible }).eq('slug', cat.slug);
          await logAudit(cat.is_visible ? 'إخفاء قسم' : 'إظهار قسم', cat.name);
          await loadCategories();
          showToast('تم تحديث حالة القسم');
          activateTab('categories');
        };

        btns.appendChild(editNameBtn);
        btns.appendChild(changeIconBtn);
        btns.appendChild(tog);
        row.appendChild(btns);
        contentArea.appendChild(row);
      });
    }

    if (tabId === 'banners') {
      const form = el('form');
      form.style.display = 'flex';
      form.style.flexDirection = 'column';
      form.style.gap = '8px';
      form.style.marginBottom = '14px';

      const bTitle = el('input', 'form-control');
      bTitle.placeholder = 'عنوان البنر';
      bTitle.required = true;

      const bImg = el('input', 'form-control');
      bImg.placeholder = 'رابط صورة البنر (https://...)';
      bImg.required = true;

      const bLink = el('input', 'form-control');
      bLink.placeholder = 'رابط التوجيه عند الضغط (اختياري)';

      const addB = el('button', 'btn btn-primary btn-sm', '+ إضافة بنر');
      addB.type = 'submit';

      form.appendChild(bTitle);
      form.appendChild(bImg);
      form.appendChild(bLink);
      form.appendChild(addB);

      form.onsubmit = async (e) => {
        e.preventDefault();
        await sb.from('banners').insert({
          title: bTitle.value.trim(),
          image_url: bImg.value.trim(),
          link_url: bLink.value.trim() || null,
          is_active: true,
          sort_order: 1
        });
        await logAudit('إضافة بنر', bTitle.value.trim());
        await loadBanners();
        showToast('تمت إضافة البنر');
        activateTab('banners');
      };
      contentArea.appendChild(form);

      const { data: allBanners } = await sb.from('banners').select('*').order('sort_order');
      (allBanners || []).forEach((b) => {
        const row = el('div', 'bank-card');
        row.style.marginBottom = '8px';
        row.appendChild(el('span', '', `${b.title} (${b.is_active ? 'مفعّل' : 'متوقف'})`));
        const btns = el('div');
        btns.style.display = 'flex';
        btns.style.gap = '6px';

        const tog = el('button', 'btn btn-outline btn-sm', b.is_active ? 'إيقاف' : 'تفعيل');
        tog.onclick = async () => {
          await sb.from('banners').update({ is_active: !b.is_active }).eq('id', b.id);
          await loadBanners();
          activateTab('banners');
        };
        const del = el('button', 'btn btn-danger btn-sm', 'حذف');
        del.onclick = async () => {
          await sb.from('banners').delete().eq('id', b.id);
          await logAudit('حذف بنر', b.title);
          await loadBanners();
          activateTab('banners');
        };
        btns.appendChild(tog);
        btns.appendChild(del);
        row.appendChild(btns);
        contentArea.appendChild(row);
      });
    }

    if (tabId === 'settings') {
      const s = state.settings || {};
      const form = el('form');
      form.style.display = 'flex';
      form.style.flexDirection = 'column';
      form.style.gap = '10px';

      const togglesBox = el('div', 'perm-grid');

      const mkCheck = (label, checked) => {
        const l = el('label', 'checkbox-label');
        const c = el('input');
        c.type = 'checkbox';
        c.checked = Boolean(checked);
        l.appendChild(c);
        l.appendChild(el('span', '', label));
        togglesBox.appendChild(l);
        return c;
      };

      const chkMaint = mkCheck('🛠️ تفعيل وضع الصيانة (إغلاق الموقع للزوار)', s.maintenance_mode);
      const chkApproval = mkCheck('⏳ مراجعة الإعلانات قبل النشر (للطوارئ)', s.require_ad_approval);
      const chkVideo = mkCheck('🎬 السماح برفع فيديو في الإعلانات', s.allow_ad_video);
      form.appendChild(togglesBox);

      const fields = [
        { key: 'maintenance_message', label: 'رسالة وضع الصيانة للزوار', val: s.maintenance_message },
        { key: 'max_ad_images', label: 'الحد الأقصى لصور الإعلان الواحد', val: s.max_ad_images ?? 4, type: 'number' },
        { key: 'max_video_mb', label: 'الحد الأقصى لحجم الفيديو (بالميجابايت)', val: s.max_video_mb ?? 15, type: 'number' },
        { key: 'admin_whatsapp', label: 'واتساب الإدارة (967...)', val: s.admin_whatsapp },
        { key: 'recipient_name', label: 'اسم المستلم للتحويلات', val: s.recipient_name },
        { key: 'kuraimi_account', label: 'رقم حساب الكريمي', val: s.kuraimi_account },
        { key: 'qutaibi_account', label: 'رقم حساب القطيبي', val: s.qutaibi_account },
        { key: 'e_wallets', label: 'المحافظ الإلكترونية', val: s.e_wallets },
        { key: 'pin_price', label: 'سعر تثبيت الإعلان', val: s.pin_price },
        { key: 'banner_price', label: 'سعر البنر الإعلاني', val: s.banner_price },
        { key: 'seasonal_banner', label: 'شريط التنبيه الموسمي أعلى الموقع (اتركه فارغاً لإخفائه)', val: s.seasonal_banner }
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
          if (k === 'max_ad_images' || k === 'max_video_mb') {
            upd[k] = Math.max(1, Number(inputs[k].value) || 4);
          } else {
            upd[k] = inputs[k].value.trim();
          }
        });

        const { error } = await sb.from('site_settings').update(upd).eq('id', 1);
        if (error) {
          showToast('تعذر حفظ الإعدادات', 'error');
        } else {
          await logAudit('تحديث إعدادات الموقع', upd.maintenance_mode ? 'وضع الصيانة مفعّل' : 'تم حفظ الإعدادات');
          await loadSiteSettings();
          applyMaintenanceMode();
          showToast('تم حفظ إعدادات الموقع بنجاح');
        }
      };
      contentArea.appendChild(form);
    }

    if (tabId === 'moderators' && state.isSuperAdmin) {
      const form = el('form');
      form.style.display = 'flex';
      form.style.flexDirection = 'column';
      form.style.gap = '10px';
      form.style.marginBottom = '16px';
      form.appendChild(el('h4', '', '+ إضافة أو تحديث صلاحيات مشرف (بإيميل Google)'));

      const inpEmail = el('input', 'form-control');
      inpEmail.type = 'email';
      inpEmail.required = true;
      inpEmail.placeholder = 'أدخل بريد Google للمشرف (example@gmail.com)';
      form.appendChild(inpEmail);

      const permGrid = el('div', 'perm-grid');
      const mkP = (label, def = false) => {
        const l = el('label', 'checkbox-label');
        const c = el('input');
        c.type = 'checkbox';
        c.checked = def;
        l.appendChild(c);
        l.appendChild(el('span', '', label));
        permGrid.appendChild(l);
        return c;
      };

      const pRep = mkP('🚩 البلاغات وحذف الإعلانات والموافقة', true);
      const pPin = mkP('📌 تثبيت الإعلانات');
      const pMove = mkP('📂 نقل الإعلان لقسم آخر');
      const pUsers = mkP('👥 توثيق وحظر الأعضاء');
      const pBan = mkP('🖼 إدارة الأقسام والبنرات');
      const pSet = mkP('⚙️ تعديل الإعدادات والدفع');
      form.appendChild(permGrid);

      const saveModBtn = el('button', 'btn btn-primary btn-sm', 'حفظ المشرف وصلاحياته');
      saveModBtn.type = 'submit';
      form.appendChild(saveModBtn);

      form.onsubmit = async (e) => {
        e.preventDefault();
        const email = inpEmail.value.trim().toLowerCase();
        const { error } = await sb.from('moderators').upsert({
          email,
          can_reports: pRep.checked,
          can_pin: pPin.checked,
          can_move_category: pMove.checked,
          can_users: pUsers.checked,
          can_banners: pBan.checked,
          can_settings: pSet.checked
        });
        if (error) {
          showToast('تعذر حفظ المشرف: ' + error.message, 'error');
        } else {
          await logAudit('إضافة/تعديل مشرف', email);
          showToast('تم حفظ المشرف وصلاحياته بنجاح');
          activateTab('moderators');
        }
      };
      contentArea.appendChild(form);

      const { data: mods } = await sb.from('moderators').select('*').order('added_at', { ascending: false });
      if (!mods || mods.length === 0) {
        contentArea.appendChild(el('p', 'status-box', 'لا يوجد مشرفون مضافون حالياً.'));
        return;
      }

      mods.forEach((m) => {
        const row = el('div', 'bank-card');
        row.style.marginBottom = '8px';
        const permsText = [
          m.can_reports ? 'بلاغات/حذف' : '',
          m.can_pin ? 'تثبيت' : '',
          m.can_move_category ? 'نقل قسم' : '',
          m.can_users ? 'أعضاء/حظر' : '',
          m.can_banners ? 'أقسام/بنرات' : '',
          m.can_settings ? 'إعدادات' : ''
        ].filter(Boolean).join(' • ');

        const info = el('div');
        info.appendChild(el('strong', '', m.email));
        info.appendChild(el('div', 'hint-text', permsText || 'بدون صلاحيات'));
        row.appendChild(info);

        const delM = el('button', 'btn btn-danger btn-sm', 'سحب الصلاحية');
        delM.onclick = async () => {
          if (!window.confirm(`هل تريد سحب صلاحيات الإشراف من ${m.email}؟`)) return;
          await sb.from('moderators').delete().eq('email', m.email);
          await logAudit('سحب صلاحية مشرف', m.email);
          showToast('تم سحب صلاحيات المشرف');
          activateTab('moderators');
        };
        row.appendChild(delM);
        contentArea.appendChild(row);
      });
    }

    if (tabId === 'audit' && state.isSuperAdmin) {
      const { data: logs } = await sb
        .from('audit_logs')
        .select('*')
        .order('created_at', { ascending: false })
        .limit(60);

      if (!logs || logs.length === 0) {
        contentArea.appendChild(el('p', 'status-box', 'سجل النشاط فارغ حالياً.'));
        return;
      }

      logs.forEach((l) => {
        const item = el('div', 'comment-item');
        item.appendChild(el('strong', '', `${l.action} — بواسطة: ${l.actor_name || l.actor_email}`));
        if (l.details) item.appendChild(el('p', '', l.details));
        item.appendChild(el('small', 'hint-text', timeAgo(l.created_at)));
        contentArea.appendChild(item);
      });
    }
  };

  tabs.forEach((t) => {
    const b = el('button', 'tab-btn', t.label);
    b.dataset.tab = t.id;
    b.onclick = () => activateTab(t.id);
    tabsBar.appendChild(b);
  });

  card.appendChild(tabsBar);
  card.appendChild(contentArea);
  container.appendChild(card);

  if (tabs.length > 0) activateTab(tabs[0].id);
}

async function adminBanUser(userId, email, userName) {
  if (!window.confirm(`تحذير: هل تريد حظر "${userName || email}" نهائياً ومسح جميع إعلاناته وتعليقاته؟`)) return;
  const { error } = await sb.rpc('admin_ban_user', {
    p_user_id: userId,
    p_email: email || '',
    p_reason: 'مخالفة شروط الموقع'
  });
  if (error) {
    showToast('تعذر حظر الحساب: ' + error.message, 'error');
  } else {
    await logAudit('حظر نهائي', `${userName || ''} (${email || ''})`);
    showToast('تم حظر الحساب ومسح جميع إعلاناته نهائياً');
  }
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
  if (window.location.pathname !== '/') {
    window.history.pushState({}, '', '/');
  }
  switchView('homeView');
  if (reloadAds || state.ads.length === 0) {
    fetchAds(true);
  }
}

async function handleInitialRoute() {
  const path = window.location.pathname;
  const adMatch = path.match(/^\/ad\/([^/]+)\/?$/);
  if (adMatch) {
    await openAdDetail(decodeURIComponent(adMatch[1]), false);
    return;
  }

  const params = new URLSearchParams(window.location.search);
  const qParam = params.get('q');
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
  if (f.category) count++;
  if (f.ad_type) count++;
  if (f.governorate) count++;
  if (f.district) count++;
  if (f.currency) count++;
  if (f.condition) count++;
  if (f.price_min !== '') count++;
  if (f.price_max !== '') count++;
  if (f.hide_sold) count++;

  const badge = document.getElementById('activeFiltersBadge');
  if (count > 0) {
    badge.textContent = String(count);
    badge.classList.remove('hidden');
  } else {
    badge.classList.add('hidden');
  }
}

function bindGlobalEvents() {
  document.getElementById('themeToggleBtn').onclick = toggleTheme;
  document.getElementById('googleLoginBtn').onclick = loginWithGoogle;
  document.getElementById('maintenanceLoginBtn').onclick = loginWithGoogle;
  document.getElementById('logoutBtn').onclick = logoutUser;
  document.getElementById('openNewAdBtn').onclick = openNewAdModal;
  document.getElementById('closeModalBtn').onclick = closeModal;
  document.getElementById('loadMoreBtn').onclick = () => fetchAds(false);

  document.getElementById('brandHomeLink').onclick = (e) => {
    e.preventDefault();
    selectCategory('');
  };

  const notifBtn = document.getElementById('notifBtn');
  const notifDropdown = document.getElementById('notifDropdown');
  if (notifBtn && notifDropdown) {
    notifBtn.onclick = (e) => {
      e.stopPropagation();
      notifDropdown.classList.toggle('hidden');
      document.getElementById('userDropdown').classList.add('hidden');
    };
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
    btn.onclick = () => {
      userDropdown.classList.add('hidden');
      openSubPage(btn.dataset.nav);
    };
  });

  document.getElementById('toggleFiltersBtn').onclick = () => {
    document.getElementById('filtersBox').classList.toggle('hidden');
  };

  let searchTimer = null;
  document.getElementById('searchInput').oninput = (e) => {
    clearTimeout(searchTimer);
    searchTimer = setTimeout(() => {
      state.filters.q = e.target.value;
      fetchAds(true);
    }, 350);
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

  filterDist.onchange = () => {
    state.filters.district = filterDist.value;
    updateActiveFiltersBadge();
    fetchAds(true);
  };

  document.getElementById('filterCategory').onchange = (e) => {
    state.filters.category = e.target.value;
    renderCategoriesUI();
    updateActiveFiltersBadge();
    fetchAds(true);
  };

  document.getElementById('filterAdType').onchange = (e) => {
    state.filters.ad_type = e.target.value;
    updateActiveFiltersBadge();
    fetchAds(true);
  };

  const filterCurr = document.getElementById('filterCurrency');
  const priceHint = document.getElementById('priceSortHint');
  filterCurr.onchange = () => {
    state.filters.currency = filterCurr.value;
    if ((!filterCurr.value || filterCurr.value === 'NEGOTIABLE') &&
        (state.filters.sort === 'price_asc' || state.filters.sort === 'price_desc')) {
      state.filters.sort = 'newest';
      document.querySelectorAll('.sort-btn').forEach((b) => {
        b.classList.toggle('active', b.dataset.sort === 'newest');
      });
    }
    priceHint.classList.add('hidden');
    updateActiveFiltersBadge();
    fetchAds(true);
  };

  document.getElementById('filterCondition').onchange = (e) => {
    state.filters.condition = e.target.value;
    updateActiveFiltersBadge();
    fetchAds(true);
  };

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

  document.getElementById('filterHideSold').onchange = (e) => {
    state.filters.hide_sold = e.target.checked;
    updateActiveFiltersBadge();
    fetchAds(true);
  };

  document.getElementById('resetFiltersBtn').onclick = () => {
    state.filters = {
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
    };
    document.getElementById('searchInput').value = '';
    document.getElementById('filterCategory').value = '';
    document.getElementById('filterAdType').value = '';
    filterGov.value = '';
    populateDistricts('', filterDist, 'كل المديريات', false);
    filterCurr.value = '';
    document.getElementById('filterCondition').value = '';
    document.getElementById('filterPriceMin').value = '';
    document.getElementById('filterPriceMax').value = '';
    document.getElementById('filterHideSold').checked = false;
    priceHint.classList.add('hidden');
    renderCategoriesUI();
    updateActiveFiltersBadge();
    document.querySelectorAll('.sort-btn').forEach((b) => {
      b.classList.toggle('active', b.dataset.sort === 'newest');
    });
    fetchAds(true);
  };

  document.querySelectorAll('.sort-btn').forEach((btn) => {
    btn.onclick = () => {
      const sortMode = btn.dataset.sort;
      if ((sortMode === 'price_asc' || sortMode === 'price_desc') &&
          (!state.filters.currency || state.filters.currency === 'NEGOTIABLE')) {
        priceHint.classList.remove('hidden');
        document.getElementById('filtersBox').classList.remove('hidden');
        showToast('اختر عملة محددة (ريال يمني أو سعودي أو دولار) لترتيب الأسعار بدقة', 'warn');
        return;
      }
      priceHint.classList.add('hidden');
      state.filters.sort = sortMode;
      document.querySelectorAll('.sort-btn').forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      fetchAds(true);
    };
  });

  window.addEventListener('popstate', () => {
    handleInitialRoute();
  });
}

// =========================================================
// تفعيل القائمة الجانبية (زر ☰ في الهيدر)
// =========================================================
(function initSideDrawer() {
  const openBtn = document.getElementById('openDrawerBtn');
  const closeBtn = document.getElementById('closeDrawerBtn');
  const drawer = document.getElementById('sideDrawer');
  const backdrop = document.getElementById('sideDrawerBackdrop');
  const homeBtn = document.getElementById('drawerHomeBtn');

  if (!openBtn || !drawer || !backdrop) return;

  const openDrawer = () => {
    drawer.classList.remove('hidden');
    backdrop.classList.remove('hidden');
  };

  const closeDrawer = () => {
    drawer.classList.add('hidden');
    backdrop.classList.add('hidden');
  };

  openBtn.addEventListener('click', openDrawer);
  if (closeBtn) closeBtn.addEventListener('click', closeDrawer);
  backdrop.addEventListener('click', closeDrawer);

  if (homeBtn) {
    homeBtn.addEventListener('click', () => {
      closeDrawer();
      selectCategory('');
    });
  }

  drawer.querySelectorAll('[data-page]').forEach((btn) => {
    btn.addEventListener('click', () => {
      closeDrawer();
      openSubPage(btn.dataset.page);
    });
  });
})();

// =========================================================
// تفعيل الشريط السفلي + تبديل العرض (شبكة / قائمة)
// =========================================================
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
    const savedMode = localStorage.getItem('luqta_view_mode') || 'grid';
    applyViewMode(savedMode);
    viewGridBtn.addEventListener('click', () => applyViewMode('grid'));
    viewListBtn.addEventListener('click', () => applyViewMode('list'));
  }

  const bottomHomeBtn = document.getElementById('bottomHomeBtn');
  const bottomFavBtn = document.getElementById('bottomFavBtn');
  const bottomAddBtn = document.getElementById('bottomAddBtn');
  const bottomMyAdsBtn = document.getElementById('bottomMyAdsBtn');
  const bottomAccountBtn = document.getElementById('bottomAccountBtn');

  const setBottomActive = (activeBtn) => {
    document.querySelectorAll('.bottom-nav-item').forEach((btn) => {
      btn.classList.toggle('active', btn === activeBtn);
    });
  };

  if (bottomHomeBtn) {
    bottomHomeBtn.addEventListener('click', () => {
      setBottomActive(bottomHomeBtn);
      navigateHome(false);
    });
  }

  if (bottomFavBtn) {
    bottomFavBtn.addEventListener('click', () => {
      if (state.user) setBottomActive(bottomFavBtn);
      openSubPage('favorites');
    });
  }

  if (bottomAddBtn) {
    bottomAddBtn.addEventListener('click', () => {
      openNewAdModal();
    });
  }

  if (bottomMyAdsBtn) {
    bottomMyAdsBtn.addEventListener('click', () => {
      if (state.user) setBottomActive(bottomMyAdsBtn);
      openSubPage('my-ads');
    });
  }

  if (bottomAccountBtn) {
    bottomAccountBtn.addEventListener('click', () => {
      if (state.user) {
        setBottomActive(bottomAccountBtn);
        openSubPage('account');
      } else {
        openLoginPromptModal('سجّل الدخول بحساب Google للوصول إلى حسابك ونشر الإعلانات');
      }
    });
  }
})();
