/* 自動產生，請勿直接修改：示範模式用的後端。
 * 內容是 backend/Code.gs 原封不動，外面包一層「假的 Google 試算表」，資料存在這台電腦的瀏覽器裡。
 * 改了 Code.gs 之後執行 python3 backend/build-demo.py 重新產生。 */
window.DemoBackend = (function () {
  "use strict";
  const KEY = "tsuhui-demo-v12";
  let db = null;
  try { db = JSON.parse(localStorage.getItem(KEY) || "null"); } catch (e) {}
  if (!db || !db.sheets) db = { sheets: {}, order: [] };
  const persist = () => { try { localStorage.setItem(KEY, JSON.stringify(db)); } catch (e) {} };

  /* ---- 假的 SpreadsheetApp ---- */
  function sheetObj(name) {
    const data = () => db.sheets[name];
    const range = (r, c, nr, nc) => {
      const self = {
        getValues: () => Array.from({ length: nr }, (_, i) => Array.from({ length: nc }, (_, j) => {
          const row = data()[r - 1 + i] || []; const v = row[c - 1 + j]; return v === undefined || v === null ? "" : v; })),
        getValue: () => self.getValues()[0][0],
        setValues: (vals) => { vals.forEach((row, i) => { while (data().length < r + i) data().push([]); row.forEach((v, j) => { data()[r - 1 + i][c - 1 + j] = v; }); }); return self; },
        setValue: (v) => self.setValues([[v]]),
        setFontWeight: () => self, setNumberFormat: () => self,
      };
      return self;
    };
    return {
      getName: () => name,
      getLastRow: () => data().length,
      appendRow: (row) => { data().push(row.slice()); },
      deleteRow: (r) => { data().splice(r - 1, 1); },
      setFrozenRows: () => {},
      getRange: (a, b, c, d) => typeof a === "string" ? (a === "A1" ? range(1, 1, 1, 1) : { setNumberFormat() {} }) : range(a, b, c || 1, d || 1),
    };
  }
  const ss = {
    getSheetByName: (n) => db.sheets[n] ? sheetObj(n) : null,
    insertSheet: (n) => { db.sheets[n] = []; db.order.push(n); return sheetObj(n); },
    getSheets: () => db.order.map(sheetObj),
    deleteSheet: (s) => { delete db.sheets[s.getName()]; db.order = db.order.filter(x => x !== s.getName()); },
  };
  const SpreadsheetApp = { getActiveSpreadsheet: () => ss };
  const cacheStore = {};
  const CacheService = { getScriptCache: () => ({
    get: k => (k in cacheStore ? cacheStore[k] : null), put: (k, v) => { cacheStore[k] = v; }, remove: k => { delete cacheStore[k]; } }) };
  // 指令碼屬性：存在示範資料裡（重新整理後還在）
  const PropertiesService = { getScriptProperties: () => ({
    getProperty: k => ((db.props || {})[k] ?? null), setProperty: (k, v) => { (db.props = db.props || {})[k] = String(v); }, deleteProperty: k => { if (db.props) delete db.props[k]; } }) };
  const LockService = { getScriptLock: () => ({ waitLock() {}, releaseLock() {} }) };
  const Session = { getScriptTimeZone: () => "America/New_York" };
  const Logger = { log() {} };
  const ContentService = { createTextOutput: (t) => ({ text: t, setMimeType() { return this; } }), MimeType: { JSON: "json" } };

  // SHA-256（同步版，跟 Apps Script 的 computeDigest 結果一樣）
  function sha256Bytes(str) {
    const bytes = Array.from(new TextEncoder().encode(str));
    const K = [0x428a2f98,0x71374491,0xb5c0fbcf,0xe9b5dba5,0x3956c25b,0x59f111f1,0x923f82a4,0xab1c5ed5,0xd807aa98,0x12835b01,0x243185be,0x550c7dc3,0x72be5d74,0x80deb1fe,0x9bdc06a7,0xc19bf174,0xe49b69c1,0xefbe4786,0x0fc19dc6,0x240ca1cc,0x2de92c6f,0x4a7484aa,0x5cb0a9dc,0x76f988da,0x983e5152,0xa831c66d,0xb00327c8,0xbf597fc7,0xc6e00bf3,0xd5a79147,0x06ca6351,0x14292967,0x27b70a85,0x2e1b2138,0x4d2c6dfc,0x53380d13,0x650a7354,0x766a0abb,0x81c2c92e,0x92722c85,0xa2bfe8a1,0xa81a664b,0xc24b8b70,0xc76c51a3,0xd192e819,0xd6990624,0xf40e3585,0x106aa070,0x19a4c116,0x1e376c08,0x2748774c,0x34b0bcb5,0x391c0cb3,0x4ed8aa4a,0x5b9cca4f,0x682e6ff3,0x748f82ee,0x78a5636f,0x84c87814,0x8cc70208,0x90befffa,0xa4506ceb,0xbef9a3f7,0xc67178f2];
    let H = [0x6a09e667,0xbb67ae85,0x3c6ef372,0xa54ff53a,0x510e527f,0x9b05688c,0x1f83d9ab,0x5be0cd19];
    const l = bytes.length * 8; bytes.push(0x80); while (bytes.length % 64 !== 56) bytes.push(0);
    for (let i = 7; i >= 0; i--) bytes.push(Math.floor(l / Math.pow(2, i * 8)) & 0xff);
    const rotr = (x, n) => (x >>> n) | (x << (32 - n));
    for (let o = 0; o < bytes.length; o += 64) {
      const w = new Array(64);
      for (let i = 0; i < 16; i++) w[i] = (bytes[o+4*i] << 24) | (bytes[o+4*i+1] << 16) | (bytes[o+4*i+2] << 8) | bytes[o+4*i+3];
      for (let i = 16; i < 64; i++) { const s0 = rotr(w[i-15],7) ^ rotr(w[i-15],18) ^ (w[i-15] >>> 3), s1 = rotr(w[i-2],17) ^ rotr(w[i-2],19) ^ (w[i-2] >>> 10); w[i] = (w[i-16] + s0 + w[i-7] + s1) | 0; }
      let [a,b,c,d,e,f,g,h] = H;
      for (let i = 0; i < 64; i++) {
        const t1 = (h + (rotr(e,6) ^ rotr(e,11) ^ rotr(e,25)) + ((e & f) ^ (~e & g)) + K[i] + w[i]) | 0;
        const t2 = ((rotr(a,2) ^ rotr(a,13) ^ rotr(a,22)) + ((a & b) ^ (a & c) ^ (b & c))) | 0;
        h = g; g = f; f = e; e = (d + t1) | 0; d = c; c = b; b = a; a = (t1 + t2) | 0;
      }
      H = H.map((v, i) => (v + [a,b,c,d,e,f,g,h][i]) | 0);
    }
    const out = []; H.forEach(v => { for (let i = 3; i >= 0; i--) { const x = (v >>> (i * 8)) & 0xff; out.push(x > 127 ? x - 256 : x); } });
    return out;
  }
  const Utilities = {
    DigestAlgorithm: { SHA_256: "sha256" }, Charset: { UTF_8: "utf8" },
    computeDigest: (alg, str) => sha256Bytes(str),
    getUuid: () => (crypto.randomUUID ? crypto.randomUUID() : Math.random().toString(36).slice(2) + Date.now().toString(36)),
    formatDate: (d, tz, fmt) => {
      const p = new Intl.DateTimeFormat("en-US", { timeZone: tz, year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", hourCycle: "h23" }).formatToParts(d);
      const g = t => p.find(x => x.type === t).value, y = g("year");
      return String(fmt).replace("yyyy", y).replace("yy", y.slice(2)).replace("MM", g("month")).replace("dd", g("day")).replace("HH", g("hour")).replace("mm", g("minute"));
    },
  };

  /* ================= 以下是 backend/Code.gs ================= */
/**
 * 紐約花蓮慈惠堂｜線上點燈和法會報名系統｜後端（Google Apps Script）
 *
 * 用法：在堂裡 Google 帳號建一份空白試算表 →「擴充功能」→「Apps Script」
 *      → 把這整份貼上 → 先執行一次 setup → 部署成「網頁應用程式」。
 * 詳細步驟見 backend/設定說明.txt。
 *
 * 試算表分頁（setup 會自動建立）：
 *   報名  一筆報名一列；「完整資料」欄是 JSON，後台靠它顯示，請勿手動修改
 *   帳號  義工帳號；PIN 只存加密後的值
 *   設定  報名項目開關（A1 的 JSON），由後台「設定」修改
 *
 * 示範模式：網站根目錄的 demo-backend.js 是用這份檔案產生的（在瀏覽器裡跑同一套規則），
 * 改了這份之後請重新產生（見 backend/build-demo.py）。
 */

/* ================= 設定 ================= */
const PRICES = {
  lamp: { "光明燈": 120, "太歲燈": 120, "財神燈": 120, "文昌燈": 120 },  // 點燈：每盞
  lotus: 60,     // 法會：蓮花福慧燈，每位
  chaodu: 160,   // 法會：超渡牌位，每牌位
};
// 燈位：每種燈牆上的排列。順序照燈種代碼（01、02、03、05）。
// 燈號 = 英文字母＋燈種代碼（給燈號查詢機用）＋排＋第幾個，例：G010512 ＝ 光明燈第 5 排第 12 個。
// 字母：G 光明、W 文昌、T 太歲、C 財神。單據上燈號前面都會寫燈的名稱。
const SEATS = {
  "光明燈": { letter: "G", label: "G", code: "01", perRow: 30, rows: 60 },
  "文昌燈":     { letter: "W", label: "W", code: "02", perRow: 20, rows: 60 },
  "太歲燈":     { letter: "T", label: "T", code: "03", perRow: 30, rows: 39 },
  "財神燈": { letter: "C", label: "C", code: "05", perRow: 30, rows: 70 },
};
const DEFAULT_LAMP_YEAR = 2027;   // 點燈年度：之後在後台「設定」修改
const DEFAULT_SETTINGS = {
  lamp: { status: "open", year: DEFAULT_LAMP_YEAR, prices: { "光明燈": 120, "文昌燈": 120, "太歲燈": 120, "財神燈": 120 } },
  events: [
    { id: "2027-zhongyuan", name: "瑤池金母聖誕祈福消災超渡暨普渡大法會", date: "", status: "hidden", price: { chaodu: 160, lotus: 60 } },
    { id: "2027-spring-lidou", kind: "lidou", name: "春季祈安禮斗法會", date: "", status: "hidden" },
    { id: "2027-autumn-lidou", kind: "lidou", name: "秋季祈安禮斗法會", date: "", status: "hidden" },
    { id: "dimu-huanku", kind: "huanku", name: "無上虛空地母元君聖誕暨啟建植福還祿庫儀式", date: "", start: "2026-11-26", status: "open", price: { bundle: 8, lotus: 80 } },
    { id: "tianshe-huanku", kind: "huanku", name: "天赦日補財庫祈福法會", date: "", status: "hidden", price: { mode: "fixed", each: 88 } },
    { id: "kaitianmen-huanku", kind: "huanku", name: "開天門祭改消災法會", date: "", status: "hidden", price: { mode: "fixed", each: 88 } },
  ],
};
// 還祿庫（地母、禮斗、天赦日、開天門用的表）：每捆庫錢、每位蓮花燈的預設價格；每一場可以在後台各自設定
// 內建項目：每年固定辦，不能改名稱和種類、不能移除；日期、價格、開放與否在後台設定
// 禮斗：預設的斗和價格（每一場可以在後台改、增減）
const DOU_DEFAULT = [
  ["三清道祖斗", 1300], ["虛空地母斗", 1300], ["瑤池金母斗", 1300], ["玉皇大天尊斗", 1300], ["斗姆斗", 1300],
  ["太乙救苦天尊斗", 1200], ["趙公明斗", 1200], ["華佗斗", 1200], ["文昌帝君斗", 1200],
  ["東斗", 900], ["西斗", 900], ["南斗", 900], ["北斗", 900], ["中斗", 900], ["五路財神斗", 880],
  ["天上聖母斗", 420], ["觀世音菩薩斗", 420], ["王三娘斗", 420], ["二郎神斗", 420], ["齊天大聖斗", 420], ["地藏王斗", 420],
  ["土地正神斗", 420], ["靖姑斗", 420], ["濟公活佛斗", 420], ["關聖帝君斗", 420], ["平安斗", 260],
].map(([name, price]) => ({ name: name, price: price }));
// 內建項目的編號字母；保留字母（自己新增的項目不能用）：這些＋L 點燈、D 禮斗、F 舊的法會、I/O（像 1、0）、G W C T（燈號）
const EV_LETTER = { "dimu-huanku": "H", "tianshe-huanku": "S", "kaitianmen-huanku": "K", "2027-zhongyuan": "M" };
const RESERVED_LETTERS = "LDFHSKMYIOGWCT";   // G W C T 是燈號（光明、文昌、財神、太歲）
const BUILTIN_EVENTS = [
  { id: "2027-spring-lidou", kind: "lidou", name: "春季祈安禮斗法會", price: { dou: DOU_DEFAULT } },
  { id: "2027-autumn-lidou", kind: "lidou", name: "秋季祈安禮斗法會", price: { dou: DOU_DEFAULT } },
  { id: "2027-zhongyuan", name: "瑤池金母聖誕祈福消災超渡暨普渡大法會", price: { chaodu: 160, lotus: 60 } },
  { id: "dimu-huanku", kind: "huanku", name: "無上虛空地母元君聖誕暨啟建植福還祿庫儀式", price: { mode: "cast", bundle: 8, lotus: 80 } },
  // 天赦日：一年好幾次，每次在後台改日期和開放期間；開天門：農曆四月初四。兩場預設每位 $88，後台可改
  { id: "tianshe-huanku", kind: "huanku", name: "天赦日補財庫祈福法會", price: { mode: "fixed", each: 88 } },
  { id: "kaitianmen-huanku", kind: "huanku", name: "開天門祭改消災法會", price: { mode: "fixed", each: 88 } },
];
// 報名內容（模組）：person 每一位怎麼算（""／fixed／cast／dou）＋ lamp 蓮花福慧燈、chaodu 超渡牌位（迴向對象 souls）、
// items 品項清單（供品、供齋、隨喜功德…）：title 區塊名稱，list [{name, mode: fixed 固定價選數量／free 自填金額, price, presets 常用金額, named 每份要填姓名}]
function cleanMods_(m) {
  if (!m || typeof m !== "object") return null;
  const num = v => { const n = Number(v); return isFinite(n) && n >= 0 ? n : 0; };
  const o = { person: ["fixed", "cast", "dou"].indexOf(m.person) >= 0 ? m.person : "" };
  if (o.person === "fixed") o.each = num(m.each);
  if (o.person === "cast") { o.bundle = num(m.bundle); o.castLotus = num(m.castLotus); }
  if (o.person === "dou") o.dou = (Array.isArray(m.dou) ? m.dou : []).filter(x => x && String(x.name || "").trim()).slice(0, 60).map(x => ({ name: String(x.name).trim().slice(0, 30), price: num(x.price) }));
  ["lamp", "chaodu"].forEach(k => { if (m[k] && m[k].on) o[k] = { on: true, price: num(m[k].price) }; });
  if (o.chaodu) o.chaodu.souls = (Array.isArray(m.chaodu.souls) ? m.chaodu.souls : []).map(x => String(x).trim().slice(0, 20)).filter(Boolean).slice(0, 20);
  // 以前的「供齋」勾選＝品項清單裡一項：供齋，自填金額、每份填姓名
  const it = m.items && m.items.on ? m.items : m.meal && m.meal.on ? { title: "供齋", list: [{ name: "供齋", mode: "free", named: true }] } : null;
  if (it) {
    const seen = {}, list = (Array.isArray(it.list) ? it.list : []).slice(0, 30).map(x => {
      const name = String(x && x.name || "").trim().slice(0, 30); if (!name || seen[name]) return null; seen[name] = 1;
      const free = x.mode === "free";
      return { name: name, mode: free ? "free" : "fixed", price: free ? 0 : num(x.price), presets: free ? (Array.isArray(x.presets) ? x.presets : []).map(num).filter(v => v > 0).slice(0, 6) : [], named: !!x.named };
    }).filter(Boolean);
    if (list.length) o.items = { on: true, title: String(it.title || "").trim().slice(0, 20) || "隨喜功德", list: list };
  }
  return o;
}
// 法會還沒勾過報名內容的：蓮花福慧燈、超渡牌位（五種對象）、供齋
function fahuiMods_(fp) {
  fp = fp || { lotus: PRICES.lotus, chaodu: PRICES.chaodu };
  return cleanMods_({ lamp: { on: true, price: fp.lotus }, chaodu: { on: true, price: fp.chaodu, souls: ["往生者", "歷代祖先", "冤親債主", "地基主", "水子靈"] }, meal: { on: true } });
}
function applyBuiltins_(s) {
  BUILTIN_EVENTS.forEach(b => {
    let e = s.events.find(x => x.id === b.id);
    if (!e) { e = { id: b.id, name: b.name, date: "", status: "hidden", price: JSON.parse(JSON.stringify(b.price)) }; s.events.push(e); }
    e.builtin = true; e.name = b.name;
    if (e.mods) return;   // 後台勾過報名內容的：kind、price 照後台換算的，不再套預設
    if (b.kind) e.kind = b.kind; else delete e.kind;
    if (b.price.mode) e.price = Object.assign({}, b.price, e.price || {}, { mode: b.price.mode });   // 地母一定是擲杯計價；天赦日、開天門一定是每位固定價
    if (b.kind === "lidou" && !(e.price && Array.isArray(e.price.dou) && e.price.dou.length)) e.price = { dou: JSON.parse(JSON.stringify(DOU_DEFAULT)) };
  });
  return s;
}
// 計價方式：cast 擲杯（捆數×每捆＋每位蓮花燈，例：地母）／fixed 每位固定價（例：天赦日 $88、開天門）
const KU_PRICE = { mode: "cast", bundle: 8, lotus: 80, each: 0 };
const ZODIAC_ = "鼠牛虎兔龍蛇馬羊猴雞狗豬";
const FIRST_ADMIN = { name: "管理員", pin: "8888" };   // 第一次登入會被要求改 PIN
const MAX_FAILS = 8;          // PIN 或查詢連續打錯幾次就暫時鎖住
const LOCK_MINUTES = 15;
const CODE_TRIES = 3;         // 核對碼打錯幾次，這張支票就只能由堂主、副堂主或財務處理

const SHEET = { reg: "報名", users: "帳號", settings: "設定", audit: "紀錄", handover: "交款" };
const REG_HEAD = ["報名編號", "報名時間", "表單", "場次", "聯絡人", "電話", "住址", "應繳", "已繳清", "收款時間", "經手人", "語言", "備註", "收款紀錄", "送出代碼", "完整資料", "已取消", "燈位", "點燈年度", "付款方式", "支票戶名", "支票號碼", "支票金額", "支票付", "現金付", "支票備註", "核對碼", "收款明細", "已收"];
const C = { ref: 1, time: 2, form: 3, event: 4, name: 5, phone: 6, address: 7, total: 8, paid: 9, paidAt: 10, paidBy: 11, lang: 12, note: 13, log: 14, cid: 15, json: 16, cancelled: 17, seats: 18, year: 19, method: 20, checkName: 21, checkNo: 22, checkAmt: 23, checkPart: 24, cashPart: 25, checkNote: 26, code: 27, pays: 28, recv: 29 };
const FORM_ZH = { lamp: "點燈", fahui: "法會", huanku: "還祿庫", lidou: "禮斗" };
const USER_HEAD = ["id", "姓名", "身分", "PIN（加密）", "啟用", "待改PIN", "Email", "點收碼（加密）"];
const RECV_TRIES = 3;     // 點收碼連續打錯幾次就鎖住（只能請堂主用自己的帳號點收）
const AUDIT_HEAD = ["時間", "經手人", "動作", "對象", "內容"];

/* ================= 身分與權限 =================
   admin 管理員（舊的身分，等於全部權限；交接時拆成堂主＋網站管理員）
   owner 堂主：全部。deputy 副堂主：跟堂主一樣，但不能動堂主的帳號、不能指定堂主或副堂主。finance 財務：看全部帳、改別人的收款。web 網站管理員：設定、義工帳號，看不到總帳。volunteer 義工。
   錢（總帳、別人經手的付款細節、改回別人收的款）＝ admin／owner／finance
   設定、帳號 ＝ admin／owner／web（web 只能管義工帳號）
   指定財務、網站管理員 ＝ admin／owner／deputy；指定堂主、副堂主 ＝ admin／owner。堂主、副堂主各限一位 */
const ROLES = ["admin", "owner", "deputy", "finance", "web", "volunteer"];
const ROLE_ZH = { admin: "管理員", owner: "堂主", deputy: "副堂主", finance: "財務", web: "網站管理員", volunteer: "義工" };
const canMoney_ = u => ["admin", "owner", "deputy", "finance"].includes(u.role);
// 減免（少收的錢，例：堂主同意免收）：只有管理員、堂主、副堂主可以設定
function canWaive_(u) {
  if (u.role === "admin" || u.role === "owner") return true;
  const P = hoPolicyOf_(getSettings_());
  return (u.role === "deputy" && P.deputyWaive) || (u.role === "finance" && P.financeWaive);
}
const waiveAmt_ = d => r2_(d && d.waive && Number(d.waive.amount) || 0);
const canSettings_ = u => ["admin", "owner", "deputy", "web"].includes(u.role);
const canAccounts_ = u => ["admin", "owner", "deputy", "web"].includes(u.role);
const canAssignRoles_ = u => ["admin", "owner", "deputy"].includes(u.role);
const isBoss_ = u => ["admin", "owner", "deputy"].includes(u.role) && u.active;

/* ================= 第一次使用：建立分頁與管理員帳號 ================= */
function setup() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const make = (name, head) => {
    let sh = ss.getSheetByName(name);
    if (!sh) sh = ss.insertSheet(name);
    if (head) {   // 標題列：新建或欄位有增加時都重寫
      sh.getRange(1, 1, 1, head.length).setValues([head]).setFontWeight("bold");
      sh.setFrozenRows(1);
    }
    return sh;
  };
  const reg = make(SHEET.reg, REG_HEAD);
  reg.getRange("A:A").setNumberFormat("@");   // 報名編號、電話當文字，避免被改成數字或日期
  reg.getRange("F:F").setNumberFormat("@");
  const users = make(SHEET.users, USER_HEAD);
  if (users.getLastRow() < 2) users.appendRow(["u-admin", FIRST_ADMIN.name, "admin", hashPin_(FIRST_ADMIN.pin), true, true]);
  const st = make(SHEET.settings);
  if (!st.getRange("A1").getValue()) st.getRange("A1").setValue(JSON.stringify(DEFAULT_SETTINGS));
  const def = ss.getSheetByName("工作表1") || ss.getSheetByName("Sheet1");
  if (def && ss.getSheets().length > 1 && def.getLastRow() === 0) ss.deleteSheet(def);
  cacheDrop_("users"); cacheDrop_("settings");
  Logger.log("完成。管理員第一次登入 PIN：" + FIRST_ADMIN.pin + "（登入後會被要求改 PIN）");
}

/* ================= 進入點 ================= */
// 保持醒著（選擇性）：在 Apps Script「觸發條件」加一個「時間驅動、每 5 分鐘」執行 keepWarm，
// Google 比較不會把程式放冷，第一次連線比較快；也順便把帳號、設定放進暫存
function keepWarm() { MEMO_ = {}; cacheDrop_("users"); cacheDrop_("settings"); readUsers_(); getSettings_(); }
// 直接在試算表裡改了東西（例：手動改帳號、設定）：清掉暫存，後台馬上看到新的
function onEdit(e) { cacheDrop_("users"); cacheDrop_("settings"); }
function doGet(e) {
  T0_ = Date.now(); MEMO_ = {};
  const p = e.parameter || {};
  try {
    switch (p.action) {
      case "settings": { const s = getSettings_(); s.lamp.year = lampYear_(s); s.seatsLeft = seatsLeft_(s.lamp.year); s.backendVersion = BACKEND_VERSION; return out_(s); }
      case "users":    return out_({ users: readUsers_().map(pub_) });
      case "login": {
        if (isLocked_(p.uid)) return out_({ ok: false, error: "locked" });
        const u = checkLogin_(p.uid, p.pin);
        // needRecv：能點收、還沒設定點收碼（登入後提醒設定），省得前端再問一次交款資料
        if (!u) return out_({ ok: false, error: "auth" });
        const res = { ok: true, user: Object.assign(pub_(u), { email: u.email, needRecv: hoCanConfirm_(u) && !u.recv }) };
        // boot：登入時順便把設定和報名名單一起帶回去，後台不用再連兩次（省好幾秒）
        if (p.boot === "1" && !u.mustChange) { const s = getSettings_(); s.lamp.year = lampYear_(s); s.backendVersion = BACKEND_VERSION; res.boot = { settings: s, features: FEATURES_, rows: listRows_().map(d => viewFor_(u, d)) }; }
        return out_(res);
      }
      case "accounts": {   // 帳號管理用：含 Email（只給能管帳號的人）
        const me = checkLogin_(p.uid, p.pin);
        if (!me) return out_({ ok: false, error: "auth" });
        if (!canAccounts_(me)) return out_({ ok: false, error: "auth" });
        return out_({ ok: true, users: readUsers_().map(u => Object.assign(pub_(u), { email: u.email })) });
      }
      case "list": {
        const me = checkLogin_(p.uid, p.pin);
        if (!me) return out_({ ok: false, error: "auth" });
        return out_({ ok: true, me: pub_(me), features: FEATURES_, rows: listRows_().map(d => viewFor_(me, d)) });
      }
      case "findCheck": {  // 收支票時：這張支票是不是已經用在別的報名表
        const me = checkLogin_(p.uid, p.pin);
        if (!me) return out_({ ok: false, error: "auth" });
        return out_({ ok: true, checks: checksFor_(me, p.no, p.name, p.except, p.code, p.ref) });
      }
      case "audit": {      // 帳號與設定的變動紀錄
        const me = checkLogin_(p.uid, p.pin);
        if (!me || me.role === "volunteer") return out_({ ok: false, error: "auth" });
        return out_({ ok: true, rows: readAudit_(me) });
      }
      case "handover": {   // 交款：我手上的款、待確認、交款與入帳紀錄
        const me = checkLogin_(p.uid, p.pin);
        if (!me) return out_({ ok: false, error: "auth" });
        return out_(hoView_(me));
      }
      case "lookup": return out_(lookup_(p.ref, p.phone));    // 信眾用編號＋電話查自己的報名
      case "findRefs": return out_(findRefs_(p.phone, p.name));
      case "claim":    return out_(claimFind_(p.name, p.address));   // 報名時：姓名＋門牌街名對上沒電話的舊報名（手抄名單），問是不是同一家 // 忘記報名編號：電話＋聯絡人姓名找回編號
      case "profile":  return out_(profile_(p.phone, p.name));  // 報名時：電話＋姓名都對，帶出之前填過的住址和家人
      default: return out_({ ok: true, service: "tsuhui-signup" });
    }
  } catch (err) { return out_({ ok: false, error: String(err && err.message || err) }); }
}

function doPost(e) {
  T0_ = Date.now(); MEMO_ = {};
  let body;
  try { body = JSON.parse(e.postData.contents); } catch (err) { return out_({ ok: false, error: "bad-json" }); }
  const lock = LockService.getScriptLock();
  try {
    lock.waitLock(20000);
    if (!body.action) return out_(submit_(body));           // 報名頁送出
    if (body.action === "update") return out_(update_(body)); // 信眾修改自己的報名
    if (body.action === "updateContact") return out_(updateContact_(body)); // 信眾修改聯絡人（已繳費也可以）
    const me = checkLogin_(body.uid, body.pin);
    if (!me) return out_({ ok: false, error: "auth" });
    switch (body.action) {
      case "setPaid":      return out_(body.paid ? addPay_(me, body.ref, body) : removePay_(me, body.ref, body.payId));
      case "setCancelled": return out_(setCancelled_(me, body.ref, !!body.cancelled));
      case "assignSeats":  return out_(assignWaitlist_(me, body.ref));
      case "setCard":      return out_(setCard_(me, body.ref, !!body.given));
      case "editContact":  return out_(editContact_(me, body.ref, body.contact));
      case "editPerson":   return out_(editPerson_(me, body.ref, body.coll, body.pid, body.person));
      case "setWaive":     return out_(setWaive_(me, body.ref, body.amount, body.reason));
      case "editPay":      return out_(editPay_(me, body.ref, body));
      case "setBundles":   return out_(setBundles_(me, body.ref, body.pid, body.bundles));
      case "setCheckNote": if (!canMoney_(me)) return out_({ ok: false, error: "auth" });
                           return out_(setCheckNote_(me, body.no, body.name, body.note));
      case "saveSettings": if (!canSettings_(me)) return out_({ ok: false, error: "auth" });
                           return out_(saveSettings_(body.settings, me));
      case "userOp":       return out_(userOp_(me, body));
      case "hoSubmit":     return out_(hoSubmit_(me, body.keys, body.toId));
      case "hoCancel":     return out_(hoSetStatus_(me, body.id, "cancel"));
      case "hoConfirm":    return out_(hoSetStatus_(me, body.id, "confirm"));
      case "hoReject":     return out_(hoSetStatus_(me, body.id, "reject", body.note));
      case "hoVoid":       return out_(hoSetStatus_(me, body.id, "void"));
      case "hoDirect":     return out_(hoDirect_(me, body.fromId, body.keys));
      case "hoHandIn":     return out_(hoHandIn_(me, body));
      case "hoDeposit":    return out_(hoDeposit_(me, body.keys, body.date));
      default:             return out_({ ok: false, error: "unknown-action" });
    }
  } catch (err) {
    return out_({ ok: false, error: String(err && err.message || err) });
  } finally { lock.releaseLock(); }
}

/* ================= 報名 ================= */
function submit_(d) {
  if (!d || !d.contact || !d.form) return { ok: false, error: "bad-data" };
  const st = getSettings_();
  if (d.form === "lamp" && !inWindow_(st.lamp)) return { ok: false, error: "closed" };
  if (d.form !== "lamp") { const ev = st.events.find(x => x.id === d.eventId); if (!ev || !inWindow_(ev) || evKind_(ev) !== (["huanku", "lidou"].includes(d.form) ? d.form : "fahui")) return { ok: false, error: "closed" };
    if (d.form === "huanku") d.kuPrice = kuPriceOf_(ev); else if (d.form === "lidou") d.douPrice = douPriceOf_(ev); else { d.form = "fahui"; d.fahuiPrice = fahuiPriceOf_(ev); }
    delete d.mods;
    // 法會還沒勾過報名內容的：照原本的（蓮花福慧燈、超渡牌位、供齋）
    const mods = ev.mods || (d.form === "fahui" ? fahuiMods_(d.fahuiPrice) : null);
    if (mods) { d.mods = JSON.parse(JSON.stringify(mods)); d.fahuiPrice = { lotus: d.mods.lamp ? d.mods.lamp.price : 0, chaodu: d.mods.chaodu ? d.mods.chaodu.price : 0 }; } }
  if (d.form === "lamp") d.lampPrice = lampPriceOf_(st);   // 價格存在每一筆報名裡：之後後台改價格，已報名的不受影響

  const sh = sheet_(SHEET.reg);
  const last = sh.getLastRow();
  // 同一份報名重送（網路斷掉後再按一次）：回傳原本的報名，不重複建立
  if (d.clientId && last > 1) {
    const ids = sh.getRange(2, C.cid, last - 1, 1).getValues();
    for (let i = 0; i < ids.length; i++) if (ids[i][0] === d.clientId) {
      const row = sh.getRange(i + 2, 1, 1, REG_HEAD.length).getValues()[0], rec = readRecord_(row);
      return { ok: true, ref: rec.ref, record: Object.assign(publicRecord_(rec), { code: pad4_(row[C.code - 1]) }), duplicate: true };
    }
  }
  // 報名編號由這裡決定：字母（見 EV_LETTER）＋ yymmdd ＋ - ＋當天流水號，例：L261031-001
  const tz = Session.getScriptTimeZone() || "America/New_York";
  // 編號開頭：L 點燈、D 禮斗、H 地母、S 天赦日、K 開天門、M 瑤池金母（普渡）；自己新增的用後台設定的字母（沒設就 F）
  const ev0 = d.form === "lamp" ? null : (st.events.find(x => x.id === d.eventId) || {});
  const letter = d.form === "lamp" ? "L" : d.form === "lidou" ? "D" : EV_LETTER[d.eventId] || (/^[A-Z]$/.test(ev0.letter || "") ? ev0.letter : "F");
  const prefix = letter + Utilities.formatDate(new Date(), tz, "yyMMdd") + "-";
  let maxNo = 0;
  if (last > 1) sh.getRange(2, 1, last - 1, 1).getValues().forEach(r => {
    const v = String(r[0]); if (v.indexOf(prefix) === 0) maxNo = Math.max(maxNo, Number(v.slice(prefix.length)) || 0);
  });
  const ref = prefix + ("00" + (maxNo + 1)).slice(-Math.max(3, String(maxNo + 1).length));

  const claimRefs = Array.isArray(d.claim) ? d.claim.slice(0, 5).map(String) : []; delete d.claim;
  cleanData_(d);
  d.totals = calcTotals_(d);                     // 金額一律在這裡重新計算
  if (d.form === "lamp") {
    d.lampYear = lampYear_(st);                  // 點燈年度以後台設定為準
    applyAges_(d, d.lampYear);
    assignSeats_(d, usedSeats_("", d.lampYear), null);
  }
  // 活動日期：同一個項目的不同場次（例：天赦日一年好幾次、地母每年一次）用日期分開；以送出當時後台設定的日期為準
  if (d.form === "lamp") delete d.eventDate;
  else d.eventDate = String(((st.events.find(x => x.id === d.eventId) || {}).start) || "");
  delete d.waive;   // 減免只能在後台設定
  d.ref = ref; d.paid = false; d.cancelled = false; d.submittedAt = new Date().toISOString();
  const evName = d.form === "lamp" ? "點燈" : ((st.events.find(x => x.id === d.eventId) || {}).name || d.formTitle || "法會");
  sh.appendRow([ref, new Date(), FORM_ZH[d.form] || "法會", evName, d.contact.name || "", d.contact.phone || "", d.contact.address || "",
                d.totals.all, false, "", "", d.lang === "en" ? "英文" : "中文", d.note || "", "[]", d.clientId || "", JSON.stringify(d), false, seatText_(d), d.lampYear || ""]);
  // 核對碼：隨機 4 位數，只在這裡回給報名頁一次（印在收執聯上）。後台、查詢、重印都不給
  const code = ("000" + Math.floor(Math.random() * 10000)).slice(-4), row = sh.getLastRow();
  if (sh.getRange(1, C.code).getValue() !== REG_HEAD[C.code - 1]) sh.getRange(1, C.code).setValue(REG_HEAD[C.code - 1]).setFontWeight("bold");
  sh.getRange(row, C.code).setNumberFormat("@");
  sh.getRange(row, C.code).setValue(code);
  payHead_(sh); sh.getRange(row, C.pays, 1, 2).setValues([["[]", 0]]);
  if (claimRefs.length) try { claimApply_(d, claimRefs); } catch (e) { Logger.log("claim " + e); }   // 認領失敗不影響這次報名
  return { ok: true, ref: ref, record: Object.assign(publicRecord_(d), { code: code }) };
}

// 只留下報名需要的欄位（金額、燈位、繳費狀態一律由後端決定）
function cleanData_(d) {
  // 追加報名：記下原本的報名編號（格式不對就不記）
  if (d.addTo != null) { d.addTo = String(d.addTo).trim().toUpperCase(); if (!/^[A-Z]\d{6}-\d{3,}$/.test(d.addTo)) delete d.addTo; }
  normLamps_(d);
  if (d.form === "huanku") normKu_(d); else delete d.ku;
  if (d.form === "lidou") normDou_(d); else delete d.dou;
  // 照報名內容（模組）報名的：只留下這一場有的項目
  if (d.mods) { if (!d.mods.lamp) d.lamps = []; if (!d.mods.chaodu) d.chaodu = []; d.meals = []; }
  if (d.mods && d.mods.items) normItems_(d); else delete d.items;
  delete d.totals; delete d.paid; delete d.paidAt; delete d.paidBy; delete d.payLog; delete d.cancelled; delete d.sample;
  delete d.payments; delete d.received; delete d.due; delete d.balance; delete d.paidById;
  (d.lamps || []).forEach(p => { delete p.seats; if (!p.pid) p.pid = Utilities.getUuid().slice(0, 8); const a = addrOf_(p); delete p.address; Object.assign(p, a); });
}

// 金額：每一位的部分（禮斗、還祿庫、點燈）＋另外報的（蓮花福慧燈、超渡牌位、供齋、品項清單）
function calcTotals_(d) {
  const T = calcMain_(d);
  if (T && !d.mods) return T;
  const fp = d.fahuiPrice || { lotus: PRICES.lotus, chaodu: PRICES.chaodu };   // 報名當時的價格（舊資料用預設）
  const lamp = (d.lamps || []).length * fp.lotus;
  const chaodu = (d.chaodu || []).length * fp.chaodu;
  const meal = (d.meals || []).reduce((a, m) => a + Math.max(0, Number(m.amount) || 0), 0);
  const byItem = {}; let items = 0;
  (d.items || []).forEach(x => { const v = Number(x.amount) || 0; byItem[x.item] = byItem[x.item] || { name: x.item, count: 0, amount: 0 }; byItem[x.item].count += x.qty || 1; byItem[x.item].amount = r2_(byItem[x.item].amount + v); items = r2_(items + v); });
  const X = { lamp: lamp, chaodu: chaodu, meal: meal, items: items, byItem: byItem };
  return Object.assign(T || {}, X, { all: r2_((T ? T.all : 0) + lamp + chaodu + meal + items) });
}
// 品項清單：每一行 {item 品項, name 姓名（要填的才有）, qty 數量（固定價）, amount 金額}。金額一律照報名當時的價格算
function normItems_(d) {
  const by = {}; (d.mods.items.list || []).forEach(x => by[x.name] = x);
  d.items = (Array.isArray(d.items) ? d.items : []).slice(0, 100).map(x => {
    const it = by[String(x && x.item || "")]; if (!it) return null;
    const name = it.named ? String(x.name || "").trim().slice(0, 60) : "";
    if (it.named && !name) return null;
    if (it.mode === "fixed") { const q = Math.floor(Number(x.qty)); if (!(q >= 1 && q <= 999)) return null; return { item: it.name, name: name, qty: q, price: it.price, amount: r2_(q * it.price) }; }
    const a = Math.round(Number(x.amount) * 100) / 100; if (!(a > 0 && a <= 100000)) return null;
    return { item: it.name, name: name, amount: a };
  }).filter(Boolean);
}
function calcMain_(d) {
  if (d.form === "lidou") {   // 禮斗：每一位認的每一個斗照價格加總
    const pm = {}; ((d.douPrice || {}).dou || []).forEach(x => pm[x.name] = x.price);
    const byDou = {}; let all = 0;
    (d.dou || []).forEach(p => (p.dou || []).forEach(n => { const v = pm[n] || 0; byDou[n] = byDou[n] || { name: n, count: 0, amount: 0 }; byDou[n].count++; byDou[n].amount += v; all += v; }));
    return { byDou: byDou, all: all };
  }
  if (d.form === "huanku") {   // 還祿庫：每位蓮花燈＋捆數×每捆（待擲杯的先不算捆數）
    const pr = d.kuPrice || KU_PRICE, ku = d.ku || [];
    if (pr.mode === "fixed") return { each: pr.each, persons: ku.length, lotus: 0, bundles: 0, bundleAmt: 0, pending: 0, all: ku.length * pr.each };
    const bundles = ku.reduce((a, p) => a + (p.bundles == null ? 0 : p.bundles), 0);
    const lotus = ku.length * pr.lotus, bundleAmt = bundles * pr.bundle;
    return { lotus: lotus, bundles: bundles, bundleAmt: bundleAmt, pending: ku.filter(p => p.bundles == null).length, all: lotus + bundleAmt };
  }
  if (d.form === "lamp") {
    const byType = {}; let all = 0;
    (d.lamps || []).forEach(p => (p.lampTypes || []).forEach(t => {
      const price = (d.lampPrice || PRICES.lamp)[t]; if (price == null) return;
      byType[t] = byType[t] || { name: t, count: 0, amount: 0 };
      byType[t].count++; byType[t].amount += price; all += price;
    }));
    return { byType: byType, all: all };
  }
  return null;   // 法會：全部都是另外報的
}

/* ================= 價格（後台設定；沒設定就用 PRICES） ================= */
const priceNum_ = (v, def) => { const x = Number(v); return v !== "" && v != null && x >= 0 && x <= 100000 ? Math.round(x * 100) / 100 : def; };
function lampPriceOf_(st) { const p = (st && st.lamp && st.lamp.prices) || {}, o = {}; Object.keys(PRICES.lamp).forEach(k => o[k] = priceNum_(p[k], PRICES.lamp[k])); return o; }
function fahuiPriceOf_(ev) { const p = (ev && ev.price) || {}; return { chaodu: priceNum_(p.chaodu, PRICES.chaodu), lotus: priceNum_(p.lotus, PRICES.lotus) }; }

/* ================= 開放期間 ================= */
// 開放報名＋開放起迄日（openFrom～openTo，YYYY-MM-DD，紐約時間）：還沒到、已經過了都不能報名
function inWindow_(it) {
  if (!it || it.status !== "open") return false;
  const tz = Session.getScriptTimeZone() || "America/New_York", now = new Date();
  const today = Utilities.formatDate(now, tz, "yyyy-MM-dd"), hm = Utilities.formatDate(now, tz, "HH:mm");
  if ((it.openFrom && today < it.openFrom) || (it.openTo && today > it.openTo)) return false;
  // 法會時間：到了截止的時間（開始或結束）就不能再線上報名
  const c = cutoffOf_(it);
  return !(c && (today > c.d || (today === c.d && hm >= c.t)));
}
// 當天線上報名到法會結束時間為止（沒填結束時間就到開始時間）；都沒填就整天都可以
function cutoffOf_(e) {
  if (!e || !e.start) return null;
  const t = e.checkIn || e.timeTo || e.timeFrom;   // 有「最晚報到時間」就到那時候為止
  return t ? { d: e.end || e.start, t: t } : null;
}
const hm_ = v => /^([01]\d|2[0-3]):[0-5]\d$/.test(String(v || "")) ? String(v) : "";
const ymd_ = v => /^\d{4}-\d{2}-\d{2}$/.test(String(v || "")) ? String(v) : "";
function cleanWindow_(o, e) { const f = ymd_(e.openFrom), t = ymd_(e.openTo); if (f) o.openFrom = f; else delete o.openFrom; if (t && (!f || t >= f)) o.openTo = t; else delete o.openTo; return o; }

/* ================= 還祿庫 ================= */
const evKind_ = ev => ev && ["huanku", "lidou"].includes(ev.kind) ? ev.kind : "fahui";
// 禮斗的斗清單：[{name, price}]（名稱不能重複）
function douPriceOf_(ev) {
  const src = (ev && ev.price && Array.isArray(ev.price.dou) && ev.price.dou.length) ? ev.price.dou : DOU_DEFAULT, seen = {}, out = [];
  src.slice(0, 80).forEach(x => { const n = String(x && x.name || "").trim().slice(0, 30); if (!n || seen[n]) return; seen[n] = 1; out.push({ name: n, price: priceNum_(x.price, 0) }); });
  return { dou: out };
}
// 禮斗：每一位的姓名、性別、生日、生肖，和認的斗（可以好幾個）
// 家人住在別的地方：每一位可以另外填住址（沒填就是聯絡人的住址）
const addrOf_ = p => { const a = String((p && p.address) || "").trim().slice(0, 200); return a ? { address: a } : {}; };
function normDou_(d) {
  const ok = {}; ((d.douPrice || {}).dou || []).forEach(x => ok[x.name] = 1);
  d.dou = (Array.isArray(d.dou) ? d.dou : []).slice(0, 60).map(p => {
    const y = p.birth && p.birth.lunar && Number(p.birth.lunar.year);
    const z = y ? ZODIAC_[((y - 4) % 12 + 12) % 12] : (ZODIAC_.indexOf(p.zodiac) >= 0 && String(p.zodiac).length === 1 ? p.zodiac : "");
    const pick = []; (Array.isArray(p.dou) ? p.dou : []).forEach(n => { n = String(n || ""); if (ok[n] && pick.indexOf(n) < 0) pick.push(n); });
    return Object.assign({ pid: p.pid ? String(p.pid).slice(0, 12) : Utilities.getUuid().slice(0, 8), name: String(p.name || "").trim().slice(0, 60),
             gender: p.gender === "男" || p.gender === "女" ? p.gender : "", birth: y ? p.birth : null, zodiac: z, dou: pick }, addrOf_(p));
  }).filter(p => p.name && p.dou.length);
}
function kuPriceOf_(ev) {
  const p = (ev && ev.price) || {}, n = (v, def) => { const x = Number(v); return x >= 0 && x <= 100000 ? Math.round(x * 100) / 100 : def; };
  return p.mode === "fixed" ? { mode: "fixed", each: n(p.each, 0) } : { mode: "cast", bundle: n(p.bundle, KU_PRICE.bundle), lotus: n(p.lotus, KU_PRICE.lotus) };
}
// 捆數：0～9999 的整數；空白或「待擲杯」＝ null
const kuBundles_ = v => { if (v == null || v === "") return null; const x = Math.floor(Number(v)); return x >= 0 && x <= 9999 ? x : null; };
// 每一位：姓名、性別（選填）、生日（選填）、生肖（有生日就照農曆年算）、捆數
function normKu_(d) {
  const fixed = d.kuPrice && d.kuPrice.mode === "fixed";
  d.ku = (Array.isArray(d.ku) ? d.ku : []).slice(0, 60).map(p => {
    const y = p.birth && p.birth.lunar && Number(p.birth.lunar.year);
    const z = y ? ZODIAC_[((y - 4) % 12 + 12) % 12] : (ZODIAC_.indexOf(p.zodiac) >= 0 && String(p.zodiac).length === 1 ? p.zodiac : "");
    return Object.assign({ pid: p.pid ? String(p.pid).slice(0, 12) : Utilities.getUuid().slice(0, 8), name: String(p.name || "").trim().slice(0, 60),
             gender: p.gender === "男" || p.gender === "女" ? p.gender : "", birth: y ? p.birth : null, zodiac: z, bundles: fixed ? null : kuBundles_(p.bundles) }, addrOf_(p));
  }).filter(p => p.name);
}
// 後台：擲杯後填（或改）捆數。金額重算；已經收過的錢不變，畫面會顯示還差多少
function setBundles_(me, ref, pid, bundles) {
  const f = findRow_(ref);
  if (!f) return { ok: false, error: "not-found" };
  const d = f.rec;
  if (d.cancelled) return { ok: false, error: "cancelled" };
  if (d.form !== "huanku" || (d.kuPrice && d.kuPrice.mode === "fixed")) return { ok: false, error: "bad-data" };
  const p = (d.ku || []).find(x => x.pid === String(pid || ""));
  if (!p) return { ok: false, error: "not-found" };
  const from = p.bundles, to = kuBundles_(bundles);
  if (bundles != null && bundles !== "" && to == null) return { ok: false, error: "bundles" };
  if (from === to) return { ok: true, record: viewFor_(me, d) };
  p.bundles = to;
  d.totals = calcTotals_(d);
  writeData_(f, d);
  writePays_(f, d.payments);
  addLog_(f, { action: "bundles", by: me.name, byId: me.id, at: new Date().toISOString(), name: p.name, from: from, to: to, amount: d.totals.all });
  return { ok: true, record: viewFor_(me, readRecord_(f.sh.getRange(f.row, 1, 1, REG_HEAD.length).getValues()[0])) };
}

/* ================= 點燈年度 ================= */
const lampYear_ = st => Number((st && st.lamp && st.lamp.year) || DEFAULT_LAMP_YEAR);
const recYear_ = d => Number(d.lampYear || DEFAULT_LAMP_YEAR);   // 沒有年度的舊資料當作預設年度
// 歲數照點燈那一年的農曆年算（出生那年算 1 歲）
function applyAges_(d, year) {
  (d.lamps || []).forEach(p => { const y = p.birth && p.birth.lunar && Number(p.birth.lunar.year); p.age_xu = y ? year - y + 1 : null; });
}

/* ================= 燈位 ================= */
const seatId_ = (cfg, r, c) => cfg.letter + cfg.code + ("0" + r).slice(-2) + ("0" + c).slice(-2);
// 顯示用（目前直接顯示字母，例 G010512）
const seatLabel_ = id => { if (!id) return ""; const t = Object.keys(SEATS).find(k => SEATS[k].letter === id[0]); return t ? SEATS[t].label + id.slice(1) : id; };

// 目前被佔用的燈位（只算同一個點燈年度；已取消的不算；exceptRef 是正在修改的那一筆）
function usedSeats_(exceptRef, year) {
  const used = new Set(), sh = sheet_(SHEET.reg), n = sh.getLastRow() - 1;
  if (n < 1) return used;
  sh.getRange(2, 1, n, REG_HEAD.length).getValues().forEach(r => {
    if (r[C.cancelled - 1] === true || String(r[0]) === String(exceptRef)) return;
    let d = {}; try { d = normLamps_(JSON.parse(r[C.json - 1])); } catch (e) { return; }
    if (d.form !== "lamp" || recYear_(d) !== Number(year)) return;
    (d.lamps || []).forEach(p => Object.keys(p.seats || {}).forEach(t => { if (p.seats[t]) used.add(p.seats[t]); }));
  });
  return used;
}
function nextFreeSeat_(type, used) {
  const cfg = SEATS[type]; if (!cfg) return null;
  for (let r = 1; r <= cfg.rows; r++) for (let c = 1; c <= cfg.perRow; c++) {
    const id = seatId_(cfg, r, c); if (!used.has(id)) return id;
  }
  return null;   // 額滿：候補
}
// 分配燈位。prev 是修改前的資料：同一個人（pid）同一種燈原本有燈位、且沒被別人佔走，就保留原位
function assignSeats_(d, used, prev) {
  const old = {};
  ((prev && prev.lamps) || []).forEach(p => { if (p.pid) old[p.pid] = p.seats || {}; });
  (d.lamps || []).forEach(p => {
    const keep = old[p.pid] || {}, seats = {};
    (p.lampTypes || []).forEach(t => {
      if (!SEATS[t]) return;
      if (keep[t] && !used.has(keep[t])) seats[t] = keep[t];
      else seats[t] = nextFreeSeat_(t, used);
      if (seats[t]) used.add(seats[t]);
    });
    p.seats = seats;
  });
}
function seatsLeft_(year) {
  const used = usedSeats_("", year), left = {};
  Object.keys(SEATS).forEach(t => {
    const cfg = SEATS[t], prefix = cfg.letter + cfg.code;
    let n = 0; used.forEach(id => { if (id.indexOf(prefix) === 0) n++; });
    left[t] = cfg.rows * cfg.perRow - n;
  });
  return left;
}
const SHORT_ = {};   // 燈名已經都是三個字
// 舊資料的燈名（2026-11 以前存的是全名）讀進來時換成三個字
const LAMP_RENAME_ = { "個人光明燈": "光明燈", "五路財神燈": "財神燈" };
function normLamps_(d) {
  const ren = t => LAMP_RENAME_[t] || t;
  (d.lamps || []).forEach(p => {
    if (p.lampTypes) p.lampTypes = p.lampTypes.map(ren);
    if (p.seats) { const o = {}; Object.keys(p.seats).forEach(k => { o[ren(k)] = p.seats[k]; }); p.seats = o; }
  });
  if (d.totals && d.totals.byType) { const o = {}; Object.keys(d.totals.byType).forEach(k => { const x = d.totals.byType[k]; o[ren(k)] = Object.assign({}, x, { name: ren(x.name || k) }); }); d.totals.byType = o; }
  return d;
}
function seatText_(d) {
  return (d.lamps || []).filter(p => p.seats && Object.keys(p.seats).length)
    .map(p => p.name + "：" + Object.keys(SEATS).filter(t => t in p.seats).map(t => (SHORT_[t] || t) + " " + (seatLabel_(p.seats[t]) || "候補")).join("、")).join("\n");
}

/* ================= 讀寫一筆報名 ================= */
function readRecord_(r) {
  let d = {}; try { d = JSON.parse(r[C.json - 1]); } catch (e) {}
  normLamps_(d);
  let log = []; try { log = JSON.parse(r[C.log - 1] || "[]"); } catch (e) {}
  d.ref = String(r[C.ref - 1]);
  d.paid = r[C.paid - 1] === true;
  d.paidAt = r[C.paidAt - 1] ? new Date(r[C.paidAt - 1]).toISOString() : null;
  d.paidBy = r[C.paidBy - 1] || null;
  d.cancelled = r[C.cancelled - 1] === true;
  // 付款方式：現金、支票、支票＋現金。支票記支票戶名、號碼、整張支票的金額，和這筆用支票付了多少、現金付了多少
  // 以前收的（沒記方式）都算現金；手動在試算表補「支票」但沒填金額的，當成整筆用支票付
  const pm = String(r[C.method - 1] || ""), due = Number(r[C.total - 1]) || 0;
  d.payMethod = d.paid ? (pm === "支票" ? "check" : pm === "支票＋現金" ? "mix" : "cash") : null;
  const ck = d.payMethod === "check" || d.payMethod === "mix";
  d.checkName = ck ? String(r[C.checkName - 1] || "") : null;
  d.checkNo = ck ? String(r[C.checkNo - 1] || "") : null;
  d.checkPart = ck ? (r[C.checkPart - 1] === "" ? due : Number(r[C.checkPart - 1]) || 0) : (d.paid ? 0 : null);
  d.cashPart = d.paid ? (ck ? (r[C.cashPart - 1] === "" ? due - d.checkPart : Number(r[C.cashPart - 1]) || 0) : due) : null;
  d.checkAmt = ck ? (Number(r[C.checkAmt - 1]) || null) : null;
  d.checkNote = ck ? String(r[C.checkNote - 1] || "") : null;
  d.payLog = log;
  // 收款明細：一份報名可以分好幾次收。以前只收一次（沒有明細）的，從上面的欄位還原成一筆
  let pays = null; try { const v = r[C.pays - 1]; if (v !== "" && v != null) pays = JSON.parse(v); } catch (e) {}
  if (!Array.isArray(pays)) {
    pays = [];
    if (d.paid) { const lp = log.filter(x => x.action === "paid").pop() || {};
      pays.push({ id: "1", at: d.paidAt || lp.at || "", by: d.paidBy || lp.by || "", byId: lp.byId || "", cash: d.cashPart || 0,
        checkName: d.checkName || "", checkNo: d.checkNo || "", checkAmt: d.checkAmt || "", checkPart: d.checkPart || 0, byCode: !!lp.byCode }); }
  }
  pays.forEach(p => { p.amount = payAmt_(p); });
  d.payments = pays;
  d.received = r2_(pays.reduce((a, p) => a + p.amount, 0));
  d.due = r2_((Number(d.totals && d.totals.all != null ? d.totals.all : r[C.total - 1]) || 0) - waiveAmt_(d));   // 應繳＝原價減掉減免
  d.balance = r2_(d.due - d.received);
  if (pays.length) {   // 給舊畫面用的合計：付款方式、支票（第一張）、現金和支票各付多少、最後一次收款
    const ck = pays.filter(isCkPay_), c0 = ck[0] || {}, last = pays[pays.length - 1];
    d.cashPart = r2_(pays.reduce((a, p) => a + (Number(p.cash) || 0), 0)); d.checkPart = r2_(ck.reduce((a, p) => a + (Number(p.checkPart) || 0), 0));
    d.payMethod = ck.length ? (d.cashPart > 0 ? "mix" : "check") : "cash";
    d.checkName = ck.length ? c0.checkName : null; d.checkNo = ck.length ? c0.checkNo : null; d.checkAmt = ck.length ? (Number(c0.checkAmt) || null) : null;
    d.checkNote = ck.length ? (c0.note || String(r[C.checkNote - 1] || "")) : null;
    d.paidAt = d.paid ? (d.paidAt || last.at) : null; d.paidBy = d.paid ? (d.paidBy || last.by) : null; d.paidById = last.byId || "";
  } else { d.payMethod = null; d.checkName = d.checkNo = d.checkAmt = d.checkNote = null; d.checkPart = d.cashPart = null; }
  // 點燈卡：看處理紀錄裡最後一次「發點燈卡／改回未領」
  let card = null; log.forEach(l => { if (l.action === "card") card = l; else if (l.action === "uncard") card = null; });
  d.cardAt = card ? card.at : null; d.cardBy = card ? card.by : null;
  return d;
}
function findRow_(ref) {
  const sh = sheet_(SHEET.reg), n = sh.getLastRow() - 1;
  if (n < 1 || !ref) return null;
  const refs = sh.getRange(2, 1, n, 1).getValues();
  for (let i = 0; i < n; i++) if (String(refs[i][0]) === String(ref).trim().toUpperCase()) {
    const row = i + 2;
    return { sh: sh, row: row, rec: readRecord_(sh.getRange(row, 1, 1, REG_HEAD.length).getValues()[0]) };
  }
  return null;
}
// 把修改後的報名內容寫回（繳費、取消、收款紀錄另外處理）
function writeData_(f, d) {
  const keep = {}; ["paid", "paidAt", "paidBy", "paidById", "payLog", "cancelled", "payMethod", "checkName", "checkNo", "checkPart", "cashPart", "checkAmt", "checkNote", "payments", "received", "due", "balance", "cardAt", "cardBy"].forEach(k => { keep[k] = d[k]; delete d[k]; });
  f.sh.getRange(f.row, C.name, 1, 4).setValues([[d.contact.name || "", d.contact.phone || "", d.contact.address || "", d.totals.all]]);
  f.sh.getRange(f.row, C.note).setValue(d.note || "");
  f.sh.getRange(f.row, C.json).setValue(JSON.stringify(d));
  f.sh.getRange(f.row, C.seats).setValue(seatText_(d));
  Object.assign(d, keep);
}
function addLog_(f, entry) {
  const log = f.rec.payLog || [];
  log.push(entry);
  f.sh.getRange(f.row, C.log).setValue(JSON.stringify(log));
  f.rec.payLog = log;
}
// 這一次收款是不是我收的
const payMine_ = (me, p) => p.byId ? p.byId === me.id : p.by === me.name;
// 後台清單：看不到總帳的人（網站管理員、義工），別人收的款不給經手人和付款細節
function viewFor_(me, d) {
  d = Object.assign({}, d); delete d.clientId;   // 送出代碼不給後台（拿它重送會回核對碼）
  if (canMoney_(me) || (d.payments || []).every(p => payMine_(me, p))) return d;
  const o = JSON.parse(JSON.stringify(d));
  delete o.paidBy; delete o.paidById; delete o.payMethod; delete o.checkName; delete o.checkNo;
  delete o.checkPart; delete o.cashPart; delete o.checkAmt; delete o.checkNote;
  o.payments = o.payments.map(p => payMine_(me, p) ? p : { id: p.id, at: p.at, amount: p.amount, hidden: true });
  o.payLog = (o.payLog || []).map(x => (x.action === "paid" || x.action === "unpaid" || x.action === "editpay") && x.byId !== me.id && x.by !== me.name
    ? { action: x.action, at: x.at, amount: x.amount } : x);
  return o;
}
// 帳號、設定的變動寫進「紀錄」分頁
function audit_(me, action, target, detail) {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sh = ss.getSheetByName(SHEET.audit);
  if (!sh) { sh = ss.insertSheet(SHEET.audit); sh.getRange(1, 1, 1, AUDIT_HEAD.length).setValues([AUDIT_HEAD]).setFontWeight("bold"); sh.setFrozenRows(1); }
  sh.appendRow([new Date(), me.name, action, target || "", detail || ""]);
}
// 支票相關的紀錄（有支票戶名、號碼）只給堂主、副堂主、財務看
const MONEY_AUDIT_ = ["支票註記", "核對碼錯誤", "交款送出", "交款撤回", "交款點收", "交款退回", "當面收款", "入帳", "交款作廢", "入帳作廢", "點收碼錯誤"];
function readAudit_(me) {
  const sh = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(SHEET.audit);
  if (!sh || sh.getLastRow() < 2) return [];
  const n = sh.getLastRow() - 1, from = Math.max(2, sh.getLastRow() - 499);
  return sh.getRange(from, 1, sh.getLastRow() - from + 1, AUDIT_HEAD.length).getValues().map(r => ({
    at: r[0] instanceof Date ? r[0].toISOString() : String(r[0]), by: String(r[1]), action: String(r[2]), target: String(r[3]), detail: String(r[4]) }))
    .filter(x => !me || canMoney_(me) || !MONEY_AUDIT_.includes(x.action)).reverse();
}
// 給信眾看的資料：不含收款紀錄和內部欄位
function publicRecord_(d) {
  const o = JSON.parse(JSON.stringify(d));
  delete o.payLog; delete o.clientId; delete o.paidBy; delete o.paidById; delete o.cardBy; delete o.checkName; delete o.checkNo; delete o.checkNote;
  if (o.payments) o.payments = o.payments.map(p => ({ id: p.id, at: p.at, amount: p.amount }));
  if (o.waive) o.waive = { amount: o.waive.amount };   // 信眾只看到減免多少，不看原因和誰核准
  return o;
}

function listRows_() {
  const sh = sheet_(SHEET.reg), n = sh.getLastRow() - 1;
  if (n < 1) return [];
  return sh.getRange(2, 1, n, REG_HEAD.length).getValues().map(readRecord_);
}

/* ================= 信眾查詢、修改 ================= */
const digits_ = s => String(s || "").replace(/\D/g, "");
// 真的電話：至少 7 碼，而且不是同一個數字一直重複（手抄名單沒電話時，有人會填 0000000000 先應付）
const realPhone_ = p => { const d = digits_(p); return d.length >= 7 && !/^(\d)\1+$/.test(d); };
function phoneMatch_(stored, given) {
  const a = digits_(stored), b = digits_(given);
  return realPhone_(given) && (a === b || a.slice(-10) === b.slice(-10));
}
// 用報名編號＋電話找自己的報名。同一個編號、或同一支電話連續打錯，都會暫時鎖住
// （編號是連號，所以也要擋「拿一支電話一個一個試編號」）
function lookup_(ref, phone) {
  const cache = CacheService.getScriptCache();
  const keys = ["lk-" + String(ref || "").trim().toUpperCase(), "lkp-" + digits_(phone).slice(-10)];
  const fails = keys.map(k => Number(cache.get(k) || 0));
  if (fails.some(n => n >= MAX_FAILS)) return { ok: false, error: "locked" };
  const f = findRow_(ref);
  if (!f || !phoneMatch_(f.rec.contact && f.rec.contact.phone, phone)) {
    keys.forEach((k, i) => cache.put(k, String(fails[i] + 1), LOCK_MINUTES * 60));
    return { ok: false, error: "not-found" };
  }
  keys.forEach((k, i) => { if (fails[i]) cache.remove(k); });
  return { ok: true, record: publicRecord_(f.rec) };
}
// 忘記報名編號：電話＋聯絡人姓名都對，才列出編號（只給編號和表單名稱，不給其他資料）。
// 同一支電話連續找不到會暫時鎖住
function findRefs_(phone, name) {
  const norm = x => String(x || "").replace(/\s+/g, "").toLowerCase();
  const key = "frp-" + digits_(phone).slice(-10), cache = CacheService.getScriptCache();
  const fails = Number(cache.get(key) || 0);
  if (fails >= MAX_FAILS) return { ok: false, error: "locked" };
  if (digits_(phone).length < 7 || !norm(name)) return { ok: false, error: "not-found" };
  // 姓名：聯絡人、點燈的人、供齋的人、超渡的陽世報恩人，任何一個對上都算（不分大小寫、空格）
  const names = d => [d.contact && d.contact.name, ...(d.lamps || []).map(p => p.name), ...(d.ku || []).map(p => p.name), ...(d.dou || []).map(p => p.name), ...(d.meals || []).map(m => m.name), ...(d.items || []).map(m => m.name), ...(d.chaodu || []).map(c => c.sponsor)];
  const hits = listRows_().filter(d => phoneMatch_(d.contact && d.contact.phone, phone) && names(d).some(n => n && norm(n) === norm(name)))
    .map(d => ({ ref: d.ref, form: d.form, eventId: d.eventId || null, eventDate: d.eventDate || "", formTitle: d.formTitle || "", lampYear: d.lampYear || null,
                 submittedAt: d.submittedAt, paid: !!d.paid, cancelled: !!d.cancelled }))
    .sort((a, b) => String(b.submittedAt).localeCompare(String(a.submittedAt)));
  if (!hits.length) { cache.put(key, String(fails + 1), LOCK_MINUTES * 60); return { ok: false, error: "not-found" }; }
  if (fails) cache.remove(key);
  return { ok: true, refs: hits };
}
/* ===== 認領舊報名：手抄補登的報名沒有電話。信眾自己報名時，姓名＋門牌街名對上，問是不是同一家；
   按「是」並送出後，舊報名補上這次的電話、Email、完整住址，和同名的人的性別、生日（生肖要一樣）。已經有的不蓋掉 ===== */
// 門牌＋街名第一個字，例：「136-20 38th Ave」→「13620 38th」；「Apt 3B, 88 Main St」→「88 main」
function streetKey_(a) {
  const segs = String(a || "").toLowerCase().split(/[,，]/).map(x => x.trim()).filter(Boolean);
  const seg = segs.find(x => !/^(apt|unit|fl|floor|#|suite|ste|rm|room)\b/.test(x) && /\d/.test(x)) || "";
  const w = seg.replace(/(\d+)\s*-\s*(\d+)/, "$1$2").replace(/[^a-z0-9 ]/g, " ").split(" ").filter(Boolean);
  const i = w.findIndex(x => /^\d+[a-z]?$/.test(x));
  return i >= 0 && w[i + 1] && w[i + 1].length > 1 ? w[i] + " " + w[i + 1] : "";
}
const recAddrs_ = d => [d.contact && d.contact.address, ...["lamps", "ku", "dou"].reduce((a, c) => a.concat((d[c] || []).map(p => p.address)), [])].filter(Boolean);
const nmKey_ = x => String(x || "").replace(/\s+/g, "").toLowerCase();
const recNames_ = d => [d.contact && d.contact.name, ...["lamps", "ku", "dou"].reduce((a, c) => a.concat((d[c] || []).map(p => p.name)), [])].map(nmKey_).filter(Boolean);
function claimable_(old, names, keys) {
  if (!old || old.cancelled || realPhone_(old.contact && old.contact.phone)) return false;
  if (!recNames_(old).some(n => names.indexOf(n) >= 0)) return false;
  return recAddrs_(old).map(streetKey_).some(k => k && keys.indexOf(k) >= 0);
}
function claimFind_(name, address) {
  const nm = nmKey_(name), key = streetKey_(address);
  if (!nm || !key) return { ok: true, found: [] };
  const ck = "clm-" + key.replace(/\s/g, ""), cache = CacheService.getScriptCache(), fails = Number(cache.get(ck) || 0);
  if (fails >= MAX_FAILS * 2) return { ok: false, error: "locked" };   // 同一個門牌一直換名字試：先鎖一下
  const st = getSettings_();
  const SH = { "2027-spring-lidou": "春季禮斗", "2027-autumn-lidou": "秋季禮斗", "2027-zhongyuan": "母娘法會", "dimu-huanku": "地母法會", "tianshe-huanku": "天赦日", "kaitianmen-huanku": "開天門" };
  const title = d => { if (d.form === "lamp") return recYear_(d) + " 點燈"; const e = (st.events || []).find(x => x.id === d.eventId) || {};
    return (d.eventDate ? String(d.eventDate).slice(0, 4) + " " : "") + (String(e.short || "").trim() || SH[d.eventId] || e.name || d.formTitle || "法會"); };
  const hits = listRows_().filter(d => claimable_(d, [nm], [key])).slice(0, 5);
  if (!hits.length) { cache.put(ck, String(fails + 1), LOCK_MINUTES * 60); return { ok: true, found: [] }; }
  // 只給項目、年份、家人姓名、性別、生肖；不給生日、住址、金額、編號
  return { ok: true, found: hits.map(d => ({ ref: d.ref, title: title(d),
    people: ["lamps", "ku", "dou"].reduce((a, c) => a.concat((d[c] || []).map(p => ({ name: p.name, gender: p.gender || "", zodiac: p.zodiac || "" }))), []).slice(0, 20) })) };
}
function claimApply_(d, refs) {
  const names = recNames_(d), keys = recAddrs_(d).map(streetKey_).filter(Boolean);
  const mine = ["lamps", "ku", "dou"].reduce((a, c) => a.concat(d[c] || []), []);
  const hasZip = a => /\b\d{5}(-\d{4})?\b/.test(String(a || ""));
  refs.forEach(ref => {
    const f = findRow_(ref); if (!f || !claimable_(f.rec, names, keys)) return;
    const o = f.rec, did = [];
    o.contact = Object.assign({}, o.contact, { phone: d.contact.phone }); did.push("電話");
    if (!o.contact.email && d.contact.email) { o.contact.email = d.contact.email; did.push("Email"); }
    if (!hasZip(o.contact.address) && hasZip(d.contact.address) && streetKey_(o.contact.address) === streetKey_(d.contact.address)) { o.contact.address = d.contact.address; did.push("住址"); }
    ["lamps", "ku", "dou"].forEach(c => (o[c] || []).forEach(p => {
      const q = mine.find(x => nmKey_(x.name) === nmKey_(p.name)); if (!q) return;
      const y = q.birth && q.birth.lunar && Number(q.birth.lunar.year), z = y ? ZODIAC_[((y - 4) % 12 + 12) % 12] : q.zodiac;
      if (p.zodiac && z && p.zodiac !== z) return;   // 生肖不一樣，可能是同名的另一個人
      const got = [];
      if (!p.gender && q.gender) { p.gender = q.gender; got.push("性別"); }
      if (!(p.birth && p.birth.lunar) && q.birth && q.birth.lunar) { p.birth = q.birth; p.zodiac = z; got.push("生日"); }
      if (got.length) did.push(p.name + " " + got.join("、"));
    }));
    if (o.form === "lamp") applyAges_(o, recYear_(o));
    writeData_(f, o);
    addLog_(f, { action: "claim", by: "信眾", at: new Date().toISOString(), src: d.ref, items: did });
  });
}
// 報名時帶出之前的資料（像網路商店記住地址）：電話＋姓名都對才給。
// 給住址和之前報過的人（姓名、性別、生日、生肖），不給報名編號、金額、繳費。跨所有項目（點燈、還祿庫、禮斗、法會的蓮花燈）
// 同一支電話連續找不到會暫時鎖住（跟忘記報名編號分開算）
function profile_(phone, name) {
  const norm = x => String(x || "").replace(/\s+/g, "").toLowerCase();
  const key = "pfp-" + digits_(phone).slice(-10), cache = CacheService.getScriptCache();
  const fails = Number(cache.get(key) || 0);
  if (fails >= MAX_FAILS) return { ok: false, error: "locked" };
  if (digits_(phone).length < 7 || !norm(name)) return { ok: false, error: "not-found" };
  const names = d => [d.contact && d.contact.name, ...(d.lamps || []).map(p => p.name), ...(d.ku || []).map(p => p.name), ...(d.dou || []).map(p => p.name), ...(d.meals || []).map(m => m.name), ...(d.items || []).map(m => m.name), ...(d.chaodu || []).map(c => c.sponsor)];
  const hits = listRows_().filter(d => !d.cancelled && phoneMatch_(d.contact && d.contact.phone, phone) && names(d).some(n => n && norm(n) === norm(name)))
    .sort((a, b) => String(b.submittedAt).localeCompare(String(a.submittedAt)));   // 新的在前：同一個人以最近一次填的為準
  if (!hits.length) { cache.put(key, String(fails + 1), LOCK_MINUTES * 60); return { ok: false, error: "not-found" }; }
  if (fails) cache.remove(key);
  const seen = {}, people = [];
  hits.forEach(d => [...(d.lamps || []), ...(d.ku || []), ...(d.dou || [])].forEach(p => {
    const k = norm(p.name); if (!k) return;
    const o = seen[k] || (seen[k] = people[people.push({ name: String(p.name).trim(), gender: "", birth: null, zodiac: "", address: p.address || "" }) - 1]);
    if (!o.gender && p.gender) o.gender = p.gender;
    if (!o.birth && p.birth && p.birth.lunar && p.birth.lunar.year) o.birth = p.birth;
    if (!o.zodiac && p.zodiac) o.zodiac = p.zodiac;
  }));
  const address = (hits.find(d => d.contact && d.contact.address) || { contact: {} }).contact.address || "";
  // 還有幾份沒繳清：信眾報名時提醒來堂裡一併辦理，也可以點開那一份看、修改（跟「忘記報名編號」一樣，電話＋姓名對了才給編號）
  const st = getSettings_(), unpaid = hits.filter(d => !d.paid);
  const title = d => d.form === "lamp" ? (recYear_(d) + " 點燈") : (((st.events || []).find(e => e.id === d.eventId) || {}).name || d.formTitle || "法會") + (d.eventDate ? " " + d.eventDate : "");
  return { ok: true, address: address, people: people.slice(0, 30), unpaid: unpaid.length,
           unpaidList: unpaid.slice(0, 10).map(d => ({ ref: d.ref, title: title(d), due: r2_(d.balance != null ? d.balance : (d.totals && d.totals.all) || 0), canEdit: !(d.payments || []).length })) };
}
// 繳費前可以修改；修改後重新計算金額，原本的燈位盡量保留
// 信眾修改：比對修改前後，寫成幾行字給處理紀錄看（例：「王小明：光明燈 → 太歲燈」）
function editDiff_(a, b) {
  const out = [], j = x => (x || []).join("、") || "（無）";
  const ca = a.contact || {}, cb = b.contact || {};
  [["name", "姓名"], ["phone", "電話"], ["address", "住址"], ["email", "Email"]].forEach(([k, nm]) => {
    const x = String(ca[k] || "").trim(), y = String(cb[k] || "").trim();
    if (x !== y) out.push("聯絡人" + nm + "：" + (x || "（空白）") + " → " + (y || "（空白）"));
  });
  const what = (c, p) => c === "dou" ? p.dou : c === "lamps" && a.form === "lamp" ? p.lampTypes : null;
  const who = { lamps: a.form === "lamp" ? "" : "蓮花燈 ", dou: "", ku: "還祿庫 " };
  ["lamps", "dou", "ku"].forEach(c => {
    const A = a[c] || [], B = b[c] || [], used = {};
    B.forEach(q => {
      const p = A.find(x => x.pid && x.pid === q.pid) || A.find(x => !used[x.pid] && x.name === q.name);
      if (!p) { const w = what(c, q); out.push("新增 " + who[c] + q.name + (w ? "（" + j(w) + "）" : "")); return; }
      used[p.pid] = 1;
      const ch = [], wa = what(c, p), wb = what(c, q);
      if (p.name !== q.name) ch.push("姓名 " + p.name + " → " + q.name);
      if (wa && j(wa) !== j(wb)) ch.push(j(wa) + " → " + j(wb));
      if ((p.gender || "") !== (q.gender || "")) ch.push("性別 " + (p.gender || "—") + " → " + (q.gender || "—"));
      if (birthText_(p.birth) !== birthText_(q.birth)) ch.push("生日 " + (birthText_(p.birth) || "—") + " → " + (birthText_(q.birth) || "—"));
      if ((p.address || "") !== (q.address || "")) ch.push("住址 " + (p.address || "同聯絡人") + " → " + (q.address || "同聯絡人"));
      if (c === "ku" && p.bundles !== q.bundles) ch.push("捆數 " + (p.bundles == null ? "待擲杯" : p.bundles) + " → " + (q.bundles == null ? "待擲杯" : q.bundles));
      if (ch.length) out.push(who[c] + q.name + "：" + ch.join("；"));
    });
    A.forEach(p => { if (!used[p.pid] && !B.some(q => q.pid === p.pid)) out.push("刪除 " + who[c] + p.name); });
  });
  const cnt = (x, k) => JSON.stringify(x[k] || []);
  if (cnt(a, "chaodu") !== cnt(b, "chaodu")) out.push("超渡牌位：" + (a.chaodu || []).length + " → " + (b.chaodu || []).length + " 筆（內容有改）");
  if (cnt(a, "meals") !== cnt(b, "meals")) out.push("供齋有改");
  if (cnt(a, "items") !== cnt(b, "items")) out.push("品項有改");
  const ta = (a.totals || {}).all, tb = (b.totals || {}).all;
  if (ta != null && ta !== tb) out.push("金額 $" + ta + " → $" + tb);
  return out.slice(0, 30);
}
function update_(b) {
  const look = lookup_(b.ref, b.phone);
  if (!look.ok) return look;
  const f = findRow_(b.ref), old = f.rec;
  if (old.cancelled) return { ok: false, error: "cancelled" };
  if (old.paid || (old.payments || []).length) return { ok: false, error: "paid" };
  const d = b.data || {};
  if (!d.contact) return { ok: false, error: "bad-data" };
  delete d.claim;
  d.form = old.form; d.mods = old.mods || (old.form === "fahui" ? fahuiMods_(old.fahuiPrice) : undefined); d.kuPrice = old.kuPrice; d.lampPrice = old.lampPrice; d.fahuiPrice = old.fahuiPrice; d.douPrice = old.douPrice;
  cleanData_(d);
  // 不能改的欄位沿用原本的
  ["ref", "form", "eventId", "eventDate", "formTitle", "submittedAt", "clientId", "lang", "lampYear", "addTo", "kuPrice", "lampPrice", "fahuiPrice", "douPrice", "waive"].forEach(k => { d[k] = old[k]; });
  if (b.data.lang) d.lang = b.data.lang;
  d.updatedAt = new Date().toISOString();
  d.totals = calcTotals_(d);
  if (d.form === "lamp") { applyAges_(d, recYear_(d)); assignSeats_(d, usedSeats_(old.ref, recYear_(d)), old); }
  Object.assign(d, { paid: old.paid, paidAt: old.paidAt, paidBy: old.paidBy, payLog: old.payLog, cancelled: old.cancelled, payments: [], received: 0, due: r2_(d.totals.all - waiveAmt_(d)), balance: r2_(d.totals.all - waiveAmt_(d)) });
  writeData_(f, d);
  const changes = editDiff_(old, d);
  addLog_(f, { action: "edit", by: "信眾", at: d.updatedAt, amount: d.totals.all, changes: changes });
  d.payLog = f.rec.payLog;
  return { ok: true, record: publicRecord_(d) };
}

/* ================= 後台：收款、取消、分配燈位 ================= */
// 收款：現金或支票。支票要填支票戶名、號碼、金額；一張支票可以付好幾張報名表（輸入同一個號碼＋戶名）。
// 支票剩下的錢不夠付這一筆，其餘收現金（付款方式記「支票＋現金」）。寫在「付款方式」到「支票備註」七欄，也記進收款紀錄
const ckKey_ = (no, name) => String(no || "").trim() + "|" + String(name || "").replace(/\s+/g, "").toLowerCase();
// 找同一張支票（同號碼）用在哪些報名、哪幾次收款。except：「報名編號」或「報名編號#收款id」（修改收款時排除自己那一次）
function findChecks_(no, except) {
  no = String(no || "").trim(); if (!no) return [];
  const ex = String(except || ""), exRef = ex.split("#")[0], exPay = ex.indexOf("#") > 0 ? ex.split("#")[1] : null;
  const sh = sheet_(SHEET.reg), n = sh.getLastRow() - 1; if (n < 1) return [];
  const map = {};
  sh.getRange(2, 1, n, REG_HEAD.length).getValues().forEach(r => {
    if (r[C.cancelled - 1] === true) return;
    if (String(r[C.checkNo - 1]).trim() !== no && String(r[C.pays - 1] || "").indexOf(no) < 0) return;   // 先粗篩，省得每一列都解析
    const d = readRecord_(r);
    d.payments.forEach((p, i) => {
      if (!isCkPay_(p) || String(p.checkNo).trim() !== no) return;
      if (exRef && d.ref === exRef && (exPay == null || exPay === p.id)) return;
      const k = ckKey_(p.checkNo, p.checkName);
      const c = map[k] = map[k] || { no: p.checkNo, name: p.checkName, amount: 0, used: 0, refs: [], note: "", recs: [], codes: [] };
      c.used += Number(p.checkPart) || 0; c.amount = Math.max(c.amount, Number(p.checkAmt) || 0); c.refs.push({ ref: d.ref, part: Number(p.checkPart) || 0 });
      const note = p.note || (d.payments.filter(isCkPay_)[0] === p ? String(r[C.checkNote - 1] || "") : "");
      if (note) c.note = note;
      c.recs.push({ d: d, p: p });
      if (r[C.code - 1] !== "" && !c.codes.includes(pad4_(r[C.code - 1]))) c.codes.push(pad4_(r[C.code - 1]));
    });
  });
  return Object.keys(map).map(k => { const c = map[k]; if (!c.amount) c.amount = c.used; c.left = Math.round((c.amount - c.used) * 100) / 100; return c; });
}
// 這張支票是不是我今天自己收的（每一次都是我經手、第一次是今天）：義工只能用自己剛收的支票餘額
function checkIsMine_(me, c) {
  const recs = c.recs || []; if (!recs.length) return false;
  if (!recs.every(x => payMine_(me, x.p))) return false;
  const first = recs.map(x => x.p.at).filter(Boolean).sort()[0];
  return !!first && Utilities.formatDate(new Date(first), Session.getScriptTimeZone() || "America/New_York", "yyyyMMdd") === Utilities.formatDate(new Date(), Session.getScriptTimeZone() || "America/New_York", "yyyyMMdd");
}
const ckLoose_ = x => String(x || "").toLowerCase().replace(/[^a-z0-9\u4e00-\u9fff]/g, "");
function ckSimilar_(a, b) {
  a = ckLoose_(a); b = ckLoose_(b); if (!a || !b) return false; if (a === b || a.indexOf(b) >= 0 || b.indexOf(a) >= 0) return true;
  if (Math.abs(a.length - b.length) > 2) return false; const d = []; for (let j = 0; j <= b.length; j++) d[j] = j;
  for (let i = 1; i <= a.length; i++) { let prev = d[0]; d[0] = i; for (let j = 1; j <= b.length; j++) { const t = d[j]; d[j] = Math.min(d[j] + 1, d[j - 1] + 1, prev + (a[i - 1] === b[j - 1] ? 0 : 1)); prev = t; } }
  return d[b.length] <= 2;
}
const pad4_ = x => { const v = String(x == null ? "" : x).replace(/\D/g, ""); return v ? ("0000" + v).slice(-4) : ""; };
// 核對碼：信眾收執聯上的 4 位數。別人收的支票，義工輸入這張支票付過的任何一筆報名的核對碼就能用餘額。
// 打錯（換一組碼才算一次）CODE_TRIES 次就鎖住；錯誤記進「紀錄」（只記正在收款的報名編號，不記支票資料）
// 回傳 ok／none（沒輸入）／nocode（這張支票付的報名都沒有核對碼）／bad:剩幾次／locked
function codeTry_(me, c, code, target) {
  if (!(c.codes || []).length) return "nocode";
  const P = PropertiesService.getScriptProperties(), k = "ckfail-" + ckKey_(c.no, c.name);
  let st = {}; try { st = JSON.parse(P.getProperty(k) || "{}"); } catch (e) {}
  const n = st.n || 0;
  if (n >= CODE_TRIES) return "locked";
  code = String(code || "").replace(/\D/g, "");
  if (code.length !== 4) return "none";
  if (c.codes.includes(code)) { if (n) P.deleteProperty(k); return "ok"; }
  if (st.last !== code) { st.n = n + 1; st.last = code; P.setProperty(k, JSON.stringify(st)); audit_(me, "核對碼錯誤", target || "", "第 " + st.n + " 次"); }
  return (st.n || n) >= CODE_TRIES ? "locked" : "bad:" + (CODE_TRIES - (st.n || n));
}
// 收款畫面查支票：堂主、副堂主、財務看得到全部；義工、網站管理員只看得到自己今天收的支票。
// 別人收的支票：號碼＋戶名都對上，要輸入收執聯上的核對碼才給金額和餘額；戶名很像只提醒核對拼法
function checksFor_(me, no, name, exceptRef, code, ref) {
  const list = findChecks_(no, exceptRef);
  const strip = c => ({ no: c.no, name: c.name, amount: c.amount, left: c.left, note: c.note, refs: c.refs, mine: true });
  if (canMoney_(me)) return list.map(strip);
  const out = [];
  list.forEach(c => {
    if (checkIsMine_(me, c)) out.push(strip(c));
    else if (name && ckKey_(c.no, c.name) === ckKey_(no, name)) {
      const r = codeTry_(me, c, code, ref);
      if (r === "ok") out.push(Object.assign(strip(c), { byCode: true }));
      else out.push({ no: c.no, name: c.name, other: true, code: r.split(":")[0], tries: r.indexOf("bad:") === 0 ? Number(r.slice(4)) : null });
    }
    else if (name && ckSimilar_(c.name, name)) out.push({ similar: true });
  });
  return out;
}
/* ================= 收款（可以分次收） =================
   每一次收款一筆，存在「收款明細」欄（JSON）：{id, at, by, byId, cash, checkName, checkNo, checkAmt, checkPart, note, byCode}
   已收＝每一次的現金＋支票；收到的≥應繳才算「已繳清」。T～Z 欄是給人看的合計（第一張支票、現金和支票各付多少） */
const r2_ = x => Math.round((Number(x) || 0) * 100) / 100;
const payAmt_ = p => r2_((Number(p.cash) || 0) + (Number(p.checkPart) || 0));
const isCkPay_ = p => !!(p && p.checkNo);
const payDesc_ = p => isCkPay_(p) ? "支票 #" + p.checkNo + " " + p.checkName + " $" + p.checkPart + (Number(p.cash) > 0 ? "＋現金 $" + p.cash : "") : "現金 $" + p.cash;
const nextPayId_ = pays => String(pays.reduce((m, p) => Math.max(m, Number(p.id) || 0), 0) + 1);
// 交款用的「款」：第一次收款的現金沿用舊的 key（cash|編號），之後的加 #id；支票照支票算
const payCashKey_ = (ref, p) => "cash|" + ref + (p.id === "1" ? "" : "#" + p.id);
function payHead_(sh) {
  if (sh.getRange(1, C.recv).getValue() !== REG_HEAD[C.recv - 1]) sh.getRange(1, C.pays, 1, 2).setValues([REG_HEAD.slice(C.pays - 1, C.recv)]).setFontWeight("bold");
  if (sh.getRange(1, C.checkNote).getValue() !== REG_HEAD[C.checkNote - 1] || sh.getRange(1, C.checkName).getValue() !== REG_HEAD[C.checkName - 1])   // 舊的試算表：補上（或改）付款欄位的標題
    sh.getRange(1, C.method, 1, 7).setValues([REG_HEAD.slice(C.method - 1, C.method + 6)]).setFontWeight("bold");
}
// 寫回收款明細，順便更新已繳清、收款時間、經手人（最後一次）、付款方式等合計欄
function writePays_(f, pays) {
  const due = Number(f.rec.totals ? f.rec.totals.all : f.sh.getRange(f.row, C.total).getValue()) || 0, net = r2_(due - waiveAmt_(f.rec));
  pays = pays.map(p => { const o = Object.assign({}, p); delete o.amount; return o; });
  const recv = r2_(pays.reduce((a, p) => a + payAmt_(p), 0)), full = (pays.length > 0 || waiveAmt_(f.rec) > 0) && recv >= net;
  const last = pays[pays.length - 1] || {}, ck = pays.filter(isCkPay_), c0 = ck[0] || {};
  const cash = r2_(pays.reduce((a, p) => a + (Number(p.cash) || 0), 0)), ckp = r2_(ck.reduce((a, p) => a + (Number(p.checkPart) || 0), 0));
  payHead_(f.sh);
  f.sh.getRange(f.row, C.total).setValue(due);
  f.sh.getRange(f.row, C.paid, 1, 3).setValues([[full, full && last.at ? new Date(last.at) : "", full ? last.by || "" : ""]]);
  f.sh.getRange(f.row, C.checkNo).setNumberFormat("@");
  f.sh.getRange(f.row, C.method, 1, 6).setValues([[!pays.length ? "" : ck.length ? (cash > 0 ? "支票＋現金" : "支票") : "現金", c0.checkName || "", c0.checkNo || "", c0.checkAmt || "", ck.length ? ckp : "", pays.length ? cash : ""]]);
  f.sh.getRange(f.row, C.pays, 1, 2).setValues([[JSON.stringify(pays), recv]]);
}
const recordAt_ = (me, f) => viewFor_(me, readRecord_(f.sh.getRange(f.row, 1, 1, REG_HEAD.length).getValues()[0]));
// 這一次收款的錢是不是已經送出交款（或更後面）：義工不能再改
function payLocked_(d, p) {
  try {
    const keys = [payCashKey_(d.ref, p)]; if (isCkPay_(p)) keys.push("check|" + ckKey_(p.checkNo, p.checkName));
    return hoItems_().some(it => keys.includes(it.key) && it.state !== "held");
  } catch (e) { return false; }
}
// 支票：照收款畫面填的資料算出這次用支票付多少、現金付多少。amount＝這次總共收多少；except＝修改收款時排除自己
function ckApply_(me, d, pay, amount, except) {
  const name0 = String(pay.checkName || "").trim().slice(0, 60), no = String(pay.checkNo || "").trim().slice(0, 30);
  if (!name0 || !no) return { ok: false, error: "check" };
  const same = findChecks_(no, except).find(c => ckKey_(c.no, c.name) === ckKey_(no, name0));
  let byCode = false;
  // 別人收的舊支票餘額：要輸入收執聯上的核對碼，或請堂主、副堂主、財務處理
  if (same && !canMoney_(me) && !checkIsMine_(me, same)) {
    const r = codeTry_(me, same, pay.code, d.ref);
    if (r !== "ok") return { ok: false, error: r === "locked" ? "code-locked" : r.indexOf("bad") === 0 ? "code-bad" : "check-finance" };
    byCode = true;
  }
  const name = same ? same.name : name0, ckAmt = same ? same.amount : r2_(pay.checkAmount);
  if (!same && !(ckAmt > 0)) return { ok: false, error: "check-amount" };
  const left = same ? same.left : ckAmt;
  if (!(left > 0)) return { ok: false, error: "check-used" };
  // 使用金額：這次從支票扣多少（不能超過支票剩下的錢、也不能超過這次收的錢）；沒給就盡量用支票付
  const want = r2_(pay.checkPart), part = want > 0 ? Math.min(want, left, amount) : Math.min(left, amount);
  return { ok: true, p: { checkName: name, checkNo: no, checkAmt: ckAmt, checkPart: r2_(part), cash: r2_(amount - part), byCode: byCode }, note: same ? same.note : "" };
}
// 支票多出來的錢的用途（收款時勾「不會再用這張支票」才會給）：寫到這張支票的每一筆
function ckExtraNote_(me, f, p, oldNote, extra) {
  extra = String(extra || "").trim().slice(0, 100);
  if (!extra || extra === oldNote) return;
  setCheckNote_(me, p.checkNo, p.checkName, extra, true);
  audit_(me, "支票註記", "#" + p.checkNo + " " + p.checkName, oldNote ? oldNote + " → " + extra : extra);
}
// 收款：這次收多少（沒給就收剩下的全部），現金或支票
function addPay_(me, ref, pay) {
  pay = pay || {};
  const f = findRow_(ref);
  if (!f) return { ok: false, error: "not-found" };
  const d = f.rec;
  if (d.cancelled) return { ok: false, error: "cancelled" };
  if (!(d.balance > 0)) return { ok: false, error: "paid" };
  const amount = pay.amount == null || pay.amount === "" ? d.balance : r2_(pay.amount);
  if (!(amount > 0)) return { ok: false, error: "amount" };
  if (amount > d.balance) return { ok: false, error: "over" };
  const now = new Date().toISOString();
  const p = { id: nextPayId_(d.payments), at: now, by: me.name, byId: me.id, cash: amount, checkName: "", checkNo: "", checkAmt: "", checkPart: 0 };
  let ckNote = "";
  if (pay.method === "check") { const r = ckApply_(me, d, pay, amount, null); if (!r.ok) return r; Object.assign(p, r.p); ckNote = r.note; if (ckNote) p.note = ckNote; }
  if (!p.byCode) delete p.byCode;
  const pays = d.payments.concat([p]);
  writePays_(f, pays);
  const full = r2_(d.received + amount) >= d.due;
  const entry = { action: "paid", by: me.name, byId: me.id, at: now, amount: amount, payId: p.id, full: full, method: !isCkPay_(p) ? "cash" : p.cash > 0 ? "mix" : "check" };
  if (isCkPay_(p)) { entry.checkName = p.checkName; entry.checkNo = p.checkNo; entry.checkAmt = p.checkAmt; entry.checkPart = p.checkPart; entry.cashPart = p.cash; }
  if (p.byCode) entry.byCode = true;   // 憑信眾的核對碼用別人收的支票餘額
  addLog_(f, entry);
  if (isCkPay_(p)) ckExtraNote_(me, f, p, ckNote, pay.checkNote);
  return { ok: true, record: recordAt_(me, f) };
}
// 修改收款：改付款方式／支票資料。金額、收款時間、經手人不變
function editPay_(me, ref, pay) {
  pay = pay || {};
  const f = findRow_(ref);
  if (!f) return { ok: false, error: "not-found" };
  const d = f.rec, i = pay.payId ? d.payments.findIndex(x => x.id === String(pay.payId)) : d.payments.length - 1, old = d.payments[i];
  if (!old || d.cancelled) return { ok: false, error: "unpaid" };
  if (!canMoney_(me) && !payMine_(me, old)) return { ok: false, error: "not-mine" };
  if (!canMoney_(me) && payLocked_(d, old)) return { ok: false, error: "handed" };   // 已送出交款的款，義工不能再改
  const amount = old.amount, p = Object.assign({}, old, { cash: amount, checkName: "", checkNo: "", checkAmt: "", checkPart: 0 });
  delete p.note; delete p.byCode; delete p.amount;
  let ckNote = "";
  if (pay.method === "check") { const r = ckApply_(me, d, pay, amount, d.ref + "#" + old.id); if (!r.ok) return r; Object.assign(p, r.p); ckNote = r.note; if (ckNote) p.note = ckNote; if (!p.byCode) delete p.byCode; }
  const pays = d.payments.slice(); pays[i] = p;
  writePays_(f, pays);
  addLog_(f, { action: "editpay", by: me.name, byId: me.id, at: new Date().toISOString(), amount: amount, payId: p.id, from: payDesc_(old), to: payDesc_(p) });
  if (isCkPay_(p)) ckExtraNote_(me, f, p, ckNote, pay.checkNote);
  return { ok: true, record: recordAt_(me, f) };
}
// 撤銷一次收款（改回未收）：自己收的、還沒交款的才行；管錢的人都可以
function removePay_(me, ref, payId) {
  const f = findRow_(ref);
  if (!f) return { ok: false, error: "not-found" };
  const d = f.rec, i = payId ? d.payments.findIndex(x => x.id === String(payId)) : d.payments.length - 1, p = d.payments[i];
  if (!p) return { ok: false, error: "unpaid" };
  if (!canMoney_(me) && !payMine_(me, p)) return { ok: false, error: "not-mine" };   // 別人收的款，要堂主或財務才能改回
  if (!canMoney_(me) && payLocked_(d, p)) return { ok: false, error: "handed" };
  const pays = d.payments.slice(); pays.splice(i, 1);
  writePays_(f, pays);
  addLog_(f, { action: "unpaid", by: me.name, byId: me.id, at: new Date().toISOString(), amount: p.amount, payId: p.id, from: payDesc_(p) });
  return { ok: true, record: recordAt_(me, f) };
}
// 支票多出來的錢：在支票明細註記用途（寫到這張支票付過的每一筆）
// quiet：收款時順便註記（紀錄由呼叫的人寫）
function setCheckNote_(me, no, name, note, quiet) {
  no = String(no || "").trim(); note = String(note || "").trim().slice(0, 100);
  const sh = sheet_(SHEET.reg), n = sh.getLastRow() - 1; if (n < 1 || !no) return { ok: false, error: "not-found" };
  const rows = sh.getRange(2, 1, n, REG_HEAD.length).getValues(); let hit = 0, old = "";
  rows.forEach((r, i) => {
    const d = readRecord_(r); let touched = false;
    d.payments.forEach((p, j) => {
      if (!isCkPay_(p) || String(p.checkNo).trim() !== no || ckKey_(no, p.checkName) !== ckKey_(no, name)) return;
      old = old || p.note || (d.payments.filter(isCkPay_)[0] === p ? String(r[C.checkNote - 1] || "") : "");
      p.note = note; touched = true; hit++;
      if (d.payments.filter(isCkPay_)[0] === p) sh.getRange(i + 2, C.checkNote).setValue(note);
    });
    if (touched) { payHead_(sh); sh.getRange(i + 2, C.pays).setValue(JSON.stringify(d.payments.map(p => { const o = Object.assign({}, p); delete o.amount; if (!o.note) delete o.note; return o; }))); }
  });
  if (!hit) return { ok: false, error: "not-found" };
  if (!quiet && old !== note) audit_(me, "支票註記", "#" + no + " " + name, !note ? "刪除「" + old + "」" : old ? old + " → " + note : note);
  return { ok: true };
}
// 發點燈卡：只有已繳清的點燈報名可以標記；紀錄在處理紀錄裡
// 修改聯絡人（姓名、電話、住址）：已繳費的也可以改；金額、燈位都不動。改了什麼、原本是什麼都記在紀錄裡
// 後台：管錢的人（管理員、堂主、副堂主、財務）；信眾：用報名編號＋電話（updateContact_）
function setContact_(f, c, by, byId, noPhoneOK) {
  c = c || {};
  const cut = (v, n) => String(v == null ? "" : v).replace(/\s+/g, " ").trim().slice(0, n);
  const nc = { name: cut(c.name, 60), phone: cut(c.phone, 30), address: cut(c.address, 200) };
  // 後台：原本就沒有電話的（手抄補登，或填了 0000000000），電話可以空著；原本有電話的不能清掉
  const blankOK = noPhoneOK && !realPhone_(f.rec.contact && f.rec.contact.phone);
  if (blankOK && !realPhone_(nc.phone)) nc.phone = "";
  if (!nc.name || (!blankOK && !realPhone_(nc.phone)) || !nc.address) return { ok: false, error: nc.name && nc.address ? "phone" : "bad-data" };
  const d = f.rec, old = d.contact || {}, from = {};
  Object.keys(nc).forEach(k => { if ((old[k] || "") !== nc[k]) from[k] = old[k] || ""; });
  if (!Object.keys(from).length) return { ok: true, record: d };
  d.contact = Object.assign({}, old, nc);
  writeData_(f, d);
  const e = { action: "contact", by: by, at: new Date().toISOString(), fields: Object.keys(from), from: from };
  if (byId) e.byId = byId;
  addLog_(f, e);
  d.payLog = f.rec.payLog;
  return { ok: true, record: d };
}
function editContact_(me, ref, c) {
  if (!canMoney_(me)) return { ok: false, error: "auth" };
  const f = findRow_(ref);
  if (!f) return { ok: false, error: "not-found" };
  return setContact_(f, c, me.name, me.id, true);
}
// 後台修改名單裡的一位：姓名、性別、生日、住址（管理員、堂主；收過錢也可以改）
// 這幾樣不影響金額，燈種、燈數、人數不能在這裡改。燈號不變。改了什麼記在紀錄裡
const canEditPerson_ = u => ["admin", "owner"].includes(u.role);
function birthOK_(b) {
  if (!b || !b.lunar) return null;
  const n = (v, lo, hi) => { const x = Math.floor(Number(v)); return x >= lo && x <= hi ? x : null; };
  const L = b.lunar, S = b.solar || {};
  const out = { lunar: { year: n(L.year, 1900, 2100), month: n(L.month, 1, 12), leap: !!L.leap, day: n(L.day, 1, 30), hour: "子丑寅卯辰巳午未申酉戌亥".indexOf(L.hour) >= 0 && String(L.hour).length === 1 ? L.hour : "" },
                solar: S.year ? { year: n(S.year, 1900, 2101), month: n(S.month, 1, 12), day: n(S.day, 1, 31), time: /^\d{2}:\d{2}$/.test(S.time || "") ? S.time : "" } : null,
                entered: b.entered === "lunar" ? "lunar" : "solar" };
  if (!out.lunar.year || !out.lunar.month || !out.lunar.day) return null;
  if (out.solar && (!out.solar.year || !out.solar.month || !out.solar.day)) out.solar = null;
  return out;
}
const birthText_ = b => b && b.lunar ? "農曆 " + b.lunar.year + "/" + (b.lunar.leap ? "閏" : "") + b.lunar.month + "/" + b.lunar.day + (b.lunar.hour ? " " + b.lunar.hour + "時" : "") : "";
function editPerson_(me, ref, coll, pid, x) {
  if (!canEditPerson_(me)) return { ok: false, error: "auth" };
  if (["lamps", "ku", "dou"].indexOf(coll) < 0 || !x) return { ok: false, error: "bad-data" };
  const f = findRow_(ref);
  if (!f) return { ok: false, error: "not-found" };
  const d = f.rec;
  if (d.cancelled) return { ok: false, error: "cancelled" };
  const p = (d[coll] || []).find(y => y.pid === String(pid || ""));
  if (!p) return { ok: false, error: "not-found" };
  const name = String(x.name || "").replace(/\s+/g, " ").trim().slice(0, 60);
  const gender = x.gender === "男" || x.gender === "女" ? x.gender : "";
  const address = String(x.address || "").replace(/\s+/g, " ").trim().slice(0, 200);
  const birth = x.birth === undefined ? p.birth : birthOK_(x.birth);
  if (!name) return { ok: false, error: "bad-data" };
  if (coll !== "ku" && (!gender || !birth)) return { ok: false, error: "bad-data" };   // 點燈、禮斗：性別、生日必填（還祿庫可以只有生肖）
  const before = { name: p.name || "", gender: p.gender || "", birth: birthText_(p.birth), address: p.address || "" };
  const after = { name: name, gender: gender, birth: birthText_(birth), address: address };
  const fields = Object.keys(after).filter(k => before[k] !== after[k]);
  if (!fields.length) return { ok: true, record: viewFor_(me, d) };
  p.name = name; p.gender = gender;
  if (address) p.address = address; else delete p.address;
  if (birth) {
    p.birth = birth;
    const y = Number(birth.lunar.year); p.zodiac = ZODIAC_[((y - 4) % 12 + 12) % 12];
  } else if (coll === "ku") p.birth = null;
  if (d.form === "lamp") applyAges_(d, recYear_(d));
  else if (coll === "lamps") { const y = birth && Number(birth.lunar.year); p.age_xu = y ? Number(String(d.submittedAt || new Date().toISOString()).slice(0, 4)) - y + 1 : null; }
  writeData_(f, d);
  const from = {}, to = {}; fields.forEach(k => { from[k] = before[k]; to[k] = after[k]; });
  addLog_(f, { action: "person", by: me.name, byId: me.id, at: new Date().toISOString(), name: before.name, fields: fields, from: from, to: to });
  return { ok: true, record: viewFor_(me, readRecord_(f.sh.getRange(f.row, 1, 1, REG_HEAD.length).getValues()[0])) };
}
function updateContact_(b) {
  const look = lookup_(b.ref, b.phone);
  if (!look.ok) return look;
  const f = findRow_(b.ref);
  if (f.rec.cancelled) return { ok: false, error: "cancelled" };
  const r = setContact_(f, b.contact, "信眾");
  return r.ok ? { ok: true, record: publicRecord_(r.record) } : r;
}
// 減免：amount＝減免多少（0＝取消減免），reason＝原因（必填）。原價不動，應繳＝原價－減免；收到的錢夠了就算繳清
function setWaive_(me, ref, amount, reason) {
  if (!canWaive_(me)) return { ok: false, error: "auth" };
  const f = findRow_(ref);
  if (!f) return { ok: false, error: "not-found" };
  const d = f.rec;
  if (d.cancelled) return { ok: false, error: "cancelled" };
  amount = r2_(amount); reason = String(reason || "").replace(/\s+/g, " ").trim().slice(0, 100);
  const total = Number(d.totals && d.totals.all) || 0, old = waiveAmt_(d), oldReason = d.waive ? d.waive.reason || "" : "";
  if (!(amount >= 0)) return { ok: false, error: "amount" };
  if (amount > 0 && !reason) return { ok: false, error: "reason" };
  if (amount > r2_(total - d.received)) return { ok: false, error: "over" };   // 不能減免到比已經收的還少
  if (amount === old && (amount === 0 || reason === oldReason)) return { ok: true, record: recordAt_(me, f) };
  const now = new Date().toISOString();
  if (amount > 0) d.waive = { amount: amount, reason: reason, by: me.name, byId: me.id, at: now }; else delete d.waive;
  writeData_(f, d);
  f.rec.waive = d.waive;
  writePays_(f, d.payments || []);
  addLog_(f, { action: "waive", by: me.name, byId: me.id, at: now, amount: amount, from: old, reason: amount > 0 ? reason : oldReason });
  return { ok: true, record: recordAt_(me, f) };
}
function setCard_(me, ref, given) {
  const f = findRow_(ref);
  if (!f) return { ok: false, error: "not-found" };
  if (given && (f.rec.cancelled || !f.rec.paid || f.rec.form !== "lamp")) return { ok: false, error: "unpaid" };
  const at = new Date().toISOString();
  addLog_(f, { action: given ? "card" : "uncard", by: me.name, byId: me.id, at: at });
  return { ok: true, record: { cardAt: given ? at : null, cardBy: given ? me.name : null, payLog: f.rec.payLog } };
}
// 取消報名會把燈位放出來；恢復時重新分配（原位還空著就用原位）
function setCancelled_(me, ref, cancelled) {
  const f = findRow_(ref);
  if (!f) return { ok: false, error: "not-found" };
  if (cancelled && (f.rec.paid || f.rec.payments.length)) return { ok: false, error: "paid" };
  const d = f.rec;
  if (!cancelled && d.form === "lamp") { assignSeats_(d, usedSeats_(d.ref, recYear_(d)), d); writeData_(f, d); }
  f.sh.getRange(f.row, C.cancelled).setValue(cancelled);
  d.cancelled = cancelled;
  addLog_(f, { action: cancelled ? "cancel" : "restore", by: me.name, byId: me.id, at: new Date().toISOString() });
  return { ok: true, record: d };
}
// 候補的燈：有空位時補上燈位（已經有燈位的不變）
function assignWaitlist_(me, ref) {
  const f = findRow_(ref);
  if (!f) return { ok: false, error: "not-found" };
  const d = f.rec;
  if (d.cancelled) return { ok: false, error: "cancelled" };
  assignSeats_(d, usedSeats_(d.ref, recYear_(d)), d);
  writeData_(f, d);
  addLog_(f, { action: "seat", by: me.name, byId: me.id, at: new Date().toISOString() });
  return { ok: true, record: d };
}

/* ================= 設定 ================= */
function getSettings_() {
  try { let v = MEMO_.settings != null ? MEMO_.settings : cacheGet_("settings");
    if (v == null) { v = String(sheet_(SHEET.settings).getRange("A1").getValue() || ""); cachePut_("settings", v); }
    MEMO_.settings = v;
    if (v) { const s = JSON.parse(v); if (s && s.events) { s.lamp = s.lamp || { status: "open" }; if (!s.lamp.year) s.lamp.year = DEFAULT_LAMP_YEAR;
    return applyBuiltins_(s); } } } catch (e) {}
  return applyBuiltins_(JSON.parse(JSON.stringify(DEFAULT_SETTINGS)));
}
// 說明頁網址：只收 https 開頭、沒有空白或引號的網址
function infoUrl_(v) { const u = String(v || "").trim(); return /^https:\/\/[^\s"'<>]+$/.test(u) && u.length <= 300 ? u : ""; }
function saveSettings_(s, me) {
  if (!s || !s.lamp || !Array.isArray(s.events)) return { ok: false, error: "bad-data" };
  delete s.backendVersion; delete s.seatsLeft;   // 這兩個是讀的時候才加的，不存
  const old = getSettings_();
  const y = Number(s.lamp.year);
  if (!(y >= 2020 && y <= 2100)) return { ok: false, error: "year" };
  s.lamp.year = y;
  cleanWindow_(s.lamp, s.lamp);
  s.lamp.prices = lampPriceOf_(s);
  if (infoUrl_(s.lamp.info)) s.lamp.info = infoUrl_(s.lamp.info); else delete s.lamp.info;   // 官網說明頁網址
  // 每年建議點太歲燈的生肖（後台勾選；沒設定就用預設規則）：只留合法的生肖
  if (s.lamp.taisui && typeof s.lamp.taisui === "object") {
    const Z = "鼠牛虎兔龍蛇馬羊猴雞狗豬", t = {};
    Object.keys(s.lamp.taisui).forEach(k => { const v = s.lamp.taisui[k]; if (/^\d{4}$/.test(k) && Array.isArray(v)) t[k] = v.filter(z => Z.indexOf(z) >= 0 && String(z).length === 1); });
    s.lamp.taisui = t;
  } else delete s.lamp.taisui;
  // 交款職責（副堂主、財務能不能確認收款、自己收的款要不要交）：只有堂主和管理員能改
  if (me && (me.role === "owner" || me.role === "admin") && s.handover && typeof s.handover === "object") {
    const h = {}; HO_KEYS.forEach(k => h[k] = s.handover[k] === true); s.handover = h;
  } else if (old.handover) s.handover = old.handover; else delete s.handover;
  // 場次：法會或還祿庫；還祿庫各自的價格（每捆、每位蓮花燈）
  s.events = s.events.filter(e => e && e.id && e.name).map(e => {
    const o = { id: String(e.id).slice(0, 60), name: String(e.name).slice(0, 120), date: String(e.date || "").slice(0, 120), status: ["open", "paused", "hidden"].includes(e.status) ? e.status : "hidden" };
    // 開始、結束日期（YYYY-MM-DD）：報名頁照日期排序、自動寫出國曆和農曆日期
    const ymd = v => /^\d{4}-\d{2}-\d{2}$/.test(String(v || "")) ? String(v) : "";
    if (ymd(e.start)) { o.start = ymd(e.start); if (ymd(e.end) && ymd(e.end) > o.start) o.end = ymd(e.end); }
    cleanWindow_(o, e);
    // 法會時間（HH:mm，紐約時間）：當天線上報名到結束時間為止
    if (o.start) { if (hm_(e.timeFrom)) o.timeFrom = hm_(e.timeFrom); if (hm_(e.timeTo) && (!o.timeFrom || hm_(e.timeTo) > o.timeFrom || o.end)) o.timeTo = hm_(e.timeTo); if (hm_(e.checkIn)) o.checkIn = hm_(e.checkIn); }   // checkIn：最晚報到時間（例：12:00），當天線上報名到這時候截止
    if (evKind_(e) === "huanku") { o.kind = "huanku"; o.price = kuPriceOf_(e); } else if (evKind_(e) === "lidou") { o.kind = "lidou"; o.price = douPriceOf_(e); } else o.price = fahuiPriceOf_(e);
    if (e.note) o.note = String(e.note).slice(0, 300);
    { const md = cleanMods_(e.mods); if (md) o.mods = md; }   // 報名內容（模組）
    { const L = String(e.letter || "").trim().toUpperCase(); if (/^[A-Z]$/.test(L) && !BUILTIN_EVENTS.some(b => b.id === o.id) && (RESERVED_LETTERS.indexOf(L) < 0 || L === "Y")) o.letter = L; }   // 自己新增的項目的編號字母（Y 留給天公生）
    if (String(e.short || "").trim()) o.short = String(e.short).trim().slice(0, 8);   // 簡稱（後台分頁、報表用）
    if (infoUrl_(e.info)) o.info = infoUrl_(e.info);   // 官網說明頁網址（報名頁顯示「了解更多」）
    if (BUILTIN_EVENTS.some(b => b.id === o.id)) o.builtin = true;   // 注意事項（例：請帶一件淺色衣服）
    return o; });
  // 已經有人報名的項目不能刪：沒送來的就照原本的留著
  { const used = {}, sh = sheet_(SHEET.reg), n = sh.getLastRow();
    if (n > 1) sh.getRange(2, C.json, n - 1, 1).getValues().forEach(r => { try { const id = JSON.parse(r[0]).eventId; if (id) used[id] = 1; } catch (e) {} });
    (old.events || []).forEach(e => { if (used[e.id] && !s.events.some(x => x.id === e.id)) s.events.push(e); }); }
  applyBuiltins_(s);
  delete s.seatsLeft;
  s.updatedAt = new Date().toISOString();
  sheet_(SHEET.settings).getRange("A1").setValue(JSON.stringify(s)); cacheDrop_("settings");
  if (s.handover) clearRecvLost_(me);
  if (me) { const d = settingsDiff_(old, s); if (d) audit_(me, "修改報名設定", "", d); }
  return { ok: true };
}

// 設定改了什麼（寫進紀錄用）
function settingsDiff_(a, b) {
  const ST = { open: "開放報名", paused: "暫停", hidden: "不顯示" }, out = [];
  const al = a.lamp || {}, bl = b.lamp || {};
  if (al.status !== bl.status) out.push("點燈報名：" + (ST[al.status] || al.status || "—") + " → " + (ST[bl.status] || bl.status));
  const win = x => x.openFrom || x.openTo ? (x.openFrom || "") + "～" + (x.openTo || "") : "（不限）";
  if (win(al) !== win(bl)) out.push("點燈開放期間：" + win(bl));
  if ((al.info || "") !== (bl.info || "")) out.push("點燈說明網址：" + (bl.info || "（空白）"));
  const lpa = JSON.stringify(lampPriceOf_(a)), lpb = JSON.stringify(lampPriceOf_(b));
  if (lpa !== lpb) out.push("點燈價格：" + Object.entries(lampPriceOf_(b)).map(([k, v]) => k + " $" + v).join("、"));
  if (Number(al.year) !== Number(bl.year)) out.push("點燈年度：" + (al.year || "—") + " → " + bl.year);
  const at = JSON.stringify((al.taisui || {})[bl.year] || null), bt = JSON.stringify((bl.taisui || {})[bl.year] || null);
  if (at !== bt) out.push(bl.year + " 太歲生肖：" + (((bl.taisui || {})[bl.year]) ? bl.taisui[bl.year].join("") : "恢復預設"));
  const ae = {}; (a.events || []).forEach(e => ae[e.id] = e);
  (b.events || []).forEach(e => { const o = ae[e.id];
    const kz = FORM_ZH[evKind_(e)];
    if (!o) out.push("新增" + kz + "「" + e.name + "」（" + (ST[e.status] || e.status) + "）");
    else { if (o.name !== e.name) out.push("法會改名：" + o.name + " → " + e.name);
           if (o.status !== e.status) out.push("「" + e.name + "」：" + (ST[o.status] || o.status) + " → " + (ST[e.status] || e.status));
           if ((o.date || "") !== (e.date || "")) out.push("「" + e.name + "」日期說明：" + (e.date || "（空白）"));
           if (win(o) !== win(e)) out.push("「" + e.name + "」開放期間：" + win(e));
           if ((o.start || "") + (o.end || "") !== (e.start || "") + (e.end || "")) out.push("「" + e.name + "」日期：" + (e.start ? e.start + (e.end ? "～" + e.end : "") : "（空白）"));
           if (evKind_(e) === "huanku" && JSON.stringify(kuPriceOf_(o)) !== JSON.stringify(kuPriceOf_(e))) { const P = kuPriceOf_(e); out.push("「" + e.name + "」價格：" + (P.mode === "fixed" ? "每位 $" + P.each : "每捆 $" + P.bundle + "、蓮花燈 $" + P.lotus)); }
           if (evKind_(e) === "lidou" && JSON.stringify(douPriceOf_(o)) !== JSON.stringify(douPriceOf_(e))) out.push("「" + e.name + "」斗和價格：" + douPriceOf_(e).dou.map(x => x.name + " $" + x.price).join("、"));
           if (evKind_(e) === "fahui" && JSON.stringify(fahuiPriceOf_(o)) !== JSON.stringify(fahuiPriceOf_(e))) out.push("「" + e.name + "」價格：超渡牌位 $" + fahuiPriceOf_(e).chaodu + "、蓮花福慧燈 $" + fahuiPriceOf_(e).lotus);
           if ((o.info || "") !== (e.info || "")) out.push("「" + e.name + "」說明網址：" + (e.info || "（空白）"));
           if ((o.note || "") !== (e.note || "")) out.push("「" + e.name + "」注意事項：" + (e.note || "（空白）")); }
    delete ae[e.id]; });
  Object.keys(ae).forEach(id => out.push("移除" + FORM_ZH[evKind_(ae[id])] + "「" + ae[id].name + "」"));
  const HL = { deputyConfirm: "副堂主可以點收", deputyHand: "副堂主收的款要交", financeConfirm: "財務可以點收", financeHand: "財務收的款要交" };
  const ah = hoPolicyOf_(a), bh = hoPolicyOf_(b);
  Object.keys(HL).forEach(k => { if (ah[k] !== bh[k]) out.push(HL[k] + "：" + (bh[k] ? "是" : "否")); });
  return out.join("；");
}

/* ================= 帳號 ================= */
function readUsers_() {
  let vals = MEMO_.users || cacheGet_("users");
  if (!vals) { const sh = sheet_(SHEET.users), n = sh.getLastRow() - 1; vals = n < 1 ? [] : sh.getRange(2, 1, n, USER_HEAD.length).getValues(); cachePut_("users", vals); }
  MEMO_.users = vals;
  return vals.map((r, i) => ({
    row: i + 2, id: String(r[0]), name: String(r[1]), role: ROLES.includes(String(r[2])) ? String(r[2]) : "volunteer",
    pin: String(r[3]), active: r[4] === true, mustChange: r[5] === true, email: String(r[6] || "").trim(), recv: String(r[7] || ""),
  }));
}
// 點收碼跟著權限：沒有點收權限（身分改了、交款職責取消勾選、帳號停用）的人，點收碼直接清掉；權限再勾回來時要重新設定
function clearRecvLost_(me) {
  readUsers_().forEach(u => {
    if (u.recv && !hoCanConfirm_(u)) { u.recv = ""; writeUser_(u); audit_(me || { id: "", name: "系統" }, "清除點收碼", u.name, "沒有點收權限了"); }
  });
}
function writeUser_(u) {
  const vals = [[u.id, u.name, u.role, u.pin, !!u.active, !!u.mustChange, u.email || "", u.recv || ""]];
  const sh = sheet_(SHEET.users);
  if (sh.getRange(1, 7).getValue() !== "Email") sh.getRange(1, 7).setValue("Email").setFontWeight("bold");   // 舊試算表補上 Email 欄標題
  if (sh.getRange(1, 8).getValue() !== USER_HEAD[7]) sh.getRange(1, 8).setValue(USER_HEAD[7]).setFontWeight("bold");
  if (u.row) sh.getRange(u.row, 1, 1, USER_HEAD.length).setValues(vals); else sh.appendRow(vals[0]);
  cacheDrop_("users");
}
const pub_ = u => ({ id: u.id, name: u.name, role: u.role, active: u.active, mustChange: u.mustChange });   // 登入名單公開，不含 Email
const emailOK_ = e => e === "" || (e.length <= 120 && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e));

// 跟後台網頁用同一種加密方式：SHA-256("tsuhui:" + PIN)
// 點收碼：跟 PIN 分開加密（同一組數字算出來也不一樣）
const hashRecv_ = code => hashPin_("recv:" + String(code));
function hashPin_(pin) {
  const b = Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, "tsuhui:" + String(pin), Utilities.Charset.UTF_8);
  return b.map(x => ((x + 256) % 256).toString(16).padStart(2, "0")).join("");
}

// 登入檢查；連續打錯太多次會暫時鎖住這個帳號
function isLocked_(uid) { return Number(CacheService.getScriptCache().get("fail-" + uid) || 0) >= MAX_FAILS; }
function checkLogin_(uid, pin) {
  if (!uid || !pin) return null;
  const cache = CacheService.getScriptCache(), key = "fail-" + uid;
  const fails = Number(cache.get(key) || 0);
  if (fails >= MAX_FAILS) return null;
  const u = readUsers_().find(x => x.id === String(uid) && x.active);
  if (u && u.pin === hashPin_(pin)) { if (fails) cache.remove(key); return u; }
  cache.put(key, String(fails + 1), LOCK_MINUTES * 60);
  return null;
}

// 前端送來的欄位：uid／pin 是登入用；newPin 是要設定的新 PIN
function userOp_(me, b) {
  const list = readUsers_(), meU = list.find(x => x.id === me.id);
  const pinOK = p => /^\d{4,8}$/.test(String(p || ""));
  const em = v => String(v == null ? "" : v).trim();
  if (b.op === "changeMyPin") {   // 第一次登入時連 Email 一起填（b.email；沒有 Email 就送空的）
    if (meU.pin !== hashPin_(b.cur)) return { ok: false, error: "cur" };
    if (!pinOK(b.newPin)) return { ok: false, error: "pin" };
    if (hashPin_(b.newPin) === meU.pin) return { ok: false, error: "same" };
    if (b.email !== undefined && !emailOK_(em(b.email))) return { ok: false, error: "email" };
    meU.pin = hashPin_(b.newPin); meU.mustChange = false; if (b.email !== undefined) meU.email = em(b.email); writeUser_(meU);
    audit_(me, "改自己的 PIN", me.name, b.email !== undefined ? (meU.email ? "Email：" + meU.email : "沒有 Email") : "");
    return { ok: true };
  }
  if (b.op === "setRecvCode") {   // 堂主（和能點收的人）設定自己的點收碼：要輸入目前的 PIN
    if (!hoCanConfirm_(meU)) return { ok: false, error: "auth" };
    if (meU.pin !== hashPin_(b.cur)) return { ok: false, error: "cur" };
    if (!/^\d{4,6}$/.test(String(b.code || ""))) return { ok: false, error: "code" };
    if (hashPin_(b.code) === meU.pin) return { ok: false, error: "same-pin" };   // 不能跟登入 PIN 一樣
    meU.recv = hashRecv_(b.code); writeUser_(meU);
    CacheService.getScriptCache().remove("rcv-" + meU.id);
    audit_(me, "設定點收碼", me.name, ""); return { ok: true };
  }
  if (b.op === "setMyEmail") {
    const e = em(b.email); if (!emailOK_(e)) return { ok: false, error: "email" };
    if (e !== meU.email) { const old = meU.email; meU.email = e; writeUser_(meU); audit_(me, "改自己的 Email", me.name, (old || "（無）") + " → " + (e || "（無）")); }
    return { ok: true };
  }
  if (!canAccounts_(me)) return { ok: false, error: "auth" };
  // 網站管理員只能管義工；指定堂主、財務、網站管理員要堂主（或管理員）
  const roleOK = role => ROLES.includes(role) && (role === "volunteer" || canAssignRoles_(me)) && (role !== "admin" || me.role === "admin")
    && (!["owner", "deputy"].includes(role) || ["admin", "owner"].includes(me.role));
  // 堂主只能有一位。現任堂主把堂主交給別人時，自己改成義工（由新堂主重新指定）；其他人要換堂主，得先把原堂主改成別的身分
  const ownerNow = exceptId => list.find(x => x.role === "owner" && x.active && x.id !== exceptId);
  const deputyNow = exceptId => list.find(x => x.role === "deputy" && x.active && x.id !== exceptId);
  const handOver = (toName) => { meU.role = "volunteer"; writeUser_(meU); audit_(me, "移交堂主", toName, me.name + " 改為義工"); clearRecvLost_(me); };
  if (b.op === "add") {
    const name = String(b.name || "").trim(), role = String(b.role || "volunteer");
    if (!name || !pinOK(b.newPin)) return { ok: false, error: "bad-data" };
    if (!emailOK_(em(b.email))) return { ok: false, error: "email" };
    if (!roleOK(role)) return { ok: false, error: "role-auth" };
    if (list.some(x => x.name === name)) return { ok: false, error: "dup" };
    const cur = role === "owner" ? ownerNow("") : null;
    if (cur && cur.id !== me.id) return { ok: false, error: "one-owner", owner: cur.name };
    if (role === "deputy" && deputyNow("")) return { ok: false, error: "one-deputy" };
    writeUser_({ id: "u-" + Date.now().toString(36), name: name, role: role, pin: hashPin_(b.newPin), active: true, mustChange: true, email: em(b.email) });
    audit_(me, "新增帳號", name, ROLE_ZH[role]);
    if (cur) { handOver(name); return { ok: true, handedOver: true }; }
    return { ok: true };
  }
  const u = list.find(x => x.id === b.id);
  if (!u) return { ok: false, error: "not-found" };
  if (u.role !== "volunteer" && !canAssignRoles_(me) && u.id !== me.id) return { ok: false, error: "role-auth" };   // 網站管理員不能動其他身分的帳號
  if (["owner", "deputy", "admin"].includes(u.role) && me.role === "deputy" && u.id !== me.id) return { ok: false, error: "role-auth" };   // 副堂主不能動堂主的帳號
  if (b.op === "resetPin") {
    if (!pinOK(b.newPin)) return { ok: false, error: "pin" };
    u.pin = hashPin_(b.newPin); u.mustChange = true; writeUser_(u);
    CacheService.getScriptCache().remove("fail-" + u.id);   // 重設 PIN 時順便解鎖
    audit_(me, "重設 PIN", u.name, "");
    return { ok: true };
  }
  // 最後一位（還能登入的）堂主／管理員不能被停用、改身分或刪除，免得沒有人能管
  const lastAdmin = isBoss_(u) && list.filter(isBoss_).length <= 1;
  if (b.op === "setActive") {
    if (u.id === me.id) return { ok: false, error: "self" };
    if (!b.active && lastAdmin) return { ok: false, error: "last-admin" };
    if (b.active && u.role === "owner" && ownerNow(u.id)) return { ok: false, error: "one-owner", owner: ownerNow(u.id).name };
    if (b.active && u.role === "deputy" && deputyNow(u.id)) return { ok: false, error: "one-deputy" };
    u.active = !!b.active; writeUser_(u);
    audit_(me, u.active ? "重新啟用帳號" : "停用帳號", u.name, "");
    if (!u.active) clearRecvLost_(me);
    return { ok: true };
  }
  if (b.op === "edit") {     // 改名字、改身分
    const name = String(b.name || "").trim();
    const role = ROLES.includes(String(b.role)) ? String(b.role) : u.role;
    if (!name) return { ok: false, error: "bad-data" };
    if (list.some(x => x.id !== u.id && x.name === name)) return { ok: false, error: "dup" };
    const changes = [];
    if (role !== u.role) {
      if (u.id === me.id) return { ok: false, error: "self-role" };
      if (!roleOK(role)) return { ok: false, error: "role-auth" };
      if (lastAdmin && role !== "admin" && role !== "owner") return { ok: false, error: "last-admin" };
      changes.push("身分：" + ROLE_ZH[u.role] + " → " + ROLE_ZH[role]);
    }
    const cur = role === "owner" && u.role !== "owner" ? ownerNow(u.id) : null;
    if (cur && cur.id !== me.id) return { ok: false, error: "one-owner", owner: cur.name };
    if (role === "deputy" && u.role !== "deputy" && deputyNow(u.id)) return { ok: false, error: "one-deputy" };
    if (name !== u.name) changes.push("姓名：" + u.name + " → " + name);
    if (b.email !== undefined) {
      const e = em(b.email); if (!emailOK_(e)) return { ok: false, error: "email" };
      if (e !== u.email) changes.push("Email：" + (u.email || "（無）") + " → " + (e || "（無）"));
      u.email = e;
    }
    const oldName = u.name;
    u.name = name; u.role = role; writeUser_(u);
    if (changes.length) audit_(me, "修改帳號", oldName, changes.join("；"));
    clearRecvLost_(me);
    if (cur) { handOver(u.name); return { ok: true, user: pub_(u), handedOver: true }; }
    return { ok: true, user: pub_(u) };
  }
  if (b.op === "delete") {   // 只能刪沒經手過任何報名的帳號（建錯的）；經手過的請用停用
    if (u.id === me.id) return { ok: false, error: "self" };
    if (lastAdmin) return { ok: false, error: "last-admin" };
    if (userUsed_(u)) return { ok: false, error: "used" };
    sheet_(SHEET.users).deleteRow(u.row); cacheDrop_("users");
    CacheService.getScriptCache().remove("fail-" + u.id);
    audit_(me, "刪除帳號", u.name, ROLE_ZH[u.role]);
    return { ok: true };
  }
  return { ok: false, error: "unknown-op" };
}
// 這個帳號有沒有經手過報名（收款、取消、排燈位）
function userUsed_(u) {
  const sh = sheet_(SHEET.reg), n = sh.getLastRow() - 1;
  if (n < 1) return false;
  const paidBy = sh.getRange(2, C.paidBy, n, 1).getValues(), logs = sh.getRange(2, C.log, n, 1).getValues();
  for (let i = 0; i < n; i++) {
    if (String(paidBy[i][0]) === u.name) return true;
    let log = []; try { log = JSON.parse(logs[i][0] || "[]"); } catch (e) {}
    if (log.some(x => x.byId === u.id || (!x.byId && x.by === u.name))) return true;
  }
  return false;
}

/* ================= 工具 ================= */
function sheet_(name) {
  const sh = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(name);
  if (!sh) throw new Error("找不到「" + name + "」分頁，請先執行 setup");
  return sh;
}
// 速度：每一次呼叫記下開始時間，回應裡帶 _ms（後端花了幾毫秒，後台 ?perf=1 看得到）；
// 同一次呼叫裡帳號、設定只讀一次（MEMO_），也暫存在快取裡 5 分鐘（寫入時清掉）
let T0_ = 0, MEMO_ = {};
// 後端版本號：每次改 Code.gs 就改這裡（日期＋當天第幾版）。後台和報名頁最下面會顯示
const BACKEND_VERSION = "20261207v2";
const FEATURES_ = ["payMethod", "roles", "handover", "partPay", "huanku", "lidou", "editContact", "waive", "editPerson", "hoTo", "claim"];
const CACHE_TTL_ = 300;
function cacheGet_(k) { try { const v = CacheService.getScriptCache().get(k); return v ? JSON.parse(v) : null; } catch (e) { return null; } }
function cachePut_(k, v) { try { const s = JSON.stringify(v); if (s.length < 90000) CacheService.getScriptCache().put(k, s, CACHE_TTL_); } catch (e) {} }
function cacheDrop_(k) { try { CacheService.getScriptCache().remove(k); } catch (e) {} delete MEMO_[k]; }
function out_(obj) {
  if (obj && typeof obj === "object" && T0_) obj._ms = Date.now() - T0_;
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}


/* ================= 交款與入帳 =================
   錢的流向：經手人收款 →（交款）堂主、副堂主確認收到 →（入帳）存進銀行。
   一筆「款」是：某一張報名表的現金，或一整張支票（支票跟著第一次收它的人走；別人用它的餘額不算多一張）。
   「交款」分頁一列一批：H 開頭是交款（待確認／已確認／已退回／已撤回／已作廢），D 開頭是入帳（已入帳／已作廢）。 */
const HO_HEAD = ["編號", "類型", "狀態", "交款人id", "交款人", "建立時間", "建立者", "確認時間", "確認者", "現金", "支票金額", "支票張數", "明細", "備註", "確認者id", "交給id", "交給"];
// 交款職責（設定 → 帳號）：副堂主、財務各自能不能點收、入帳、減免，自己收的款要不要交出去
// 點收和入帳分開：能點收但不能入帳的人，點收到的錢算在自己手上，要再交給能入帳的人
const HO_DEFAULT = { deputyConfirm: true, deputyDeposit: false, deputyHand: true, deputyWaive: true, financeConfirm: false, financeDeposit: false, financeHand: true, financeWaive: false };
const HO_KEYS = ["deputyConfirm", "deputyDeposit", "deputyHand", "deputyWaive", "financeConfirm", "financeDeposit", "financeHand", "financeWaive"];
const hoPolicyOf_ = s => {
  const P = Object.assign({}, HO_DEFAULT, (s && s.handover) || {});
  ["deputy", "finance"].forEach(r => {
    if (P[r + "Deposit"] == null) P[r + "Deposit"] = false;   // 沒設定過「入帳」：預設不能入帳（點收的錢要再交給堂主）
    if (P[r + "Deposit"]) P[r + "Confirm"] = true;                          // 能入帳一定能點收
    if (!P[r + "Deposit"]) P[r + "Hand"] = true;                            // 不能入帳：自己收的錢一定要交出去
  });
  return P;
};
// 能點收（確認收到交款）的人：堂主一定可以；副堂主、財務看設定
function hoCanConfirm_(me) {
  if (!me || !me.active) return false;
  const P = hoPolicyOf_(getSettings_());
  return me.role === "owner" || (me.role === "deputy" && P.deputyConfirm) || (me.role === "finance" && P.financeConfirm);
}
// 能入帳（存銀行）的人：堂主一定可以；副堂主、財務看設定
function hoCanDeposit_(me) {
  if (!me || !me.active) return false;
  const P = hoPolicyOf_(getSettings_());
  return me.role === "owner" || (me.role === "deputy" && P.deputyDeposit) || (me.role === "finance" && P.financeDeposit);
}
const hoCanDepositRole_ = (role, P) => role === "owner" || (role === "deputy" && P.deputyDeposit) || (role === "finance" && P.financeDeposit);
// 這個人收的款要不要交：堂主不用；副堂主、財務看設定（不能入帳的一定要交）；其他人（管理員、網站管理員、義工）都要
function hoMustHand_(role, P) {
  if (role === "owner") return false;
  if (role === "deputy") return P.deputyHand || !P.deputyDeposit;
  if (role === "finance") return P.financeHand || !P.financeDeposit;
  return true;
}
function hoSheet_() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sh = ss.getSheetByName(SHEET.handover);
  if (!sh) { sh = ss.insertSheet(SHEET.handover); sh.getRange(1, 1, 1, HO_HEAD.length).setValues([HO_HEAD]).setFontWeight("bold"); sh.setFrozenRows(1); }
  return sh;
}
function hoBatches_() {
  const sh = hoSheet_(), n = sh.getLastRow() - 1; if (n < 1) return [];
  return sh.getRange(2, 1, n, HO_HEAD.length).getValues().map((r, i) => {
    let items = []; try { items = JSON.parse(r[12] || "[]"); } catch (e) {}
    const iso = v => v instanceof Date ? v.toISOString() : String(v || "");
    return { row: i + 2, id: String(r[0]), type: String(r[1]), status: String(r[2]), fromId: String(r[3]), fromName: String(r[4]), createdAt: iso(r[5]), createdBy: String(r[6]),
             doneAt: iso(r[7]), doneBy: String(r[8]), cash: Number(r[9]) || 0, check: Number(r[10]) || 0, checks: Number(r[11]) || 0, items: items, note: String(r[13] || ""), doneById: String(r[14] || ""),
             toId: String(r[15] || ""), toName: String(r[16] || "") };
  });
}
// 目前所有的「款」和它在哪裡：held（經手人手上）、pending（交款待確認）、boss（堂主手上，未入帳）、banked（已入帳）
function hoItems_() {
  const users = {}; readUsers_().forEach(u => users[u.id] = u);
  const P = hoPolicyOf_(getSettings_());
  const items = [], cks = {};
  // 一筆「款」：每一次收款的現金，或一整張支票（跟著第一次收它的人）
  listRows_().forEach(d => {
    if (d.cancelled) return;
    d.payments.forEach(p => {
      const w = { id: p.byId || ("name:" + p.by), name: p.by }, ref = { ref: d.ref, name: d.contact && d.contact.name || "" };
      if (Number(p.cash) > 0) items.push({ key: payCashKey_(d.ref, p), kind: "cash", amount: Number(p.cash), refs: [ref], by: w, at: p.at || "" });
      if (isCkPay_(p)) {
        const k = "check|" + ckKey_(p.checkNo, p.checkName);
        const c = cks[k] = cks[k] || { key: k, kind: "check", no: p.checkNo, name: p.checkName, amount: 0, used: 0, refs: [], by: w, at: p.at || "" };
        c.amount = Math.max(c.amount, Number(p.checkAmt) || 0); c.used += Number(p.checkPart) || 0;
        if (!c.refs.some(x => x.ref === d.ref)) c.refs.push(ref);
        if (p.at && (!c.at || p.at < c.at)) { c.at = p.at; c.by = w; }   // 支票跟著第一次收它的人
      }
    });
  });
  Object.keys(cks).forEach(k => { const c = cks[k]; if (!c.amount) c.amount = c.used; delete c.used; items.push(c); });
  const state = {};
  hoBatches_().forEach(b => b.items.forEach(it => {
    if (b.type === "入帳" && b.status === "已入帳") state[it.key] = { s: "banked", id: b.id, at: b.doneAt };
    else if (b.type === "交款" && (b.status === "已確認" || b.status === "待確認") && !(state[it.key] && state[it.key].s === "banked"))
      state[it.key] = b.status === "已確認" ? { s: "boss", id: b.id, at: b.doneAt, to: b.doneBy, toId: b.doneById }
                                            : { s: "pending", id: b.id, at: b.createdAt, pendTo: b.toName, pendToId: b.toId };   // 送出交款：交給誰（還沒點收）
  }));
  const byName = {}; Object.keys(users).forEach(id => { byName[users[id].name] = users[id]; });
  items.forEach(it => {
    const st = state[it.key], u = users[it.by.id];
    it.holder = it.by;   // 錢現在在誰手上
    it.state = st ? st.s : (u && !hoMustHand_(u.role, P) ? "boss" : "held");
    if (st) { it.batch = st.id; it.stAt = st.at; if (st.to) it.to = st.to; if (st.pendTo) { it.pendTo = st.pendTo; it.pendToId = st.pendToId; } }
    // 點收的人不能入帳：錢算在點收的人手上，要再交出去
    if (st && st.s === "boss") {
      const c = users[st.toId] || byName[st.to];
      if (c && !hoCanDepositRole_(c.role, P)) { it.state = "held"; it.holder = { id: c.id, name: c.name }; }
    }
  });
  return items;
}
const hoSum_ = list => ({ cash: list.filter(i => i.kind === "cash").reduce((s, i) => s + i.amount, 0),
  check: list.filter(i => i.kind === "check").reduce((s, i) => s + i.amount, 0), checks: list.filter(i => i.kind === "check").length });
function hoView_(me) {
  const items = hoItems_(), P = hoPolicyOf_(getSettings_()), boss = hoCanConfirm_(me), money = canMoney_(me) || boss;
  const pub = b => { const o = Object.assign({}, b); delete o.row; return o; };
  const users = readUsers_();
  const res = { ok: true, policy: P, canConfirm: boss, canDeposit: hoCanDeposit_(me), mustHand: hoMustHand_(me.role, P), canPolicy: me.role === "owner" || me.role === "admin",
    receivers: users.filter(u => u.active && u.id !== me.id && u.recv && hoCanConfirm_(u)).map(u => ({ id: u.id, name: u.name, role: u.role })),   // 可以當面輸入點收碼的人
    confirmers: users.filter(u => u.active && u.id !== me.id && hoCanConfirm_(u)).map(u => ({ id: u.id, name: u.name, role: u.role })),   // 送出交款可以選的「交給誰」
    myRecv: boss ? !!(users.find(u => u.id === me.id) || {}).recv : undefined,
    // 我的款：我收的（已經被別人點收、還沒入帳的，對我來說就是「已交付」），加上我點收、還要再交出去的
    mine: items.filter(i => i.by.id === me.id || (i.state === "held" && i.holder.id === me.id))
      .map(i => i.state === "held" && i.holder.id !== me.id ? Object.assign({}, i, { state: "boss", to: i.holder.name }) : i),
    batches: hoBatches_().filter(b => money || b.fromId === me.id).map(pub).reverse() };
  if (money) {
    res.items = items;   // 全部的款（堂主、副堂主、財務看）
    res.people = users.filter(u => items.some(i => i.holder.id === u.id && i.state === "held")).map(u => ({ id: u.id, name: u.name }));
  }
  return res;
}
function hoNewId_(prefix) {
  const tz = Session.getScriptTimeZone() || "America/New_York", p = prefix + Utilities.formatDate(new Date(), tz, "yyMMdd") + "-";
  const n = hoBatches_().filter(b => b.id.indexOf(p) === 0).length;
  return p + ("0" + (n + 1)).slice(-2);
}
function hoWrite_(b) {
  const sh = hoSheet_(), s = hoSum_(b.items);
  const row = [b.id, b.type, b.status, b.fromId, b.fromName, b.createdAt ? new Date(b.createdAt) : new Date(), b.createdBy, b.doneAt ? new Date(b.doneAt) : "", b.doneBy || "", s.cash, s.check, s.checks,
    JSON.stringify(b.items.map(i => ({ key: i.key, kind: i.kind, amount: i.amount, no: i.no, name: i.name, refs: i.refs }))), b.note || "", b.doneById || "", b.toId || "", b.toName || ""];
  [15, 16, 17].forEach(c => { if (sh.getRange(1, c).getValue() !== HO_HEAD[c - 1]) sh.getRange(1, c).setValue(HO_HEAD[c - 1]).setFontWeight("bold"); });   // 舊的分頁補上「確認者id」「交給id」「交給」欄
  if (b.row) sh.getRange(b.row, 1, 1, HO_HEAD.length).setValues([row]); else sh.appendRow(row);
  return s;
}
const hoMoney_ = s => "現金 $" + s.cash + "、支票 " + s.checks + " 張 $" + s.check;
// 經手人送出交款（待確認）
function hoSubmit_(me, keys, toId) {
  // 交給誰：一定要是能點收的人（舊的網頁沒有送 toId 就不指定）
  let to = null;
  if (toId) { to = readUsers_().find(u => u.id === String(toId)); if (!to || !to.active || to.id === me.id || !hoCanConfirm_(to)) return { ok: false, error: "auth" }; }
  const all = hoItems_(), pick = all.filter(i => (keys || []).includes(i.key));
  if (!pick.length || pick.length !== (keys || []).length) return { ok: false, error: "stale" };
  if (pick.some(i => i.holder.id !== me.id || i.state !== "held")) return { ok: false, error: "stale" };   // 只能交自己手上的
  const b = { id: hoNewId_("H"), type: "交款", status: "待確認", fromId: me.id, fromName: me.name, createdAt: new Date().toISOString(), createdBy: me.name, items: pick,
              toId: to ? to.id : "", toName: to ? to.name : "" };
  const s = hoWrite_(b); audit_(me, "交款送出", b.id, (to ? "交給" + to.name + "：" : "") + hoMoney_(s));
  return { ok: true, id: b.id };
}
// 堂主（或副堂主）當面收款：直接記成已確認
function hoDirect_(me, fromId, keys) {
  if (!hoCanConfirm_(me)) return { ok: false, error: "auth" };
  if (!fromId || fromId === me.id) return { ok: false, error: "self" };
  const all = hoItems_(), pick = all.filter(i => (keys || []).includes(i.key));
  if (!pick.length || pick.length !== (keys || []).length || pick.some(i => i.holder.id !== fromId || i.state !== "held")) return { ok: false, error: "stale" };
  const now = new Date().toISOString();
  const b = { id: hoNewId_("H"), type: "交款", status: "已確認", fromId: fromId, fromName: pick[0].holder.name, createdAt: now, createdBy: me.name, doneAt: now, doneBy: me.name, doneById: me.id, items: pick, note: "當面收款" };
  const s = hoWrite_(b); audit_(me, "當面收款", b.id, pick[0].by.name + "：" + hoMoney_(s));
  return { ok: true, id: b.id };
}
// 在經手人的手機上當面點收：堂主（或能點收的人）輸入自己的點收碼，不用登入
// keys＝還在手上的款（直接點收），或 id＝已送出、待點收的那一批
function hoHandIn_(me, b) {
  const to = readUsers_().find(u => u.id === String(b.toId || ""));
  if (!to || !to.active || to.id === me.id || !hoCanConfirm_(to)) return { ok: false, error: "auth" };
  if (!to.recv) return { ok: false, error: "no-code" };
  const cache = CacheService.getScriptCache(), key = "rcv-" + to.id, fails = Number(cache.get(key) || 0);
  if (fails >= RECV_TRIES) return { ok: false, error: "locked" };
  // 先確認要點收的款還對得上，再核對點收碼（款不對就不算打錯）
  let batch = null, pick = null;
  if (b.id) {
    batch = hoBatches_().find(x => x.id === String(b.id));
    if (!batch || batch.type !== "交款" || batch.status !== "待確認" || batch.fromId !== me.id) return { ok: false, error: "stale" };
  } else {
    pick = hoItems_().filter(i => (b.keys || []).includes(i.key));
    if (!pick.length || pick.length !== (b.keys || []).length || pick.some(i => i.holder.id !== me.id || i.state !== "held")) return { ok: false, error: "stale" };
  }
  if (hashRecv_(String(b.code || "")) !== to.recv) {
    cache.put(key, String(fails + 1), 6 * 3600);
    audit_(me, "點收碼錯誤", to.name, fails + 1 >= RECV_TRIES ? "已鎖住" : "第 " + (fails + 1) + " 次");
    return { ok: false, error: fails + 1 >= RECV_TRIES ? "locked" : "code", left: RECV_TRIES - fails - 1 };
  }
  if (fails) cache.remove(key);
  const now = new Date().toISOString(), note = "在" + me.name + "的手機上點收";
  if (!batch) batch = { id: hoNewId_("H"), type: "交款", fromId: me.id, fromName: me.name, createdAt: now, createdBy: me.name, items: pick };
  batch.status = "已確認"; batch.doneAt = now; batch.doneBy = to.name; batch.doneById = to.id; batch.note = note;
  batch.toId = to.id; batch.toName = to.name;   // 當面點收：實際收錢的人就是交給的人
  const s = hoWrite_(batch); audit_(to, "交款點收", batch.id, me.name + "：" + hoMoney_(s) + "（" + note + "）");
  return { ok: true, id: batch.id, by: to.name };
}
// 入帳：堂主手上（未入帳）的款存進銀行
function hoDeposit_(me, keys, date) {
  if (!hoCanDeposit_(me)) return { ok: false, error: "auth" };
  const all = hoItems_(), pick = all.filter(i => (keys || []).includes(i.key));
  if (!pick.length || pick.length !== (keys || []).length || pick.some(i => i.state !== "boss")) return { ok: false, error: "stale" };
  const day = /^\d{4}-\d{2}-\d{2}$/.test(String(date || "")) ? new Date(date + "T12:00:00") : new Date();
  const b = { id: hoNewId_("D"), type: "入帳", status: "已入帳", fromId: me.id, fromName: me.name, createdAt: new Date().toISOString(), createdBy: me.name, doneAt: day.toISOString(), doneBy: me.name, items: pick };
  const ds = /^\d{4}-\d{2}-\d{2}$/.test(String(date || "")) ? String(date) : Utilities.formatDate(new Date(), Session.getScriptTimeZone() || "America/New_York", "yyyy-MM-dd");
  const s = hoWrite_(b); audit_(me, "入帳", b.id, ds + "：" + hoMoney_(s));
  return { ok: true, id: b.id };
}
// 撤回（送出的人，待確認時）、確認收到、退回（堂主、副堂主）、作廢（確認錯了；已入帳的款要先作廢那次入帳）
function hoSetStatus_(me, id, op, note) {
  const b = hoBatches_().find(x => x.id === String(id || "")); if (!b) return { ok: false, error: "not-found" };
  const now = new Date().toISOString(), boss = hoCanConfirm_(me);
  if (op === "cancel") {
    if (b.type !== "交款" || b.status !== "待確認" || b.fromId !== me.id) return { ok: false, error: "auth" };
    b.status = "已撤回"; b.doneAt = now; b.doneBy = me.name; hoWrite_(b); audit_(me, "交款撤回", b.id, ""); return { ok: true };
  }
  if (!boss) return { ok: false, error: "auth" };
  if (op === "confirm" || op === "reject") {
    if (b.type !== "交款" || b.status !== "待確認") return { ok: false, error: "stale" };
    if (b.fromId === me.id) return { ok: false, error: "self" };
    if (b.toId && b.toId !== me.id && me.role !== "owner") return { ok: false, error: "not-yours" };   // 指定交給別人的：只有那個人（或堂主）能點收、退回
    b.status = op === "confirm" ? "已確認" : "已退回"; b.doneAt = now; b.doneBy = me.name; b.doneById = me.id;
    if (op === "reject") b.note = String(note || "").trim().slice(0, 200);
    const s = hoWrite_(b); audit_(me, op === "confirm" ? "交款點收" : "交款退回", b.id, b.fromName + "：" + hoMoney_(s) + (op === "reject" && b.note ? "（" + b.note + "）" : ""));
    return { ok: true };
  }
  if (op === "void") {
    if (b.type === "交款") {
      if (b.status !== "已確認") return { ok: false, error: "stale" };
      const keys = b.items.map(i => i.key);
      if (hoItems_().some(i => keys.includes(i.key) && i.state === "banked")) return { ok: false, error: "banked" };
      // 點收以後又交給別人了（例：財務點收後交給堂主）：要先作廢後面那次
      if (hoBatches_().some(x => x.row > b.row && x.type === "交款" && (x.status === "待確認" || x.status === "已確認") && x.items.some(i => keys.includes(i.key)))) return { ok: false, error: "passed" };
    } else if (b.status !== "已入帳") return { ok: false, error: "stale" };
    else if (!hoCanDeposit_(me)) return { ok: false, error: "auth" };
    b.status = "已作廢"; b.note = (b.note ? b.note + "；" : "") + "作廢：" + me.name; hoWrite_(b);
    audit_(me, b.type === "交款" ? "交款作廢" : "入帳作廢", b.id, ""); return { ok: true };
  }
  return { ok: false, error: "bad-op" };
}

  /* ================= Code.gs 結束 ================= */

  // 第一次打開示範版：建立分頁、示範帳號和幾筆範例報名
  function seed() {
    setup();
    const users = sheet_(SHEET.users);
    users.getRange(2, 6).setValue(false);   // 示範版管理員不用改 PIN
    [["u-wang", "王師姐", "volunteer", "1234"], ["u-li", "李師兄", "volunteer", "5678"], ["u-head", "堂主", "owner", "6666"], ["u-dep", "副堂主", "deputy", "7777"], ["u-chen", "陳師姐", "finance", "2468"], ["u-lin", "林網管", "web", "1357"]].forEach(([id, n, role, pin]) => users.appendRow([id, n, role, hashPin_(pin), true, false]));
    users.getRange(1, 8).setValue(USER_HEAD[7]);
    const headRow = users.getRange(1, 1, users.getLastRow(), 1).getValues().findIndex(r => r[0] === "u-head") + 1;
    users.getRange(headRow, 8).setValue(hashRecv_("2580"));   // 示範版：堂主的點收碼 2580
    const B = (y, m, d, h) => ({ lunar: { year: y, month: m, leap: false, day: d, hour: h || "" }, solar: null, entered: "lunar" });
    const samples = [
      { contact: { name: "王秀英", phone: "(718) 555-0142", address: "範例地址" }, lamps: [
        { pid: "s1", name: "王秀英", gender: "女", birth: B(1958, 8, 12, "辰"), zodiac: "狗", age_xu: 70, lampTypes: ["光明燈", "太歲燈"] },
        { pid: "s2", name: "李建國", gender: "男", birth: B(1955, 3, 3), zodiac: "羊", age_xu: 73, lampTypes: ["光明燈"] }] },
      { contact: { name: "張雅婷", phone: "(347) 555-0198", address: "範例地址" }, lamps: [
        { pid: "s3", name: "張雅婷", gender: "女", birth: B(1986, 11, 2, "午"), zodiac: "虎", age_xu: 42, lampTypes: ["財神燈"] },
        { pid: "s4", name: "陳柏宇", gender: "男", birth: B(2012, 6, 18), zodiac: "龍", age_xu: 16, lampTypes: ["文昌燈", "光明燈"] },
        { pid: "s5", name: "陳品妍", gender: "女", birth: B(2015, 1, 9), zodiac: "羊", age_xu: 13, lampTypes: ["文昌燈"] }] },
      // 未繳費（測試收款用）：黃家兩張報名表，可以試一張支票付兩筆
      { contact: { name: "黃志明", phone: "(718) 555-0263", address: "範例地址" }, lamps: [
        { pid: "s6", name: "黃志明", gender: "男", birth: B(1969, 4, 21, "巳"), zodiac: "雞", age_xu: 59, lampTypes: ["光明燈", "財神燈"] },
        { pid: "s7", name: "林淑芬", gender: "女", birth: B(1972, 9, 5), zodiac: "鼠", age_xu: 56, lampTypes: ["光明燈"] }] },
      { contact: { name: "黃美華", phone: "(917) 555-0377", address: "範例地址" }, lamps: [
        { pid: "s8", name: "黃美華", gender: "女", birth: B(1991, 7, 15), zodiac: "羊", age_xu: 37, lampTypes: ["太歲燈", "光明燈"] }] },
    ];
    const refs = samples.map(s => submit_(Object.assign({ form: "lamp", eventId: null, formTitle: "啟點光明燈暨安奉太歲", note: "", lang: "zh", chaodu: [], meals: [] }, s)).ref);
    // 還祿庫範例：陳惠君 60 捆（先付支票 $100，還欠 $460）；吳家兩位（一位 6 捆、一位待擲杯）
    const ku = [
      { contact: { name: "陳惠君", phone: "(718) 555-0418", address: "範例地址" }, ku: [{ pid: "k1", name: "陳惠君", gender: "女", birth: B(1972, 3, 8), bundles: 60 }] },
      { contact: { name: "吳淑貞", phone: "(347) 555-0521", address: "範例地址" }, ku: [
        { pid: "k2", name: "吳淑貞", gender: "女", birth: B(1975, 6, 1), bundles: 6 },
        { pid: "k3", name: "吳建宏", gender: "男", birth: B(1980, 10, 2), bundles: null }] },
    ].map(s => submit_(Object.assign({ form: "huanku", eventId: "dimu-huanku", formTitle: "", note: "", lang: "zh" }, s)).ref);
    // 同一場次不同日期的示範：陳惠君是 2026/11/26（去年）那場；吳家報的是 2027/11/15 這場（地母聖誕＝農曆十月十八）
    const sh = sheet_(SHEET.reg);
    { const st = getSettings_(); st.events.find(e => e.id === "dimu-huanku").start = "2027-11-15"; sheet_(SHEET.settings).getRange("A1").setValue(JSON.stringify(st));
      for (let r = 2; r <= sh.getLastRow(); r++) { const d = JSON.parse(sh.getRange(r, C.json).getValue()); if (d.ref === ku[1]) { d.eventDate = "2027-11-15"; sh.getRange(r, C.json).setValue(JSON.stringify(d)); } } }
    // 標成範例，第一筆設為已繳清（現金），第二筆用支票，第三、四筆未繳費
    for (let r = 2; r <= sh.getLastRow(); r++) { const d = JSON.parse(sh.getRange(r, C.json).getValue()); d.sample = true; sh.getRange(r, C.json).setValue(JSON.stringify(d)); }
    addPay_({ id: "u-admin", name: "管理員", role: "admin" }, refs[0], {});
    addPay_({ id: "u-admin", name: "管理員", role: "admin" }, refs[1], { method: "check", checkName: "CHANG YA TING", checkNo: "1052", checkAmount: 600 });
    addPay_({ id: "u-admin", name: "管理員", role: "admin" }, ku[0], { amount: 100, method: "check", checkName: "CHEN HUI CHUN", checkNo: "305", checkAmount: 100 });
    // 示範版的核對碼固定：王秀英 1111、張雅婷 2222、黃志明 3333、黃美華 4444（張雅婷那張支票還有 $120 餘額，可以試核對碼）
    for (let r = 2; r <= sh.getLastRow(); r++) sh.getRange(r, C.code).setValue(String(r - 1).repeat(4));
    db.seeded = true;
  }
  if (!db.seeded) { seed(); persist(); }

  // 報名頁和後台可能同時開著：每次都先讀最新的資料，避免互相蓋掉
  const refresh = () => { try { const v = JSON.parse(localStorage.getItem(KEY) || "null"); if (v && v.sheets) db = v; } catch (e) {} };
  return {
    get(q) { refresh(); const r = JSON.parse(doGet({ parameter: q || {} }).text); persist(); return r; },
    post(b) { refresh(); const r = JSON.parse(doPost({ postData: { contents: JSON.stringify(b) } }).text); persist(); return r; },
    reset() { db = { sheets: {}, order: [] }; seed(); persist(); },
  };
})();
