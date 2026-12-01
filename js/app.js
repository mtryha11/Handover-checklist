/* Raitek O&M Checklist – checklist bảo trì quý và nhận bàn giao O&M điện mặt trời.
 * Không cần server: dữ liệu lưu trong IndexedDB của trình duyệt trên điện thoại.
 */
(function () {
  'use strict';

  const CL = window.CHECKLIST;
  const PM = window.PM;
  const isPM = (x) => { x = x === undefined ? cur : x; return !!(x && x.info && x.info.purpose === 'pm'); };
  const ARTIFACT = !!window.__ARTIFACT__;
  if (ARTIFACT) document.documentElement.classList.add('artifact');
  const STANDALONE = (window.matchMedia && matchMedia('(display-mode: standalone)').matches) || navigator.standalone === true;
  const $app = document.getElementById('app');
  const $modal = document.getElementById('modal-root');
  const $toast = document.getElementById('toast');
  const $print = document.getElementById('print-root');

  /* ---------------- icons ---------------- */
  const sv = (d, extra = '') => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" ${extra}>${d}</svg>`;
  const I = {
    back: sv('<path d="M15 18l-6-6 6-6"/>'),
    chev: sv('<path d="M9 18l6-6-6-6"/>', 'class="chev"'),
    plus: sv('<path d="M12 5v14M5 12h14"/>'),
    check: sv('<path d="M20 6L9 17l-5-5"/>'),
    x: sv('<path d="M18 6L6 18M6 6l12 12"/>'),
    cam: sv('<path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z"/><circle cx="12" cy="13" r="4"/>'),
    img: sv('<rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="8.5" cy="8.5" r="1.5"/><path d="M21 15l-5-5L5 21"/>'),
    list: sv('<path d="M9 6h12M9 12h12M9 18h12"/><path d="M4 6l1 1 2-2M4 12l1 1 2-2M4 18l1 1 2-2"/>'),
    flag: sv('<path d="M4 15s1-1 4-1 5 2 8 2 4-1 4-1V3s-1 1-4 1-5-2-8-2-4 1-4 1z"/><path d="M4 22v-7"/>'),
    doc: sv('<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M14 2v6h6M8 13h8M8 17h8"/>'),
    info: sv('<circle cx="12" cy="12" r="10"/><path d="M12 16v-4M12 8h.01"/>'),
    gear: sv('<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/>'),
    search: sv('<circle cx="11" cy="11" r="8"/><path d="M21 21l-4.35-4.35"/>'),
    print: sv('<path d="M6 9V2h12v7M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2"/><rect x="6" y="14" width="12" height="8"/>'),
    table: sv('<rect x="3" y="3" width="18" height="18" rx="2"/><path d="M3 9h18M3 15h18M9 3v18"/>'),
    share: sv('<path d="M4 12v8a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-8M16 6l-4-4-4 4M12 2v13"/>'),
    copy: sv('<rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/>'),
    save: sv('<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M7 10l5 5 5-5M12 15V3"/>'),
    upload: sv('<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M17 8l-5-5-5 5M12 3v12"/>'),
    pin: sv('<path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/>'),
    pen: sv('<path d="M12 20h9M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z"/>'),
    trash: sv('<path d="M3 6h18M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2m3 0v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6"/>'),
    dup: sv('<rect x="8" y="8" width="13" height="13" rx="2"/><path d="M4 16V4a2 2 0 0 1 2-2h10"/>'),
    up: sv('<path d="M12 19V5M5 12l7-7 7 7"/>'),
    bolt: sv('<path d="M13 2L3 14h9l-1 8 10-12h-9l1-8z"/>'),
    rot: sv('<path d="M21 2v6h-6"/><path d="M21 13a9 9 0 1 1-3-7.7L21 8"/>'),
    mic: sv('<rect x="9" y="2" width="6" height="12" rx="3"/><path d="M5 10v1a7 7 0 0 0 14 0v-1M12 18v4M8 22h8"/>'),
    sun: sv('<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>')
  };
  const LOGO = window.RAITEK_LOGO ? `<img class="brand-mark" src="${window.RAITEK_LOGO}" alt="Raitek">` : '';

  /* ---------------- constants ---------------- */
  const ST = { ok: 'Đạt', nok: 'Không đạt', na: 'N/A' };
  const SEVS = {
    std: {
      A: { short: 'Nghiêm trọng', desc: 'Ảnh hưởng an toàn hoặc khả năng phát điện. Phải khắc phục trước khi nhận bàn giao.' },
      B: { short: 'Quan trọng', desc: 'Khắc phục trong thời hạn cam kết sau bàn giao (ví dụ 30 ngày).' },
      C: { short: 'Khuyến nghị', desc: 'Cải thiện, theo dõi thêm; không ảnh hưởng việc nhận bàn giao.' }
    },
    pm: {
      A: { short: 'Nghiêm trọng', desc: 'Nguy cơ mất an toàn hoặc đang mất sản lượng. Xử lý ngay hoặc báo chủ đầu tư trong ngày.' },
      B: { short: 'Quan trọng', desc: 'Xử lý trước đợt bảo trì kế tiếp.' },
      C: { short: 'Theo dõi', desc: 'Chưa ảnh hưởng vận hành; theo dõi và kiểm tra lại ở đợt sau.' }
    }
  };
  const sevOf = () => SEVS[isPM() ? 'pm' : 'std'];
  const PURPOSE = {
    handover: { label: 'Nhận bàn giao O&M', title: 'Biên bản kiểm tra hiện trạng và nhận bàn giao O&M' },
    audit: { label: 'Audit hiện trạng', title: 'Biên bản audit hiện trạng hệ thống điện mặt trời' },
    periodic: { label: 'Kiểm tra định kỳ', title: 'Biên bản kiểm tra định kỳ hệ thống điện mặt trời' },
    pm: { label: 'Bảo trì quý', title: 'Biên bản bảo trì bảo dưỡng định kỳ quý hệ thống điện mặt trời' }
  };
  const PERIODS = { Q1: 'Quý 1', Q2: 'Quý 2', Q3: 'Quý 3', Q4: 'Quý 4' };
  const periodLabel = (f) => `${PERIODS[f.period] || ''}${f.year ? '/' + f.year : ''}`;
  const VERDICT = {
    handover: {
      ok: 'Đủ điều kiện nhận bàn giao O&M',
      cond: 'Nhận bàn giao có điều kiện – bên giao khắc phục các tồn tại theo thời hạn đã thống nhất',
      no: 'Chưa đủ điều kiện nhận bàn giao – cần khắc phục tồn tại mức A trước'
    },
    audit: {
      ok: 'Hệ thống đạt yêu cầu',
      cond: 'Hệ thống đạt yêu cầu, còn tồn tại cần khắc phục',
      no: 'Hệ thống chưa đạt yêu cầu – cần khắc phục ngay các tồn tại mức A'
    }
  };
  VERDICT.periodic = VERDICT.audit;
  VERDICT.pm = {
    ok: 'Chấp nhận – hoàn thành bảo trì quý, không có tồn tại',
    cond: 'Chấp nhận với ý kiến – hoàn thành bảo trì quý, còn tồn tại cần theo dõi / xử lý',
    no: 'Không chấp nhận – còn tồn tại mức A phải xử lý ngay'
  };
  const SIGN_STD = [
    { k: 'owner', label: 'Đại diện Chủ đầu tư', org: 'owner' },
    { k: 'giver', label: 'Đại diện bên bàn giao (EPC)', org: 'epc' },
    { k: 'receiver', label: 'Đại diện bên nhận (O&M)', org: 'om' }
  ];
  const SIGN_PM = [
    { k: 'receiver', label: 'Đại diện Nhà thầu O&M', org: 'om' },
    { k: 'owner', label: 'Đại diện Chủ đầu tư', org: 'owner' }
  ];
  const signRoles = () => (isPM() ? SIGN_PM : SIGN_STD);
  // Trường thông tin: pm = 1 chỉ cho bảo trì quý, pm = 0 chỉ cho bàn giao / audit; lp = nhãn riêng cho bảo trì quý.
  const infoFields = () => INFO_FIELDS.filter((d) => d.pm === undefined || !!d.pm === isPM()).map((d) => (isPM() && d.lp ? Object.assign({}, d, { l: d.lp }) : d));
  const INFO_FIELDS = [
    { k: 'project', l: 'Tên dự án', req: 1, span: 1 },
    { k: 'pcode', l: 'Mã dự án' },
    { k: 'purpose', l: 'Mục đích kiểm tra', type: 'select', pm: 0, opts: Object.fromEntries(Object.entries(PURPOSE).filter(([k]) => k !== 'pm').map(([k, v]) => [k, v.label])) },
    { k: 'period', l: 'Đợt bảo trì', type: 'select', pm: 1, opts: PERIODS },
    { k: 'year', l: 'Năm', im: 'numeric', pm: 1 },
    { k: 'scope', l: 'Phạm vi hạng mục', type: 'select', pm: 1, span: 1, opts: PM.scopes },
    { k: 'type', l: 'Loại dự án', type: 'select', opts: CL.types },
    { k: 'address', l: 'Địa điểm', span: 1 },
    { k: 'gps', l: 'Tọa độ GPS', gps: 1 },
    { k: 'conn', l: 'Cấp điện áp đấu nối', ph: 'VD: 0,4 kV / 22 kV' },
    { k: 'dc', l: 'Công suất DC (kWp)', im: 'decimal' },
    { k: 'ac', l: 'Công suất AC (kW)', im: 'decimal' },
    { k: 'module', l: 'Tấm pin (hãng / model / số lượng)', span: 1 },
    { k: 'inverter', l: 'Inverter (hãng / model / số lượng)', span: 1 },
    { k: 'owner', l: 'Chủ đầu tư' },
    { k: 'epc', l: 'Tổng thầu EPC / bên bàn giao', pm: 0 },
    { k: 'om', l: 'Đơn vị O&M nhận bàn giao', lp: 'Nhà thầu O&M' },
    { k: 'cod', l: 'Ngày COD', type: 'date', pm: 0 },
    { k: 'date', l: 'Ngày kiểm tra', lp: 'Ngày thực hiện', type: 'date', req: 1 },
    { k: 'inspector', l: 'Người kiểm tra', lp: 'Trưởng nhóm thực hiện' },
    { k: 'team', l: 'Thành phần tham gia', type: 'textarea', span: 1, ph: 'Họ tên – chức vụ – đơn vị' },
    { k: 'weather', l: 'Thời tiết', ph: 'Nắng / mây / mưa' },
    { k: 'irr', l: 'Bức xạ lúc kiểm tra (W/m²)', im: 'decimal' },
    { k: 'temp', l: 'Nhiệt độ môi trường (°C)', im: 'decimal' }
  ];

  /* ---------------- utils ---------------- */
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
  const pad2 = (n) => String(n).padStart(2, '0');
  const todayISO = () => { const d = new Date(); return `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}`; };
  const fmtDate = (iso) => { if (!iso) return ''; const [y, m, d] = String(iso).split('-'); return d ? `${d}/${m}/${y}` : iso; };
  const fmtDT = (t) => { const d = new Date(t); return `${pad2(d.getDate())}/${pad2(d.getMonth() + 1)}/${d.getFullYear()} ${pad2(d.getHours())}:${pad2(d.getMinutes())}`; };
  const slug = (s) => String(s || 'du-an').normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/đ/g, 'd').replace(/Đ/g, 'D').replace(/[^a-zA-Z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 40) || 'du-an';
  const lsGet = (k, d) => { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch (e) { return d; } };
  const lsSet = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* ignore */ } };

  function toast(msg, ms = 2200) {
    $toast.textContent = msg; $toast.hidden = false;
    clearTimeout(toast._t); toast._t = setTimeout(() => { $toast.hidden = true; }, ms);
  }

  /* ---------------- storage (IndexedDB, falls back to memory) ---------------- */
  const store = {
    db: null, mem: { insp: new Map(), photos: new Map() },
    async open() {
      try {
        this.db = await new Promise((res, rej) => {
          const r = indexedDB.open('pv-handover', 1);
          r.onupgradeneeded = () => {
            const d = r.result;
            d.createObjectStore('insp', { keyPath: 'id' });
            d.createObjectStore('photos', { keyPath: 'id' }).createIndex('insp', 'insp');
          };
          r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error);
        });
      } catch (e) { this.db = null; }
      return !!this.db;
    },
    req(name, mode, fn) {
      if (!this.db) return Promise.resolve(fn(null));
      return new Promise((res, rej) => {
        const t = this.db.transaction(name, mode); const r = fn(t.objectStore(name));
        t.oncomplete = () => res(r && 'result' in r ? r.result : undefined);
        t.onerror = () => rej(t.error); t.onabort = () => rej(t.error);
      });
    },
    all(name) { return this.db ? this.req(name, 'readonly', (s) => s.getAll()) : Promise.resolve([...this.mem[name].values()]); },
    get(name, id) { return this.db ? this.req(name, 'readonly', (s) => s.get(id)) : Promise.resolve(this.mem[name].get(id)); },
    put(name, obj) { if (!this.db) { this.mem[name].set(obj.id, JSON.parse(JSON.stringify(obj))); return Promise.resolve(); } return this.req(name, 'readwrite', (s) => s.put(obj)); },
    del(name, id) { if (!this.db) { this.mem[name].delete(id); return Promise.resolve(); } return this.req(name, 'readwrite', (s) => s.delete(id)); },
    // Chỉ lấy mã ảnh, không nạp dữ liệu ảnh vào bộ nhớ (dùng để đếm và xóa nhanh).
    photoKeys(inspId) {
      if (!this.db) return Promise.resolve([...this.mem.photos.values()].filter((p) => p.insp === inspId).map((p) => p.id));
      return this.req('photos', 'readonly', (s) => s.index('insp').getAllKeys(inspId));
    },
    photosOf(inspId) {
      if (!this.db) return Promise.resolve([...this.mem.photos.values()].filter((p) => p.insp === inspId));
      return this.req('photos', 'readonly', (s) => s.index('insp').getAll(inspId));
    }
  };

  /* ---------------- state ---------------- */
  const settings = Object.assign({ inspector: '', om: '', theme: 'system', geoStamp: true }, lsGet('pvho-settings', {}));
  if (!settings.dev) { settings.dev = uid(); lsSet('pvho-settings', settings); }
  // Địa chỉ máy chủ đồng bộ mặc định (js/config.js): máy nào cài ứng dụng cũng đăng nhập Lark được ngay.
  if (!settings.larkUrl && window.APP_CONFIG && window.APP_CONFIG.larkUrl) settings.larkUrl = String(window.APP_CONFIG.larkUrl).trim().replace(/\/$/, '');
  const S = { view: 'home', tab: 'check', sec: null, filter: 'all', q: '', list: [], isNew: false, focus: null, sel: null };
  let cur = null;            // inspection đang mở
  const photoCache = new Map(); // ảnh gốc (chỉ dùng khi xem từng ảnh và khi xuất file)
  const photoGeo = new Map();   // tọa độ chụp của từng ảnh
  const thumbCache = new Map(); // ảnh thu nhỏ để hiển thị trong ứng dụng (tránh tràn bộ nhớ trên iPhone)
  const PH_BLANK = 'data:image/gif;base64,R0lGODlhAQABAAAAACH5BAEKAAEALAAAAAABAAEAAAICTAEAOw==';
  const openSet = new Set(); // item mở rộng
  const hintSet = new Set(); // item đang hiện tiêu chí

  function applyTheme() {
    const el = document.documentElement;
    if (settings.theme === 'light' || settings.theme === 'dark') el.setAttribute('data-theme', settings.theme);
    else if (el.getAttribute('data-pvho-theme')) el.removeAttribute('data-theme');
    if (settings.theme !== 'system') el.setAttribute('data-pvho-theme', '1');
  }

  let saveT = null;
  function touch() {
    if (!cur) return;
    cur.updated = Date.now();
    clearTimeout(saveT); saveT = setTimeout(flush, 350);
    scheduleSync();
  }
  function flush() { clearTimeout(saveT); saveT = null; if (cur) return store.put('insp', cur).catch(() => toast('Không lưu được dữ liệu – bộ nhớ có thể đã đầy')); }
  // Rời ứng dụng: lưu và đẩy ngay lên Lark để máy khác thấy. Quay lại: kéo thay đổi của máy khác về.
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'hidden') { flush(); if (cur && S.view !== 'info' && sync.me) runSync({ quick: true, force: true }); }
    else if (cur && S.view !== 'info') runSync({ force: true });
    else if (S.view === 'home') loadRemote();
  });
  window.addEventListener('pagehide', flush);

  /* ---------------- checklist helpers ---------------- */
  // Hạng mục đã bỏ (x) chỉ hiện khi biên bản này đã có kết quả / ghi chú / ảnh cho nó.
  const hasData = (c) => { const r = cur.res[c]; return !!(r && (r.s || r.note || r.val || (r.ph && r.ph.length))); };
  const applies = (it) => (!it.s || it.s.split(' ').includes(cur.info.type)) && (!it.x || hasData(it.c));
  const secItems = (sec) => sec.items.filter(applies).concat((cur.custom || []).filter((x) => x.sec === sec.id).map((x) => Object.assign({ g: 'Hạng mục bổ sung' }, x)));
  // Bàn giao / audit: danh sách cố định. Bảo trì quý: nhân từ bộ đầu việc × hồ sơ thiết bị của dự án.
  let secMemo = { key: '', v: null };
  function SECS() {
    if (!isPM()) return CL.sections;
    const key = `${cur.id}|${cur.site && cur.site.rev}|${cur.info.scope}`;
    if (secMemo.key !== key) secMemo = { key, v: PM.build(cur.site || { zones: [], assets: [] }, cur.info.scope) };
    return secMemo.v;
  }
  const allItems = () => SECS().flatMap((sec) => secItems(sec).map((it) => Object.assign({ secId: sec.id }, it)));
  const secById = (id) => SECS().find((s) => s.id === id);
  const partWord = () => (isPM() ? 'Khu vực' : 'Phần');
  // Bảo trì quý: hạng mục "Đạt" phải kèm bằng chứng (ảnh, giá trị đo) nếu đầu việc yêu cầu.
  const evMissing = (it) => {
    if (!isPM()) return '';
    const r = cur.res[it.c] || {}; if (r.s !== 'ok') return '';
    const nph = (r.ph || []).length; const out = [];
    if (it.p && nph < it.p) out.push(`cần ${it.p} ảnh, mới có ${nph}`);
    if (it.ms) { const k = it.ms.filter((l) => !String((r.mv || {})[l] || '').trim()).length; if (k) out.push(`còn ${k} string chưa có số đo`); }
    else if (it.u && !String(r.val || '').trim()) out.push('chưa ghi giá trị đo');
    return out.join('; ');
  };
  // Đo từng string: số đo lưu ở r.mv {nhãn: giá trị}; r.val là dòng tóm tắt dùng cho biên bản.
  const num = (v) => { const x = parseFloat(String(v == null ? '' : v).replace(',', '.')); return isFinite(x) ? x : null; };
  function mvStats(it, r) {
    const mv = r.mv || {}; const vals = it.ms.map((l) => num(mv[l]));
    const got = vals.filter((v) => v !== null); const sorted = got.slice().sort((a, b) => a - b);
    const med = sorted.length ? (sorted[(sorted.length - 1) >> 1] + sorted[sorted.length >> 1]) / 2 : 0;
    // Lệch quá 10 % so với trung vị, hoặc bằng 0, là string cần kiểm tra.
    const dev = it.ms.filter((l, i) => vals[i] !== null && (vals[i] === 0 || (med > 0 && Math.abs(vals[i] - med) / med > 0.1)));
    const f = (x) => String(Math.round(x * 100) / 100).replace('.', ',');
    return { n: got.length, total: it.ms.length, dev, summary: got.length ? `${got.length}/${it.ms.length} string · ${f(sorted[0])}–${f(sorted[sorted.length - 1])}` : '' };
  }
  function mvUpdate(c) {
    const it = findItem(c); const el = document.getElementById('it-' + c); if (!it || !it.ms || !el) return;
    const r = R(c); const st = mvStats(it, r); r.val = st.summary;
    el.querySelectorAll('[data-mf]').forEach((inp) => inp.classList.toggle('dev', st.dev.includes(inp.dataset.mf)));
    const sm = document.getElementById('mvs-' + c); if (sm) sm.innerHTML = mvLine(st);
  }
  const mvLine = (st) => `${st.n}/${st.total} string đã đo${st.dev.length ? ` · <b class="dev">Lệch quá 10 %: ${st.dev.map(esc).join(', ')}</b>` : st.n === st.total ? ' · các string đồng đều' : ''}`;
  const noteOf = (it, r) => [r.note || '', it.ms && r.mv ? it.ms.map((l) => `${l}: ${String(r.mv[l] || '').trim() || '–'}`).join(' · ') : ''].filter(Boolean).join('\n');
  // R: lấy bản ghi của hạng mục để SỬA nội dung (đóng dấu thời điểm sửa – dùng khi gộp dữ liệu giữa các máy).
  // RP: lấy để thêm / bớt ảnh (ảnh được gộp cả hai bên nên không tính là sửa nội dung).
  const RP = (c) => cur.res[c] || (cur.res[c] = {});
  const R = (c) => { const r = RP(c); r.t = Date.now(); return r; };
  const mark = (k) => { if (cur) (cur.tm = cur.tm || {})[k] = Date.now(); };
  function count(items, doc) {
    doc = doc || cur;
    const n = { ok: 0, nok: 0, na: 0, none: 0, total: items.length, A: 0, B: 0, C: 0 };
    for (const it of items) {
      const r = doc.res[it.c]; const s = r && r.s;
      if (s) n[s]++; else n.none++;
      if (s === 'nok') n[r.sev || 'B']++;
    }
    n.done = n.total - n.none;
    n.pct = n.total ? Math.round((n.done / n.total) * 100) : 0;
    return n;
  }
  function autoVerdict(n) { return n.A ? 'no' : (n.B || n.C) ? 'cond' : 'ok'; }
  function verdictOf(n) {
    const v = (cur.verdict && cur.verdict.v) || autoVerdict(n);
    return { key: v, text: VERDICT[cur.info.purpose || 'handover'][v] };
  }

  function newInspection(purpose = 'handover') {
    const d = {
      id: uid(), created: Date.now(), updated: Date.now(), clv: purpose === 'pm' ? PM.version : CL.version,
      info: { project: '', purpose, type: 'roof', date: todayISO(), inspector: settings.inspector, om: settings.om },
      res: {}, custom: [], sign: {}, verdict: { v: '', note: '' }
    };
    if (purpose === 'pm') {
      const now = new Date();
      d.info.period = 'Q' + (Math.floor(now.getMonth() / 3) + 1); d.info.year = String(now.getFullYear());
      d.info.scope = PM.defaultScope(d.info.period); d.info.om = settings.om || 'RAITEK';
      d.site = PM.quick();
    }
    return d;
  }

  /* ---------------- hồ sơ thiết bị dự án (bảo trì quý) ---------------- */
  // Thư viện hồ sơ lưu trên máy: lập một lần cho mỗi dự án, dùng lại mỗi quý.
  const SITE_INFO = ['project', 'pcode', 'type', 'address', 'gps', 'conn', 'dc', 'ac', 'module', 'inverter', 'owner'];
  const sitesAll = () => lsGet('pvho-sites', []);
  function siteRemember() {
    if (!isPM() || !cur.info.project.trim()) return;
    const info = {}; SITE_INFO.forEach((k) => { if (cur.info[k]) info[k] = cur.info[k]; });
    const list = sitesAll().filter((x) => x.info.project !== info.project);
    list.unshift({ info, zones: cur.site.zones, assets: cur.site.assets, notes: cur.site.notes });
    lsSet('pvho-sites', list.slice(0, 200));
  }
  function siteApply(src) {
    Object.assign(cur.info, src.info || {});
    cur.site = PM.normalize({ zones: (src.zones || []).slice(), assets: JSON.parse(JSON.stringify(src.assets || [])), notes: (src.notes || []).slice() });
  }
  function siteChanged() { cur.site = PM.normalize(cur.site); mark('site'); if (S.view !== 'info') { touch(); siteRemember(); } render(false); }
  const assetHasData = (id) => Object.keys(cur.res).some((c) => c.startsWith(id + '-') && hasData(c));
  function siteCard(isNew) {
    const st = cur.site; const saved = sitesAll();
    const tally = PM.kinds.map((K) => { const n = st.assets.filter((a) => a.k === K.k).length; return n && !['pre', 'end'].includes(K.k) ? `<span class="chip">${n} ${esc(K.one.toLowerCase())}</span>` : ''; }).join('');
    const rows = st.zones.map((z, zi) => `<div class="part-head"><span class="part-id">${zi + 1}</span><span class="grow">${esc(z)}</span>${zi ? `<button class="icon-btn sm" data-act="zone-up" data-v="${zi}" aria-label="Đưa khu vực lên trước">${I.up}</button>` : ''}</div>` +
      st.assets.filter((a) => a.z === z).map((a) => `<button class="asset-row" data-act="site-edit" data-id="${esc(a.id)}"><span class="asset-id">${esc(a.id)}</span><span style="min-width:0"><b>${esc(a.n)}</b>${a.d ? `<span class="sub">${esc(a.d)}</span>` : ''}${a.str.length ? `<span class="sub">${a.str.length} string: ${esc(a.str.join(', '))}</span>` : ''}</span>${I.pen}</button>`).join('')).join('');
    return `<section class="card pad form-section"><h2>Hồ sơ thiết bị dự án</h2>
      <p class="muted small" style="margin:0">Checklist được nhân ra cho từng thiết bị dưới đây, xếp theo khu vực đúng lộ trình đi tại hiện trường. Lập một lần từ bản vẽ hoàn công, các quý sau dùng lại.</p>
      ${isNew && saved.length ? `<div class="field"><label for="site-pick">Dự án đã lưu trên máy</label><select id="site-pick" data-site-pick><option value="">— Chọn để điền sẵn thông tin và thiết bị —</option>${saved.map((x, i) => `<option value="${i}">${esc(x.info.project)}</option>`).join('')}</select></div>` : ''}
      <div class="chips">${tally}<span class="chip sun">${allItems().length} đầu việc</span></div>
      ${st.notes.length ? `<div class="note-box warn"><b>Cần xác nhận tại hiện trường</b><ul>${st.notes.map((x) => `<li>${esc(x)}</li>`).join('')}</ul></div>` : ''}
      <div class="asset-list">${rows}</div>
      <div class="btn-grid">
        <button class="btn" data-act="site-add">${I.plus} Thêm thiết bị</button>
        <button class="btn" data-act="site-quick">${I.list} Lập nhanh theo số lượng</button>
        <label class="btn">${I.upload} Nhập hồ sơ (.json)<input type="file" accept=".json,application/json" data-site-import hidden></label>
        <button class="btn" data-act="site-export">${I.save} Xuất hồ sơ (.json)</button>
      </div></section>`;
  }
  function siteQuickModal() {
    const st = cur.site;
    openModal(`<h2>Lập nhanh theo số lượng</h2><p class="muted small" style="margin:0">Tạo lại toàn bộ danh mục thiết bị theo số lượng từng loại. Tên, khu vực và mô tả sửa sau từng thiết bị.</p>
      <div class="two">${PM.quickFields.map(([k, l]) => `<div class="field"><label for="qk-${k}">${esc(l)}</label><input class="inp" id="qk-${k}" inputmode="numeric" value="${st.assets.filter((a) => a.k === k).length}"></div>`).join('')}</div>
      <div class="modal-actions"><button class="btn" data-act="close">Hủy</button><button class="btn primary" data-act="site-quick-ok">Tạo danh mục</button></div>`);
  }
  function siteAssetModal(id) {
    const a = id ? cur.site.assets.find((x) => x.id === id) : null;
    const K = a ? PM.kindOf(a.k) : null;
    openModal(`<h2>${a ? esc(a.id) + ' – sửa thiết bị' : 'Thêm thiết bị'}</h2>
      ${a ? '' : `<div class="field"><label for="as-k">Loại thiết bị</label><select class="inp" id="as-k">${PM.kinds.filter((x) => !['pre', 'end'].includes(x.k)).map((x) => `<option value="${x.k}">${esc(x.title)}</option>`).join('')}</select></div>`}
      <div class="field"><label for="as-n">Tên thiết bị</label><input class="inp" id="as-n" value="${esc(a ? a.n : '')}" placeholder="VD: Inverter 05 – SUN2000-100KTL"></div>
      <div class="field"><label for="as-z">Khu vực (điểm dừng trên lộ trình)</label><input class="inp" id="as-z" list="as-zl" value="${esc(a ? a.z : '')}" placeholder="Để trống = khu vực mặc định của loại thiết bị"><datalist id="as-zl">${cur.site.zones.map((z) => `<option value="${esc(z)}">`).join('')}</datalist></div>
      <div class="field"><label for="as-d">Mô tả (model, vị trí…)</label><textarea class="inp" id="as-d">${esc(a ? a.d : '')}</textarea></div>
      ${!a || K.tasks.some((t) => t.multi) ? `<div class="field"><label for="as-s">String của inverter (để đo kẹp dòng từng string)</label><input class="inp" id="as-s" value="${esc(a ? a.str.join(', ') : '')}" placeholder="Nhập số string, VD: 14 – hoặc liệt kê ngõ vào: PV1, PV2, PV13"></div>` : ''}
      ${K && K.opts ? Object.entries(K.opts).map(([k, l]) => `<label class="check"><input type="checkbox" data-opt="${k}" ${a.opt.includes(k) ? 'checked' : ''}> ${esc(l)}</label>`).join('') : ''}
      <div class="modal-actions" ${a ? 'style="grid-template-columns:1fr 1fr 1fr"' : ''}>${a ? `<button class="btn danger" data-act="site-del" data-id="${esc(a.id)}">Xóa</button>` : ''}<button class="btn" data-act="close">Hủy</button><button class="btn primary" data-act="site-save" data-id="${esc(a ? a.id : '')}">Lưu</button></div>`);
  }
  function siteExport() {
    const info = {}; SITE_INFO.forEach((k) => { if (cur.info[k]) info[k] = cur.info[k]; });
    const data = JSON.stringify({ app: 'raitek-pm-site', v: 1, info, zones: cur.site.zones, assets: cur.site.assets, notes: cur.site.notes }, null, 2);
    shareOrDownload(new Blob([data], { type: 'application/json' }), `ho-so_${slug(cur.info.project)}.json`, 'Hồ sơ thiết bị ' + cur.info.project);
  }
  async function siteImport(file) {
    try {
      const d = JSON.parse(await file.text());
      if (d.app !== 'raitek-pm-site' || !Array.isArray(d.assets)) throw new Error('bad');
      if (Object.keys(cur.res).some(hasData) && !(await ask('Nhập hồ sơ thiết bị', 'Danh mục thiết bị hiện tại sẽ được thay bằng hồ sơ trong file. Kết quả đã ghi cho thiết bị không còn trong hồ sơ mới sẽ bị ẩn.', 'Thay thế'))) return;
      siteApply(d); siteChanged(); toast(`Đã nhập hồ sơ: ${cur.site.assets.length} thiết bị`);
    } catch (e) { toast('File không đúng định dạng hồ sơ thiết bị'); }
  }
  // Đợt kế tiếp: giữ hồ sơ thiết bị, mang theo tồn tại chưa đóng và số đo của đợt này để đối chiếu.
  function nextPeriod() {
    const d = newInspection('pm'); const f = cur.info;
    const q = (parseInt(String(f.period || 'Q1').slice(1), 10) || 1) % 4 + 1;
    d.info = Object.assign({}, f, { date: todayISO(), period: 'Q' + q, year: String((parseInt(f.year, 10) || new Date().getFullYear()) + (q === 1 ? 1 : 0)), weather: '', irr: '', temp: '' });
    d.info.scope = PM.defaultScope(d.info.period);
    d.site = JSON.parse(JSON.stringify(cur.site)); d.custom = JSON.parse(JSON.stringify(cur.custom || []));
    const prev = { label: periodLabel(f), date: f.date, items: {}, vals: {} };
    for (const it of allItems()) {
      const r = cur.res[it.c] || {};
      if (r.s === 'nok') prev.items[it.c] = { t: it.t, sev: r.sev || 'B', note: r.note || '', resp: r.resp || '', due: r.due || '' };
      if (String(r.val || '').trim()) prev.vals[it.c] = String(r.val).trim();
    }
    d.prev = prev;
    return d;
  }

  /* ---------------- navigation ---------------- */
  function go(view, opts = {}) {
    if (mic.rec) micToggle(mic.c);
    vrecStop();
    Object.assign(S, { view }, opts);
    render(true);
    try { if (S.view !== 'home' && !(history.state && history.state.pvho)) history.pushState({ pvho: 1 }, ''); } catch (e) { /* ignore */ }
  }
  function goUp() {
    if (S.view === 'sec') go('insp', { tab: 'check' });
    else if (S.view === 'insp' || S.view === 'info') { vrecStop(); flush(); if (S.view === 'insp' && sync.me) runSync({ quick: true, force: true }); cur = null; geoStop(); loadHome(); }
    else loadHome();
  }
  let lastBack = 0;
  function goBack() {
    if (Date.now() - lastBack < 600) return;
    lastBack = Date.now();
    if ($modal.innerHTML) { if (askResolve) settleAsk(false); else closeModal(); }
    else if (S.view !== 'home') goUp();
    else if (S.sel) { S.sel = null; render(false); }
  }
  window.addEventListener('popstate', goBack);
  // iPhone đời mới tự phủ một lớp mờ sáng lên mép trên màn hình và dùng chữ đồng hồ màu tối: cho dải thanh trạng thái
  // cùng màu nền trang để không bị loang màu. Máy khác giữ dải màu thương hiệu (chữ thanh trạng thái màu trắng).
  try { if (/iPhone|iPad|iPod/.test(navigator.userAgent) && window.CSS && CSS.supports && CSS.supports('anchor-name', '--a')) document.documentElement.classList.add('edge-light'); } catch (e) { /* ignore */ }
  // Vuốt từ mép trái sang phải để quay lại (ứng dụng cài lên màn hình chính và trong Lark không có nút Back).
  let swipe = null;
  document.addEventListener('touchstart', (e) => {
    const t = e.touches[0];
    swipe = e.touches.length === 1 && t.clientX < 28 && !(e.target.closest && e.target.closest('#sigpad')) ? { x: t.clientX, y: t.clientY, at: Date.now() } : null;
  }, { passive: true });
  document.addEventListener('touchend', (e) => {
    if (!swipe) return;
    const t = e.changedTouches[0]; const dx = t.clientX - swipe.x, dy = Math.abs(t.clientY - swipe.y), dt = Date.now() - swipe.at;
    swipe = null;
    if (dx > 70 && dy < 60 && dt < 700) goBack();
  }, { passive: true });

  async function loadHome() {
    S.list = (await store.all('insp')).sort((a, b) => b.updated - a.updated);
    S.view = 'home'; render(true);
    loadRemote();
  }
  async function openInsp(id, tab = 'check') {
    const it = await store.get('insp', id);
    if (!it) return toast('Không tìm thấy biên bản');
    cur = it; cur.res = cur.res || {}; cur.custom = cur.custom || []; cur.sign = cur.sign || {}; cur.verdict = cur.verdict || { v: '', note: '' };
    if (isPM()) cur.site = PM.normalize(cur.site || PM.quick());
    photoCache.clear(); thumbCache.clear(); openSet.clear(); hintSet.clear();
    const photos = await store.photosOf(id);
    photoGeo.clear();
    const imgs = photos.filter((p) => p.kind !== 'audio');
    imgs.forEach((p) => { photoCache.set(p.id, p.data); if (p.thumb) thumbCache.set(p.id, p.thumb); if (p.geo) photoGeo.set(p.id, p.geo); });
    setTimeout(() => fillThumbs(id, imgs.filter((p) => !p.thumb)), 300);
    geoStart(); scheduleSync(2500);
    go('insp', { tab, q: '', filter: 'all' });
  }

  /* ---------------- rendering ---------------- */
  function topbar({ title, sub, back = true, actions = '', progress = null }) {
    return `<header class="topbar"><div class="topbar-in">
      ${back ? `<button class="icon-btn" data-act="up" aria-label="Quay lại">${I.back}</button>` : LOGO}
      <div class="ttl"><h1>${esc(title)}</h1>${sub ? `<p>${esc(sub)}</p>` : ''}</div>${actions}
    </div>${progress != null ? `<div class="progress-strip"><i id="prog" style="width:${progress}%"></i></div>` : ''}</header>`;
  }
  function tabbar() {
    const n = count(allItems());
    const t = (k, ic, l, badge) => `<button class="tab ${S.tab === k && (S.view === 'insp' || (k === 'check' && S.view === 'sec')) ? 'on' : ''}" data-act="tab" data-v="${k}">${ic}<span>${l}</span>${badge ? `<span class="badge">${badge}</span>` : ''}</button>`;
    return `<nav class="tabbar" aria-label="Điều hướng"><div class="tabbar-in">
      ${t('check', I.list, isPM() ? 'Lộ trình' : 'Hạng mục')}${t('punch', I.flag, 'Tồn tại', n.nok)}${t('report', I.doc, 'Biên bản')}${t('info', I.info, 'Thông tin')}
    </div></nav>`;
  }
  function bar(n) {
    const w = (x) => (n.total ? (x / n.total) * 100 : 0).toFixed(2);
    return `<div class="bar" aria-hidden="true"><i class="b-ok" style="width:${w(n.ok)}%"></i><i class="b-nok" style="width:${w(n.nok)}%"></i><i class="b-na" style="width:${w(n.na)}%"></i></div>`;
  }
  function stats(n) {
    const t = (k, cls, v) => `<button class="stat ${cls}" data-act="stat" data-v="${k}" ${v ? '' : 'disabled'} aria-label="Xem ${v} hạng mục ${STAT[k]().toLowerCase()}"><b>${v}</b><span>${STAT[k]()}</span></button>`;
    return `<div class="stats" id="stats">${t('ok', 'ok', n.ok)}${t('nok', 'nok', n.nok)}${t('na', 'na', n.na)}${t('none', '', n.none)}</div>`;
  }
  const STAT = { ok: () => 'Đạt', nok: () => 'Không đạt', na: () => 'N/A', none: () => (isPM() ? 'Chưa làm' : 'Chưa kiểm') };
  // Bấm vào ô thống kê: liệt kê ngắn gọn các hạng mục thuộc trạng thái đó, bấm một dòng để tới đúng hạng mục.
  function statModal(k) {
    const inSec = S.view === 'sec';
    const items = (inSec ? secItems(secById(S.sec)).map((it) => Object.assign({ secId: S.sec }, it)) : allItems()).filter((it) => ((cur.res[it.c] || {}).s || 'none') === k);
    let last = null;
    const rows = items.map((it) => {
      const sec = secById(it.secId); const r = cur.res[it.c] || {};
      const head = it.secId !== last ? `<h3 class="grp">${esc(isPM() ? `${sec.id} · ${sec.title}` : sec.title)} (${items.filter((x) => x.secId === it.secId).length})</h3>` : '';
      last = it.secId;
      return head + `<button class="nav-row" data-act="goto" data-c="${esc(it.c)}" data-sec="${esc(it.secId)}"><span class="item-code">${esc(it.c)}${k === 'nok' ? ` · ${esc(r.sev || 'B')}` : ''}</span><span class="nav-t">${esc(k === 'nok' && r.note ? r.note : it.t)}</span>${I.chev}</button>`;
    }).join('');
    openModal(`<h2>${STAT[k]()} · ${items.length} hạng mục</h2><p class="muted small" style="margin:0">${inSec ? esc(secById(S.sec).title) : 'Toàn bộ ' + (isPM() ? 'đợt bảo trì' : 'biên bản')}. Bấm một dòng để tới hạng mục đó.</p>
      <div class="items nav-list">${rows || '<p class="muted">Không có hạng mục nào.</p>'}</div>
      <button class="btn block" data-act="close">Đóng</button>`);
  }

  function render(resetScroll) {
    const y = window.scrollY;
    let html = '';
    if (S.view === 'home') html = viewHome();
    else if (S.view === 'info') html = viewInfo(true);
    else if (S.view === 'sec') html = viewSection();
    else if (S.view === 'insp') html = S.tab === 'punch' ? viewPunch() : S.tab === 'report' ? viewReport() : S.tab === 'info' ? viewInfo(false) : viewOverview();
    $app.innerHTML = html;
    window.scrollTo(0, resetScroll ? 0 : y);
    if (S.focus) { const el = document.getElementById(S.focus); S.focus = null; if (el) { el.scrollIntoView({ block: 'center' }); el.animate && el.animate([{ outline: '3px solid var(--sun)' }, { outline: '3px solid transparent' }], { duration: 1400 }); } }
  }

  /* ----- home ----- */
  function viewHome() {
    // Việc đang dở lên trước, trong mỗi nhóm thì cái làm gần nhất lên trước.
    const rows = S.list.map((x) => { cur = x; const n = count(allItems()); cur = null; return { x, n }; });
    rows.sort((a, b) => (a.n.none === 0) - (b.n.none === 0) || b.x.updated - a.x.updated);
    const cards = rows.map(({ x, n }) => {
      const p = PURPOSE[x.info.purpose] || PURPOSE.handover;
      const on = S.sel && S.sel.has(x.id);
      return `<button class="card insp-card ${S.sel ? 'picking' : ''} ${on ? 'picked' : ''}" data-act="${S.sel ? 'sel-toggle' : 'open'}" data-id="${x.id}" ${S.sel ? `aria-pressed="${!!on}"` : ''}>
        ${S.sel ? `<span class="pick-box">${on ? I.check : ''}</span>` : ''}
        <div class="row"><h3 class="grow">${esc(x.info.project || 'Chưa đặt tên')}</h3><span class="chip sun">${n.pct}%</span></div>
        <div class="insp-meta"><span class="chip ${n.none ? 'sun' : 'ok'}" style="margin-right:2px">${n.none ? 'Đang dở' : 'Đã xong'}</span>${(S.remote || []).some((y) => y.id === x.id && y.state && y.ver > ((x.lark || {}).stV || 0)) ? '<span class="chip nok" style="margin-right:2px">Có bản mới trên Lark</span>' : ''}<span>${esc(p.label)}${x.info.purpose === 'pm' ? ' · ' + esc(periodLabel(x.info)) : ''}</span><span>${esc(CL.types[x.info.type] || '')}</span>${x.info.dc ? `<span>${esc(x.info.dc)} kWp</span>` : ''}<span>${fmtDate(x.info.date)}</span></div>
        ${bar(n)}
        <div class="chips"><span class="chip ok">${n.ok} đạt</span><span class="chip nok">${n.nok} không đạt</span>${n.A ? `<span class="chip nok">${n.A} mức A</span>` : ''}<span class="chip">${n.none} chưa kiểm</span></div>
      </button>`;
    }).join('');
    return `${topbar({ title: 'Raitek O&M', back: false, actions: `<button class="icon-btn" data-act="settings" aria-label="Cài đặt">${I.gear}</button>` })}
    <main class="wrap no-tabs">
      ${loginHTML()}
      <div class="row"><span class="eyebrow grow">Công việc gần đây (${S.list.length})</span>
        ${S.list.length && !S.sel ? `<button class="btn ghost" style="min-height:38px;font-size:13px" data-act="sel-start">${I.trash} Chọn để xóa</button>` : ''}
        <label class="btn ghost" style="min-height:38px;font-size:13px">${I.upload} Nhập file sao lưu / hồ sơ<input type="file" accept=".json,application/json" data-import hidden></label></div>
      ${S.sel ? `<div class="sel-bar"><button class="btn" data-act="sel-cancel">Hủy</button><span class="grow">Đã chọn ${S.sel.size}/${S.list.length}</span><button class="btn" data-act="sel-all">Chọn hết</button><button class="btn danger" data-act="sel-delete" ${S.sel.size ? '' : 'disabled'}>${I.trash} Xóa</button></div>` : ''}
      ${cards || `<div class="card empty">${I.doc}<p>Chưa có công việc nào trên máy này. Tạo mới ở bên dưới.</p><div class="btn-grid"><button class="btn" data-act="demo-pm">Ví dụ bảo trì quý</button><button class="btn" data-act="demo">Ví dụ bàn giao</button></div></div>`}
      ${remoteHTML()}
      <div class="eyebrow">Tạo mới</div>
      <section class="card pad new-card">
        <button class="btn sun block" data-act="new-pm">${I.plus} Đợt bảo trì quý</button>
        <button class="btn block" data-act="new">${I.plus} Biên bản bàn giao / audit</button>
        <p class="muted small" style="margin:0">Bảo trì quý: ${PM.countTasks()} đầu việc theo ${PM.kinds.length} loại thiết bị, nhân ra cho từng thiết bị của dự án. Bàn giao / audit: ${CL.sections.reduce((a, sc) => a + sc.items.filter((i) => !i.x).length, 0)} hạng mục theo form đánh giá chất lượng công trình.</p>
      </section>
      ${!store.db ? '<p class="note-box">Trình duyệt đang chặn bộ nhớ lưu trữ. Dữ liệu chỉ tồn tại tới khi đóng trang – hãy xuất file sao lưu.</p>' : ''}
      <p class="muted small" style="text-align:center">Máy sắp đầy? <button class="link" data-act="storage">Giải phóng bộ nhớ</button></p>
      ${S.sel ? '<div style="height:84px"></div>' : ''}
    </main>`;
  }

  // Đăng nhập Lark ngay ở trang chủ (ứng dụng cài ở màn hình chính có bộ nhớ riêng nên phải đăng nhập riêng).
  function loginHTML() {
    if (ARTIFACT) return '';
    if (settings.larkToken) return `<div class="row"><span class="chip ok">Lark: ${esc(settings.larkUser || 'đã đăng nhập')}</span><span class="muted small grow">đồng bộ và thấy công việc của cả nhóm</span></div>`;
    return `<section class="card pad login-card">
      <div><b>Đăng nhập Lark</b><p class="muted small" style="margin:2px 0 0">Để đồng bộ lên Lark Base, làm tiếp công việc của cả nhóm trên máy này và ghi chú bằng giọng nói.</p></div>
      ${settings.larkUrl ? '' : '<input class="inp" id="home-lark" inputmode="url" autocapitalize="off" autocomplete="url" placeholder="Địa chỉ máy chủ đồng bộ (https://…)" aria-label="Địa chỉ máy chủ đồng bộ Lark">'}
      <button class="btn primary block" data-act="lark-login">Đăng nhập Lark</button></section>`;
  }
  // Công việc của cả nhóm đang có trên Lark mà máy này chưa có.
  function remoteHTML() {
    if (!S.remote || !larkReady()) return '';
    const here = new Set(S.list.map((x) => x.id));
    const rows = S.remote.filter((x) => !here.has(x.id)).slice(0, 30);
    return `<div class="row"><span class="eyebrow grow">Trên Lark – công việc của cả nhóm (${rows.length})</span><button class="btn ghost" style="min-height:38px;font-size:13px" data-act="remote-refresh">Làm mới</button></div>
      ${rows.map((x) => `<article class="card pad remote-card">
        <div class="row"><h3 class="grow">${esc(x.project || 'Chưa đặt tên')}</h3><span class="chip sun">${x.pct}%</span></div>
        <div class="insp-meta"><span>${esc(x.purpose)}${x.period ? ' · ' + esc(x.period) : ''}</span><span>${esc(x.by)}</span><span>${x.at ? fmtDT(x.at) : ''}</span></div>
        ${x.state ? `<button class="btn block" data-act="pull" data-id="${esc(x.id)}">${I.save} Tải về làm tiếp</button>` : '<p class="muted small" style="margin:0">Chưa tải về được: công việc này mới chỉ được đồng bộ bằng bản ứng dụng cũ. Mở nó trên máy đã tạo (bản mới) và bấm <b>Đồng bộ ngay</b> một lần.</p>'}</article>`).join('') || '<p class="muted small" style="margin:0">Mọi công việc trên Lark đều đã có trên máy này.</p>'}`;
  }

  /* ----- info form ----- */
  function viewInfo(isNew) {
    const f = cur.info;
    const field = (d) => {
      const id = 'f-' + d.k; const v = f[d.k] == null ? '' : f[d.k];
      let input;
      if (d.type === 'select') input = `<select id="${id}" data-info="${d.k}">${Object.entries(d.opts).map(([k, l]) => `<option value="${k}" ${v === k ? 'selected' : ''}>${esc(l)}</option>`).join('')}</select>`;
      else if (d.type === 'textarea') input = `<textarea id="${id}" data-info="${d.k}" placeholder="${esc(d.ph || '')}">${esc(v)}</textarea>`;
      else input = `<input id="${id}" data-info="${d.k}" type="${d.type || 'text'}" value="${esc(v)}" ${d.im ? `inputmode="${d.im}"` : ''} placeholder="${esc(d.ph || '')}" ${d.req ? 'required' : ''}>`;
      if (d.gps) input = `<div class="row" style="flex-wrap:nowrap">${input}<button class="btn" data-act="gps" aria-label="Lấy tọa độ GPS" style="flex:none">${I.pin}</button></div>`;
      return `<div class="field ${d.span ? 'span2' : ''}"><label for="${id}">${esc(d.l)}${d.req ? ' *' : ''}</label>${input}</div>`;
    };
    const pm = isPM();
    const body = `${pm && isNew ? siteCard(true) : ''}<div class="card pad form-section"><div class="form-grid">${infoFields().map(field).join('')}</div>
      <p class="muted small" style="margin:0">${pm ? 'Phạm vi hạng mục tự chọn theo quý: Quý 2 thêm hạng mục 6 tháng, Quý 4 thêm cả hạng mục hằng năm. Có thể đổi tay.' : 'Loại dự án quyết định hạng mục hiển thị (VD: áp mái có kiểm tra chống thấm, lối đi trên mái; mặt đất có móng cọc, hàng rào, thoát nước).'}</p></div>${pm && !isNew ? siteCard(false) : ''}`;
    if (isNew) {
      return `${topbar({ title: pm ? 'Đợt bảo trì quý mới' : 'Biên bản mới', sub: 'Thông tin dự án' })}
      <main class="wrap no-tabs">${body}<button class="btn sun block" data-act="create">${I.check} ${pm ? 'Tạo và bắt đầu bảo trì' : 'Tạo và bắt đầu kiểm tra'}</button></main>`;
    }
    return `${topbar({ title: cur.info.project || 'Chưa đặt tên', sub: 'Thông tin dự án', progress: count(allItems()).pct })}
    <main class="wrap">${body}
      <section class="card pad form-section"><h2>Quản lý biên bản</h2>
        <div class="btn-grid">
          <button class="btn" data-act="export-json">${I.save} Sao lưu (.json)</button>
          <button class="btn" data-act="dup">${I.dup} ${pm ? 'Tạo đợt quý kế tiếp' : 'Dùng làm mẫu'}</button>
          <button class="btn danger" data-act="delete">${I.trash} Xóa biên bản</button>
        </div>
        <p class="muted small" style="margin:0">${pm ? '"Tạo đợt quý kế tiếp" giữ nguyên hồ sơ thiết bị, mang theo các tồn tại chưa đóng và số đo của đợt này để đối chiếu.' : '"Dùng làm mẫu" tạo biên bản mới giữ nguyên thông tin dự án và hạng mục bổ sung, kết quả kiểm tra để trống – dùng cho lần kiểm tra lại.'}</p>
      </section>
    </main>${tabbar()}`;
  }

  /* ----- overview ----- */
  function filterItems(items) {
    const q = S.q.trim().toLowerCase();
    return items.filter((it) => {
      const r = cur.res[it.c] || {};
      if (S.filter === 'none' && r.s) return false;
      if (S.filter === 'nok' && r.s !== 'nok') return false;
      if (S.filter === 'photo' && !(r.ph && r.ph.length)) return false;
      if (S.filter === 'ev' && !evMissing(it)) return false;
      if (S.filter === 'off' && !it.off) return false;
      if (q && !(it.c.toLowerCase().includes(q) || it.t.toLowerCase().includes(q) || (r.note || '').toLowerCase().includes(q))) return false;
      return true;
    });
  }
  function filterChips() {
    const f = (k, l) => `<button class="fbtn ${S.filter === k ? 'on' : ''}" data-act="filter" data-v="${k}">${l}</button>`;
    return `<div class="filters" role="group" aria-label="Lọc">${f('all', 'Tất cả')}${f('none', isPM() ? 'Chưa làm' : 'Chưa kiểm')}${f('nok', 'Không đạt')}${isPM() ? f('ev', 'Thiếu bằng chứng') + f('off', 'Cần cắt điện') : ''}${f('photo', 'Có ảnh')}</div>`;
  }
  function viewOverview() {
    const all = allItems(); const n = count(all);
    const searching = S.q.trim() || S.filter !== 'all';
    let list;
    if (searching) {
      const items = filterItems(all);
      list = items.length ? `<div class="items">${items.map((it) => itemHTML(it, true)).join('')}</div>` : '<div class="card empty"><p>Không có hạng mục phù hợp.</p></div>';
    } else {
      let lastPart = '';
      list = `<div class="sec-list">${SECS().map((sec) => {
        const its = secItems(sec); if (!its.length) return '';
        const c = count(its);
        const head = sec.part !== lastPart ? `<div class="part-head"><span class="part-id">${esc(sec.part)}</span><span>${esc(sec.partTitle)}</span></div>` : '';
        lastPart = sec.part;
        return head + `<button class="card sec-row" data-act="sec" data-v="${sec.id}">
          <span class="sec-code ${c.none === 0 ? 'done' : ''} ${sec.id.length > 4 ? 'long' : ''}">${esc(sec.id)}</span>
          <span style="min-width:0"><h3>${esc(sec.title)}</h3>${sec.sub ? `<span class="sub">${esc(sec.sub)}</span>` : ''}
            <span class="sub"><span>${c.done}/${c.total}</span>${c.nok ? `<span style="color:var(--nok);font-weight:600">${c.nok} không đạt</span>` : ''}${c.na ? `<span>${c.na} N/A</span>` : ''}</span>${bar(c)}</span>
          ${I.chev}</button>`;
      }).join('')}</div>`;
    }
    return `${topbar({ title: cur.info.project || 'Chưa đặt tên', sub: `${(PURPOSE[cur.info.purpose] || PURPOSE.handover).label} · ${isPM() ? periodLabel(cur.info) + ' · ' : ''}${fmtDate(cur.info.date)} · ${n.pct}% hoàn thành`, progress: n.pct })}
    <main class="wrap">
      ${stats(n)}
      ${syncBar()}
      <div class="search">${I.search}<input class="inp" id="q" type="search" placeholder="Tìm mã, nội dung, ghi chú…" value="${esc(S.q)}" data-search></div>
      ${filterChips()}
      ${list}
    </main>${tabbar()}`;
  }

  /* ----- section ----- */
  function viewSection() {
    const sec = secById(S.sec); const its = secItems(sec); const n = count(its);
    const shown = filterItems(its);
    const visibleSecs = SECS().filter((s) => secItems(s).length);
    const vi = visibleSecs.findIndex((s) => s.id === sec.id);
    const prev = visibleSecs[vi - 1], next = visibleSecs[vi + 1];
    return `${topbar({ title: sec.title, sub: `${partWord()} ${sec.part} · ${sec.partTitle} · ${n.done}/${n.total} hạng mục`, progress: count(allItems()).pct })}
    <main class="wrap">
      ${sec.sub ? `<p class="note-box">${esc(sec.sub)}</p>` : ''}
      <div class="sec-head">${stats(n)}${filterChips()}</div>
      <div class="items">${groupedItems(shown) || '<div class="card empty"><p>Không có hạng mục phù hợp bộ lọc.</p></div>'}</div>
      <div class="btn-grid">
        <button class="btn" data-act="add-item">${I.plus} Thêm hạng mục</button>
        ${n.none ? `<button class="btn ghost" data-act="sec-na">Đánh N/A ${n.none} mục chưa kiểm</button>` : ''}
      </div>
      <div class="sec-nav">
        ${prev ? `<button class="btn" data-act="sec" data-v="${prev.id}">${I.back} ${prev.id}</button>` : '<span></span>'}
        ${next ? `<button class="btn primary" data-act="sec" data-v="${next.id}">${next.id} – tiếp ${I.chev}</button>` : `<button class="btn primary" data-act="tab" data-v="report">Xem biên bản ${I.chev}</button>`}
      </div>
    </main>${tabbar()}`;
  }

  function groupedItems(items) {
    let lg = null;
    return items.map((it) => {
      const h = it.g && it.g !== lg ? `<h3 class="grp">${esc(it.g)}</h3>` : '';
      lg = it.g; return h + itemHTML(it, false);
    }).join('');
  }
  function photosHTML(c, ids, removable) {
    return (ids || []).map((id) => photoCache.has(id) ? `<button class="ph" data-act="ph-view" data-c="${c}" data-id="${id}" aria-label="Xem ảnh"><img src="${thumbCache.get(id) || PH_BLANK}" data-ph="${id}" alt="" loading="lazy" decoding="async"></button>` : '').join('');
  }
  function itemHTML(it, showSec) {
    const c = it.c; const r = cur.res[c] || {}; const st = r.s || '';
    const SEV = sevOf();
    const pv = cur.prev || {}; const pvIt = pv.items && pv.items[c]; const pvVal = pv.vals && pv.vals[c];
    const tags = [it.f && PM.freq[it.f] ? `<span class="tag">${PM.freq[it.f]}</span>` : '', it.off ? `<span class="tag off">Cắt điện</span>` : ''].join('');
    const nphAll = (r.ph || []).length;
    const guide = it.ph ? `<p class="ph-guide">${I.cam}<span>${esc(it.ph)}${it.p ? ` <b class="${nphAll >= it.p ? 'ok' : ''}">${nphAll}/${it.p} ảnh</b>` : ''}</span></p>` : '';
    const mst = it.ms ? mvStats(it, r) : null;
    const grid = it.ms ? `<div class="mgrid">${it.ms.map((l) => `<label><span>${esc(l)}</span><input class="inp mono ${mst.dev.includes(l) ? 'dev' : ''}" inputmode="decimal" data-mf="${esc(l)}" data-c="${c}" value="${esc((r.mv || {})[l] || '')}" aria-label="Dòng string ${esc(l)}"></label>`).join('')}</div>
      <p class="mv-sum" id="mvs-${c}">${mvLine(mst)}</p>` : '';
    const miss = evMissing(it);
    const open = st === 'nok' || openSet.has(c);
    const hintOn = hintSet.has(c);
    const nph = (r.ph || []).length;
    const secName = showSec ? (secById(it.secId) || {}).title : '';
    const detail = open ? `<div class="detail">
        ${st === 'nok' ? `<div class="sev" role="group" aria-label="Mức độ">${['A', 'B', 'C'].map((k) => `<button class="sv-${k} ${(r.sev || 'B') === k ? 'on' : ''}" data-act="sev" data-v="${k}" data-c="${c}"><b>${k}</b>${SEV[k].short}</button>`).join('')}</div>` : ''}
        <textarea class="inp" id="n-${c}" data-f="note" data-c="${c}" placeholder="${st === 'nok' ? 'Mô tả tồn tại, vị trí (dãy / string / tủ / inverter số…)' : 'Ghi chú'}">${esc(r.note || '')}</textarea>
        ${!VOICE ? '' : (canRecord && larkReady()) || SR ? `<button class="btn mic ${(vrec.c === c && vrec.mr) || mic.c === c ? 'on' : ''}" data-act="mic" data-c="${c}">${I.mic}<span>${micLabel(c)}</span></button><p class="muted small" id="au-${c}" style="margin:0">${auLine(r)}</p>` : '<p class="muted small" style="margin:0">Nhập bằng giọng nói: chạm vào ô ghi chú rồi bấm biểu tượng micro trên bàn phím.</p>'}
        ${st === 'nok' ? `<div class="two"><div class="field"><label for="rp-${c}">Trách nhiệm xử lý</label><input class="inp" id="rp-${c}" data-f="resp" data-c="${c}" value="${esc(r.resp || '')}" placeholder="EPC / CĐT / O&M"></div>
          <div class="field"><label for="du-${c}">Hạn khắc phục</label><input class="inp" type="date" id="du-${c}" data-f="due" data-c="${c}" value="${esc(r.due || '')}"></div></div>` : ''}
        ${nph ? `<div class="photos">${photosHTML(c, r.ph)}</div>` : ''}
        ${nph && r.ph.some((id) => !photoCache.has(id)) ? `<p class="muted small" style="margin:0">${r.ph.filter((id) => !photoCache.has(id)).length} ảnh của hạng mục này đang ở trên Lark, chưa có trên máy.</p>` : ''}
        <div class="photo-add">
          <button class="btn" data-act="cam-open" data-c="${c}">${I.cam} Chụp ảnh</button>
          <label class="btn">${I.img} Chọn từ máy<input type="file" accept="image/*" multiple data-photo="${c}" data-src="lib"></label>
        </div>
        ${it.custom ? `<button class="btn danger" data-act="del-item" data-c="${c}">${I.trash} Xóa hạng mục bổ sung</button>` : ''}
      </div>` : '';
    const moreLabel = [r.note ? 'có ghi chú' : '', nph ? `${nph} ảnh` : ''].filter(Boolean).join(', ');
    return `<article class="card item ${st ? 'st-' + st : ''}" id="it-${c}">
      <div class="item-head"><div style="min-width:0"><div class="item-code">${c}${it.custom ? ' · bổ sung' : ''}${it.x ? ' · đã bỏ khỏi checklist' : ''}${secName ? ` · <span class="sec-name">${esc(secName)}</span>` : ''}${tags}</div><p class="item-t">${esc(it.t)}</p></div>
        <div class="item-tools">${it.h || it.i ? `<button class="info-btn ${hintOn ? 'on' : ''}" data-act="hint" data-c="${c}" aria-label="${it.i ? 'Hướng dẫn thực hiện' : 'Tiêu chí đánh giá'}" ${it.i ? '' : `aria-expanded="${hintOn}"`}>i</button>` : ''}<button class="info-btn cam-quick" data-act="cam-open" data-c="${c}" aria-label="Chụp ảnh hạng mục ${c}">${I.cam}${nph ? `<span>${nph}</span>` : ''}</button>
          <input type="file" accept="image/*" capture="environment" data-photo="${c}" data-src="cam" id="capin-${c}" hidden></div></div>
      ${it.h && hintOn ? `<p class="hint">${esc(it.h)}</p>` : ''}
      ${guide}
      ${pvIt ? `<p class="prev-box"><b>${esc(pv.label)}: không đạt (${esc(pvIt.sev)})</b>${pvIt.note ? ' – ' + esc(pvIt.note) : ''}. Kiểm tra lại và xác nhận đã xử lý.</p>` : ''}
      <div class="seg" role="group" aria-label="Kết quả">
        <button class="s-ok ${st === 'ok' ? 'on' : ''}" data-act="st" data-v="ok" data-c="${c}" aria-pressed="${st === 'ok'}">${I.check} Đạt</button>
        <button class="s-nok ${st === 'nok' ? 'on' : ''}" data-act="st" data-v="nok" data-c="${c}" aria-pressed="${st === 'nok'}">${I.x} Không đạt</button>
        <button class="s-na ${st === 'na' ? 'on' : ''}" data-act="st" data-v="na" data-c="${c}" aria-pressed="${st === 'na'}">N/A</button>
      </div>
      ${grid}${it.mh ? '<p class="mv-sum">Khai báo số string của thiết bị ở tab Thông tin để nhập số đo cho từng string.</p>' : ''}
      ${it.u && !it.ms ? `<div class="meas"><label for="v-${c}">Giá trị đo</label><input class="inp mono" id="v-${c}" data-f="val" data-c="${c}" value="${esc(r.val || '')}" placeholder="${pvVal ? 'Đợt trước: ' + esc(pvVal) : 'VD: 2,1 hoặc 820–835'}"><span class="unit">${esc(it.u)}</span></div>${pvVal ? `<p class="prev-val">${esc(pv.label)}: <b>${esc(pvVal)} ${esc(it.u)}</b></p>` : ''}` : ''}
      ${miss ? `<p class="ev-miss">Thiếu bằng chứng: ${miss}</p>` : ''}
      ${detail}
      ${!open ? `<button class="more-btn" data-act="more" data-c="${c}">${I.cam} Ghi chú / ảnh${moreLabel ? ` (${moreLabel})` : ''}</button>` : (st !== 'nok' ? `<button class="more-btn" data-act="less" data-c="${c}">Thu gọn</button>` : '')}
    </article>`;
  }
  function findItem(c) { return allItems().find((x) => x.c === c); }
  function refreshItem(c) {
    const el = document.getElementById('it-' + c); const it = findItem(c);
    if (el && it) el.outerHTML = itemHTML(it, S.view === 'insp');
    refreshCounters();
  }
  function refreshCounters() {
    const all = allItems(); const n = count(all);
    const p = document.getElementById('prog'); if (p) p.style.width = n.pct + '%';
    const st = document.getElementById('stats');
    if (st) st.outerHTML = stats(S.view === 'sec' ? count(secItems(secById(S.sec))) : n);
    const tb = document.querySelector('.tabbar'); if (tb) tb.outerHTML = tabbar();
  }

  /* ----- ghi chú bằng giọng nói (Web Speech API; cần mạng, tùy trình duyệt) ----- */
  const VOICE = !!(window.APP_CONFIG && window.APP_CONFIG.voice); // tạm tắt trong js/config.js
  const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  const mic = { rec: null, c: null, on: false };
  function micStop() { mic.on = false; if (mic.rec) { try { mic.rec.stop(); } catch (e) { /* ignore */ } } }
  function micBtn(c, on) {
    const b = document.querySelector(`[data-act="mic"][data-c="${c}"]`);
    if (b) { b.classList.toggle('on', on); b.querySelector('span').textContent = on ? 'Đang nghe… bấm để dừng' : 'Nói để ghi chú'; }
  }
  function micStart(c) {
    const rec = new SR(); rec.lang = 'vi-VN'; rec.interimResults = true; rec.continuous = false;
    const ta = document.getElementById('n-' + c); const base = (ta ? ta.value : (cur.res[c] || {}).note || '').trim();
    rec.onresult = (e) => {
      if (!cur) { micStop(); return; }
      let said = ''; for (let i = 0; i < e.results.length; i++) said += e.results[i][0].transcript;
      const text = [base, said.trim()].filter(Boolean).join(' ');
      const el = document.getElementById('n-' + c); if (el) el.value = text;
      R(c).note = text; touch();
    };
    rec.onerror = (e) => {
      const msg = { 'not-allowed': 'Chưa cho phép dùng micro cho trang này', 'service-not-allowed': 'Trình duyệt này không cho nhận giọng nói', network: 'Nhận giọng nói cần có mạng', 'audio-capture': 'Không tìm thấy micro' }[e.error];
      if (msg) toast(msg, 3500);
      if (e.error !== 'aborted') mic.on = false; // im lặng hoặc lỗi: dừng hẳn, không tự nghe lại
    };
    // Mỗi lượt nghe kết thúc khi ngừng nói; tự nghe tiếp cho tới khi bấm dừng.
    rec.onend = () => { if (mic.rec !== rec) return; mic.rec = null; if (mic.on && cur && document.getElementById('n-' + c)) micStart(c); else { mic.c = null; mic.on = false; micBtn(c, false); } };
    mic.rec = rec; mic.c = c;
    try { rec.start(); micBtn(c, true); } catch (e) { mic.rec = null; mic.c = null; mic.on = false; toast('Không bật được nhận giọng nói trên trình duyệt này'); }
  }
  async function micToggle(c) {
    if (vrec.mr) { const same = vrec.c === c; vrecStop(); if (same) return; }
    const same = mic.c === c; const was = mic.rec;
    if (was) { mic.rec = null; mic.on = false; try { was.stop(); } catch (e) { /* ignore */ } micBtn(mic.c, false); mic.c = null; if (same) return; }
    if (vrec.busy) return;
    // Ưu tiên ghi âm rồi chuyển thành chữ bằng mô hình trên máy chủ (qua cầu nối). Cầu nối chưa bật thì dùng cách của trình duyệt.
    if (canRecord && larkReady()) {
      if (!sync.me && navigator.onLine !== false) { try { await loadMe(); } catch (e) { /* chưa biết: cứ ghi âm, chuyển sau */ } }
      if (!sync.me || feat('stt')) { vrecStart(c); return; }
    }
    if (SR) { mic.on = true; micStart(c); } else toast('Máy chủ chưa bật chuyển giọng nói. Dùng biểu tượng micro trên bàn phím.', 4000);
  }

  /* ----- punch list ----- */
  function punchItems() {
    const order = { A: 0, B: 1, C: 2 };
    return allItems().filter((it) => (cur.res[it.c] || {}).s === 'nok')
      .sort((a, b) => order[cur.res[a.c].sev || 'B'] - order[cur.res[b.c].sev || 'B']);
  }
  function viewPunch() {
    const items = punchItems(); const n = count(allItems()); const SEV = sevOf();
    const pv = cur.prev && Object.keys(cur.prev.items || {}).length ? cur.prev : null;
    const prevCards = pv ? Object.entries(pv.items).map(([c, x]) => {
      const s = (cur.res[c] || {}).s; const it = findItem(c);
      const stt = !it ? ['na', 'Không còn trong checklist'] : s === 'ok' ? ['ok', 'Đã xử lý'] : s === 'nok' ? ['nok', 'Còn tồn tại'] : s === 'na' ? ['na', 'N/A'] : ['', 'Chưa kiểm tra lại'];
      return `<article class="card punch ${esc(x.sev)}"><div class="row"><span class="sev-tag ${esc(x.sev)}">${esc(x.sev)}</span><span class="item-code grow">${esc(c)}</span><span class="chip ${stt[0]}">${stt[1]}</span></div>
        <p class="item-t" style="margin:0">${esc(x.note || x.t)}</p>
        ${it ? `<button class="more-btn" data-act="goto" data-c="${esc(c)}" data-sec="${esc(it.secId)}">${I.pen} Kiểm tra lại trong checklist</button>` : ''}</article>`;
    }).join('') : '';
    const cards = items.map((it) => {
      const r = cur.res[it.c]; const sv = r.sev || 'B';
      return `<article class="card punch ${sv}">
        <div class="row"><span class="sev-tag ${sv}">${sv}</span><span class="item-code grow">${it.c} · ${esc(secById(it.secId).title)}</span></div>
        <p class="item-t" style="margin:0">${esc(it.t)}</p>
        ${r.note ? `<p class="hint">${esc(r.note)}</p>` : '<p class="small" style="margin:0;color:var(--sev-b)">Chưa mô tả tồn tại</p>'}
        ${r.val ? `<div class="small mono">Giá trị đo: ${esc(r.val)} ${esc(it.u || '')}</div>` : ''}
        ${(r.resp || r.due) ? `<div class="insp-meta">${r.resp ? `<span>Trách nhiệm: <b>${esc(r.resp)}</b></span>` : ''}${r.due ? `<span>Hạn: <b>${fmtDate(r.due)}</b></span>` : ''}</div>` : ''}
        ${(r.ph || []).length ? `<div class="photos">${photosHTML(it.c, r.ph)}</div>` : ''}
        <button class="more-btn" data-act="goto" data-c="${it.c}" data-sec="${it.secId}">${I.pen} Sửa trong checklist</button>
      </article>`;
    }).join('');
    return `${topbar({ title: 'Danh sách tồn tại', sub: `${n.nok} tồn tại · A: ${n.A} · B: ${n.B} · C: ${n.C}`, progress: n.pct })}
    <main class="wrap">
      <section class="card pad legend">${['A', 'B', 'C'].map((k) => `<div><span class="sev-tag ${k}">${k}</span><span><b>${SEV[k].short}.</b> ${SEV[k].desc}</span></div>`).join('')}</section>
      ${pv ? `<div class="eyebrow">Tồn tại chuyển từ ${esc(pv.label)} (${Object.keys(pv.items).length})</div>${prevCards}<div class="eyebrow">Tồn tại đợt này (${items.length})</div>` : ''}
      ${cards || `<div class="card empty">${I.check}<p>Chưa ghi nhận tồn tại nào.</p></div>`}
      ${items.length ? `<button class="btn block" data-act="copy-punch">${I.copy} Sao chép danh sách tồn tại (gửi Zalo / email)</button>` : ''}
    </main>${tabbar()}`;
  }

  /* ----- report ----- */
  function viewReport() {
    const n = count(allItems()); const v = verdictOf(n); const auto = autoVerdict(n);
    const purpose = cur.info.purpose || 'handover';
    const pm = isPM();
    const undone = pm ? SECS().map((sc) => ({ sc, c: count(secItems(sc)) })).filter((x) => x.c.none) : [];
    const ev = pm ? allItems().filter(evMissing) : [];
    const signBoxes = signRoles().map((r) => {
      const s = cur.sign[r.k] || {};
      return `<div class="card sign-box"><div class="eyebrow">${esc(r.label)}</div>
        <div class="sig">${s.img ? `<img src="${s.img}" alt="Chữ ký">` : '<span class="muted small">Chưa ký</span>'}</div>
        <div class="small"><b>${esc(s.name || '')}</b>${s.title ? ` – ${esc(s.title)}` : ''}</div>
        <button class="btn" data-act="sign" data-v="${r.k}">${I.pen} ${s.img ? 'Ký lại' : 'Ký tên'}</button></div>`;
    }).join('');
    return `${topbar({ title: 'Biên bản', sub: cur.info.project, progress: n.pct })}
    <main class="wrap">
      ${n.none ? `<p class="note-box" style="color:var(--sev-b)"><b>Còn ${n.none} hạng mục chưa kiểm tra.</b> Biên bản vẫn xuất được, các mục này ghi "Chưa KT".${undone.length ? `<br>Chưa xong: ${undone.map((x) => `<button class="link" data-act="sec" data-v="${esc(x.sc.id)}">${esc(x.sc.id)} (${x.c.done}/${x.c.total})</button>`).join(' ')}` : ''}</p>` : ''}
      ${ev.length ? `<p class="note-box" style="color:var(--sev-b)"><b>${ev.length} hạng mục "Đạt" còn thiếu ảnh hoặc giá trị đo.</b> <button class="link" data-act="ev-list">Xem danh sách</button></p>` : ''}
      <section class="verdict ${v.key}">
        <span class="eyebrow">Kết luận</span><b>${esc(v.text)}</b>
        <span class="small muted">Đề xuất tự động theo tồn tại: ${n.A} mức A, ${n.B} mức B, ${n.C} mức C.</span>
        <div class="field"><label for="vsel">Chọn kết luận</label>
          <select id="vsel" data-verdict>${['', 'ok', 'cond', 'no'].map((k) => `<option value="${k}" ${(cur.verdict.v || '') === k ? 'selected' : ''}>${k ? esc(VERDICT[purpose][k]) : 'Tự động: ' + esc(VERDICT[purpose][auto])}</option>`).join('')}</select></div>
        <div class="field"><label for="vnote">Ý kiến / kiến nghị</label><textarea id="vnote" class="inp" data-vnote placeholder="VD: EPC hoàn thành khắc phục mục A trước ngày…; O&M tiếp nhận vận hành từ ngày…">${esc(cur.verdict.note || '')}</textarea></div>
      </section>
      <div class="eyebrow">Chữ ký xác nhận</div>
      <div class="sign-grid">${signBoxes}</div>
      <div class="eyebrow">Xuất biên bản</div>
      ${ARTIFACT ? '<p class="note-box">Bạn đang mở bản xem trước, nơi tải file bị chặn. Dùng "Sao chép" bên dưới, hoặc mở bản cài đặt (GitHub Pages) để xuất PDF / Excel đầy đủ.</p>' : ''}
      <div class="btn-grid">
        ${ARTIFACT ? '' : `<button class="btn primary" data-act="export-pdf">${I.doc} Xuất PDF</button>`}
        ${pm ? `<button class="btn" data-act="copy-form">${I.copy} Sao chép bảng mẫu A–H</button>` : ''}
        <button class="btn" data-act="share-html">${I.share} Gửi biên bản (HTML)</button>
        <button class="btn" data-act="export-xlsx">${I.table} Xuất Excel (.xlsx)</button>
        <button class="btn" data-act="copy-summary">${I.copy} Sao chép tóm tắt</button>
        ${ARTIFACT ? `<button class="btn" data-act="copy-csv">${I.copy} Sao chép bảng (dán vào Excel)</button>` : ''}
        <button class="btn" data-act="export-json">${I.save} Sao lưu (.json)</button>
        ${!ARTIFACT && !STANDALONE ? `<button class="btn" data-act="print">${I.print} In trực tiếp</button>` : ''}
      </div>
      <div class="eyebrow">Xem trước</div>
      <div class="report-wrap">${reportHTML(reportModel({ thumbs: true }))}</div>
    </main>${tabbar()}`;
  }

  // Dữ liệu biên bản dùng chung cho xem trước, file HTML và file PDF.
  function reportModel(opts = {}) {
    const f = cur.info; const all = allItems(); const n = count(all);
    const P = PURPOSE[f.purpose] || PURPOSE.handover;
    // Xem trước trong ứng dụng dùng ảnh thu nhỏ; file PDF / HTML dùng ảnh gốc.
    const phs = (r) => (r.ph || []).filter((id) => photoCache.has(id)).map((id) => opts.thumbs ? (thumbCache.get(id) || PH_BLANK) : photoCache.get(id));
    const secs = SECS().map((s) => ({ s, its: secItems(s) })).filter((x) => x.its.length);
    const pm = isPM(); const SEV = sevOf();
    const prev = pm && cur.prev && Object.keys(cur.prev.items || {}).length ? {
      label: cur.prev.label,
      rows: Object.entries(cur.prev.items).map(([c, x]) => { const st = (cur.res[c] || {}).s; return { c, text: x.note || x.t, sev: x.sev, s: st || '', now: st === 'ok' ? 'Đã xử lý' : st === 'nok' ? 'Còn tồn tại' : st === 'na' ? 'N/A' : 'Chưa kiểm tra lại' }; })
    } : null;
    return {
      title: P.title, om: f.om || '', project: f.project || '', partWord: partWord().toUpperCase(), sev: SEV, form: pm ? formRollup() : null, prev,
      evMissing: pm ? all.filter(evMissing).length : 0,
      sub: `Dự án: ${f.project || ''}${f.dc ? ' – ' + f.dc + ' kWp' : ''} · ${pm ? periodLabel(f) + ' · ' : ''}Ngày ${fmtDate(f.date)}`,
      info: pm ? [
        ['Tên dự án', f.project], ['Mã dự án', f.pcode], ['Đợt bảo trì', periodLabel(f)], ['Phạm vi hạng mục', PM.scopes[f.scope] || PM.scopes.q],
        ['Địa điểm', f.address], ['Tọa độ GPS', f.gps], ['Công suất DC', f.dc ? f.dc + ' kWp' : ''], ['Công suất AC', f.ac ? f.ac + ' kW' : ''],
        ['Tấm pin', f.module], ['Inverter', f.inverter], ['Chủ đầu tư', f.owner], ['Nhà thầu O&M', f.om],
        ['Ngày thực hiện', fmtDate(f.date)], ['Trưởng nhóm thực hiện', f.inspector], ['Số thiết bị / đầu việc', `${cur.site.assets.length} / ${n.total}`],
        ['Thời tiết', [f.weather, f.irr ? f.irr + ' W/m²' : '', f.temp ? f.temp + ' °C' : ''].filter(Boolean).join(' · ')]
      ].map(([a, b]) => [a, b || '']) : [
        ['Tên dự án', f.project], ['Mã dự án', f.pcode], ['Loại dự án', CL.types[f.type]], ['Mục đích', P.label],
        ['Địa điểm', f.address], ['Tọa độ GPS', f.gps], ['Công suất DC', f.dc ? f.dc + ' kWp' : ''], ['Công suất AC', f.ac ? f.ac + ' kW' : ''],
        ['Tấm pin', f.module], ['Inverter', f.inverter], ['Cấp điện áp đấu nối', f.conn], ['Ngày COD', fmtDate(f.cod)],
        ['Chủ đầu tư', f.owner], ['Bên bàn giao (EPC)', f.epc], ['Đơn vị O&M', f.om], ['Ngày kiểm tra', fmtDate(f.date)],
        ['Người kiểm tra', f.inspector], ['Thời tiết', [f.weather, f.irr ? f.irr + ' W/m²' : '', f.temp ? f.temp + ' °C' : ''].filter(Boolean).join(' · ')]
      ].map(([a, b]) => [a, b || '']),
      team: f.team || '',
      summary: secs.map(({ s, its }) => { const c = count(its); return { part: s.part, partTitle: s.partTitle, cells: [`${s.id} – ${s.title}`, c.total, c.ok, c.nok, c.na, c.none].map(String) }; }),
      totals: [n.total, n.ok, n.nok, n.na, n.none],
      counts: n,
      sevLine: `Tồn tại theo mức độ: A ${n.A} · B ${n.B} · C ${n.C}. A – ${SEV.A.short}: ${SEV.A.desc} B – ${SEV.B.short}: ${SEV.B.desc} C – ${SEV.C.short}: ${SEV.C.desc}`,
      punch: punchItems().map((it, i) => {
        const r = cur.res[it.c];
        return { no: i + 1, c: it.c, t: it.t, text: (r.note || '').trim() || 'Không đạt: ' + it.t, note: r.note || '', sev: r.sev || 'B', resp: r.resp || '', due: fmtDate(r.due), val: r.val ? `${r.val} ${it.u || ''}`.trim() : '', photos: phs(r) };
      }),
      verdict: verdictOf(n).text, verdictNote: cur.verdict.note || '',
      signs: signRoles().map((r) => { const s = cur.sign[r.k] || {}; return { label: r.label, org: f[r.org] || '', name: s.name || '', title: s.title || '', img: s.img || '' }; }),
      detail: secs.map(({ s, its }) => ({
        title: `${s.id} – ${s.title}`, part: s.part, partTitle: s.partTitle,
        rows: its.map((it) => {
          const r = cur.res[it.c] || {};
          return { g: it.g || '', c: it.c, t: it.t, s: r.s || '', res: r.s ? ST[r.s] : 'Chưa KT', sev: r.s === 'nok' ? (r.sev || 'B') : '', val: r.val ? `${r.val} ${it.u || ''}`.trim() : '', note: noteOf(it, r) };
        })
      })),
      appendix: all.map((it) => ({ it, r: cur.res[it.c] || {} })).filter(({ r }) => r.s !== 'nok' && phs(r).length)
        .map(({ it, r }) => ({ c: it.c, t: it.t, note: r.note || '', photos: phs(r) })),
      footer: `${f.project || ''} · ${P.title}`,
      stamp: `Raitek O&M Checklist · bộ checklist ${cur.clv || CL.version} · xuất lúc ${fmtDT(Date.now())}`
    };
  }
  // Gộp kết quả từng thiết bị về các dòng của mẫu checklist quý đang ký với chủ đầu tư (A1, B1…H2).
  function formRollup() {
    const all = allItems();
    return PM.form.flatMap((g) => [{ head: 1, k: g.k, t: g.t }].concat(g.lines.map((ln) => {
      const its = all.filter((it) => it.form === ln.k); const c = count(its);
      const bad = its.filter((it) => (cur.res[it.c] || {}).s === 'nok').map((it) => it.c);
      const s = !its.length ? 'na' : c.nok ? 'nok' : c.none ? '' : c.ok ? 'ok' : 'na';
      const note = !its.length ? (ln.remote ? 'Thực hiện từ xa trên hệ thống giám sát, không thuộc checklist hiện trường' : 'Dự án không có hạng mục này') : [`${c.ok + c.na}/${c.total} vị trí đạt`, bad.length ? 'Không đạt: ' + bad.join(', ') : '', c.none ? `${c.none} vị trí chưa làm` : ''].filter(Boolean).join(' · ');
      return { k: ln.k, t: ln.t, m: ln.m, s, res: s ? ST[s] : 'Chưa xong', note };
    })));
  }

  function reportHTML(m) {
    m = m || reportModel();
    const res = (r) => `<span class="r-${r.s || 'none'}">${esc(r.res)}</span>${r.sev ? ` <span class="sev ${r.sev}">${r.sev}</span>` : ''}`;
    let info = '';
    for (let i = 0; i < m.info.length; i += 2) info += `<tr><td>${esc(m.info[i][0])}</td><td>${esc(m.info[i][1])}</td><td>${esc(m.info[i + 1][0])}</td><td>${esc(m.info[i + 1][1])}</td></tr>`;
    if (m.team) info += `<tr><td>Thành phần tham gia</td><td colspan="3" style="white-space:pre-line">${esc(m.team)}</td></tr>`;
    const n = m.counts; const SEV = m.sev;
    let k = 1;
    const withPh = m.punch.filter((p) => p.photos.length);
    const logo = window.RAITEK_LOGO ? `<img class="rpt-logo" src="${window.RAITEK_LOGO}" alt="Raitek">` : '';
    const photoPage = (eyebrow, title, note, meta, photos, sev, first) => `<section class="ph-page${first ? ' first' : ''}">
        <p class="ph-eyebrow">${esc(eyebrow)}</p>
        <h3 class="ph-title">${sev ? `<span class="sev ${sev}">${sev}</span> ` : ''}${esc(title)}</h3>
        ${note ? `<p class="ph-note">${esc(note)}</p>` : ''}${meta ? `<p class="ph-meta">${esc(meta)}</p>` : ''}
        <div class="ph-grid n${Math.min(photos.length, 4)}">${photos.map((src) => `<img src="${src}" alt="" loading="lazy" decoding="async">`).join('')}</div></section>`;
    const metaOf = (p) => [p.resp ? 'Trách nhiệm: ' + p.resp : '', p.due ? 'Hạn khắc phục: ' + p.due : '', p.val ? 'Giá trị đo: ' + p.val : ''].filter(Boolean).join(' · ');
    const appx = [];
    appx.push(`<h2 class="appx">Phụ lục ${appx.length + 1}. Chi tiết kết quả kiểm tra</h2>
      <table><tr><th>Mã</th><th>Nội dung kiểm tra</th><th class="c">Kết quả</th><th class="c">Giá trị đo</th><th>Ghi chú</th></tr>
        ${m.detail.map((sec, i) => (i === 0 || m.detail[i - 1].part !== sec.part ? `<tr class="part"><td colspan="5">${esc(m.partWord)} ${esc(sec.part)} – ${esc(sec.partTitle.toUpperCase())}</td></tr>` : '') + `<tr><th colspan="5">${esc(sec.title)}</th></tr>` + sec.rows.map((r, j) => (r.g && (j === 0 || sec.rows[j - 1].g !== r.g) ? `<tr class="grp"><td colspan="5">${esc(r.g)}</td></tr>` : '') + `<tr><td class="code">${esc(r.c)}</td><td>${esc(r.t)}</td><td class="c">${res(r)}</td><td class="c">${esc(r.val)}</td><td>${esc(r.note)}</td></tr>`).join('')).join('')}</table>`);
    if (withPh.length) appx.push(`<h2 class="appx">Phụ lục ${appx.length + 1}. Hình ảnh tồn tại</h2>` + withPh.map((p, i) => photoPage(`Tồn tại ${p.no}/${m.punch.length} · ${p.c}`, p.text, '', metaOf(p), p.photos, p.sev, i === 0)).join(''));
    if (m.appendix.length) appx.push(`<h2 class="appx">Phụ lục ${appx.length + 1}. Hình ảnh hiện trường khác</h2>` + m.appendix.map((a, i) => photoPage(a.c, a.t, a.note, '', a.photos, '', i === 0)).join(''));
    return `<div class="rpt">
      <table class="rpt-head"><tr><td class="rh-org">${logo}<div>${esc(m.om || 'RAITEK')}</div></td><td class="rh-nat"><b>CỘNG HÒA XÃ HỘI CHỦ NGHĨA VIỆT NAM</b><br><b>Độc lập – Tự do – Hạnh phúc</b></td></tr></table>
      <h1>${esc(m.title)}</h1>
      <p class="rpt-sub">${esc(m.sub)}</p>
      <h2>${k++}. Thông tin chung</h2><table class="info">${info}</table>
      <h2>${k++}. Tổng hợp kết quả</h2>
      <table class="sum"><tr><th style="text-align:left">Nhóm hạng mục</th><th>Tổng</th><th>Đạt</th><th>Không đạt</th><th>N/A</th><th>Chưa KT</th></tr>
        ${m.summary.map((r, i) => (i === 0 || m.summary[i - 1].part !== r.part ? `<tr class="part"><td colspan="6" style="text-align:left">${esc(m.partWord)} ${esc(r.part)} – ${esc(r.partTitle.toUpperCase())}</td></tr>` : '') + `<tr><td style="text-align:left;padding-left:16px">${esc(r.cells[0])}</td>${r.cells.slice(1).map((v) => `<td>${v}</td>`).join('')}</tr>`).join('')}
        <tr><th style="text-align:left">Tổng cộng</th>${m.totals.map((v) => `<th>${v}</th>`).join('')}</tr></table>
      <p style="margin:6px 0 0">Tồn tại theo mức độ: <span class="sev A">A</span> ${n.A} · <span class="sev B">B</span> ${n.B} · <span class="sev C">C</span> ${n.C}. (A – ${SEV.A.short}: ${SEV.A.desc} B – ${SEV.B.short}: ${SEV.B.desc} C – ${SEV.C.short}: ${SEV.C.desc})</p>
      ${m.form ? `<h2>${k++}. Tổng hợp theo mẫu checklist quý</h2>
      <table><tr><th class="c">TT</th><th>Hạng mục công việc</th><th>Phương pháp</th><th class="c">Kết quả</th><th>Ghi chú</th></tr>
        ${m.form.map((r) => r.head ? `<tr class="grp"><td class="c">${r.k}</td><td colspan="4">${esc(r.t)}</td></tr>` : `<tr><td class="c code">${r.k}</td><td>${esc(r.t)}</td><td>${esc(r.m)}</td><td class="c">${res(r)}</td><td>${esc(r.note)}</td></tr>`).join('')}</table>
      ${m.evMissing ? `<p style="margin:6px 0 0">Có ${m.evMissing} hạng mục "Đạt" chưa kèm ảnh hoặc giá trị đo theo yêu cầu.</p>` : ''}` : ''}
      ${m.prev ? `<h2>${k++}. Theo dõi tồn tại ${esc(m.prev.label)}</h2>
      <table><tr><th>Mã</th><th>Nội dung tồn tại</th><th class="c">Mức</th><th class="c">Đợt này</th></tr>
        ${m.prev.rows.map((r) => `<tr><td class="code">${esc(r.c)}</td><td>${esc(r.text)}</td><td class="c"><span class="sev ${esc(r.sev)}">${esc(r.sev)}</span></td><td class="c"><span class="r-${r.s || 'none'}">${esc(r.now)}</span></td></tr>`).join('')}</table>` : ''}
      <h2>${k++}. Danh sách tồn tại</h2>
      ${m.punch.length ? `<table><tr><th class="c">TT</th><th>Mã</th><th>Nội dung tồn tại</th><th class="c">Mức</th><th>Trách nhiệm</th><th class="c">Hạn</th><th class="c">Ảnh</th></tr>
        ${m.punch.map((p) => `<tr><td class="c">${p.no}</td><td class="code">${esc(p.c)}</td><td style="white-space:pre-line">${esc(p.text)}${p.val ? `<br>Giá trị đo: ${esc(p.val)}` : ''}</td><td class="c"><span class="sev ${p.sev}">${p.sev}</span></td><td>${esc(p.resp)}</td><td class="c">${esc(p.due)}</td><td class="c">${p.photos.length || ''}</td></tr>`).join('')}</table>` : '<p>Không ghi nhận tồn tại.</p>'}
      <h2>${k++}. Kết luận</h2>
      <div class="verdict-p"><b>${esc(m.verdict)}</b>${m.verdictNote ? `<div style="white-space:pre-line;margin-top:4px">${esc(m.verdictNote)}</div>` : ''}</div>
      <div class="signs" style="grid-template-columns:repeat(${m.signs.length},1fr)">${m.signs.map((s) => `<div class="s"><b>${esc(s.label.toUpperCase())}</b>${s.org ? `<div>${esc(s.org)}</div>` : ''}<div style="font-style:italic;color:#666">(Ký, ghi rõ họ tên)</div>${s.img ? `<img src="${s.img}" alt="">` : '<div class="sp"></div>'}<b>${esc(s.name)}</b>${s.title ? `<div>${esc(s.title)}</div>` : ''}</div>`).join('')}</div>
      ${appx.join('')}
      <p class="foot">${esc(m.stamp)}</p>
    </div>`;
  }

  /* ---------------- exports ---------------- */
  function download(blob, name) {
    const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name;
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 4000);
  }
  async function shareOrDownload(blob, name, title) {
    try {
      const file = new File([blob], name, { type: blob.type });
      if (navigator.canShare && navigator.canShare({ files: [file] })) { await navigator.share({ files: [file], title }); return; }
    } catch (e) { if (e && e.name === 'AbortError') return; }
    download(blob, name); toast('Đã tải file: ' + name);
  }
  const baseName = () => `${slug(cur.info.project)}_${isPM() ? 'BT-' + (cur.info.period || '') + '-' + (cur.info.year || '') + '_' : ''}${(cur.info.date || todayISO()).replace(/-/g, '')}`;
  const formText = () => formRollup().map((r) => (r.head ? [r.k, r.t] : [r.k, r.t, r.m, r.res, r.note]).join('\t')).join('\r\n');

  function csvText(sep) {
    const f = cur.info; const q = (v) => { v = String(v == null ? '' : v); return sep === '\t' ? v.replace(/[\t\n\r]+/g, ' ') : /[",\n\r;]/.test(v) ? '"' + v.replace(/"/g, '""') + '"' : v; };
    const rows = [
      ['Dự án', f.project], ['Mục đích', (PURPOSE[f.purpose] || PURPOSE.handover).label], ['Loại', CL.types[f.type]], ['Địa điểm', f.address],
      ['Công suất DC (kWp)', f.dc], ['Công suất AC (kW)', f.ac], ['Chủ đầu tư', f.owner], ['EPC', f.epc], ['O&M', f.om],
      ['Ngày kiểm tra', fmtDate(f.date)], ['Người kiểm tra', f.inspector], ['Kết luận', verdictOf(count(allItems())).text], [],
      ['Nhóm', 'Mã', 'Nội dung kiểm tra', 'Kết quả', 'Mức độ', 'Giá trị đo', 'Đơn vị', 'Ghi chú', 'Trách nhiệm', 'Hạn khắc phục', 'Số ảnh']
    ];
    for (const it of allItems()) {
      const r = cur.res[it.c] || {};
      rows.push([secById(it.secId).title, it.c, it.t, r.s ? ST[r.s] : 'Chưa KT', r.s === 'nok' ? (r.sev || 'B') : '', r.val, it.u, r.note, r.resp, fmtDate(r.due), (r.ph || []).length || '']);
    }
    return rows.map((r) => r.map(q).join(sep)).join('\r\n');
  }
  function exportXLSX() { shareOrDownload(buildXLSX(), baseName() + '.xlsx', 'Checklist ' + cur.info.project); }
  function buildXLSX() {
    const f = cur.info; const n = count(allItems()); const H = (v) => ({ v, s: 1 }); const W = (v) => ({ v, s: 2 });
    const info = [
      [{ v: PURPOSE[f.purpose || 'handover'].title.toUpperCase(), s: 3 }], [],
      ['Dự án', f.project], ['Mã dự án', f.pcode], ['Mục đích', (PURPOSE[f.purpose] || PURPOSE.handover).label], ['Loại dự án', CL.types[f.type]],
      ['Địa điểm', f.address], ['Công suất DC (kWp)', f.dc], ['Công suất AC (kW)', f.ac], ['Chủ đầu tư', f.owner], ['Bên bàn giao (EPC)', f.epc],
      ['Đơn vị O&M', f.om], ['Ngày kiểm tra', fmtDate(f.date)], ['Người kiểm tra', f.inspector],
      ['Kết quả', `${n.ok} đạt · ${n.nok} không đạt (A ${n.A} / B ${n.B} / C ${n.C}) · ${n.na} N/A · ${n.none} chưa kiểm`],
      ['Kết luận', verdictOf(n).text], ['Ý kiến / kiến nghị', cur.verdict.note || ''], []
    ].map((r) => r.length === 2 ? [{ v: r[0], s: 3 }, r[1] || ''] : r);
    const head = [isPM() ? 'Khu vực' : 'Phần', isPM() ? 'Thiết bị' : 'Nhóm', 'Nhóm con', 'Mã', 'Nội dung kiểm tra', 'Kết quả', 'Mức độ', 'Giá trị đo', 'Đơn vị', 'Ghi chú', 'Trách nhiệm', 'Hạn khắc phục', 'Số ảnh'].map(H);
    const rows = allItems().map((it) => {
      const r = cur.res[it.c] || {};
      const sec = secById(it.secId);
      return [W(`${sec.part}. ${sec.partTitle}`), W(sec.title), W(it.g || ''), W(it.c), W(it.t), W(r.s ? ST[r.s] : 'Chưa KT'), W(r.s === 'nok' ? (r.sev || 'B') : ''), W(r.val || ''), W(it.u || ''), W(noteOf(it, r)), W(r.resp || ''), W(fmtDate(r.due)), W((r.ph || []).length || '')];
    });
    const punch = punchItems().map((it, i) => {
      const r = cur.res[it.c];
      return [W(i + 1), W(it.c), W((r.note || '').trim() || 'Không đạt: ' + it.t), W(r.sev || 'B'), W(r.val ? `${r.val} ${it.u || ''}` : ''), W(r.resp || ''), W(fmtDate(r.due)), W(''), W('')];
    });
    const formSheet = isPM() ? [{ name: 'Mẫu A-H', widths: [6, 70, 24, 12, 50], freezeRow: 1, rows: [['TT', 'Hạng mục công việc', 'Phương pháp', 'Kết quả', 'Ghi chú'].map(H)].concat(formRollup().map((r) => r.head ? [{ v: r.k, s: 3 }, { v: r.t, s: 3 }] : [W(r.k), W(r.t), W(r.m), W(r.res), W(r.note)])) }] : [];
    const blob = window.miniXLSX(formSheet.concat([
      { name: 'Checklist', widths: [22, 24, 22, 9, 60, 11, 8, 13, 8, 45, 15, 14, 8], rows: info.concat([head], rows) },
      { name: 'Tồn tại', widths: [5, 9, 70, 7, 14, 15, 14, 16, 30], freezeRow: 1, rows: [['TT', 'Mã', 'Nội dung tồn tại', 'Mức', 'Giá trị đo', 'Trách nhiệm', 'Hạn khắc phục', 'Ngày hoàn thành', 'Xác nhận / ghi chú'].map(H)].concat(punch) }
    ]));
    return blob;
  }
  function standaloneHTML() {
    return `<!doctype html><html lang="vi"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${esc(PURPOSE[cur.info.purpose || 'handover'].title)} – ${esc(cur.info.project)}</title>
<style>:root{--f-body:"Be Vietnam Pro",Arial,sans-serif;--f-mono:Consolas,monospace}body{margin:0;background:#fff}${REPORT_CSS}
@media screen{.rpt{max-width:900px;margin:0 auto;min-width:0}}@media print{@page{size:A4;margin:12mm 10mm}.rpt{padding:0}.rpt tr,.rpt img{break-inside:avoid}*{-webkit-print-color-adjust:exact;print-color-adjust:exact}}</style></head><body>${reportHTML()}</body></html>`;
  }
  function exportJSON() {
    const photos = [];
    for (const r of Object.values(cur.res)) for (const id of r.ph || []) if (photoCache.has(id)) photos.push({ id, data: photoCache.get(id) });
    const data = JSON.stringify({ app: 'pv-handover', v: 1, exported: Date.now(), insp: cur, photos });
    shareOrDownload(new Blob([data], { type: 'application/json' }), baseName() + '.json', 'Sao lưu ' + cur.info.project);
  }
  async function importJSON(file) {
    try {
      const d = JSON.parse(await file.text());
      if (d.app === 'raitek-pm-site' && Array.isArray(d.assets)) { siteToLibrary(d); return; }
      if (d.app !== 'pv-handover' || !d.insp) throw new Error('bad');
      const insp = d.insp;
      if (await store.get('insp', insp.id)) { insp.id = uid(); insp.info.project = (insp.info.project || '') + ' (bản nhập)'; delete insp.lark; }
      const map = {};
      for (const p of d.photos || []) { const nid = uid(); map[p.id] = nid; await store.put('photos', { id: nid, insp: insp.id, data: p.data, ts: Date.now() }); }
      for (const r of Object.values(insp.res || {})) if (r.ph) r.ph = r.ph.map((id) => map[id]).filter(Boolean);
      insp.updated = Date.now();
      await store.put('insp', insp);
      toast('Đã nhập: ' + (insp.info.project || 'biên bản'));
      loadHome();
    } catch (e) { toast('File không đúng định dạng sao lưu của ứng dụng'); }
  }
  // File hồ sơ thiết bị nhập từ trang chủ: lưu vào thư viện trên máy để chọn khi tạo đợt bảo trì.
  function siteToLibrary(d) {
    const list = sitesAll().filter((x) => x.info.project !== (d.info || {}).project);
    list.unshift({ info: d.info || {}, zones: d.zones || [], assets: d.assets, notes: d.notes || [] });
    lsSet('pvho-sites', list.slice(0, 200));
    toast(`Đã lưu hồ sơ "${(d.info || {}).project || 'dự án'}" – chọn khi tạo đợt bảo trì quý`, 3500);
  }
  async function copyText(text, okMsg) {
    try { await navigator.clipboard.writeText(text); toast(okMsg); }
    catch (e) {
      openModal(`<h2>Sao chép thủ công</h2><p class="muted small" style="margin:0">Trình duyệt không cho tự sao chép. Chạm vào ô, chọn tất cả rồi sao chép.</p><textarea class="inp" style="min-height:240px" readonly id="copybox">${esc(text)}</textarea><button class="btn block" data-act="close">Đóng</button>`);
      const t = document.getElementById('copybox'); t.focus(); t.select();
    }
  }
  function summaryText(punchOnly) {
    const f = cur.info; const n = count(allItems());
    const lines = [];
    if (!punchOnly) {
      lines.push(`${(PURPOSE[f.purpose] || PURPOSE.handover).label.toUpperCase()}${isPM() ? ' ' + periodLabel(f).toUpperCase() : ''} – ${f.project}`);
      lines.push(`Ngày: ${fmtDate(f.date)}${f.inspector ? ' · Người kiểm tra: ' + f.inspector : ''}`);
      if (f.dc) lines.push(`Công suất: ${f.dc} kWp${f.ac ? ' / ' + f.ac + ' kW' : ''}`);
      lines.push(`Kết quả: ${n.ok} đạt · ${n.nok} không đạt (A ${n.A} / B ${n.B} / C ${n.C}) · ${n.na} N/A · ${n.none} chưa kiểm`);
      lines.push(`Kết luận: ${verdictOf(n).text}`);
      lines.push('');
    }
    lines.push(`DANH SÁCH TỒN TẠI – ${f.project}`);
    punchItems().forEach((it, i) => {
      const r = cur.res[it.c];
      lines.push(`${i + 1}. [${r.sev || 'B'}] ${it.c}: ${(r.note || '').trim() || 'Không đạt: ' + it.t}${r.resp ? ' · TN: ' + r.resp : ''}${r.due ? ' · Hạn: ' + fmtDate(r.due) : ''}`);
    });
    return lines.join('\n');
  }
  // Cỡ ảnh nhúng trong PDF: ảnh gốc 1600 px được thu nhỏ để file nhẹ (ảnh trên máy và trên Lark vẫn là ảnh gốc).
  const PDF_PHOTO = { small: { max: 800, q: 0.5 }, std: { max: 1100, q: 0.62 }, full: {} };
  let pdfOut = null;
  async function exportPDF() {
    if (missingPhotos(cur) && feat('pull') && larkReady() && navigator.onLine !== false) {
      openModal(`<h2>Đang tải ảnh từ Lark…</h2><p class="muted small" style="margin:0">${missingPhotos(cur)} ảnh của công việc này không còn trên máy. Tải về xong sẽ tạo PDF.</p>`);
      await fetchPhotos(cur, true);
    }
    openModal('<h2>Đang tạo PDF…</h2><p class="muted small" style="margin:0">Biên bản nhiều ảnh có thể mất vài giây. Vui lòng không tắt màn hình.</p>');
    try {
      await flush();
      if (!window.PVHO_PDF) await new Promise((res, rej) => { const sc = document.createElement('script'); sc.src = 'js/pdf.js'; sc.onload = res; sc.onerror = () => rej(new Error('Không tải được bộ tạo PDF')); document.head.appendChild(sc); });
      const blob = await window.PVHO_PDF.build(reportModel(), { photo: PDF_PHOTO[settings.pdfQ] || PDF_PHOTO.std });
      pdfOut = { blob, name: baseName() + '.pdf' };
      const file = new File([blob], pdfOut.name, { type: 'application/pdf' });
      const canShare = !!(navigator.canShare && navigator.canShare({ files: [file] }));
      openModal(`<h2>PDF đã sẵn sàng</h2><p class="muted small" style="margin:0">${esc(pdfOut.name)} · ${(blob.size / 1048576).toFixed(1)} MB</p>
        <div class="form-section">
          ${canShare ? `<button class="btn primary block" data-act="pdf-share">${I.share} Chia sẻ / Lưu vào Tệp, Zalo, Mail…</button>` : ''}
          <button class="btn ${canShare ? '' : 'primary'} block" data-act="pdf-download">${I.save} Tải về máy</button>
          <button class="btn block" data-act="pdf-open">${I.doc} Mở xem</button>
          ${larkReady() ? `<button class="btn block" data-act="pdf-lark">${I.upload} Lưu PDF vào Lark Base</button>` : ''}
          <button class="btn ghost block" data-act="close">Đóng</button>
        </div>`);
    } catch (e) {
      openModal(`<h2>Chưa tạo được PDF</h2><p style="margin:0">${esc(e && e.message ? e.message : e)}</p><p class="muted small" style="margin:0">Nếu đang offline lần đầu sau khi cập nhật, hãy mở ứng dụng khi có mạng một lần. Trong lúc chờ có thể dùng "Gửi biên bản (HTML)".</p><button class="btn block" data-act="close">Đóng</button>`);
    }
  }
  async function pdfShare() {
    if (!pdfOut) return;
    try { await navigator.share({ files: [new File([pdfOut.blob], pdfOut.name, { type: 'application/pdf' })], title: pdfOut.name }); }
    catch (e) { if (!e || e.name !== 'AbortError') { download(pdfOut.blob, pdfOut.name); toast('Đã tải file: ' + pdfOut.name); } }
  }
  function pdfOpen() {
    if (!pdfOut) return;
    const w = window.open(URL.createObjectURL(pdfOut.blob), '_blank');
    if (!w) { download(pdfOut.blob, pdfOut.name); toast('Đã tải file: ' + pdfOut.name); }
  }

  async function doPrint() {
    $print.innerHTML = reportHTML();
    await Promise.all([...$print.querySelectorAll('img')].map((img) => img.complete ? 0 : new Promise((r) => { img.onload = img.onerror = r; })));
    window.print();
    if (ARTIFACT) toast('Bản xem trước không mở được hộp thoại in');
  }

  /* ---------------- photos ---------------- */
  function loadImage(src) { return new Promise((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = rej; i.src = src; }); }

  /* ----- vị trí GPS ----- */
  const geo = { fix: null, watch: null, state: 'idle' }; // state: idle | wait | ok | denied
  const geoOn = () => settings.geoStamp !== false;
  function geoStart() {
    if (!geoOn() || !navigator.geolocation || geo.watch !== null) return;
    geo.state = geo.fix ? 'ok' : 'wait';
    try {
      geo.watch = navigator.geolocation.watchPosition((p) => {
        geo.fix = { lat: p.coords.latitude, lng: p.coords.longitude, acc: Math.round(p.coords.accuracy || 0), ts: Date.now() };
        geo.state = 'ok'; camGeoChip();
      }, (e) => { geo.state = e.code === 1 ? 'denied' : (geo.fix ? 'ok' : 'wait'); camGeoChip(); },
      { enableHighAccuracy: true, maximumAge: 15000, timeout: 30000 });
    } catch (e) { geo.watch = null; }
  }
  function geoStop() { if (geo.watch !== null) { try { navigator.geolocation.clearWatch(geo.watch); } catch (e) { /* ignore */ } geo.watch = null; } }
  const freshFix = () => (geo.fix && Date.now() - geo.fix.ts < 180000 ? geo.fix : null);

  // Đọc tọa độ GPS trong EXIF của ảnh JPEG chọn từ thư viện (nếu điện thoại còn giữ).
  async function exifGps(file) {
    try {
      if (!/jpe?g/i.test(file.type || '') && !/\.jpe?g$/i.test(file.name || '')) return null;
      const v = new DataView(await file.slice(0, 256 * 1024).arrayBuffer());
      if (v.getUint16(0) !== 0xFFD8) return null;
      let o = 2;
      while (o + 10 < v.byteLength) {
        const mk = v.getUint16(o), len = v.getUint16(o + 2);
        if ((mk & 0xFF00) !== 0xFF00) break;
        if (mk === 0xFFE1 && v.getUint32(o + 4) === 0x45786966) return parseExifGps(v, o + 10);
        o += 2 + len;
      }
    } catch (e) { /* ignore */ }
    return null;
  }
  function parseExifGps(v, t) {
    const le = v.getUint16(t) === 0x4949;
    const u16 = (p) => v.getUint16(t + p, le), u32 = (p) => v.getUint32(t + p, le);
    const ifd0 = u32(4), n = u16(ifd0); let gps = 0;
    for (let i = 0; i < n; i++) { const e = ifd0 + 2 + i * 12; if (u16(e) === 0x8825) gps = u32(e + 8); }
    if (!gps) return null;
    const m = u16(gps), tags = {};
    for (let i = 0; i < m; i++) {
      const e = gps + 2 + i * 12, tag = u16(e), type = u16(e + 2), cnt = u32(e + 4);
      if (type === 2) tags[tag] = String.fromCharCode(v.getUint8(t + e + 8));
      else if (type === 5 && cnt === 3) { const off = u32(e + 8); tags[tag] = [0, 1, 2].map((k) => u32(off + k * 8) / (u32(off + k * 8 + 4) || 1)); }
    }
    if (!tags[2] || !tags[4]) return null;
    const dms = (a) => a[0] + a[1] / 60 + a[2] / 3600;
    let lat = dms(tags[2]), lng = dms(tags[4]);
    if (tags[1] === 'S') lat = -lat;
    if (tags[3] === 'W') lng = -lng;
    if (!isFinite(lat) || !isFinite(lng) || (lat === 0 && lng === 0)) return null;
    return { lat, lng, acc: 0 };
  }

  // Bản đồ nhỏ (OpenStreetMap) quanh vị trí chụp; không có mạng thì trả về null.
  const tileCache = new Map(), insetCache = new Map();
  let tileFailAt = 0; // mất mạng: bỏ qua bản đồ 60 giây để ảnh được lưu ngay
  function loadTile(k) {
    if (!tileCache.has(k)) {
      tileCache.set(k, new Promise((res, rej) => {
        const img = new Image(); img.crossOrigin = 'anonymous';
        const to = setTimeout(() => { tileCache.delete(k); rej(new Error('timeout')); }, 3500);
        img.onload = () => { clearTimeout(to); res(img); };
        img.onerror = () => { clearTimeout(to); tileCache.delete(k); rej(new Error('tile')); };
        img.src = `https://tile.openstreetmap.org/${k}.png`;
      }));
    }
    return tileCache.get(k);
  }
  async function mapInset(lat, lng) {
    if (ARTIFACT || navigator.onLine === false || Date.now() - tileFailAt < 60000) return null;
    const key = `${lat.toFixed(4)},${lng.toFixed(4)}`;
    if (insetCache.has(key)) return insetCache.get(key);
    const z = 17, S = 256, n = 2 ** z, lr = lat * Math.PI / 180;
    const px = (lng + 180) / 360 * n * 256, py = (1 - Math.log(Math.tan(lr) + 1 / Math.cos(lr)) / Math.PI) / 2 * n * 256;
    const x0 = px - S / 2, y0 = py - S / 2;
    const cv = document.createElement('canvas'); cv.width = S; cv.height = S;
    const ctx = cv.getContext('2d');
    try {
      const jobs = [];
      for (let tx = Math.floor(x0 / 256); tx <= Math.floor((x0 + S) / 256); tx++) {
        for (let ty = Math.floor(y0 / 256); ty <= Math.floor((y0 + S) / 256); ty++) {
          jobs.push(loadTile(`${z}/${tx}/${ty}`).then((img) => ctx.drawImage(img, tx * 256 - x0, ty * 256 - y0)));
        }
      }
      await Promise.all(jobs);
      cv.toDataURL('image/png'); // kiểm tra canvas không bị "taint"
    } catch (e) { tileFailAt = Date.now(); return null; }
    if (insetCache.size > 30) insetCache.clear();
    insetCache.set(key, cv);
    return cv;
  }
  function rr(ctx, x, y, w, h, r) {
    ctx.beginPath(); ctx.moveTo(x + r, y); ctx.lineTo(x + w - r, y); ctx.quadraticCurveTo(x + w, y, x + w, y + r);
    ctx.lineTo(x + w, y + h - r); ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h); ctx.lineTo(x + r, y + h);
    ctx.quadraticCurveTo(x, y + h, x, y + h - r); ctx.lineTo(x, y + r); ctx.quadraticCurveTo(x, y, x + r, y); ctx.closePath();
  }
  // Dấu trên ảnh: bản đồ mờ + ghim vị trí ở góc dưới trái, mã hạng mục, tọa độ (không ghi giờ).
  // Dấu vị trí ở góc ảnh: nhỏ, mờ, không che nội dung chính. Hai dòng chữ và một ô bản đồ nhỏ.
  function drawStamp(ctx, w, h, label, loc, inset) {
    const m = Math.min(w, h), pad = Math.round(m * 0.012), fs = Math.max(11, Math.round(m * 0.0165)), lh = Math.round(fs * 1.32);
    const font = (b) => `${b ? 600 : 400} ${fs}px "Be Vietnam Pro", Arial, sans-serif`;
    const lines = [label];
    if (loc) lines.push(`${loc.lat.toFixed(6)}, ${loc.lng.toFixed(6)}${loc.acc ? `  ±${loc.acc} m` : ''}`);
    const ms = loc ? Math.round(m * 0.095) : 0;
    const maxText = Math.min(w * 0.5, w - pad * 4 - (ms ? ms + pad : 0));
    ctx.save();
    const fit = (txt, b) => { ctx.font = font(b); let s = txt; while (ctx.measureText(s).width > maxText && s.length > 4) s = s.slice(0, -2); return s === txt ? s : s.trim() + '…'; };
    const shown = lines.map((l, i) => fit(l, i === 0));
    const textW = Math.max(...shown.map((l, i) => { ctx.font = font(i === 0); return ctx.measureText(l).width; }));
    const boxH = Math.max(ms, shown.length * lh) + pad, boxW = (ms ? ms + pad : 0) + textW + pad * 1.5;
    const bx = pad, by = h - pad - boxH;
    ctx.fillStyle = 'rgba(10, 8, 40, .14)'; rr(ctx, bx, by, boxW, boxH, pad * 0.8); ctx.fill();
    if (ms) {
      const mx = bx + pad / 2, my = by + pad / 2, cx = mx + ms / 2, cy = my + ms / 2;
      ctx.save(); rr(ctx, mx, my, ms, ms, pad * 0.6); ctx.clip();
      if (inset) { ctx.globalAlpha = 0.34; ctx.drawImage(inset, mx, my, ms, ms); ctx.globalAlpha = 1; }
      else {
        ctx.strokeStyle = 'rgba(255,255,255,.2)'; ctx.lineWidth = 1;
        for (let k = 1; k < 3; k++) { const d = ms * k / 3; ctx.beginPath(); ctx.moveTo(mx + d, my); ctx.lineTo(mx + d, my + ms); ctx.moveTo(mx, my + d); ctx.lineTo(mx + ms, my + d); ctx.stroke(); }
      }
      ctx.restore();
      ctx.strokeStyle = 'rgba(255,255,255,.3)'; ctx.lineWidth = 1; rr(ctx, mx, my, ms, ms, pad * 0.6); ctx.stroke();
      const r = Math.max(2.5, ms * 0.055); // điểm vị trí
      ctx.fillStyle = 'rgba(229,57,53,.8)'; ctx.strokeStyle = 'rgba(255,255,255,.85)'; ctx.lineWidth = Math.max(1, r * 0.35);
      ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      if (inset) { ctx.font = `400 ${Math.max(7, Math.round(fs * 0.5))}px Arial, sans-serif`; ctx.fillStyle = 'rgba(255,255,255,.6)'; ctx.textAlign = 'right'; ctx.textBaseline = 'bottom'; ctx.fillText('© OpenStreetMap', mx + ms - 2, my + ms - 1); ctx.textAlign = 'left'; }
    }
    const tx = bx + pad * 0.75 + (ms ? ms + pad / 2 : 0);
    const ty0 = by + pad / 2 + (Math.max(ms, shown.length * lh) - shown.length * lh) / 2;
    ctx.textBaseline = 'middle';
    ctx.shadowColor = 'rgba(0,0,0,.5)'; ctx.shadowBlur = Math.max(2, fs * 0.25); ctx.shadowOffsetY = 1; // chữ vẫn đọc được trên nền sáng
    shown.forEach((l, i) => { ctx.font = font(i === 0); ctx.fillStyle = i === 0 ? 'rgba(255,255,255,.82)' : 'rgba(255,255,255,.68)'; ctx.fillText(l, tx, ty0 + lh * i + lh / 2); });
    ctx.restore();
  }
  async function makePhoto(src, sw, sh, label, loc) {
    const sc = Math.min(1, 1600 / Math.max(sw, sh)), w = Math.round(sw * sc), h = Math.round(sh * sc);
    const useLoc = geoOn() ? loc : null;
    const inset = useLoc ? await mapInset(useLoc.lat, useLoc.lng) : null;
    const cv = document.createElement('canvas'); cv.width = w; cv.height = h;
    const ctx = cv.getContext('2d'); ctx.drawImage(src, 0, 0, w, h);
    drawStamp(ctx, w, h, label, useLoc, inset);
    const data = cv.toDataURL('image/jpeg', 0.72);
    const thumb = thumbOf(cv, w, h);
    cv.width = cv.height = 0; // giải phóng bộ nhớ canvas ngay
    return { data, thumb, geo: useLoc ? { lat: useLoc.lat, lng: useLoc.lng, acc: useLoc.acc } : null };
  }
  const photoLabel = (c) => `${c} · ${cur.info.project || ''}`.slice(0, 70);
  async function savePhoto(c, made) {
    const id = uid();
    await store.put('photos', { id, insp: cur.id, code: c, data: made.data, thumb: made.thumb, geo: made.geo, ts: Date.now() });
    photoCache.set(id, made.data); thumbCache.set(id, made.thumb); if (made.geo) photoGeo.set(id, made.geo);
    const r = RP(c); r.ph = r.ph || []; r.ph.push(id); touch();
    return id;
  }
  // kind: 'cam' = vừa chụp bằng camera máy (dùng vị trí hiện tại), 'lib' = chọn từ thư viện (chỉ dùng GPS trong ảnh)
  async function addPhotos(c, files, kind) {
    if (!files || !files.length) return;
    toast(`Đang xử lý ${files.length} ảnh…`, 6000);
    let n = 0;
    for (const file of files) {
      const url = URL.createObjectURL(file);
      try {
        const loc = (await exifGps(file)) || (kind === 'cam' ? freshFix() : null);
        const img = await loadImage(url);
        await savePhoto(c, await makePhoto(img, img.naturalWidth, img.naturalHeight, photoLabel(c), loc));
        img.src = PH_BLANK; n++;
      } catch (e) { /* skip */ } finally { URL.revokeObjectURL(url); }
    }
    openSet.add(c); refreshItem(c);
    toast(n ? `Đã thêm ${n} ảnh` : 'Không đọc được ảnh');
  }
  function thumbOf(src, w, h) {
    const sc = Math.min(1, 400 / Math.max(w, h));
    const tc = document.createElement('canvas'); tc.width = Math.round(w * sc); tc.height = Math.round(h * sc);
    tc.getContext('2d').drawImage(src, 0, 0, tc.width, tc.height);
    const t = tc.toDataURL('image/jpeg', 0.7); tc.width = tc.height = 0;
    return t;
  }
  // Tạo ảnh thu nhỏ cho ảnh chụp từ phiên bản trước (chưa có thumb), từng ảnh một, rồi lưu lại.
  async function fillThumbs(inspId, list) {
    for (const p of list) {
      if (!cur || cur.id !== inspId) return;
      if (!photoCache.has(p.id) || thumbCache.has(p.id)) continue;
      try {
        const img = await loadImage(p.data);
        const t = thumbOf(img, img.naturalWidth, img.naturalHeight);
        img.src = PH_BLANK;
        if (!cur || cur.id !== inspId || !photoCache.has(p.id)) continue; // ảnh đã bị xóa trong lúc chờ
        thumbCache.set(p.id, t);
        await store.put('photos', Object.assign({}, p, { thumb: t }));
        document.querySelectorAll(`img[data-ph="${p.id}"]`).forEach((el) => { el.src = t; });
      } catch (e) { /* bỏ qua ảnh lỗi */ }
      await new Promise((r) => setTimeout(r, 30));
    }
  }

  /* ----- camera trong ứng dụng: chụp liên tục, chuyển hạng mục, chấm kết quả ngay trên camera ----- */
  const cam = { stream: null, items: [], idx: 0, queue: Promise.resolve(), pending: 0, torch: false, tilt: 0, manual: null, sensor: false };
  // Ứng dụng hiển thị dọc, nhưng người chụp hay xoay ngang điện thoại: đọc cảm biến nghiêng để xoay ảnh về đúng chiều.
  // tilt = số độ cần xoay ảnh theo chiều kim đồng hồ (0, 90, 180, 270). Giữ hướng cũ khi máy nằm gần ngang mặt đất.
  function onTilt(e) {
    if (e.beta == null || e.gamma == null) return;
    cam.sensor = true;
    const g = e.gamma, bAbs = Math.abs(e.beta), b = bAbs > 90 ? 180 - bAbs : bAbs;
    let t = cam.tilt;
    if (Math.abs(g) > 35 && Math.abs(g) > b + 12) t = g < 0 ? 270 : 90;      // cầm ngang: đầu máy quay sang trái → xoay ngược 90°, sang phải → xoay thuận 90°
    else if (b > 35 && b > Math.abs(g) + 12) t = e.beta < 0 ? 180 : 0;        // cầm dọc (hoặc lộn ngược)
    if (t !== cam.tilt) { cam.tilt = t; camOrientChip(); }
  }
  async function tiltStart() {
    cam.tilt = 0; cam.manual = null;
    window.removeEventListener('deviceorientation', onTilt);
    window.addEventListener('deviceorientation', onTilt); // không có quyền / không có cảm biến thì đơn giản là không có sự kiện nào
    try {
      const D = window.DeviceOrientationEvent;
      if (D && typeof D.requestPermission === 'function') await D.requestPermission(); // iPhone hỏi quyền "Chuyển động & Hướng" một lần
    } catch (e) { /* bị từ chối: dùng nút xoay tay */ }
  }
  function tiltStop() { window.removeEventListener('deviceorientation', onTilt); }
  // Màn hình đang hiển thị ngang thì khung hình đã đúng chiều, không xoay thêm.
  const camRotation = () => (cam.manual !== null ? cam.manual : window.innerWidth > window.innerHeight ? 0 : cam.tilt);
  function camOrientChip() {
    const el = document.getElementById('cam-rot'); if (!el) return;
    const r = camRotation();
    el.querySelector('span').textContent = (cam.manual !== null ? 'Xoay tay: ' : 'Tự xoay: ') + ({ 0: 'dọc', 90: 'ngang', 180: 'lộn ngược', 270: 'ngang' }[r]);
    el.classList.toggle('on', cam.manual !== null);
  }
  const camSupported = () => !!(navigator.mediaDevices && navigator.mediaDevices.getUserMedia) && !ARTIFACT;
  function openCamera(c) {
    if (!camSupported()) { const f = document.getElementById('capin-' + c); if (f) f.click(); return; }
    cam.items = S.view === 'sec' ? secItems(secById(S.sec)) : allItems();
    cam.idx = Math.max(0, cam.items.findIndex((x) => x.c === c));
    $modal.innerHTML = `<div class="cam" id="cam" role="dialog" aria-label="Camera">
      <video id="cam-video" playsinline muted autoplay></video>
      <div class="cam-flash" id="cam-flash"></div>
      <div class="cam-top">
        <button class="cam-ic" data-act="cam-close" aria-label="Đóng camera">${I.x}</button>
        <div class="cam-item" id="cam-item"></div>
        <span class="cam-geo" id="cam-geo"></span>
      </div>
      <div class="cam-msg" id="cam-msg" hidden></div>
      <div class="cam-bottom">
        <div class="cam-seg" id="cam-seg"></div>
        <div class="cam-strip" id="cam-strip"></div>
        <div class="cam-ctl">
          <button class="cam-nav" data-act="cam-prev" aria-label="Hạng mục trước">${I.back}<span>Mục trước</span></button>
          <button class="cam-shutter" data-act="cam-shot" aria-label="Chụp ảnh"><i></i></button>
          <button class="cam-nav" data-act="cam-next" aria-label="Hạng mục sau"><span>Mục sau</span>${I.chev}</button>
        </div>
        <div class="cam-ctl2">
          <button class="cam-ic" id="cam-torch" data-act="cam-torch" aria-label="Đèn" hidden>${I.sun}</button>
          <button class="cam-chip" id="cam-rot" data-act="cam-rot" aria-label="Hướng ảnh">${I.rot}<span>Tự xoay: dọc</span></button>
          <button class="btn sun" data-act="cam-close">Xong</button>
        </div>
      </div></div>`;
    camRender(); camGeoChip(); geoStart(); camStart(); tiltStart().then(camOrientChip);
  }
  async function camStart() {
    const msg = document.getElementById('cam-msg');
    try {
      cam.stream = await navigator.mediaDevices.getUserMedia({ audio: false, video: { facingMode: { ideal: 'environment' }, width: { ideal: 1920 }, height: { ideal: 1440 } } });
      const v = document.getElementById('cam-video');
      if (!v) { camStopStream(); return; }
      v.srcObject = cam.stream; await v.play().catch(() => {});
      const tr = cam.stream.getVideoTracks()[0];
      const caps = tr && tr.getCapabilities ? tr.getCapabilities() : {};
      const tb = document.getElementById('cam-torch'); if (tb) tb.hidden = !caps.torch;
      if (msg) msg.hidden = true;
    } catch (e) {
      if (msg) {
        msg.hidden = false;
        msg.innerHTML = `<p>Không mở được camera. Hãy cho phép ứng dụng dùng camera trong cài đặt trình duyệt.</p>
          <label class="btn sun">${I.cam} Dùng camera của máy<input type="file" accept="image/*" capture="environment" data-photo="${cam.items[cam.idx].c}" data-src="cam" hidden></label>`;
      }
    }
  }
  function camStopStream() { if (cam.stream) { cam.stream.getTracks().forEach((t) => t.stop()); cam.stream = null; } cam.torch = false; }
  function closeCamera() {
    tiltStop();
    camStopStream();
    const it = cam.items[cam.idx];
    $modal.innerHTML = '';
    if (it && S.view === 'sec') { if ((cur.res[it.c] || {}).ph) openSet.add(it.c); S.focus = 'it-' + it.c; }
    render(false);
  }
  function camGeoChip() {
    const el = document.getElementById('cam-geo'); if (!el) return;
    const f = freshFix();
    el.className = 'cam-geo ' + (f ? 'ok' : geo.state === 'denied' ? 'off' : 'wait');
    el.textContent = !geoOn() ? 'Vị trí: tắt' : f ? `GPS ±${f.acc} m` : geo.state === 'denied' ? 'Chưa cho phép vị trí' : 'Đang lấy vị trí…';
  }
  function camRender() {
    const it = cam.items[cam.idx]; if (!it) return;
    const r = cur.res[it.c] || {};
    const head = document.getElementById('cam-item');
    if (head) head.innerHTML = `<b>${esc(it.c)}</b><span class="cam-pos">${cam.idx + 1}/${cam.items.length}</span><p>${esc(it.t)}</p>${it.ph ? `<p class="cam-guide">${esc(it.ph)}</p>` : ''}`;
    const seg = document.getElementById('cam-seg');
    if (seg) seg.innerHTML = ['ok', 'nok', 'na'].map((k) => `<button class="s-${k} ${r.s === k ? 'on' : ''}" data-act="cam-st" data-v="${k}">${ST[k]}</button>`).join('');
    camStrip();
  }
  function camStrip() {
    const it = cam.items[cam.idx]; const el = document.getElementById('cam-strip'); if (!it || !el) return;
    const ids = (cur.res[it.c] || {}).ph || [];
    el.innerHTML = `<span class="cam-count">${ids.length}${it.p ? '/' + it.p : ''} ảnh${cam.pending ? ` · đang lưu ${cam.pending}` : ''}</span>` +
      ids.slice(-5).map((id) => `<img src="${thumbCache.get(id) || PH_BLANK}" alt="">`).join('');
  }
  function camShot() {
    const v = document.getElementById('cam-video');
    if (!v || !v.videoWidth || !cam.stream) return;
    const it = cam.items[cam.idx]; const c = it.c;
    // Xoay khung hình về đúng chiều cầm máy trước khi đóng dấu và lưu.
    const rot = camRotation(); const swap = rot === 90 || rot === 270;
    const fc = document.createElement('canvas'); fc.width = swap ? v.videoHeight : v.videoWidth; fc.height = swap ? v.videoWidth : v.videoHeight;
    const fx = fc.getContext('2d');
    fx.translate(fc.width / 2, fc.height / 2); fx.rotate(rot * Math.PI / 180); fx.drawImage(v, -v.videoWidth / 2, -v.videoHeight / 2);
    const fl = document.getElementById('cam-flash'); if (fl) { fl.classList.remove('go'); void fl.offsetWidth; fl.classList.add('go'); }
    try { if (navigator.vibrate) navigator.vibrate(25); } catch (e) { /* ignore */ }
    const loc = freshFix(); const label = photoLabel(c);
    cam.pending++; camStrip();
    cam.queue = cam.queue.then(async () => {
      try { await savePhoto(c, await makePhoto(fc, fc.width, fc.height, label, loc)); }
      catch (e) { toast('Không lưu được ảnh – bộ nhớ có thể đã đầy'); }
      finally { fc.width = fc.height = 0; cam.pending--; if (cam.items[cam.idx] && cam.items[cam.idx].c === c) camStrip(); }
    });
  }
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState !== 'visible' || !document.getElementById('cam')) return;
    const tr = cam.stream && cam.stream.getVideoTracks()[0];
    if (!tr || tr.readyState === 'ended') { camStopStream(); camStart(); }
  });
  function viewPhoto(c, id) {
    const it = findItem(c);
    $modal.innerHTML = `<div class="viewer" role="dialog" aria-label="Ảnh">
      <div class="viewer-bar"><span class="small">${esc(c)} · ${esc(it ? it.t : '')}</span><button class="btn" data-act="close">${I.x}</button></div>
      <img src="${photoCache.get(id)}" alt="">
      <div class="viewer-bar bottom"><button class="btn" data-act="ph-rot" data-c="${c}" data-id="${id}">${I.rot} Xoay 90°</button><button class="btn danger" data-act="ph-del" data-c="${c}" data-id="${id}">${I.trash} Xóa ảnh</button></div></div>`;
  }
  // Xoay ảnh đã chụp 90° theo chiều kim đồng hồ. Ảnh xoay xong là một ảnh mới (để lần đồng bộ sau thay ảnh cũ trên Lark).
  async function rotatePhoto(c, id) {
    const src = photoCache.get(id); if (!src) return;
    const img = await loadImage(src);
    const cv = document.createElement('canvas'); cv.width = img.naturalHeight; cv.height = img.naturalWidth;
    const ctx = cv.getContext('2d'); ctx.translate(cv.width, 0); ctx.rotate(Math.PI / 2); ctx.drawImage(img, 0, 0);
    const data = cv.toDataURL('image/jpeg', 0.85); const thumb = thumbOf(cv, cv.width, cv.height);
    cv.width = cv.height = 0;
    const nid = uid(); const geoOld = photoGeo.get(id);
    await store.put('photos', { id: nid, insp: cur.id, code: c, data, thumb, geo: geoOld, ts: Date.now() });
    photoCache.set(nid, data); thumbCache.set(nid, thumb); if (geoOld) photoGeo.set(nid, geoOld);
    const r = RP(c); r.ph = (r.ph || []).map((x) => (x === id ? nid : x)); r.dx = (r.dx || []).concat(id);
    await store.del('photos', id); photoCache.delete(id); thumbCache.delete(id);
    touch(); viewPhoto(c, nid);
    if (S.view === 'insp' && S.tab === 'punch') render(false); else refreshItem(c);
  }

  /* ---------------- đồng bộ Lark Base (qua máy chủ cầu nối) ---------------- */
  // Dữ liệu vẫn lưu trên máy trước; đồng bộ chạy nền khi có mạng và đã đăng nhập Lark.
  // insp.lark = { rec, sumH, pdf, at, items: { [code]: { rec, h, ph: { [photoId]: file_token } } } }
  const larkReady = () => !!(settings.larkUrl && settings.larkToken);
  const sync = { running: false, again: false, timer: null, state: 'idle', msg: '', pendingPh: 0, at: 0 };
  const hashOf = (s) => { let h = 5381; for (let i = 0; i < s.length; i++) h = ((h << 5) + h + s.charCodeAt(i)) | 0; return (h >>> 0).toString(36); };
  async function larkApi(p, body) {
    let r;
    try {
      r = await fetch(settings.larkUrl.replace(/\/$/, '') + p, {
        method: body ? 'POST' : 'GET',
        headers: Object.assign({ Authorization: 'Bearer ' + settings.larkToken }, body ? { 'Content-Type': 'application/json' } : {}),
        body: body ? JSON.stringify(body) : undefined
      });
    } catch (e) { throw new Error('Không kết nối được máy chủ đồng bộ'); }
    const j = await r.json().catch(() => ({}));
    if (r.status === 401) { settings.larkToken = ''; lsSet('pvho-settings', settings); throw new Error('Phiên đăng nhập Lark đã hết hạn – vào Cài đặt để đăng nhập lại'); }
    if (!r.ok) throw new Error(j.error || 'Lỗi máy chủ đồng bộ (HTTP ' + r.status + ')');
    return j;
  }
  const LARK_CELL = 100;
  function larkLogin() {
    const ret = location.origin + location.pathname;
    location.href = settings.larkUrl.replace(/\/$/, '') + '/auth/login?return=' + encodeURIComponent(ret);
  }
  function scheduleSync(ms = 8000) {
    if (!larkReady() || !cur) return;
    clearTimeout(sync.timer); sync.timer = setTimeout(() => runSync(), ms);
  }
  function setSync(state, msg) { sync.state = state; sync.msg = msg || ''; const el = document.getElementById('sync-bar'); if (el) el.outerHTML = syncBar(); }
  function syncBar() {
    if (!settings.larkUrl) return '';
    let txt, cls = '', btn = '';
    if (!settings.larkToken) { txt = 'Lark: chưa đăng nhập'; cls = 'warn'; btn = '<button class="btn" data-act="lark-login">Đăng nhập Lark</button>'; }
    else if (sync.state === 'running') txt = 'Lark: đang đồng bộ…' + (sync.pendingPh ? ` còn ${sync.pendingPh} ảnh` : '');
    else if (sync.state === 'error') { txt = 'Lark: ' + sync.msg; cls = 'err'; btn = '<button class="btn" data-act="lark-sync">Thử lại</button>'; }
    else if (navigator.onLine === false) { txt = 'Lark: đang offline – sẽ đồng bộ khi có mạng'; cls = 'warn'; }
    else {
      const at = cur && cur.lark && cur.lark.at;
      const miss = cur && !sync.dl ? missingPhotos(cur) : 0;
      txt = (at ? `Lark: đã đồng bộ lúc ${fmtDT(at).slice(-5)}` : 'Lark: chưa đồng bộ biên bản này') + (sync.dl ? ` · đang tải ${sync.dl} ảnh từ Lark` : miss ? ` · ${miss} ảnh chỉ còn trên Lark` : '');
      btn = (miss ? '<button class="btn" data-act="photos-back">Tải ảnh về</button>' : '') + '<button class="btn" data-act="lark-sync">Đồng bộ ngay</button>';
    }
    return `<div class="sync-bar ${cls}" id="sync-bar"><span>${esc(txt)}</span>${btn}</div>`;
  }
  /* ---------------- đồng bộ hai chiều giữa các máy (qua Lark Base) ----------------
   * Mỗi công việc có một "file dữ liệu đồng bộ" đính ở dòng Biên bản: toàn bộ kết quả, ghi chú, số đo, chữ ký và
   * mã tệp của từng ảnh trên Base. Máy khác đăng nhập Lark sẽ thấy công việc của cả nhóm, tải về và làm tiếp.
   * Khi hai máy cùng sửa: so theo từng hạng mục, lần sửa sau cùng thắng; ảnh thì gộp cả hai bên. */
  async function loadMe() {
    if (!sync.me || Date.now() - sync.meAt > 600000 || sync.meUrl !== settings.larkUrl) { sync.me = await larkApi('/api/me'); sync.meAt = Date.now(); sync.meUrl = settings.larkUrl; }
    return sync.me;
  }
  const feat = (k) => !!(sync.me && (sync.me.features || []).includes(k));
  const periodKey = (f) => [f.year, f.period].filter(Boolean).join('-');
  const b64utf8 = (str) => { const b = new TextEncoder().encode(str); let bin = ''; for (let i = 0; i < b.length; i += 0x8000) bin += String.fromCharCode.apply(null, b.subarray(i, i + 0x8000)); return btoa(bin); };
  const utf8b64 = (b64) => new TextDecoder().decode(Uint8Array.from(atob(b64), (ch) => ch.charCodeAt(0)));
  // Dấu vân tay của nội dung cần đồng bộ (không tính các số liệu tạm của việc đồng bộ).
  const stateSig = (doc) => hashOf(JSON.stringify([doc.info, doc.site, doc.res, doc.custom, doc.sign, doc.verdict, doc.prev, doc.tm]) +
    JSON.stringify(Object.entries(((doc.lark || {}).items) || {}).map(([c, i]) => [c, i.ph])));

  // Gộp bản từ máy khác (b) vào bản trên máy này (a). Trả về danh sách ảnh đã bị xóa ở máy kia để xóa ở máy này.
  function mergeInto(a, b, ver) {
    const ta = a.tm = a.tm || {}; const tb = b.tm || {};
    const newer = (k) => (tb[k] || 0) > (ta[k] || 0);
    if (newer('info') && b.info) { a.info = b.info; ta.info = tb.info; }
    if (newer('site') && b.site) { a.site = b.site; ta.site = tb.site; }
    if (newer('verdict') && b.verdict) { a.verdict = b.verdict; ta.verdict = tb.verdict; }
    if (newer('custom')) { a.custom = b.custom || []; ta.custom = tb.custom; }
    a.sign = a.sign || {};
    for (const [k, sg] of Object.entries(b.sign || {})) if (!a.sign[k] || (sg.ts || 0) > (a.sign[k].ts || 0)) a.sign[k] = sg;
    if (!a.prev && b.prev) a.prev = b.prev;
    a.res = a.res || {};
    const dropped = [];
    for (const [c, rb0] of Object.entries(b.res || {})) {
      const rb = Object.assign({}, rb0); delete rb.au; // ghi âm đang chờ chỉ có trên máy đã ghi
      const ra = a.res[c];
      if (!ra) { a.res[c] = rb; continue; }
      const dx = [...new Set([...(ra.dx || []), ...(rb.dx || [])])];
      const ph = [...new Set([...(ra.ph || []), ...(rb.ph || [])])].filter((id) => !dx.includes(id));
      (ra.ph || []).forEach((id) => { if (dx.includes(id)) dropped.push(id); });
      const win = (rb.t || 0) > (ra.t || 0) ? rb : ra;
      if (ra.au) win.au = ra.au;
      if (ph.length) win.ph = ph; else delete win.ph;
      if (dx.length) win.dx = dx; else delete win.dx;
      a.res[c] = win;
    }
    // Mã tệp trên Lark: giữ cái của máy này, bổ sung cái máy kia đã tải lên.
    const La = a.lark = a.lark && a.lark.v === 2 ? a.lark : { v: 2, rec: (a.lark && a.lark.rec) || '', items: {} };
    const Lb = b.lark || {};
    La.rec = La.rec || Lb.rec || ''; La.pdf = La.pdf || Lb.pdf || ''; La.xlsx = La.xlsx || Lb.xlsx || '';
    La.items = La.items || {};
    for (const [c, ib] of Object.entries(Lb.items || {})) {
      const ia = La.items[c] = La.items[c] || { rec: '', h: '', ph: {} };
      ia.rec = ia.rec || ib.rec || ''; ia.ph = Object.assign({}, ib.ph || {}, ia.ph || {});
    }
    La.dev = La.dev || {};
    for (const [k, db] of Object.entries(Lb.dev || {})) { if (!La.dev[k]) La.dev[k] = { rec: db.rec || '', h: '' }; else La.dev[k].rec = La.dev[k].rec || db.rec || ''; }
    La.cols = Object.assign({}, Lb.cols || {}, La.cols || {});
    La.stV = ver; La.st = Lb.st || La.st || '';
    // Sau khi gộp mà giống hệt bản trên Lark thì không cần đẩy lại.
    La.stH = stateSig(a) === stateSig(b) ? stateSig(a) : '';
    a.updated = Math.max(a.updated || 0, b.updated || 0);
    return dropped;
  }
  async function fetchState(row) {
    const d = await larkApi(`/api/media?t=insp&token=${encodeURIComponent(row.state)}`);
    let j; try { j = JSON.parse(utf8b64(d.data)); } catch (e) { throw new Error('File dữ liệu đồng bộ trên Lark bị lỗi'); }
    if (j.app !== 'pv-handover' || !j.insp || j.insp.id !== row.id) throw new Error('File dữ liệu đồng bộ trên Lark không đúng định dạng');
    return j;
  }
  async function dropPhotos(ids) {
    for (const id of ids) { await store.del('photos', id).catch(() => {}); photoCache.delete(id); thumbCache.delete(id); }
  }
  // Tải một công việc từ Lark về máy này (hoặc gộp vào bản đã có trên máy).
  async function pullDoc(row) {
    const remote = await fetchState(row);
    let doc = cur && cur.id === row.id ? cur : await store.get('insp', row.id);
    if (doc) await dropPhotos(mergeInto(doc, remote.insp, row.ver));
    else {
      doc = remote.insp; delete doc.slim;
      for (const r of Object.values(doc.res || {})) delete r.au;
      doc.lark = doc.lark && doc.lark.v === 2 ? doc.lark : { v: 2, rec: row.rec || '', items: {} };
      doc.lark.stV = row.ver; doc.lark.stH = stateSig(doc);
    }
    await store.put('insp', doc);
    return doc;
  }
  // Trước khi đẩy lên: nếu trên Lark có bản mới hơn (máy khác vừa làm) thì gộp về trước.
  const pullAt = new Map();
  async function pullIfNewer(doc, force) {
    if (!feat('pull')) return false;
    if (!force && Date.now() - (pullAt.get(doc.id) || 0) < 60000) return false;
    pullAt.set(doc.id, Date.now());
    const d = await larkApi('/api/inspections?id=' + encodeURIComponent(doc.id));
    const row = (d.items || []).find((x) => x.id === doc.id);
    if (!row || !row.state || !(row.ver > ((doc.lark || {}).stV || 0))) return false;
    await pullDoc(row);
    if (cur === doc) { clearTimeout(saveT); saveT = null; if (!document.getElementById('cam')) render(false); toast('Đã cập nhật thay đổi từ máy khác', 3000); }
    return true;
  }
  // Tải về các ảnh máy khác đã chụp (đang có trên Base) mà máy này chưa có.
  // Chạy song song 4 luồng. Công việc đã "gỡ ảnh khỏi máy" (doc.slim) thì chỉ tải khi được yêu cầu (force).
  let dlRun = null;
  const missingPhotos = (doc) => {
    const items = (doc.lark && doc.lark.items) || {}; let n = 0;
    for (const [c, r] of Object.entries(doc.res || {})) for (const id of r.ph || []) if (!photoCache.has(id) && ((items[c] || {}).ph || {})[id]) n++;
    return n;
  };
  function fetchPhotos(doc, force) {
    if (dlRun) return dlRun;
    if (!feat('pull') || !larkReady() || navigator.onLine === false || (doc.slim && !force)) return Promise.resolve();
    dlRun = (async () => {
      try {
        const have = new Set(await store.photoKeys(doc.id));
        const items = (doc.lark && doc.lark.items) || {}; const todo = [];
        for (const [c, r] of Object.entries(doc.res || {})) for (const id of r.ph || []) { const tok = ((items[c] || {}).ph || {})[id]; if (tok && !have.has(id)) todo.push({ c, id, tok }); }
        sync.dl = todo.length; if (todo.length) setSync(sync.state);
        const where = isPM(doc) ? 'dev&p=' + encodeURIComponent(periodKey(doc.info)) : 'insp';
        let qi = 0, fail = false;
        const worker = async () => {
          while (qi < todo.length && !fail && navigator.onLine !== false) {
            const q = todo[qi++];
            try {
              const d = await larkApi(`/api/media?t=${where}&token=${encodeURIComponent(q.tok)}`);
              const rec = { id: q.id, insp: doc.id, code: q.c, data: `data:${/^image\//.test(d.mime || '') ? d.mime : 'image/jpeg'};base64,${d.data}`, ts: Date.now() };
              await store.put('photos', rec);
              sync.dl--; setSync(sync.state);
              if (cur && cur.id === doc.id) {
                photoCache.set(q.id, rec.data);
                const el = document.getElementById('it-' + q.c);
                if (el && !(document.activeElement && el.contains(document.activeElement))) refreshItem(q.c);
                await fillThumbs(doc.id, [rec]);
              }
            } catch (e) { fail = true; } // thử lại ở lần đồng bộ sau
          }
        };
        await Promise.all([worker(), worker(), worker(), worker()]);
        if (force && !fail && doc.slim) { delete doc.slim; await store.put('insp', doc).catch(() => {}); }
      } catch (e) { /* thử lại ở lần đồng bộ sau */ } finally { dlRun = null; sync.dl = 0; setSync(sync.state); }
    })();
    return dlRun;
  }
  /* ---------------- giải phóng bộ nhớ điện thoại ----------------
   * Ảnh đã nằm trên Lark Base thì gỡ khỏi máy được: kết quả, ghi chú vẫn giữ; cần xem / xuất PDF thì tải ảnh về lại. */
  async function storageRows() {
    const out = [];
    for (const doc of await store.all('insp')) {
      const keys = await store.photoKeys(doc.id); const L = doc.lark || {};
      const tok = new Set(Object.values(L.items || {}).flatMap((i) => Object.keys(i.ph || {})));
      const synced = !!L.at && (!L.upAt || L.at >= L.upAt); // lần đồng bộ trọn vẹn gần nhất diễn ra sau lần tải ảnh lên cuối cùng
      const free = synced ? keys.filter((k) => tok.has(k)) : [];
      out.push({ doc, local: keys.length, free, synced });
    }
    return out.sort((a, b) => b.local - a.local);
  }
  async function storageModal() {
    openModal('<h2>Bộ nhớ trên máy</h2><p class="muted small" style="margin:0">Đang tính…</p>');
    let est = null; try { est = navigator.storage && navigator.storage.estimate ? await navigator.storage.estimate() : null; } catch (e) { /* ignore */ }
    const rows = await storageRows(); const total = rows.reduce((a, r) => a + r.free.length, 0);
    const mb = (b) => (b / 1048576 >= 1000 ? (b / 1073741824).toFixed(1) + ' GB' : Math.round(b / 1048576) + ' MB');
    openModal(`<h2>Bộ nhớ trên máy</h2>
      ${est && est.usage ? `<p style="margin:0">Ứng dụng đang dùng khoảng <b>${mb(est.usage)}</b>${est.quota ? ` trên hạn mức ${mb(est.quota)}` : ''}.</p>` : ''}
      <div class="items nav-list">${rows.map((r) => `<div class="nav-row" style="grid-template-columns:1fr"><span class="item-code">${r.local} ảnh trên máy${r.free.length ? ` · gỡ được ${r.free.length}` : ''}</span><span class="nav-t">${esc(r.doc.info.project || 'Chưa đặt tên')}</span>
        <span class="muted small">${!larkReady() ? 'Chưa đăng nhập Lark' : !r.local ? 'Không còn ảnh trên máy' : r.synced && r.free.length === r.local ? 'Toàn bộ ảnh đã có trên Lark' : r.synced ? `${r.local - r.free.length} ảnh chưa lên Lark – giữ lại` : 'Chưa đồng bộ xong – giữ lại toàn bộ ảnh'}</span></div>`).join('') || '<p class="muted">Chưa có công việc nào.</p>'}</div>
      <p class="muted small" style="margin:0">Gỡ ảnh chỉ xóa bản ảnh trên điện thoại của những ảnh đã nằm trên Lark Base. Kết quả, ghi chú, chữ ký vẫn giữ nguyên. Khi cần xem ảnh hoặc xuất PDF, mở công việc và bấm "Tải ảnh về" (cần mạng).</p>
      <div class="modal-actions"><button class="btn" data-act="close">Đóng</button><button class="btn primary" data-act="free-photos" ${total ? '' : 'disabled'}>Gỡ ${total} ảnh khỏi máy</button></div>`);
  }
  async function freePhotos() {
    const rows = await storageRows(); let n = 0;
    for (const r of rows) {
      if (!r.free.length) continue;
      for (const id of r.free) { await store.del('photos', id); n++; }
      r.doc.slim = true; await store.put('insp', r.doc);
    }
    return n;
  }
  // Danh sách công việc của cả nhóm trên Lark, hiện ở trang chủ.
  async function loadRemote(force) {
    if (!larkReady() || navigator.onLine === false) return;
    if (!force && sync.listAt && Date.now() - sync.listAt < 30000) return;
    try {
      await loadMe();
      if (!feat('pull')) { S.remote = null; return; }
      S.remote = (await larkApi('/api/inspections')).items || []; sync.listAt = Date.now();
      if (S.view === 'home') render(false);
    } catch (e) { /* không có mạng hoặc cầu nối bản cũ: bỏ qua */ }
  }

  /* ---------------- ghi chú bằng giọng nói: ghi âm rồi chuyển thành chữ qua cầu nối (ElevenLabs Scribe) ---------------- */
  const canRecord = !!(navigator.mediaDevices && navigator.mediaDevices.getUserMedia && window.MediaRecorder) && !ARTIFACT;
  const vrec = { mr: null, c: null, stream: null, chunks: [], t0: 0, tick: null, busy: null };
  const micLabel = (c) => (vrec.c === c && vrec.mr ? `Đang ghi âm ${fmtSec(Date.now() - vrec.t0)} · bấm để dừng` : vrec.busy === c ? 'Đang chuyển thành chữ…' : mic.c === c ? 'Đang nghe… bấm để dừng' : 'Nói để ghi chú');
  const fmtSec = (ms) => { const s = Math.floor(ms / 1000); return `${Math.floor(s / 60)}:${pad2(s % 60)}`; };
  function micPaint(c) {
    const b = document.querySelector(`[data-act="mic"][data-c="${c}"]`);
    if (b) { b.classList.toggle('on', (vrec.c === c && !!vrec.mr) || mic.c === c); b.querySelector('span').textContent = micLabel(c); }
  }
  async function vrecStart(c) {
    let stream;
    try { stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true } }); }
    catch (e) { toast('Chưa cho phép dùng micro cho ứng dụng này', 3500); return; }
    const type = ['audio/webm;codecs=opus', 'audio/webm', 'audio/mp4'].find((t) => MediaRecorder.isTypeSupported && MediaRecorder.isTypeSupported(t));
    const mr = new MediaRecorder(stream, type ? { mimeType: type, audioBitsPerSecond: 32000 } : undefined);
    const insp = cur; const chunks = [];
    mr.ondataavailable = (e) => { if (e.data && e.data.size) chunks.push(e.data); };
    mr.onstop = async () => {
      clearInterval(vrec.tick); stream.getTracks().forEach((t) => t.stop());
      vrec.mr = null; vrec.c = null; micPaint(c);
      const blob = new Blob(chunks, { type: mr.mimeType || type || 'audio/webm' });
      if (blob.size < 800) return; // bấm nhầm
      const data = await new Promise((res, rej) => { const fr = new FileReader(); fr.onload = () => res(String(fr.result)); fr.onerror = rej; fr.readAsDataURL(blob); });
      // Lưu ghi âm trước, chuyển thành chữ sau: mất mạng trên mái cũng không mất nội dung.
      const rec = { id: uid(), insp: insp.id, kind: 'audio', code: c, data, mime: blob.type, ts: Date.now() };
      await store.put('photos', rec);
      const r = insp.res[c] || (insp.res[c] = {}); r.au = (r.au || []).concat(rec.id);
      await store.put('insp', insp);
      await sttOne(insp, rec);
    };
    vrec.mr = mr; vrec.c = c; vrec.t0 = Date.now();
    mr.start();
    vrec.tick = setInterval(() => { micPaint(c); if (Date.now() - vrec.t0 > 120000) vrecStop(); }, 1000); // tối đa 2 phút mỗi lần
    micPaint(c);
  }
  function vrecStop() { if (vrec.mr && vrec.mr.state !== 'inactive') { try { vrec.mr.stop(); } catch (e) { /* ignore */ } } }
  // Chuyển một ghi âm thành chữ và nối vào ghi chú của hạng mục. Lỗi / mất mạng thì giữ lại, lần đồng bộ sau thử tiếp.
  async function sttOne(insp, rec) {
    const c = rec.code; const live = () => cur === insp;
    const pending = () => { if (live()) refreshNote(c); };
    if (!larkReady() || navigator.onLine === false) { toast('Đã lưu ghi âm – sẽ chuyển thành chữ khi có mạng', 3500); pending(); return false; }
    vrec.busy = c; micPaint(c);
    try {
      const d = await larkApi('/api/stt', { data: rec.data, mime: rec.mime });
      const r = insp.res[c] || (insp.res[c] = {});
      const text = (d.text || '').trim();
      if (text) { r.note = [String(r.note || '').trim(), text].filter(Boolean).join(' '); r.t = Date.now(); }
      r.au = (r.au || []).filter((id) => id !== rec.id); if (!r.au.length) delete r.au;
      await store.del('photos', rec.id);
      if (live()) touch(); else await store.put('insp', insp);
      if (!text) toast('Không nghe rõ nội dung ghi âm', 3000);
      return true;
    } catch (e) {
      toast(/STT_API_KEY|501/.test(e.message) ? 'Máy chủ chưa bật chuyển giọng nói thành chữ' : 'Chưa chuyển được thành chữ – đã lưu ghi âm, sẽ thử lại', 3500);
      return false;
    } finally { vrec.busy = null; if (live()) { refreshNote(c); micPaint(c); } }
  }
  function refreshNote(c) {
    const el = document.getElementById('n-' + c); const r = (cur && cur.res[c]) || {};
    if (el && document.activeElement !== el) el.value = r.note || '';
    const w = document.getElementById('au-' + c); if (w) w.textContent = auLine(r);
  }
  const auLine = (r) => ((r.au || []).length ? `${r.au.length} ghi âm đang chờ chuyển thành chữ` : '');
  async function sttFlush(insp) {
    if (!VOICE || !feat('stt')) return;
    const recs = (await store.photosOf(insp.id)).filter((p) => p.kind === 'audio');
    for (const rec of recs) { if (!(await sttOne(insp, rec))) break; }
  }

  // opts.quick: đang rời biên bản / rời ứng dụng – chỉ đẩy lên, không chờ kéo về. opts.force: đẩy file dữ liệu ngay.
  async function runSync(opts = {}) {
    if (!larkReady() || !cur || navigator.onLine === false) { setSync(sync.state); return; }
    if (S.view === 'info') return; // biên bản đang tạo, chưa bấm "Tạo": chưa đưa lên Lark
    if (sync.running) { sync.again = true; return; }
    const insp = cur; sync.running = true; setSync('running');
    const save = () => store.put('insp', insp).catch(() => {});
    let stateLater = false;
    try {
      if (!opts.quick) {
        await loadMe();
        await sttFlush(insp);
        await pullIfNewer(insp, opts.force);
        if (cur !== insp) { sync.state = 'idle'; return; } // đã rời biên bản trong lúc chờ
      }
      // v2: chỉ các hạng mục "Không đạt" thành dòng riêng (bảng Tồn tại); còn lại gộp vào cột theo Phần của dòng Biên bản.
      let L = insp.lark;
      if (!L || L.v !== 2) L = insp.lark = { v: 2, rec: (L && L.rec) || '', pdf: (L && L.pdf) || '', xlsx: (L && L.xlsx) || '', items: {} };
      // Từ đây tới lần "await" đầu tiên không được chờ gì: mọi thứ phụ thuộc biên bản đang mở phải được chụp lại ngay.
      const f = insp.info, all = allItems(), n = count(all, insp), verdictText = verdictOf(n).text;
      // Cầu nối bản mới có bảng "Thiết bị bảo trì": mỗi thiết bị một dòng, mỗi hạng mục một cặp cột nội dung + ảnh.
      const slots = +(sync.me || {}).devSlots || 0;
      const useDev = isPM(insp) && feat('devices') && slots > 0;
      // Chụp lại danh sách nhóm ngay từ đầu: người dùng có thể rời biên bản khi đang đồng bộ.
      const secMap = new Map(SECS().map((sc) => [sc.id, sc]));
      // 1) Ảnh: tải lên từng ảnh mới (của mọi hạng mục)
      const queue = [];
      for (const it of all) {
        const r = insp.res[it.c] || {}; const li = L.items[it.c] = L.items[it.c] || { rec: '', h: '', ph: {} };
        // Giữ mã tệp của mọi ảnh thuộc hạng mục, kể cả ảnh máy khác chụp mà máy này chưa tải về.
        const ids = r.ph || [];
        Object.keys(li.ph).forEach((id) => { if (!ids.includes(id)) delete li.ph[id]; });
        ids.forEach((id, k) => { if (!li.ph[id] && photoCache.has(id)) queue.push({ c: it.c, id, k }); });
      }
      sync.pendingPh = queue.length; setSync('running');
      // Tải ảnh lên song song (4 luồng) thay vì từng ảnh một; lưu tiến độ sau mỗi vài ảnh.
      {
        let qi = 0, done = 0, fail = null;
        const worker = async () => {
          while (qi < queue.length && !fail) {
            const q = queue[qi++];
            // đã mở biên bản khác thì bộ nhớ ảnh không còn của biên bản này
            const data = cur === insp || !cur ? photoCache.get(q.id) : null;
            if (data) {
              try {
                const d = await larkApi('/api/upload', { kind: 'image', name: `${q.c}_${q.k + 1}.jpg`, data: data.split(',')[1] });
                L.items[q.c].ph[q.id] = d.file_token; L.upAt = Date.now();
              } catch (e) { fail = e; }
            }
            sync.pendingPh--; setSync('running');
            if (++done % 8 === 0) await save();
          }
        };
        await Promise.all([worker(), worker(), worker(), worker()]);
        await save();
        if (fail) throw fail;
      }
      const toksOf = (it) => ((insp.res[it.c] || {}).ph || []).map((id) => L.items[it.c].ph[id]).filter(Boolean);
      // 1b) File dữ liệu đồng bộ (để máy khác tải về làm tiếp): chỉ gửi khi nội dung đổi, tối đa mỗi phút một lần.
      if (feat('pull')) {
        const sig = stateSig(insp);
        if (L.stH !== sig) {
          if (opts.force || !L.stAt || Date.now() - L.stAt > 60000) {
            const ver = Date.now();
            const d = await larkApi('/api/upload', { kind: 'file', name: `dong-bo_${insp.id}.json`, data: b64utf8(JSON.stringify({ app: 'pv-handover', sync: 1, by: settings.dev, ver, insp })) });
            L.st = d.file_token; L.stV = ver; L.stH = sig; L.stAt = Date.now(); await save();
          } else stateLater = true;
        }
      }
      // 2) Dòng Biên bản: tổng quan + cột theo từng Phần (% hoàn thành, số không đạt, ảnh hiện trường)
      const sum = {
        'Dự án': f.project, 'Mã dự án': f.pcode, 'Mục đích': (PURPOSE[f.purpose] || PURPOSE.handover).label, 'Loại dự án': CL.types[f.type],
        'Trạng thái': n.none ? 'Đang kiểm tra' : 'Đã kiểm xong', 'Hoàn thành (%)': n.pct, 'Tổng hạng mục': n.total,
        'Đạt': n.ok, 'Không đạt': n.nok, 'N/A': n.na, 'Chưa kiểm': n.none, 'Tồn tại A': n.A, 'Tồn tại B': n.B, 'Tồn tại C': n.C,
        'Kết luận': verdictText, 'Ngày kiểm tra': f.date, 'Người kiểm tra': f.inspector, 'Địa điểm': f.address, 'Tọa độ GPS': f.gps,
        'Công suất DC (kWp)': f.dc, 'Chủ đầu tư': f.owner, 'Bên bàn giao (EPC)': f.epc, 'Đơn vị O&M': f.om,
        'Biên bản PDF': L.pdf ? [L.pdf] : [], 'Chi tiết kết quả (Excel)': L.xlsx ? [L.xlsx] : []
      };
      const types = {};
      if (L.st) { sum['Dữ liệu đồng bộ'] = [L.st]; sum['Phiên bản dữ liệu'] = L.stV; types['Dữ liệu đồng bộ'] = 'attachment'; types['Phiên bản dữ liệu'] = 'number'; }
      // Bảo trì quý: gộp cột theo loại thiết bị (khu vực mỗi dự án một khác nên không dùng làm tên cột).
      const groups = isPM(insp) ? PM.kinds.map((K) => ({ label: `BT. ${K.title}`, has: (sec) => sec.kind === K.k })) : CL.parts.map((p) => ({ label: `${p.id}. ${p.title}`, has: (sec) => sec.part === p.id }));
      if (isPM(insp)) { sum['Đợt bảo trì'] = periodLabel(f); types['Đợt bảo trì'] = 'text'; }
      for (const p of groups) {
        const its = all.filter((it) => p.has(secMap.get(it.secId) || {})); if (!its.length) continue;
        const c = count(its, insp), label = p.label;
        const kp = `% hoàn thành – ${label}`, kn = `Không đạt – ${label}`, ka = `Ảnh – ${label}`;
        sum[kp] = c.pct; sum[kn] = c.nok;
        types[kp] = 'number'; types[kn] = 'number';
        // Lark Base nhận tối đa 100 file trong một ô: quá 100 ảnh thì chia sang cột "(2)", "(3)"…
        // Đã có bảng thiết bị thì không lặp lại ảnh ở dòng Biên bản (mỗi bảng Lark chỉ chứa được 20.000 file).
        const tk = useDev ? [] : its.filter((it) => (insp.res[it.c] || {}).s !== 'nok').flatMap(toksOf);
        const parts = Math.max(1, Math.ceil(tk.length / LARK_CELL), (L.cols && L.cols[label]) || 1);
        for (let k = 0; k < parts; k++) { const name = k ? `${ka} (${k + 1})` : ka; sum[name] = tk.slice(k * LARK_CELL, (k + 1) * LARK_CELL); types[name] = 'attachment'; }
        (L.cols = L.cols || {})[label] = parts;
      }
      const sh = hashOf(JSON.stringify(sum));
      if (!L.rec || L.sumH !== sh) {
        const d = await larkApi('/api/sync/inspection', { inspId: insp.id, recordId: L.rec || '', data: sum, types });
        L.rec = d.recordId; L.sumH = sh; await save();
      }
      // 2b) Bảng Thiết bị bảo trì: mỗi thiết bị một dòng
      if (useDev) {
        L.dev = L.dev || {};
        const period = [f.year, f.period].filter(Boolean).join('-');
        const rows = [], keys = [];
        for (const sec of secMap.values()) {
          const its = all.filter((it) => it.secId === sec.id); if (!its.length) continue;
          const c = count(its, insp); const key = `${insp.id}|${sec.id}`; keys.push(key);
          const data = {
            'Dự án': f.project, 'Đợt': periodLabel(f), 'Khu vực': `${sec.part}. ${sec.partTitle}`, 'Thiết bị': `${sec.id} · ${sec.title}`,
            'Loại thiết bị': (PM.kindOf(sec.kind) || {}).title || '', 'Mô tả': sec.sub || '', 'Hoàn thành (%)': c.pct, 'Đạt': c.ok, 'Không đạt': c.nok,
            'N/A': c.na, 'Chưa làm': c.none, 'Ngày thực hiện': f.date, 'Người thực hiện': f.inspector
          };
          let nph = 0; const moreT = [], moreP = [];
          its.forEach((it, i) => {
            const r = insp.res[it.c] || {}; const toks = toksOf(it); nph += toks.length;
            const line = [`${it.c} · ${it.t}`, [r.s ? ST[r.s] : 'Chưa làm', r.s === 'nok' ? `mức ${r.sev || 'B'}` : '', r.val ? `${r.val} ${it.u || ''}`.trim() : ''].filter(Boolean).join(' · '), noteOf(it, r)].filter(Boolean).join('\n');
            if (i < slots) { data[`HM ${pad2(i + 1)}`] = line; data[`Ảnh ${pad2(i + 1)}`] = toks.slice(0, LARK_CELL); }
            else { moreT.push(line); moreP.push(...toks); }
          });
          for (let i = its.length; i < slots; i++) { data[`HM ${pad2(i + 1)}`] = ''; data[`Ảnh ${pad2(i + 1)}`] = []; }
          data['Hạng mục khác'] = moreT.join('\n\n'); data['Ảnh khác'] = moreP.slice(0, LARK_CELL); data['Số ảnh'] = nph;
          const h = hashOf(JSON.stringify(data)); const ld = L.dev[sec.id] = L.dev[sec.id] || { rec: '', h: '' };
          if (!ld.rec || ld.h !== h) rows.push({ id: sec.id, h, key, recordId: ld.rec, data });
        }
        Object.keys(L.dev).forEach((id) => { if (!secMap.has(id)) delete L.dev[id]; });
        // Danh mục thiết bị đổi (thêm / xóa thiết bị): gửi kèm danh sách khóa để cầu nối xóa các dòng thừa.
        const kh = hashOf(keys.join(',')); const prune = L.devKeys !== kh;
        for (let i = 0; i < rows.length || (prune && i === 0); i += 10) {
          const chunk = rows.slice(i, i + 10); const lastCall = i + 10 >= rows.length;
          const d = await larkApi('/api/sync/devices', { inspId: insp.id, period, rows: chunk.map(({ key, recordId, data }) => ({ key, recordId, data })), keep: prune && lastCall ? keys : undefined });
          chunk.forEach((x) => { const rec = d.ids && d.ids[x.key]; if (rec) { L.dev[x.id].rec = rec; L.dev[x.id].h = x.h; } });
          await save();
        }
        L.devKeys = kh; await save();
      }
      // 3) Bảng Tồn tại: chỉ hạng mục Không đạt; hạng mục hết "Không đạt" thì xóa dòng
      const changed = [], gone = [];
      for (const it of all) {
        const r = insp.res[it.c] || {}; const li = L.items[it.c];
        if (r.s !== 'nok') { if (li.rec) { gone.push(li.rec); li.rec = ''; li.h = ''; } continue; }
        const sec = secMap.get(it.secId) || { part: '', partTitle: '', title: '', id: '' }; const toks = toksOf(it);
        const g = (r.ph || []).map((id) => photoGeo.get(id)).find(Boolean);
        const data = {
          'Dự án': f.project, 'Phần': `${sec.part}. ${sec.partTitle}`, 'Nhóm': sec.title + (isPM(insp) ? ` (${sec.id})` : ''), 'Nhóm con': it.g || '', 'Mã hạng mục': it.c,
          'Nội dung kiểm tra': it.t, 'Kết quả': ST.nok, 'Mức độ': r.sev || 'B',
          'Ghi chú / mô tả tồn tại': noteOf(it, r), 'Giá trị đo': r.val || '', 'Đơn vị': it.u || '', 'Trách nhiệm': r.resp || '',
          'Hạn khắc phục': r.due || '', 'Ảnh': toks.slice(0, LARK_CELL), 'Số ảnh': toks.length, 'Vị trí GPS': g ? `${g.lat.toFixed(6)}, ${g.lng.toFixed(6)}` : ''
        };
        const h = hashOf(JSON.stringify(data) + L.rec);
        if (!li.rec || li.h !== h) changed.push({ c: it.c, h, key: `${insp.id}|${it.c}`, recordId: li.rec || '', data });
      }
      for (let i = 0; i < changed.length; i += 100) {
        const chunk = changed.slice(i, i + 100);
        const d = await larkApi('/api/sync/items', { inspId: insp.id, inspRecordId: L.rec, items: chunk.map(({ key, recordId, data }) => ({ key, recordId, data })) });
        chunk.forEach((x) => { const rec = d.ids && d.ids[x.key]; if (rec) { L.items[x.c].rec = rec; L.items[x.c].h = x.h; } });
        await save();
      }
      if (gone.length) { await larkApi('/api/sync/items-delete', { recordIds: gone }); await save(); }
      L.at = Date.now(); await save();
      setSync('ok');
      if (stateLater && cur === insp) scheduleSync(62000);
      fetchPhotos(insp);
    } catch (e) {
      setSync('error', e.message || 'lỗi đồng bộ');
    } finally {
      sync.running = false;
      if (sync.again) { sync.again = false; scheduleSync(1500); }
    }
  }
  window.addEventListener('online', () => scheduleSync(1500));
  window.addEventListener('offline', () => setSync(sync.state));
  async function larkSavePdf() {
    if (!pdfOut || !cur) return;
    const btn = document.querySelector('[data-act=pdf-lark]'); if (btn) { btn.disabled = true; btn.textContent = 'Đang gửi PDF và Excel lên Lark…'; }
    try {
      const b64 = await new Promise((res, rej) => { const fr = new FileReader(); fr.onload = () => res(String(fr.result).split(',')[1]); fr.onerror = rej; fr.readAsDataURL(pdfOut.blob); });
      const d = await larkApi('/api/upload', { kind: 'file', name: pdfOut.name, data: b64 });
      const xb = buildXLSX();
      const xb64 = await new Promise((res, rej) => { const fr = new FileReader(); fr.onload = () => res(String(fr.result).split(',')[1]); fr.onerror = rej; fr.readAsDataURL(xb); });
      const dx = await larkApi('/api/upload', { kind: 'file', name: baseName() + '.xlsx', data: xb64 });
      if (!cur.lark || cur.lark.v !== 2) cur.lark = { v: 2, rec: (cur.lark && cur.lark.rec) || '', items: {} };
      cur.lark.pdf = d.file_token; cur.lark.xlsx = dx.file_token; cur.lark.sumH = '';
      await store.put('insp', cur); toast('Đã lưu PDF và Excel chi tiết vào Lark Base'); runSync();
      if (btn) btn.textContent = 'Đã lưu PDF vào Lark';
    } catch (e) { toast(e.message); if (btn) { btn.disabled = false; btn.textContent = 'Lưu PDF vào Lark Base'; } }
  }

  /* ---------------- modals ---------------- */
  function openModal(inner) { $modal.innerHTML = `<div class="modal-bg" data-act="bg"><div class="modal" role="dialog" aria-modal="true">${inner}</div></div>`; }
  function closeModal() { if (document.getElementById('cam')) { closeCamera(); return; } $modal.innerHTML = ''; }
  let askResolve = null;
  function ask(title, msg, okLabel = 'Đồng ý', danger = false) {
    openModal(`<h2>${esc(title)}</h2><p style="margin:0">${esc(msg)}</p><div class="modal-actions"><button class="btn" data-act="ask-no">Hủy</button><button class="btn ${danger ? 'danger' : 'primary'}" data-act="ask-yes">${esc(okLabel)}</button></div>`);
    return new Promise((res) => { askResolve = res; });
  }
  function settleAsk(v) { const r = askResolve; askResolve = null; closeModal(); if (r) r(v); }

  function settingsModal() {
    openModal(`<h2>Cài đặt</h2>
      <div class="field"><label for="s-insp">Người kiểm tra mặc định</label><input class="inp" id="s-insp" value="${esc(settings.inspector)}"></div>
      <div class="field"><label for="s-om">Đơn vị O&M mặc định</label><input class="inp" id="s-om" value="${esc(settings.om)}"></div>
      <div class="field"><label for="s-pdf">Dung lượng file PDF</label><select class="inp" id="s-pdf">
        ${[['small', 'Nhẹ nhất – ảnh nhỏ, gửi Zalo / email nhanh'], ['std', 'Cân bằng – ảnh rõ khi in A4'], ['full', 'Ảnh gốc – file nặng nhất']].map(([k, l]) => `<option value="${k}" ${(settings.pdfQ || 'std') === k ? 'selected' : ''}>${l}</option>`).join('')}</select></div>
      <div class="field"><label for="s-geo">Vị trí trên ảnh</label><select class="inp" id="s-geo">
        <option value="on" ${geoOn() ? 'selected' : ''}>Gắn tọa độ GPS và bản đồ nhỏ vào góc ảnh</option>
        <option value="off" ${geoOn() ? '' : 'selected'}>Không gắn vị trí</option></select></div>
      <div class="field"><label for="s-theme">Giao diện</label><select class="inp" id="s-theme">
        ${[['system', 'Theo hệ thống'], ['light', 'Sáng – dễ đọc ngoài nắng'], ['dark', 'Tối']].map(([k, l]) => `<option value="${k}" ${settings.theme === k ? 'selected' : ''}>${l}</option>`).join('')}</select></div>
      <div class="field"><label for="s-lark">Máy chủ đồng bộ Lark Base</label><input class="inp" id="s-lark" inputmode="url" placeholder="https://lark-bridge.raitek.vn" value="${esc(settings.larkUrl || '')}"></div>
      ${settings.larkUrl ? `<div class="row">${settings.larkToken ? `<span class="grow small">Đã đăng nhập Lark: <b>${esc(settings.larkUser || '')}</b></span><button class="btn" data-act="lark-logout">Đăng xuất</button>` : `<span class="grow small muted">Chưa đăng nhập Lark</span><button class="btn primary" data-act="lark-login">Đăng nhập Lark</button>`}</div>` : ''}
      ${sitesAll().length ? `<div class="field"><label>Hồ sơ thiết bị dự án đã lưu trên máy</label>${sitesAll().map((x, i) => `<div class="row" style="flex-wrap:nowrap"><span class="grow small" style="min-width:0">${esc(x.info.project || 'Chưa đặt tên')} · ${(x.assets || []).length} thiết bị</span><button class="btn danger" style="min-height:36px;flex:none" data-act="site-lib-del" data-v="${i}">Xóa</button></div>`).join('')}</div>` : ''}
      <button class="btn block" data-act="storage">${I.trash} Bộ nhớ trên máy – gỡ ảnh đã lên Lark</button>
      <p class="muted small" style="margin:0">Bộ checklist ${esc(CL.version)} · bảo trì ${esc(PM.version)}. Cài lên màn hình chính: Safari → Chia sẻ → "Thêm vào MH chính"; Chrome → ⋮ → "Cài đặt ứng dụng".</p>
      <div class="modal-actions"><button class="btn" data-act="close">Đóng</button><button class="btn primary" data-act="save-settings">Lưu</button></div>`);
  }
  // Hướng dẫn thực hiện của một đầu việc bảo trì: làm gì, cách làm, vì sao, lưu ý, ảnh cần chụp.
  function infoModal(it) {
    const i = it.i || {}; const sec = (h, t) => (t ? `<div class="info-sec"><h3>${h}</h3><p>${esc(t)}</p></div>` : '');
    const meta = [it.f && PM.freq[it.f] ? 'Tần suất: ' + PM.freq[it.f].toLowerCase() : 'Tần suất: mỗi quý', it.off ? 'Cần cắt điện' : '', it.u ? 'Ghi giá trị đo (' + it.u + ')' : '', it.form ? 'Mẫu checklist quý: dòng ' + it.form : ''].filter(Boolean).join(' · ');
    openModal(`<div class="item-code">${esc(it.c)}</div><h2 class="info-ttl">${esc(it.t)}</h2>
      ${sec('Làm gì', i.lam)}${sec('Cách làm', i.cach)}${sec('Vì sao quan trọng', i.vi)}${sec('Lưu ý', i.luu)}${sec('Ảnh cần chụp', it.ph)}
      <p class="muted small" style="margin:0">${esc(meta)}</p>
      <button class="btn block" data-act="close">Đóng</button>`);
  }
  function addItemModal() {
    openModal(`<h2>Thêm hạng mục – ${esc(secById(S.sec).title)}</h2>
      <div class="field"><label for="ni-t">Nội dung kiểm tra</label><textarea class="inp" id="ni-t" placeholder="VD: Kiểm tra quạt thông gió phòng inverter"></textarea></div>
      <div class="field"><label for="ni-u">Đơn vị đo (nếu cần ghi giá trị)</label><input class="inp" id="ni-u" placeholder="VD: V, A, Ω, °C"></div>
      <div class="modal-actions"><button class="btn" data-act="close">Hủy</button><button class="btn primary" data-act="add-item-ok">Thêm</button></div>`);
    setTimeout(() => { const t = document.getElementById('ni-t'); if (t) t.focus(); }, 50);
  }
  function signModal(k) {
    const role = signRoles().find((r) => r.k === k); const s = cur.sign[k] || {};
    openModal(`<h2>${esc(role.label)}</h2>
      <div class="two"><div class="field"><label for="sg-n">Họ và tên</label><input class="inp" id="sg-n" value="${esc(s.name || (k === 'receiver' ? cur.info.inspector || '' : ''))}"></div>
      <div class="field"><label for="sg-t">Chức vụ</label><input class="inp" id="sg-t" value="${esc(s.title || '')}"></div></div>
      <canvas class="sigpad" id="sigpad" aria-label="Khung ký tên"></canvas>
      <div class="modal-actions" style="grid-template-columns:1fr 1fr 1fr"><button class="btn" data-act="sig-clear">Xóa nét</button><button class="btn" data-act="close">Hủy</button><button class="btn primary" data-act="sig-save" data-v="${k}">Lưu</button></div>`);
    const cv = document.getElementById('sigpad'); const dpr = window.devicePixelRatio || 1;
    const rect = cv.getBoundingClientRect(); cv.width = rect.width * dpr; cv.height = rect.height * dpr;
    const ctx = cv.getContext('2d'); ctx.scale(dpr, dpr); ctx.lineWidth = 2.4; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.strokeStyle = '#0b2a66';
    cv._dirty = false; let drawing = false;
    const pt = (e) => { const b = cv.getBoundingClientRect(); return [e.clientX - b.left, e.clientY - b.top]; };
    cv.addEventListener('pointerdown', (e) => { drawing = true; cv.setPointerCapture(e.pointerId); const [x, y] = pt(e); ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + .1, y + .1); ctx.stroke(); cv._dirty = true; });
    cv.addEventListener('pointermove', (e) => { if (!drawing) return; const [x, y] = pt(e); ctx.lineTo(x, y); ctx.stroke(); });
    const end = () => { drawing = false; };
    cv.addEventListener('pointerup', end); cv.addEventListener('pointercancel', end);
    if (s.img) loadImage(s.img).then((img) => { ctx.drawImage(img, 0, 0, rect.width, rect.height); cv._dirty = true; }).catch(() => {});
  }

  /* ---------------- demo ---------------- */
  async function createDemo() {
    const d = newInspection();
    Object.assign(d.info, {
      project: 'VÍ DỤ – Điện mặt trời áp mái Nhà máy Bao bì An Phát', pcode: 'DEMO-01', type: 'roof',
      address: 'KCN Tân Đức, Đức Hòa, Long An', dc: '998,4', ac: '800', conn: '22 kV', module: 'Mono 580 Wp × 1.722 tấm',
      inverter: '8 × 100 kW string inverter', owner: 'Công ty CP Năng lượng ABC', epc: 'Công ty TNHH Cơ điện XYZ',
      cod: '2026-06-15', weather: 'Nắng, ít mây', irr: '780', temp: '33'
    });
    cur = d;
    let i = 0;
    for (const it of allItems()) {
      i++; if (it.secId === 'TBA' || it.secId === 'HQ') continue;
      d.res[it.c] = { s: i % 11 === 0 ? 'nok' : i % 13 === 0 ? 'na' : 'ok' };
    }
    Object.assign(d.res['DC-04'] = d.res['DC-04'] || {}, { s: 'nok', sev: 'A', note: 'Dãy B3 string 12: connector lai hãng giữa cáp tấm pin và cáp kéo dài, có dấu hiệu biến màu.', resp: 'EPC', due: '2026-12-05' });
    Object.assign(d.res['KC-05'] = d.res['KC-05'] || {}, { s: 'nok', sev: 'B', note: 'Thấm dột tại 3 vị trí bắt vít trục C-D khu xưởng 2.', resp: 'EPC', due: '2026-12-20' });
    Object.assign(d.res['PV-07'] = d.res['PV-07'] || {}, { s: 'nok', sev: 'C', note: 'Bụi dày khu vực gần quạt hút xưởng sơn, đề xuất tăng tần suất vệ sinh.', resp: 'O&M' });
    d.res['DC-12'] = { s: 'ok', val: '≥ 12' }; d.res['TD-03'] = { s: 'ok', val: '2,6' };
    d.res['DD-02'] = { s: 'ok', val: '612.480' };
    cur = null;
    await store.put('insp', d);
    openInsp(d.id);
  }

  async function createDemoPM() {
    const d = newInspection('pm');
    Object.assign(d.info, {
      project: 'VÍ DỤ – Điện mặt trời áp mái Nhà máy Bao bì An Phát', pcode: 'DEMO-PM', type: 'roof', period: 'Q3', scope: 'q',
      address: 'KCN Tân Đức, Đức Hòa, Long An', dc: '998,4', ac: '800', module: 'Mono 580 Wp × 1.722 tấm',
      inverter: '8 × 100 kW string inverter', owner: 'Công ty CP Năng lượng ABC', weather: 'Nắng, ít mây', irr: '780', temp: '33'
    });
    d.site = PM.quick({ roof: 2, ladder: 2, inv: 8, db: 1, mon: 1, ws: 1, ist: 1, gnd: 1, msb: 1, ff: 1 });
    d.site.assets.forEach((a) => { if (a.k === 'roof') { a.z = 'Mái xưởng ' + a.id.slice(1); a.n = 'Dàn pin mái xưởng ' + a.id.slice(1); } if (a.k === 'ladder') a.z = 'Mái xưởng ' + a.id.slice(1); if (a.k === 'ws') a.z = 'Mái xưởng 1'; if (a.k === 'inv') a.str = PM.parseStr('12'); });
    d.site.zones = ['Trước khi lên mái', 'Mái xưởng 1', 'Mái xưởng 2', 'Trạm inverter', 'Điểm đấu nối', 'Kết thúc'];
    d.site = PM.normalize(d.site);
    cur = d;
    for (const it of allItems()) {
      if (/^(INV[78]|MSB1|END)-/.test(it.c)) continue;
      d.res[it.c] = { s: 'ok' }; if (it.u) d.res[it.c].val = it.u === 'tấm' ? '0' : it.u === '°C' ? '48' : '';
      if (it.ms) { const mv = {}; it.ms.forEach((l, k) => { mv[l] = (11.8 + ((k * 7) % 5) / 10).toFixed(1).replace('.', ','); }); d.res[it.c].mv = mv; d.res[it.c].val = mvStats(it, d.res[it.c]).summary; }
    }
    d.res['R2-07'] = { s: 'nok', sev: 'B', val: '2', note: 'Mái xưởng 2, dãy 4: 2 tấm vỡ kính do vật rơi. Đã cô lập string, đánh dấu trên bản vẽ.', resp: 'CĐT', due: '2026-12-20' };
    d.res['INV3-05'] = { s: 'nok', sev: 'C', note: 'Quạt số 2 kêu to sau khi vệ sinh, chưa báo lỗi. Đề xuất thay ở đợt sau.', resp: 'O&M' };
    d.res['INV2-08'].mv.PV7 = '8,4'; d.res['INV2-08'].s = 'nok'; d.res['INV2-08'].sev = 'B'; d.res['INV2-08'].note = 'PV7 thấp hơn các string còn lại khoảng 30 %. Cần kiểm tra tấm pin và MC4 của string này.';
    d.res['INV2-08'].val = mvStats(allItems().find((x) => x.c === 'INV2-08'), d.res['INV2-08']).summary;
    cur = null;
    await store.put('insp', d);
    openInsp(d.id);
  }

  /* ---------------- events ---------------- */
  document.addEventListener('click', async (e) => {
    const b = e.target.closest('[data-act]'); if (!b) return;
    const act = b.dataset.act; const c = b.dataset.c; const v = b.dataset.v;
    if (act === 'bg') { if (e.target === b) { if (askResolve) settleAsk(false); else closeModal(); } return; }
    switch (act) {
      case 'up': goUp(); break;
      case 'new': cur = newInspection(); go('info'); break;
      case 'new-pm': cur = newInspection('pm'); go('info'); break;
      case 'demo': createDemo(); break;
      case 'demo-pm': createDemoPM(); break;
      case 'create': {
        if (!cur.info.project.trim()) { toast('Nhập tên dự án'); document.getElementById('f-project').focus(); return; }
        siteRemember();
        await store.put('insp', cur); openInsp(cur.id); break;
      }
      case 'site-quick': siteQuickModal(); break;
      case 'site-quick-ok': {
        const counts = {}; PM.quickFields.forEach(([k]) => { counts[k] = document.getElementById('qk-' + k).value; });
        const notes = cur.site.notes; closeModal();
        if (Object.keys(cur.res).some(hasData) && !(await ask('Tạo lại danh mục thiết bị', 'Danh mục hiện tại sẽ được thay thế. Kết quả đã ghi cho thiết bị không còn trong danh mục mới sẽ bị ẩn.', 'Tạo lại'))) return;
        cur.site = PM.quick(counts); cur.site.notes = notes; siteChanged(); toast(`Đã tạo ${cur.site.assets.length} thiết bị`); break;
      }
      case 'site-add': siteAssetModal(''); break;
      case 'site-edit': siteAssetModal(b.dataset.id); break;
      case 'site-save': {
        const id = b.dataset.id; const name = document.getElementById('as-n').value.trim();
        let a = id ? cur.site.assets.find((x) => x.id === id) : null;
        if (!a) {
          const k = document.getElementById('as-k').value;
          a = { k, id: PM.nextId(cur.site, k), opt: [] };
          // Chèn trước mục "Kết thúc" để lộ trình luôn khép lại ở bước trả hiện trường.
          const at = cur.site.assets.findIndex((x) => x.k === 'end'); cur.site.assets.splice(at < 0 ? cur.site.assets.length : at, 0, a);
        }
        const K = PM.kindOf(a.k);
        a.n = name || K.one; a.z = document.getElementById('as-z').value.trim() || K.zone; a.d = document.getElementById('as-d').value.trim();
        a.opt = [...$modal.querySelectorAll('[data-opt]')].filter((x) => x.checked).map((x) => x.dataset.opt);
        { const si = document.getElementById('as-s'); if (si) a.str = PM.parseStr(si.value); }
        // Khu vực mới đứng trước "Kết thúc".
        if (!cur.site.zones.includes(a.z)) { const ez = cur.site.zones.indexOf(PM.kindOf('end').zone); cur.site.zones.splice(ez < 0 ? cur.site.zones.length : ez, 0, a.z); }
        closeModal(); siteChanged(); break;
      }
      case 'site-del': {
        const id = b.dataset.id; closeModal();
        if (assetHasData(id) && !(await ask('Xóa thiết bị', `${id} đã có kết quả trong đợt này. Xóa khỏi danh mục sẽ ẩn các kết quả đó.`, 'Xóa', true))) return;
        cur.site.assets = cur.site.assets.filter((x) => x.id !== id); siteChanged(); break;
      }
      case 'zone-up': { const i = +v; const z = cur.site.zones; if (i > 0) { [z[i - 1], z[i]] = [z[i], z[i - 1]]; siteChanged(); } break; }
      case 'site-export': siteExport(); break;
      case 'copy-form': copyText(formText(), 'Đã sao chép – dán vào Excel / mẫu checklist'); break;
      case 'ev-list': go('insp', { tab: 'check', filter: 'ev', q: '' }); break;
      case 'open': openInsp(b.dataset.id); break;
      case 'settings': settingsModal(); break;
      case 'save-settings':
        settings.inspector = document.getElementById('s-insp').value.trim();
        settings.om = document.getElementById('s-om').value.trim();
        settings.theme = document.getElementById('s-theme').value;
        settings.geoStamp = document.getElementById('s-geo').value === 'on';
        settings.pdfQ = document.getElementById('s-pdf').value;
        { const u = document.getElementById('s-lark').value.trim().replace(/\/$/, ''); if (u !== (settings.larkUrl || '')) { settings.larkUrl = u; settings.larkToken = ''; settings.larkUser = ''; } }
        lsSet('pvho-settings', settings); applyTheme(); closeModal(); toast('Đã lưu cài đặt'); break;
      case 'close': closeModal(); break;
      case 'cam-open': openCamera(c); break;
      case 'cam-close': closeCamera(); break;
      case 'cam-shot': camShot(); break;
      case 'cam-prev': case 'cam-next': {
        const n = cam.items.length; if (!n) break;
        cam.idx = (cam.idx + (act === 'cam-next' ? 1 : -1) + n) % n; camRender(); break;
      }
      case 'cam-st': {
        const it = cam.items[cam.idx]; const r = R(it.c);
        r.s = r.s === v ? undefined : v; if (r.s === 'nok' && !r.sev) r.sev = 'B';
        touch(); camRender(); break;
      }
      case 'cam-torch': {
        const tr = cam.stream && cam.stream.getVideoTracks()[0]; if (!tr) break;
        cam.torch = !cam.torch; tr.applyConstraints({ advanced: [{ torch: cam.torch }] }).catch(() => { cam.torch = false; });
        b.classList.toggle('on', cam.torch); break;
      }
      case 'ask-yes': settleAsk(true); break;
      case 'ask-no': settleAsk(false); break;
      case 'tab': flush(); go('insp', { tab: v }); break;
      case 'sec': go('sec', { sec: v, filter: 'all', q: '' }); break;
      case 'filter': S.filter = v; render(false); break;
      case 'goto': $modal.innerHTML = ''; go('sec', { sec: b.dataset.sec, filter: 'all', q: '', focus: 'it-' + c }); break;
      case 'stat': statModal(v); break;
      case 'mic': micToggle(c); break;
      case 'sel-start': S.sel = new Set(); render(false); break;
      case 'sel-cancel': S.sel = null; render(false); break;
      case 'sel-all': S.sel = new Set(S.sel.size === S.list.length ? [] : S.list.map((x) => x.id)); render(false); break;
      case 'sel-toggle': { const id = b.dataset.id; S.sel.has(id) ? S.sel.delete(id) : S.sel.add(id); render(false); break; }
      case 'sel-delete': {
        const ids = [...S.sel]; if (!ids.length) return;
        if (!(await ask('Xóa biên bản', `Xóa vĩnh viễn ${ids.length} biên bản đã chọn cùng toàn bộ ảnh trên máy này? Dữ liệu đã đồng bộ lên Lark Base vẫn còn trên Lark.`, 'Xóa', true))) return;
        for (const id of ids) { for (const ph of await store.photosOf(id)) await store.del('photos', ph.id); await store.del('insp', id); }
        S.sel = null; toast(`Đã xóa ${ids.length} biên bản`); loadHome(); break;
      }
      case 'site-lib-del': { const list = sitesAll(); const gone = list.splice(+v, 1)[0]; lsSet('pvho-sites', list); toast('Đã xóa hồ sơ: ' + ((gone && gone.info.project) || '')); settingsModal(); break; }
      case 'st': {
        const r = R(c);
        r.s = r.s === v ? undefined : v;
        if (r.s === 'nok' && !r.sev) r.sev = 'B';
        if (r.s !== 'nok') openSet.delete(c);
        touch(); refreshItem(c);
        break;
      }
      case 'sev': R(c).sev = v; touch(); refreshItem(c); break;
      case 'hint': { const it = findItem(c); if (it && it.i) { infoModal(it); break; } hintSet.has(c) ? hintSet.delete(c) : hintSet.add(c); refreshItem(c); break; }
      case 'more': openSet.add(c); refreshItem(c); break;
      case 'less': openSet.delete(c); refreshItem(c); break;
      case 'ph-view': viewPhoto(c, b.dataset.id); break;
      case 'ph-del': {
        if (b.dataset.confirm !== '1') { b.dataset.confirm = '1'; b.innerHTML = `${I.trash} Bấm lần nữa để xóa`; return; }
        const r = RP(c); r.ph = (r.ph || []).filter((x) => x !== b.dataset.id); r.dx = (r.dx || []).concat(b.dataset.id);
        await store.del('photos', b.dataset.id); photoCache.delete(b.dataset.id); thumbCache.delete(b.dataset.id);
        touch(); closeModal(); if (S.view === 'insp' && S.tab === 'punch') render(false); else refreshItem(c); toast('Đã xóa ảnh'); break;
      }
      case 'sec-na': {
        const its = secItems(secById(S.sec)).filter((it) => !(cur.res[it.c] || {}).s);
        if (!(await ask('Đánh dấu N/A', `${its.length} hạng mục chưa kiểm tra trong nhóm này sẽ được ghi là "Không áp dụng".`))) return;
        its.forEach((it) => { R(it.c).s = 'na'; }); touch(); render(false); break;
      }
      case 'add-item': addItemModal(); break;
      case 'add-item-ok': {
        const t = document.getElementById('ni-t').value.trim(); if (!t) { toast('Nhập nội dung hạng mục'); return; }
        const u = document.getElementById('ni-u').value.trim();
        const nOf = cur.custom.filter((x) => x.sec === S.sec).length + 1;
        let code = `${S.sec}-X${nOf}`; while (cur.custom.some((x) => x.c === code)) code += '_';
        cur.custom.push({ c: code, t, u: u || undefined, sec: S.sec, custom: true }); mark('custom');
        touch(); closeModal(); S.focus = 'it-' + code; render(false); break;
      }
      case 'del-item': {
        if (!(await ask('Xóa hạng mục', 'Xóa hạng mục bổ sung này cùng ghi chú và ảnh của nó?', 'Xóa', true))) return;
        for (const id of (cur.res[c] || {}).ph || []) { await store.del('photos', id); photoCache.delete(id); thumbCache.delete(id); }
        cur.custom = cur.custom.filter((x) => x.c !== c); delete cur.res[c]; mark('custom'); touch(); render(false); break;
      }
      case 'gps': {
        if (!navigator.geolocation) return toast('Thiết bị không hỗ trợ định vị');
        toast('Đang lấy vị trí…', 8000);
        navigator.geolocation.getCurrentPosition((p) => {
          cur.info.gps = `${p.coords.latitude.toFixed(6)}, ${p.coords.longitude.toFixed(6)}`; mark('info');
          document.getElementById('f-gps').value = cur.info.gps; if (S.view !== 'info') touch(); toast('Đã lấy tọa độ');
        }, () => toast('Không lấy được vị trí – kiểm tra quyền truy cập vị trí'), { enableHighAccuracy: true, timeout: 15000 });
        break;
      }
      case 'export-json': exportJSON(); break;
      case 'export-xlsx': exportXLSX(); break;
      case 'copy-csv': copyText(csvText('\t'), 'Đã sao chép – dán vào Excel / Google Sheets'); break;
      case 'share-html': shareOrDownload(new Blob([standaloneHTML()], { type: 'text/html' }), baseName() + '.html', PURPOSE[cur.info.purpose || 'handover'].title); break;
      case 'print': doPrint(); break;
      case 'export-pdf': exportPDF(); break;
      case 'pdf-lark': larkSavePdf(); break;
      case 'lark-sync': runSync({ force: true }); break;
      case 'storage': storageModal(); break;
      case 'free-photos': {
        b.disabled = true; b.textContent = 'Đang gỡ…';
        const n = await freePhotos(); toast(`Đã gỡ ${n} ảnh khỏi máy`, 3000); storageModal(); break;
      }
      case 'photos-back': b.disabled = true; fetchPhotos(cur, true); break;
      case 'ph-rot': await rotatePhoto(c, b.dataset.id); break;
      case 'cam-rot': cam.manual = cam.manual === null ? 90 : cam.manual === 270 ? null : cam.manual + 90; camOrientChip(); break;
      case 'remote-refresh': toast('Đang tải danh sách từ Lark…'); loadRemote(true); break;
      case 'pull': {
        const row = (S.remote || []).find((x) => x.id === b.dataset.id); if (!row) break;
        b.disabled = true; b.textContent = 'Đang tải từ Lark…';
        try { const doc = await pullDoc(row); toast('Đã tải về: ' + (doc.info.project || '')); openInsp(doc.id); }
        catch (e) { toast(e.message || 'Không tải được', 4000); b.disabled = false; b.textContent = 'Tải về làm tiếp'; }
        break;
      }
      case 'lark-login': {
        const inp = document.getElementById('s-lark') || document.getElementById('home-lark');
        if (inp) { let u = inp.value.trim().replace(/\/$/, ''); if (u && !/^https?:\/\//i.test(u)) u = 'https://' + u; settings.larkUrl = u; lsSet('pvho-settings', settings); }
        if (!settings.larkUrl) { toast('Nhập địa chỉ máy chủ đồng bộ trước'); break; }
        flush(); larkLogin(); break;
      }
      case 'lark-logout': settings.larkToken = ''; settings.larkUser = ''; lsSet('pvho-settings', settings); closeModal(); toast('Đã đăng xuất Lark'); render(false); break;
      case 'pdf-share': pdfShare(); break;
      case 'pdf-download': if (pdfOut) { download(pdfOut.blob, pdfOut.name); toast('Đã tải file: ' + pdfOut.name); } break;
      case 'pdf-open': pdfOpen(); break;
      case 'reload': await flush(); location.reload(); break;
      case 'copy-summary': copyText(summaryText(false), 'Đã sao chép tóm tắt'); break;
      case 'copy-punch': copyText(summaryText(true), 'Đã sao chép danh sách tồn tại'); break;
      case 'sign': signModal(v); break;
      case 'sig-clear': { const cv = document.getElementById('sigpad'); cv.getContext('2d').clearRect(0, 0, cv.width, cv.height); cv._dirty = false; break; }
      case 'sig-save': {
        const cv = document.getElementById('sigpad');
        cur.sign[v] = { name: document.getElementById('sg-n').value.trim(), title: document.getElementById('sg-t').value.trim(), img: cv._dirty ? cv.toDataURL('image/png') : '', ts: Date.now() };
        touch(); closeModal(); render(false); break;
      }
      case 'dup': {
        if (isPM()) {
          const d = nextPeriod(); const carried = Object.keys(d.prev.items).length;
          await flush(); await store.put('insp', d); toast(`Đã tạo ${periodLabel(d.info)}${carried ? ` – mang theo ${carried} tồn tại` : ''}`); openInsp(d.id); break;
        }
        const d = newInspection();
        d.info = Object.assign({}, cur.info, { date: todayISO(), project: cur.info.project });
        d.custom = JSON.parse(JSON.stringify(cur.custom || []));
        await flush(); await store.put('insp', d); toast('Đã tạo biên bản mới từ mẫu'); openInsp(d.id); break;
      }
      case 'delete': {
        if (!(await ask('Xóa biên bản', `Xóa vĩnh viễn "${cur.info.project}" cùng toàn bộ ảnh trên máy này? Nên sao lưu trước.`, 'Xóa', true))) return;
        const id = cur.id; clearTimeout(saveT); cur = null;
        for (const p of await store.photosOf(id)) await store.del('photos', p.id);
        await store.del('insp', id); toast('Đã xóa biên bản'); loadHome(); break;
      }
    }
  });

  document.addEventListener('input', (e) => {
    const t = e.target;
    if (t.dataset.mf && t.dataset.c) { const r = R(t.dataset.c); (r.mv = r.mv || {})[t.dataset.mf] = t.value; mvUpdate(t.dataset.c); touch(); }
    else if (t.dataset.f && t.dataset.c) { R(t.dataset.c)[t.dataset.f] = t.value; touch(); }
    else if (t.dataset.info) { cur.info[t.dataset.info] = t.value; mark('info'); if (S.view !== 'info') touch(); }
    else if (t.hasAttribute('data-vnote')) { cur.verdict.note = t.value; mark('verdict'); touch(); }
    else if (t.hasAttribute('data-search')) {
      S.q = t.value; clearTimeout(S._qt);
      S._qt = setTimeout(() => { const pos = t.selectionStart; render(false); const n = document.getElementById('q'); if (n) { n.focus(); try { n.setSelectionRange(pos, pos); } catch (x) { /* ignore */ } } }, 250);
    }
  });
  document.addEventListener('change', (e) => {
    const t = e.target;
    if (t.dataset.photo) { const fs = [...t.files]; t.value = ''; if (document.getElementById('cam')) closeCamera(); addPhotos(t.dataset.photo, fs, t.dataset.src); }
    else if (t.hasAttribute('data-import')) { if (t.files[0]) importJSON(t.files[0]); t.value = ''; }
    else if (t.hasAttribute('data-site-import')) { if (t.files[0]) siteImport(t.files[0]); t.value = ''; }
    else if (t.hasAttribute('data-site-pick')) { const x = sitesAll()[+t.value]; if (t.value !== '' && x) { siteApply(x); render(false); toast('Đã điền hồ sơ: ' + x.info.project); } }
    else if (t.dataset.info === 'period') { cur.info.period = t.value; cur.info.scope = PM.defaultScope(t.value); mark('info'); if (S.view !== 'info') touch(); render(false); }
    else if (t.dataset.info === 'scope') { cur.info.scope = t.value; mark('info'); if (S.view !== 'info') touch(); render(false); }
    else if (t.hasAttribute('data-verdict')) { cur.verdict.v = t.value; mark('verdict'); touch(); render(false); }
    else if (t.dataset.info === 'type' || t.dataset.info === 'purpose') { cur.info[t.dataset.info] = t.value; mark('info'); if (S.view !== 'info') { touch(); } }
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && $modal.innerHTML) { if (askResolve) settleAsk(false); else closeModal(); }
  });

  /* ---------------- report CSS (shared by preview, print & HTML export) ---------------- */
  const REPORT_CSS = `
.rpt{font:12.5px/1.5 var(--f-body);color:#111;background:#fff;padding:18px;min-width:640px}
.rpt .rpt-head{border:0;margin-bottom:8px;border-bottom:2px solid #f2b80f}
.rpt .rpt-head td{border:0;vertical-align:middle}
.rpt .rh-org{width:46%;font-weight:700;color:#190d82;font-size:13px}
.rpt .rh-org{display:flex;align-items:center;gap:10px}
.rpt .rpt-logo{width:54px;height:54px;flex:none}
.rpt .rh-nat{text-align:center}
.rpt h1{font-size:21px;text-align:center;margin:14px 0 4px;text-transform:uppercase;letter-spacing:.02em;color:#190d82;text-wrap:balance}
.rpt .rpt-sub{text-align:center;color:#444;margin:0 0 14px;font-size:13.5px}
.rpt h2{font-size:15px;margin:20px 0 8px;padding:7px 10px;background:#190d82;color:#fff;text-transform:uppercase;letter-spacing:.03em;border-left:6px solid #f2b80f}
.rpt h2.appx{margin-top:28px}
.rpt table{width:100%;border-collapse:collapse}
.rpt th,.rpt td{border:1px solid #c4c2dc;padding:5px 7px;vertical-align:top;text-align:left}
.rpt th{background:#ecebf7;font-weight:600}
.rpt td.c,.rpt th.c,.rpt .sum td,.rpt .sum th{text-align:center}
.rpt .code{font-family:var(--f-mono);white-space:nowrap;font-size:11.5px}
.rpt .r-ok{color:#17803f;font-weight:700}.rpt .r-nok{color:#c3281f;font-weight:700}.rpt .r-na{color:#66748a}.rpt .r-none{color:#a06a00}
.rpt .info td:nth-child(odd){width:20%;background:#f6f6fb;font-weight:600}
.rpt tr.part td{background:#190d82;color:#fff;font-weight:700;letter-spacing:.03em}
.rpt tr.grp td{background:#fbf7e6;color:#5a4500;font-weight:600;font-size:11.5px;padding:3px 7px}
.rpt .sev{display:inline-block;padding:0 7px;border-radius:4px;color:#fff;font-weight:700;font-family:var(--f-mono)}
.rpt .sev.A{background:#c3281f}.rpt .sev.B{background:#c26a00}.rpt .sev.C{background:#1f5fc2}
.rpt .verdict-p{border:2px solid #190d82;padding:10px 12px;margin-top:6px;font-size:14px}
.rpt .signs{display:grid;grid-template-columns:repeat(3,1fr);gap:10px;margin-top:16px;text-align:center}
.rpt .signs img{max-height:70px;max-width:100%;display:block;margin:6px auto}
.rpt .signs .sp{height:76px}
.rpt .ph-page{padding:14px 0 18px;border-top:1px dashed #c4c2dc}
.rpt .ph-page.first{border-top:0}
.rpt .ph-eyebrow{margin:0;color:#666;font-size:12px;font-weight:600;letter-spacing:.04em;text-transform:uppercase}
.rpt .ph-title{margin:4px 0 6px;font-size:18px;line-height:1.35;color:#190d82;text-wrap:balance}
.rpt .ph-title .sev{font-size:15px;vertical-align:2px}
.rpt .ph-note{margin:0 0 4px;font-size:14px}
.rpt .ph-meta{margin:0 0 10px;color:#555;font-size:12.5px}
.rpt .ph-grid{display:grid;grid-template-columns:1fr 1fr;gap:8px;border-top:2px solid #f2b80f;padding-top:10px}
.rpt .ph-grid.n1,.rpt .ph-grid.n2{grid-template-columns:1fr}
.rpt .ph-grid img{width:100%;height:auto;max-height:520px;object-fit:contain;background:#f3f3f8;border:1px solid #c4c2dc}
.rpt .foot{margin-top:16px;color:#666;font-size:11px;text-align:center}
@media print{.rpt .ph-page{break-before:page;border-top:0;padding-top:0}.rpt h2.appx{break-before:page}.rpt h2.appx+.ph-page{break-before:auto}
.rpt .ph-grid img{max-height:105mm}.rpt .ph-grid.n1 img{max-height:200mm}.rpt .ph-grid.n2 img{max-height:105mm}}`;

  /* ---------------- boot ---------------- */
  (async function boot() {
    const st = document.createElement('style'); st.textContent = REPORT_CSS; document.head.appendChild(st);
    applyTheme();
    await store.open();
    try { if (navigator.storage && navigator.storage.persist) navigator.storage.persist(); } catch (e) { /* ignore */ }
    if (!ARTIFACT && 'serviceWorker' in navigator && /^https?:$/.test(location.protocol)) {
      const hadController = !!navigator.serviceWorker.controller;
      navigator.serviceWorker.register('sw.js').catch(() => {});
      // Có bản mới: báo để người dùng tải lại. Dữ liệu đã lưu trong máy không bị ảnh hưởng.
      navigator.serviceWorker.addEventListener('controllerchange', () => {
        if (!hadController || document.getElementById('update-bar')) return;
        const bar = document.createElement('div'); bar.id = 'update-bar'; bar.className = 'update-bar';
        bar.innerHTML = '<span>Đã có phiên bản mới của ứng dụng.</span><button class="btn sun" data-act="reload">Cập nhật</button>';
        document.body.appendChild(bar);
      });
    }
    // Đăng nhập Lark: máy chủ cầu nối trả token về qua #lark_token=...
    try {
      const qs = new URLSearchParams(location.search);
      if (qs.get('lark') && !settings.larkUrl) { settings.larkUrl = qs.get('lark').replace(/\/$/, ''); lsSet('pvho-settings', settings); }
      const hs = new URLSearchParams(location.hash.slice(1));
      if (hs.get('lark_token')) {
        settings.larkToken = hs.get('lark_token');
        try { const bin = atob(settings.larkToken.split('.')[0].replace(/-/g, '+').replace(/_/g, '/')); settings.larkUser = JSON.parse(new TextDecoder().decode(Uint8Array.from(bin, (ch) => ch.charCodeAt(0)))).name || ''; } catch (e) { /* ignore */ }
        lsSet('pvho-settings', settings); toast('Đã đăng nhập Lark' + (settings.larkUser ? ': ' + settings.larkUser : ''));
      } else if (hs.get('lark_error')) toast(hs.get('lark_error'), 4000);
      if (location.hash) history.replaceState(null, '', location.pathname + location.search);
      // Mở từ trong ứng dụng Lark mà chưa đăng nhập: tự đăng nhập một lần.
      if (settings.larkUrl && !settings.larkToken && /Lark|Feishu/i.test(navigator.userAgent) && !sessionStorage.getItem('pvho-lark-tried')) {
        sessionStorage.setItem('pvho-lark-tried', '1'); larkLogin(); return;
      }
    } catch (e) { /* ignore */ }
    loadHome();
  })();
})();
