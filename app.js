const SB_URL = 'https://zyhzliinjkpndtkggzye.supabase.co';
const SB_KEY = 'sb_publishable_9QckH-I84u-VA4aqzS8-mw_O8tpS2Z3';
const sb = supabase.createClient(SB_URL, SB_KEY);

const GOVS = ['صنعاء','عدن','تعز','حضرموت','إب','الحديدة','مأرب','ذمار','لحج','أبين','شبوة','البيضاء','الضالع','حجة','عمران','صعدة','صنعاء (المحافظة)','المهرة','المحويت','ريمة','الجوف','أرخبيل سقطرى'];
let CATS = [['cars','السيارات والمركبات'],['real-estate','العقارات والأراضي'],['phones-electronics','الهواتف والإلكترونيات'],['solar-batteries','الطاقة الشمسية والبطاريات'],['furniture-home','الأثاث والمنزل'],['jobs-services','الوظائف والخدمات'],['misc','متفرقات']];
const CUR = { YER: 'ر.ي', SAR: 'ر.س', USD: '$' };
const PER = 16;
const $ = s => document.querySelector(s);
let user = null, page = 0, isAdmin = false, HIDDEN = [];

const E = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; };
const opts = (s, arr, first) => {
  s.replaceChildren();
  if (first) s.append(new Option(first, ''));
  arr.forEach(a => s.append(Array.isArray(a) ? new Option(a[1], a[0]) : new Option(a, a)));
};
const price = a => (a.currency === 'NEGOTIABLE' || a.price == null) ? 'على السوم' : Number(a.price).toLocaleString('en') + ' ' + CUR[a.currency];

// يحوّل أي صيغة رقم يمني إلى الصيغة الدولية 967XXXXXXXXX
function phone(v) {
  let d = (v || '').replace(/\D/g, '');
  if (d.startsWith('00967')) d = d.slice(2);
  if (d.startsWith('967')) return /^967\d{7,9}$/.test(d) ? d : null;
  d = d.replace(/^0+/, '');
  return /^\d{7,9}$/.test(d) ? '967' + d : null;
}

const catName = s => (CATS.find(c => c[0] === s) || [0, ''])[1];
function thumb(a) {
  if (a.images && a.images.length) { const i = E('img'); i.src = a.images[0]; i.alt = a.title; i.loading = 'lazy'; return i; }
  return E('div', 'ph', catName(a.category));
}
// يضغط الصورة داخل جوال المستخدم إلى WebP بحجم أقل من 450KB
async function compress(file) {
  try {
    const bmp = await createImageBitmap(file);
    const s = Math.min(1, 1000 / Math.max(bmp.width, bmp.height));
    const c = document.createElement('canvas'); c.width = Math.round(bmp.width * s); c.height = Math.round(bmp.height * s);
    c.getContext('2d').drawImage(bmp, 0, 0, c.width, c.height);
    const t = c.toDataURL('image/webp').startsWith('data:image/webp') ? 'image/webp' : 'image/jpeg';
    for (const q of [0.8, 0.65, 0.5, 0.35]) { const b = await new Promise(r => c.toBlob(r, t, q)); if (b && b.size <= 450000) return b; }
  } catch (e) {}
  return null;
}

async function loadCats() {
  const { data } = await sb.from('categories').select('slug,name,is_visible').order('sort_order');
  if (data && data.length) {
    CATS = data.filter(c => c.is_visible).map(c => [c.slug, c.name]);
    HIDDEN = data.filter(c => !c.is_visible).map(c => c.slug);
  }
  opts($('#cat'), CATS, 'كل الأقسام');
}
async function checkAdmin() {
  isAdmin = false;
  if (user) { const r = await sb.from('profiles').select('is_admin').eq('id', user.id).maybeSingle(); isAdmin = !!(r.data && r.data.is_admin); }
  nav();
}
async function catManager() {
  const { data } = await sb.from('categories').select('slug,name,sort_order,is_visible').order('sort_order');
  const d = $('#dlg'); d.replaceChildren(E('h2', 0, 'إدارة الأقسام'));
  const done = async () => { await loadCats(); catManager(); load(true); };
  const add = E('form', 'row'), inp = E('input');
  inp.placeholder = 'اسم القسم الجديد'; inp.maxLength = 40; inp.required = true;
  add.append(inp, E('button', 'btn', 'إضافة'));
  add.onsubmit = async e => {
    e.preventDefault();
    const max = Math.max(0, ...data.map(c => c.sort_order));
    const { error } = await sb.from('categories').insert({ slug: 'c' + Date.now().toString(36), name: inp.value.trim(), sort_order: max + 1, is_visible: true });
    if (error) alert(error.message); else done();
  };
  d.append(add);
  data.forEach((c, i) => {
    const r = E('div', 'row'); r.append(E('b', 0, c.name + (c.is_visible ? '' : ' (مخفي)')));
    const act = (t, fn) => { const b = E('button', 'btn alt', t); b.onclick = async () => { const x = await fn(); if (x && x.error) alert(x.error.message); else done(); }; r.append(b); };
    const swap = o => async () => {
      const r1 = await sb.from('categories').update({ sort_order: o.sort_order }).eq('slug', c.slug);
      if (r1.error) return r1;
      return sb.from('categories').update({ sort_order: c.sort_order }).eq('slug', o.slug);
    };
    act(c.is_visible ? 'إخفاء' : 'إظهار', () => sb.from('categories').update({ is_visible: !c.is_visible }).eq('slug', c.slug));
    if (i > 0) act('↑', swap(data[i - 1]));
    if (i < data.length - 1) act('↓', swap(data[i + 1]));
    act('تعديل', () => { const n = prompt('الاسم الجديد للقسم', c.name); return n && n.trim() ? sb.from('categories').update({ name: n.trim() }).eq('slug', c.slug) : {}; });
    act('حذف', async () => {
      if (!confirm('حذف قسم ' + c.name + '؟')) return {};
      const n = await sb.from('ads').select('id', { count: 'exact', head: true }).eq('category', c.slug);
      if (n.count > 0) { alert('في هذا القسم ' + n.count + ' إعلان، فلا يمكن حذفه. استخدم الإخفاء بدلاً من ذلك.'); return {}; }
      return sb.from('categories').delete().eq('slug', c.slug);
    });
    d.append(r);
  });
  d.append(E('p'), closeBtn(d)); if (!d.open) d.showModal();
}

function login() {
  sb.auth.signInWithOAuth({ provider: 'google', options: { redirectTo: location.origin + location.pathname } });
}

function nav() {
  const n = $('#nav'); n.replaceChildren();
  const b = (t, f, alt) => { const x = E('button', 'btn' + (alt ? ' alt' : ''), t); x.onclick = f; n.append(x); };
  if (user) { b('+ إعلان', form); b('إعلاناتي', mine, 1); if (isAdmin) b('إدارة الأقسام', catManager, 1); b('خروج', () => sb.auth.signOut(), 1); }
  else b('دخول بجوجل', login);
}

function card(a) {
  const c = E('article', 'card' + (a.is_sold ? ' sold' : ''));
  c.tabIndex = 0;
  if (a.is_sold) c.append(E('span', 'tag', 'تم البيع'));
  c.append(thumb(a), E('h3', 0, a.title), E('p', 'pr', price(a)),
    E('p', 'mt', a.governorate + (a.district ? ' - ' + a.district : '') + ' • ' + (a.ad_type === 'wanted' ? 'مطلوب' : 'للبيع')));
  c.onclick = () => show(a);
  c.onkeydown = e => { if (e.key === 'Enter') show(a); };
  return c;
}

async function load(reset) {
  if (reset) { page = 0; $('#list').replaceChildren(); }
  const v = id => $('#' + id).value;
  let q = sb.from('ads').select('*').range(page * PER, page * PER + PER - 1);
  if (v('cat')) q = q.eq('category', v('cat'));
  if (v('gov')) q = q.eq('governorate', v('gov'));
  if (v('type')) q = q.eq('ad_type', v('type'));
  if (v('dist')) q = q.eq('district', v('dist'));
  if (v('cur')) q = q.eq('currency', v('cur'));
  if (v('cond')) q = q.eq('condition', v('cond'));
  if (HIDDEN.length) q = q.not('category', 'in', '(' + HIDDEN.join(',') + ')');
  if ($('#hs').checked) q = q.eq('is_sold', false);
  const s = v('q').trim().replace(/[%_,()]/g, ' ');
  if (s) q = q.ilike('title', '%' + s + '%');
  const o = { new: ['bumped_at', false], cheap: ['price', true], exp: ['price', false], views: ['views', false] }[v('sort')];
  q = q.order(o[0], { ascending: o[1], nullsFirst: false });
  const { data, error } = await q;
  if (error) { $('#msg').textContent = 'تعذر تحميل الإعلانات، حدّث الصفحة.'; return; }
  data.forEach(a => $('#list').append(card(a)));
  $('#more').hidden = data.length < PER;
  $('#msg').textContent = $('#list').children.length ? '' : 'لا توجد إعلانات مطابقة. جرّب تغيير الفلاتر.';
  page++;
}

function closeBtn(d) { const c = E('button', 'btn alt', 'إغلاق'); c.type = 'button'; c.onclick = () => d.close(); return c; }

async function show(a) {
  sb.rpc('increment_views', { p_ad: a.id });
  const d = $('#dlg');
  d.replaceChildren(E('h2', 0, a.title), E('p', 'pr', price(a)),
    E('p', 'mt', a.governorate + (a.district ? ' - ' + a.district : '') + ' • ' + (a.condition === 'new' ? 'جديد' : a.condition === 'used' ? 'مستعمل' : '')),
    E('p', 0, a.description || ''));
  if (a.images && a.images.length) {
    const g = E('div', 'gal');
    a.images.forEach(u => { const i = E('img'); i.src = u; i.alt = a.title; i.loading = 'lazy'; g.append(i); });
    d.append(g);
  }
  if (a.is_sold) d.append(E('p', 'tag', 'تم البيع'));
  else {
    const w = E('a', 'btn', 'واتساب');
    w.href = 'https://wa.me/' + a.phone + '?text=' + encodeURIComponent('مرحباً، بخصوص إعلانك في لقطة يمن: ' + a.title);
    w.target = '_blank'; w.rel = 'noopener';
    const t = E('a', 'btn alt', 'اتصال'); t.href = 'tel:+' + a.phone;
    d.append(w, ' ', t, ' ');
  }
  const sh = E('a', 'btn alt', 'مشاركة');
  sh.href = 'https://wa.me/?text=' + encodeURIComponent(a.title + ' - ' + price(a) + '\n' + location.origin + location.pathname + '#' + a.id);
  sh.target = '_blank'; sh.rel = 'noopener';
  d.append(sh, ' ', closeBtn(d));
  d.showModal();
}

function form() {
  const d = $('#dlg');
  const f = E('form');
  f.innerHTML = '<h2>إعلان جديد</h2><input name="title" placeholder="عنوان الإعلان" maxlength="100" required><textarea name="description" rows="3" placeholder="الوصف" maxlength="2000"></textarea><select name="category"></select><select name="ad_type"><option value="sale">للبيع</option><option value="wanted">مطلوب</option></select><select name="governorate" required></select><select name="district"></select><input name="district_other" placeholder="اكتب اسم الحي" maxlength="60" hidden><input name="price" type="number" min="0" step="any" placeholder="السعر"><select name="currency"><option value="YER">ريال يمني</option><option value="SAR">ريال سعودي</option><option value="USD">دولار</option><option value="NEGOTIABLE">على السوم</option></select><select name="condition"><option value="">الحالة</option><option value="new">جديد</option><option value="used">مستعمل</option></select><label>صور الإعلان (اختياري، حتى 4)<input id="pics" type="file" accept="image/*" multiple></label><div class="prev" id="prev"></div><input name="phone" type="tel" placeholder="رقم الواتساب (إلزامي)" required><label><input type="checkbox" required style="width:auto"> أوافق على شروط الاستخدام وسياسة الخصوصية</label><p class="err" id="err"></p><div><button class="btn">نشر الإعلان</button></div>';
  opts(f.category, CATS); opts(f.governorate, GOVS, 'المحافظة');
  const dsel = f.district, doth = f.district_other;
  const fillD = () => { opts(dsel, (LOC[f.governorate.value] || []).concat('حي آخر'), 'الحي أو المديرية'); doth.hidden = true; };
  fillD(); f.governorate.onchange = fillD; dsel.onchange = () => { doth.hidden = dsel.value !== 'حي آخر'; };
  f.lastChild.append(' ', closeBtn(d));
  const pics = [], pr = f.querySelector('#prev');
  const draw = () => {
    pr.replaceChildren();
    pics.forEach((x, i) => {
      const w = E('div'), im = E('img'), b = E('button', 'btn alt', '×');
      im.src = x.url; im.alt = ''; b.type = 'button'; b.onclick = () => { pics.splice(i, 1); draw(); };
      w.append(im, b); pr.append(w);
    });
  };
  f.querySelector('#pics').onchange = async e => {
    for (const file of e.target.files) {
      if (pics.length >= 4) break;
      const blob = await compress(file);
      if (!blob) { $('#err').textContent = 'تعذر ضغط إحدى الصور'; continue; }
      pics.push({ blob, ext: blob.type === 'image/webp' ? 'webp' : 'jpg', url: URL.createObjectURL(blob) });
    }
    e.target.value = ''; draw();
  };
  f.onsubmit = async e => {
    e.preventDefault();
    const v = Object.fromEntries(new FormData(f));
    const p = phone(v.phone);
    if (!p) { $('#err').textContent = 'رقم الهاتف غير صحيح. مثال: 777123456'; return; }
    const row = { title: v.title.trim(), description: v.description.trim() || null, category: v.category, ad_type: v.ad_type, governorate: v.governorate, district: (v.district === 'حي آخر' ? (v.district_other || '').trim() : v.district) || null, price: v.price === '' ? null : +v.price, currency: v.currency, condition: v.condition || null, phone: p };
    const btn = f.querySelector('button'); btn.disabled = true; btn.textContent = 'جاري النشر...';
    const reset = msg => { btn.disabled = false; btn.textContent = 'نشر الإعلان'; $('#err').textContent = msg; };
    const up = [];
    try {
      for (const x of pics) {
        const path = user.id + '/' + crypto.randomUUID() + '.' + x.ext;
        const r = await sb.storage.from('ad-images').upload(path, x.blob, { contentType: x.blob.type });
        if (r.error) throw r.error;
        up.push(path);
      }
    } catch (er) { if (up.length) sb.storage.from('ad-images').remove(up); return reset('تعذر رفع الصور: ' + er.message); }
    row.images = up.map(q => sb.storage.from('ad-images').getPublicUrl(q).data.publicUrl);
    const { error } = await sb.from('ads').insert(row);
    if (error) { if (up.length) sb.storage.from('ad-images').remove(up); return reset(error.message); }
    d.close(); load(true);
  };
  d.replaceChildren(f); d.showModal();
}

async function mine() {
  const { data } = await sb.from('ads').select('*').eq('user_id', user.id).order('created_at', { ascending: false });
  const d = $('#dlg');
  d.replaceChildren(E('h2', 0, 'إعلاناتي'));
  if (!data || !data.length) d.append(E('p', 'mt', 'لم تنشر أي إعلان بعد. اضغط "+ إعلان" لتبدأ.'));
  (data || []).forEach(a => {
    const r = E('div', 'row'); r.append(E('b', 0, a.title + (a.is_sold ? ' (مباع)' : '')));
    const act = (t, fn) => { const b = E('button', 'btn alt', t); b.onclick = fn; r.append(b); };
    act(a.is_sold ? 'إعادة الفتح' : 'تم البيع', async () => { await sb.from('ads').update({ is_sold: !a.is_sold }).eq('id', a.id); mine(); load(true); });
    act('تجديد', async () => { const { error } = await sb.from('ads').update({ bumped_at: new Date().toISOString() }).eq('id', a.id); if (error) alert(error.message); else { mine(); load(true); } });
    act('حذف', async () => { if (confirm('حذف الإعلان نهائياً؟')) { const ps = (a.images || []).map(u => decodeURIComponent(u.split('/ad-images/')[1])); if (ps.length) await sb.storage.from('ad-images').remove(ps); await sb.from('ads').delete().eq('id', a.id); mine(); load(true); } });
    d.append(r);
  });
  const x = E('button', 'btn alt', 'حذف حسابي نهائياً');
  x.onclick = async () => { if (confirm('سيتم حذف حسابك وكل إعلاناتك نهائياً. متأكد؟')) { await sb.rpc('delete_my_account'); await sb.auth.signOut(); d.close(); load(true); } };
  d.append(E('p'), x, ' ', closeBtn(d));
  d.showModal();
}

(async () => {
  await loadCats(); opts($('#gov'), GOVS, 'كل المحافظات');
  const fd = () => opts($('#dist'), LOC[$('#gov').value] || [], 'كل الأحياء');
  fd();
  ['cat', 'gov', 'dist', 'cur', 'cond', 'type', 'sort', 'hs'].forEach(i => $('#' + i).onchange = () => { if (i === 'gov') fd(); load(true); });
  let t; $('#q').oninput = () => { clearTimeout(t); t = setTimeout(() => load(true), 400); };
  $('#more').onclick = () => load();
  $('#dlg').onclick = e => { if (e.target === $('#dlg')) $('#dlg').close(); };
  sb.auth.onAuthStateChange((_e, s) => { user = s ? s.user : null; nav(); setTimeout(checkAdmin, 0); });
  const { data } = await sb.auth.getSession();
  user = data.session ? data.session.user : null; nav(); await checkAdmin();
  await load(true);
  const id = location.hash.slice(1);
  if (id) { const r = await sb.from('ads').select('*').eq('id', id).maybeSingle(); if (r.data) show(r.data); }
})();
