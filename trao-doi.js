/* Lộc Ấn · Chat (chat nội bộ) · module 1 · 23/12/2026
 * Tab "Chat": khách hàng → đơn hàng → tin nhắn. Máy chủ: TraoDoi.gs (lệnh trds / trtin / trgui / trvt).
 * Dùng từ index.html: S, api, esc, store, toast, khCua, b6, ttCls, render. Mọi lớp CSS bắt đầu bằng "tdo-".
 * Máy chủ chưa có phần này (lệnh lạ) thì tab báo "đang chuẩn bị", không làm hỏng app.
 */
(function () {
  'use strict';
  if (window.TR) return;
  const TR = (window.TR = { ver: 1 });
  /* index.html đặt toàn bộ mã trong một khối riêng nên module nhận các hàm cần dùng qua TR.bind() */
  let S, api, esc, store, toast, khCua, b6, ttCls, render, moTB;
  TR.bind = (h) => { S = h.S; api = h.api; esc = h.esc; store = h.store; toast = h.toast; khCua = h.khCua; b6 = h.b6; ttCls = h.ttCls; render = h.render; moTB = h.moTB; TR.moTB = (m) => moTB(m); };
  const VT = ['Trưởng nhóm', 'Sales', 'Production', 'Thiết kế', 'Thu chi'];
  const X = {
    ds: null, loi: '', chuaCo: false, dsLuc: 0, dangDs: null,
    p: null, c: null, tin: {}, loc: '', hd: 0, chay: false, mang: true, vt: null, moi: 0, keo: false, daUrl: false,
    tdDs: 0, tdTin: 0
  };
  TR._s = X;

  /* ---------- tiện ích ---------- */
  const $id = (i) => document.getElementById(i);
  const vis = () => document.visibilityState === 'visible';
  const me = () => (S.data && S.data.nguoi) || '';
  const khoa = (ph, cd) => ph + '|' + (cd || '');
  const p2 = (n) => String(n).padStart(2, '0');
  const hhmm = (ms) => { const d = new Date(ms); return p2(d.getHours()) + ':' + p2(d.getMinutes()); };
  const homNay = (ms) => new Date(ms).toDateString() === new Date().toDateString();
  const homQua = (ms) => new Date(ms).toDateString() === new Date(Date.now() - 864e5).toDateString();
  const ngayNhan = (ms) => { if (homNay(ms)) return 'Hôm nay'; if (homQua(ms)) return 'Hôm qua'; const d = new Date(ms); return p2(d.getDate()) + '/' + p2(d.getMonth() + 1) + (d.getFullYear() !== new Date().getFullYear() ? '/' + d.getFullYear() : ''); };
  const gioDs = (ms) => { if (!ms) return ''; if (homNay(ms)) return hhmm(ms); if (homQua(ms)) return 'Hôm qua'; const d = new Date(ms); return p2(d.getDate()) + '/' + p2(d.getMonth() + 1); };
  const kd = (s) => String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/đ/g, 'd').replace(/Đ/g, 'd').toLowerCase();
  const E = (s) => esc(s);
  const MAU = ['#8E2A1E', '#2B5F9E', '#2F7A4B', '#B08A4E', '#5B3A8C', '#8A5A00', '#6B625A'];
  const hash = (s) => { let h = 0; String(s).split('').forEach((c) => { h = (h * 31 + c.charCodeAt(0)) >>> 0; }); return h; };
  const mauNguoi = (ten) => ten === 'Nix' ? '#8E2A1E' : /tâm/i.test(ten) ? '#2B5F9E' : /trung/i.test(ten) ? '#2F7A4B' : MAU[hash(ten) % MAU.length];
  const mauPhong = (key) => MAU[hash(key) % MAU.length];
  const ini = (ten) => { const w = String(ten || '?').trim().split(/\s+/); return (w.length > 1 ? w[0][0] + w[1][0] : String(ten).slice(0, 2)).toUpperCase(); };
  /* tin có đường dẫn → bấm mở được; chỉ nhận http(s) */
  const vanBan = (s) => E(s).replace(/(https?:\/\/[^\s<]+)/g, (u) => { const m = u.match(/^(.*?)([.,;:!?)]*)$/); return '<a href="' + m[1] + '" target="_blank" rel="noopener">' + m[1] + '</a>' + m[2]; });
  const cid = () => 'c' + Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
  const apiT = (body, ms) => Promise.race([api(body), new Promise((_, no) => setTimeout(() => no(new Error('Quá thời gian chờ máy chủ.')), ms || 25000))]);
  const IC = {
    back: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg>',
    send: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 3 10 14M21 3l-7 18-4-7-7-4z"/></svg>',
    users: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="9" cy="8" r="3.2"/><path d="M3.5 19c.6-3.3 2.8-5 5.5-5s4.9 1.7 5.5 5M15.5 5.3a3 3 0 0 1 0 5.6M17.5 14.2c1.6.6 2.7 2.2 3 4.8"/></svg>',
    crown: '<svg width="12" height="12" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M3 8l4.5 4L12 5l4.5 7L21 8l-2 11H5z"/></svg>',
    chev: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 6l6 6-6 6"/></svg>',
    search: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="M20 20l-3.5-3.5"/></svg>',
    chatS: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 5h14a1 1 0 0 1 1 1v9a1 1 0 0 1-1 1h-8l-4.5 3.5V16H5a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1z"/><path d="M8 9.5h8M8 12.5h5"/></svg>',
    chat: '<svg width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 5h14a1 1 0 0 1 1 1v9a1 1 0 0 1-1 1h-8l-4.5 3.5V16H5a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1z"/><path d="M8 9.5h8M8 12.5h5"/></svg>'
  };

  /* ---------- CSS ---------- */
  const css = `
nav.tabs{grid-template-columns:repeat(5,minmax(0,1fr));gap:4px}
nav.tabs .tab{position:relative;padding-left:2px;padding-right:2px}
.tdo-hb{position:absolute;top:2px;left:calc(50% + 6px);min-width:16px;height:16px;border-radius:8px;background:#fff;color:var(--son);font-style:normal;font-size:9.5px;font-weight:700;line-height:16px;text-align:center;padding:0 4px;box-shadow:0 0 0 1.5px var(--son)}
.tab[aria-current=page] .tdo-hb{background:var(--son);color:#fff;box-shadow:0 0 0 1.5px var(--kem)}
.tdo-v{display:flex;flex-direction:column;gap:8px}
.tdo-note{background:#fff;border:1px dashed var(--ke);border-radius:14px;padding:11px 13px;display:flex;flex-direction:column;gap:2px;font-size:12px;color:var(--nhat)}
.tdo-note b{color:var(--son);font-size:13px}
.tdo-s{display:flex;align-items:center;gap:8px;background:#fff;border:1px solid var(--ke);border-radius:12px;padding:0 12px;height:40px;color:var(--nhat)}
.tdo-s input{flex:1;border:0;outline:0;background:transparent;font-size:13px;height:38px}
.tdo-ls{display:flex;flex-direction:column;gap:6px}
.tdo-r{display:flex;align-items:center;gap:11px;width:100%;text-align:left;background:#fff;border:1px solid var(--ke);border-radius:14px;padding:9px 12px;cursor:pointer;min-height:58px}
.tdo-r:active{background:var(--nga)}
.tdo-av{width:40px;height:40px;border-radius:20px;color:#fff;display:grid;place-items:center;font-weight:700;font-size:13px;flex:none;letter-spacing:.3px}
.tdo-rm{flex:1;display:flex;flex-direction:column;gap:1px;min-width:0}
.tdo-rm b{font-size:13.5px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.tdo-rm small{color:var(--nhat);font-size:11.5px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.tdo-rm small.dam{color:var(--muc);font-weight:600}
.tdo-rt{display:flex;flex-direction:column;align-items:flex-end;gap:5px;flex:none;font-size:10.5px;color:var(--nhat)}
.tdo-n{min-width:19px;height:19px;border-radius:10px;background:var(--son);color:#fff;font-style:normal;font-size:10.5px;font-weight:700;display:inline-grid;place-items:center;padding:0 6px}
.tdo-hd{font-size:11px;color:var(--nhat);font-weight:600;margin:8px 2px 0}
.tdo-det summary{cursor:pointer;color:var(--nhat);font-size:11.5px;font-weight:600;padding:8px 2px;list-style:none}
.tdo-det summary::-webkit-details-marker{display:none}
.tdo-det[open] summary{margin-bottom:2px}
.tdo-rong{text-align:center;color:var(--nhat);padding:26px 12px;display:flex;flex-direction:column;gap:6px;align-items:center}
.tdo-rong b{color:var(--muc);font-size:13.5px}
.tdo-rong button{margin-top:6px}
.tdo-bt{border:1px solid var(--son);background:#fff;color:var(--son);border-radius:999px;min-height:38px;padding:0 16px;font-weight:600;font-size:12.5px;cursor:pointer}
.tdo-bt.pri{background:var(--son);color:#fff}
.tdo-bt:disabled{opacity:.5}
html.tdo-khoa,html.tdo-khoa body{overflow:hidden}
.tdo-ov{position:fixed;left:0;right:0;top:0;height:100%;z-index:95;background:var(--kem);display:flex;justify-content:center;overscroll-behavior:contain}
.tdo-ov[hidden]{display:none}
.tdo-pn{position:relative;display:flex;flex-direction:column;width:100%;height:100%;min-height:0;background:var(--kem)}
@media (min-width:900px){.tdo-ov{background:rgba(46,42,38,.5)}.tdo-pn{max-width:780px;box-shadow:0 0 44px rgba(0,0,0,.3)}}
.tdo-h{background:var(--son);color:var(--kem);padding:calc(14px + env(safe-area-inset-top)) max(10px,env(safe-area-inset-right)) 10px max(10px,env(safe-area-inset-left));display:flex;align-items:center;gap:8px;flex:none}
.tdo-bk{width:40px;height:40px;border-radius:20px;border:0;background:var(--kem);color:var(--son);display:grid;place-items:center;cursor:pointer;flex:none}
.tdo-ht{flex:1;min-width:0;display:flex;flex-direction:column;gap:1px}
.tdo-ht b{font-family:Spectral,Georgia,serif;font-size:16px;line-height:1.2;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.tdo-ht small{font-size:11px;opacity:.88;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.tdo-hbt{border:1.5px solid rgba(247,242,233,.5);background:transparent;color:var(--kem);border-radius:999px;min-height:36px;padding:0 12px;font-size:11.5px;font-weight:600;display:inline-flex;align-items:center;gap:5px;cursor:pointer;flex:none}
.tdo-net{background:var(--warnb);color:var(--warn);font-size:11.5px;text-align:center;padding:5px 10px;flex:none}
.tdo-bd{flex:1;overflow-y:auto;-webkit-overflow-scrolling:touch;overscroll-behavior:contain;padding:10px max(12px,env(safe-area-inset-right)) 14px max(12px,env(safe-area-inset-left));display:flex;flex-direction:column;gap:8px}
.tdo-bd>*{flex:none}
.tdo-vtb{display:flex;flex-wrap:wrap;gap:6px}
.tdo-vt{display:inline-flex;align-items:center;gap:5px;background:#fff;border:1px solid var(--ke);border-radius:999px;padding:3px 10px 3px 4px;font-size:11.5px;color:var(--muc)}
.tdo-vt i{font-style:normal;background:var(--nga);color:var(--nhat);border-radius:999px;padding:1px 8px;font-size:10.5px;font-weight:600}
.tdo-vt.lead i{background:var(--son);color:#fff;display:inline-flex;align-items:center;gap:3px}
.tdo-vt.rong{color:var(--nhat);border-style:dashed}
.tdo-c{display:flex;flex-direction:column;gap:6px;width:100%;text-align:left;background:#fff;border:1px solid var(--ke);border-radius:14px;padding:10px 12px;cursor:pointer}
.tdo-c:active{background:var(--nga)}
.tdo-c1{display:flex;align-items:center;gap:8px}
.tdo-c1 b{flex:1;font-size:13.5px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.tdo-c1 span{font-size:10.5px;color:var(--nhat);flex:none}
.tdo-tt{font-style:normal;font-size:10px;font-weight:700;border-radius:999px;padding:1px 8px;flex:none}
.tdo-c2{display:flex;align-items:center;gap:8px;font-size:11px;color:var(--nhat)}
.tdo-c3{display:flex;align-items:center;gap:8px;font-size:11.5px;color:var(--nhat)}
.tdo-c3 span{flex:1;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.tdo-c3 span.dam{color:var(--muc);font-weight:600}
.tdo-pg{display:flex;gap:3px;flex:none}
.tdo-pg i{width:16px;height:5px;border-radius:3px;background:var(--idle)}
.tdo-pg i.x{background:var(--ok)}.tdo-pg i.c{background:var(--son)}.tdo-pg i.t{background:var(--bad)}
.tdo-gh{background:#fff;border-bottom:1px solid var(--ke);padding:8px max(12px,env(safe-area-inset-right)) 8px max(12px,env(safe-area-inset-left));display:flex;align-items:center;gap:9px;flex:none}
.tdo-gh .mid{flex:1;min-width:0;display:flex;flex-direction:column;gap:4px}
.tdo-gh .l1{display:flex;align-items:center;gap:7px;font-size:11.5px;min-width:0;overflow:hidden}
.tdo-gh .l1 .tdo-tt{flex:none}
.tdo-gh .l1 b{flex:0 1 auto;min-width:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.tdo-gh .l1 span{flex:none;color:var(--nhat);white-space:nowrap}
@media (max-width:340px){.tdo-gh .l1 span{display:none}}
.tdo-gh .tdo-pg i{width:100%;flex:1}
.tdo-gh .tdo-pg{width:100%}
.tdo-m{display:flex;flex-direction:column;align-items:flex-start;max-width:84%;align-self:flex-start}
.tdo-m.me{align-self:flex-end;align-items:flex-end}
.tdo-m.gop{margin-top:-5px}
.tdo-an{font-size:10.5px;margin:0 8px 2px;display:flex;gap:6px;align-items:center;color:var(--nhat)}
.tdo-an b{font-size:11px}
.tdo-an i{font-style:normal;background:var(--nga);border-radius:999px;padding:0 7px;font-size:9.5px;font-weight:600;line-height:15px}
.tdo-bb{background:#fff;border:1px solid var(--ke);border-radius:14px 14px 14px 4px;padding:7px 11px 6px;font-size:13.5px;line-height:1.42;white-space:pre-wrap;overflow-wrap:anywhere;word-break:break-word;color:var(--muc)}
.tdo-m.me .tdo-bb{background:var(--son);border-color:var(--son);color:#fff;border-radius:14px 14px 4px 14px}
.tdo-bb a{color:inherit;text-decoration:underline}
.tdo-tm{float:right;margin:5px 0 -2px 10px;font-size:9.5px;opacity:.65;line-height:1.5}
.tdo-m.tam .tdo-bb{opacity:.7}
.tdo-m.loi .tdo-bb{border-color:var(--bad);background:var(--bad)}
.tdo-lo{font-size:10.5px;color:var(--bad);margin:2px 6px 0}
.tdo-lo button{border:0;background:transparent;color:var(--bad);text-decoration:underline;font-size:10.5px;padding:2px;cursor:pointer}
.tdo-sys{align-self:center;background:var(--nga);color:var(--nhat);border-radius:12px;padding:4px 12px;font-size:11px;text-align:center;max-width:92%;overflow-wrap:anywhere}
.tdo-day{align-self:center;font-size:10.5px;color:var(--nhat);background:rgba(46,42,38,.06);border-radius:999px;padding:2px 11px;margin:6px 0 0}
.tdo-new{display:flex;align-items:center;gap:8px;color:var(--son);font-size:10.5px;font-weight:700;margin:6px 0}
.tdo-new::before,.tdo-new::after{content:"";flex:1;height:1px;background:var(--son);opacity:.35}
.tdo-cu{align-self:center;border:1px solid var(--ke);background:#fff;color:var(--nhat);border-radius:999px;padding:6px 14px;font-size:11.5px;font-weight:600;cursor:pointer}
.tdo-trong{margin:auto;text-align:center;color:var(--nhat);display:flex;flex-direction:column;gap:3px;padding:30px 10px}
.tdo-trong b{color:var(--muc);font-size:13.5px}
.tdo-cp{background:#fff;border-top:1px solid var(--ke);padding:8px max(10px,env(safe-area-inset-right)) calc(8px + env(safe-area-inset-bottom)) max(10px,env(safe-area-inset-left));display:flex;gap:8px;align-items:flex-end;flex:none}
.tdo-cp textarea{flex:1;resize:none;border:1px solid var(--ke);border-radius:20px;padding:9px 14px;font:inherit;font-size:14px;line-height:1.35;max-height:120px;min-height:40px;background:var(--kem);outline:none;display:block}
.tdo-cp textarea:focus{border-color:var(--son)}
.tdo-gui{width:42px;height:42px;border-radius:21px;border:0;background:var(--son);color:#fff;display:grid;place-items:center;cursor:pointer;flex:none}
.tdo-gui:disabled{background:var(--idle);cursor:default}
.tdo-xuong{position:absolute;right:14px;bottom:74px;border:0;background:var(--son);color:#fff;border-radius:999px;padding:7px 13px;font-size:11.5px;font-weight:600;box-shadow:0 2px 8px rgba(0,0,0,.25);cursor:pointer;z-index:2}
.tdo-xuong[hidden]{display:none}
.tdo-sh{position:absolute;inset:0;background:rgba(46,42,38,.5);display:flex;align-items:flex-end;justify-content:center;z-index:5}
.tdo-sh[hidden]{display:none}
.tdo-sc{background:var(--kem);width:100%;max-width:720px;border-radius:18px 18px 0 0;max-height:88%;overflow-y:auto;padding:16px 14px calc(16px + env(safe-area-inset-bottom));display:flex;flex-direction:column;gap:10px}
.tdo-sc h3{margin:0;font-family:Spectral,Georgia,serif;font-size:16px;color:var(--son)}
.tdo-sc p{margin:0;color:var(--nhat);font-size:11.5px}
.tdo-pr{background:#fff;border:1px solid var(--ke);border-radius:12px;padding:9px 10px;display:flex;flex-direction:column;gap:7px}
.tdo-pr>b{font-size:12.5px}
.tdo-ch{display:flex;flex-wrap:wrap;gap:6px}
.tdo-ch button{border:1px solid var(--ke);background:#fff;color:var(--nhat);border-radius:999px;min-height:34px;padding:0 12px;font-size:11.5px;font-weight:600;cursor:pointer;display:inline-flex;align-items:center;gap:4px}
.tdo-ch button.on{background:var(--son);border-color:var(--son);color:#fff}
.tdo-ch button:disabled{opacity:.55;cursor:default}
.tdo-lb{display:flex;gap:8px;align-items:flex-start;font-size:12px;color:var(--muc)}
.tdo-lb input{width:20px;height:20px;margin:0;flex:none;accent-color:var(--son)}
.tdo-ac{display:flex;gap:8px;justify-content:flex-end}
.tdo-er{background:var(--badb);color:var(--bad);border-radius:10px;padding:8px 10px;font-size:12px}
.tdo-dc{padding:0;overflow:hidden}
.tdo-dcb{display:flex;align-items:center;gap:11px;width:100%;text-align:left;background:transparent;border:0;padding:10px 12px;cursor:pointer;min-height:58px;color:inherit;font:inherit}
.tdo-dcb:active{background:var(--nga)}
.tdo-dci{width:38px;height:38px;border-radius:12px;background:var(--son);color:#fff;display:grid;place-items:center;flex:none}
.tdo-dn{position:relative}
@media (max-width:360px){nav.tabs .tab{font-size:10px}.tdo-hb{left:calc(50% + 4px)}}
@media (prefers-reduced-motion:no-preference){.tdo-r,.tdo-c{transition:background-color .15s}}
`;
  const st0 = document.createElement('style'); st0.id = 'tdo-css'; st0.textContent = css; document.head.appendChild(st0);

  /* ---------- dữ liệu: phòng, chủ đề, vai trò ---------- */
  const phKey = (o) => { const k = typeof khCua === 'function' ? khCua(o) : null; return String(k ? k.ma : String(o.ma || '').split(/\s+/)[0]).toUpperCase(); };
  const tomOf = (k) => (X.ds && X.ds.tom && X.ds.tom[k]) || null;
  function chua(k) { const t = tomOf(k); if (!t) return 0; if (X.c && X.c.key === k) return 0; return Math.max(0, (t.n || 0) - (t.d || 0)); }
  function tongChua() { const tom = (X.ds && X.ds.tom) || {}; let n = 0; Object.keys(tom).forEach((k) => { n += chua(k); }); return n; }
  function cacPhong() {
    const d = S.data || {}, m = new Map(), tom = (X.ds && X.ds.tom) || {};
    m.set('CHUNG', { key: 'CHUNG', ten: 'Cả công ty', chung: true, don: [] });
    (d.khach || []).forEach((k) => { const key = String(k.ma || '').toUpperCase(); if (key && !m.has(key)) m.set(key, { key, ten: k.ten || k.ma, don: [] }); });
    (d.orders || []).forEach((o) => { const key = phKey(o); if (!key) return; if (!m.has(key)) m.set(key, { key, ten: key, don: [] }); m.get(key).don.push(o); });
    Object.keys(tom).forEach((k) => { const p = k.split('|')[0]; if (p && !m.has(p)) m.set(p, { key: p, ten: p, don: [] }); });
    const L = [...m.values()];
    L.forEach((r) => { r.chua = 0; r.t = 0; r.nd = ''; r.ai = ''; r.chay = r.don.filter((o) => o.tt !== 'Done' && o.tt !== 'Failed').length; });
    Object.keys(tom).forEach((k) => { const r = m.get(k.split('|')[0]); if (!r) return; const t = tom[k]; r.chua += chua(k); if ((t.t || 0) > r.t) { r.t = t.t; r.nd = t.nd; r.ai = t.ai; } });
    return L;
  }
  const tenDon = (o) => { const m = String(o.ma || '').match(/\s(\d{2})(\d{2})$/); return (o.sp || o.ma) + (m ? ' · T' + m[2] + '/' + m[1] : ''); };
  const RK = { Run: 0, 'Giao hàng': 1, Bid: 2, Done: 3, Failed: 4 };
  function cacChuDe(r) {
    const L = [{ cd: '', ten: 'Chung của khách', o: null }];
    r.don.slice().sort((a, b) => (RK[a.tt] != null ? RK[a.tt] : 5) - (RK[b.tt] != null ? RK[b.tt] : 5) || String(a.han || '9').localeCompare(String(b.han || '9')))
      .forEach((o) => L.push({ cd: o.ma, ten: tenDon(o), o }));
    return L;
  }
  function tienDo(o) {
    try {
      const r = b6(o), cur = r.steps.find((z) => z.so === r.cur) || r.steps[r.steps.length - 1];
      const ket = o.tt === 'Done' ? 'Đã xong' : o.tt === 'Failed' ? 'Không thành' : 'Bước ' + r.cur + '/6 · ' + cur.ten;
      return { buoc: r.steps.map((z) => (z.xong ? 'x' : z.tre ? 't' : z.so === r.cur && o.tt !== 'Done' ? 'c' : '')), nhan: ket };
    } catch (e) { return { buoc: [], nhan: o.tt || '' }; }
  }
  const hieuLuc = (ph) => { const n = (X.ds && X.ds.nhom) || {}; return n[ph] || n['*'] || { Nix: ['Trưởng nhóm'] }; };
  const truongCua = (ph) => { const h = hieuLuc(ph); return Object.keys(h).find((p) => h[p].indexOf('Trưởng nhóm') >= 0) || ''; };
  const vaiCua = (ph, ai) => { const v = hieuLuc(ph)[ai] || []; return v.indexOf('Trưởng nhóm') >= 0 ? 'Trưởng nhóm' : v[0] || ''; };
  const coQuyen = (ph) => me() === 'Nix' || me() === truongCua(ph);
  const dsNguoi = () => (X.ds && X.ds.nguoi && X.ds.nguoi.length ? X.ds.nguoi : ['Nix', 'anh Tâm', 'anh Trung']);
  const dsVT = () => (X.ds && X.ds.vt && X.ds.vt.length ? X.ds.vt : VT);

  /* ---------- thẻ Chat trong từng đơn hàng ---------- */
  const keyDon = (o) => khoa(phKey(o), o.ma);
  function theDonHtml(o) {
    const k = keyDon(o), t = tomOf(k), u = chua(k);
    const xem = t && t.nd ? (t.ai === me() ? 'Bạn: ' : t.ai + ': ') + t.nd : 'Chưa có tin nhắn · bấm để nhắn về đơn này';
    return '<button class="tdo-dcb" data-tdo-dc="' + E(o.ma) + '"><span class="tdo-dci">' + IC.chatS + '</span><span class="tdo-rm"><b>Chat đơn này</b><small class="' + (u ? 'dam' : '') + '">' + E(xem) + '</small></span>'
      + '<span class="tdo-rt"><span>' + E(gioDs(t && t.t)) + '</span>' + (u ? '<i class="tdo-n">' + (u > 99 ? '99+' : u) + '</i>' : '') + '</span></button>';
  }
  function nutDonHtml(o) {
    const u = chua(keyDon(o));
    return '<button class="ib tdo-dn" data-tdo-dn="' + E(o.ma) + '" aria-label="Chat đơn này' + (u ? ' (' + u + ' tin chưa đọc)' : '') + '">' + IC.chatS + (u ? '<span class="bdg">' + (u > 99 ? '99+' : u) + '</span>' : '') + '</button>';
  }
  TR.theDon = (o) => { if (!S || !o) return ''; if (Date.now() - X.dsLuc > 12000) taiDs(); return '<div class="card tdo-dc" data-tdo-dcw="' + E(o.ma) + '">' + theDonHtml(o) + '</div>'; };
  TR.nutDon = (o) => (S && o ? nutDonHtml(o) : '');
  function donCua(ma) { return ((S.data && S.data.orders) || []).find((x) => x.ma === ma); }
  function capThe() {
    if (!S || !S.data) return;
    document.querySelectorAll('[data-tdo-dcw]').forEach((w) => { const o = donCua(w.getAttribute('data-tdo-dcw')); if (o) w.innerHTML = theDonHtml(o); });
    document.querySelectorAll('[data-tdo-dn]').forEach((b) => { const o = donCua(b.getAttribute('data-tdo-dn')); if (o) { const t = document.createElement('div'); t.innerHTML = nutDonHtml(o); b.replaceWith(t.firstChild); } });
  }
  /* mở thẳng chủ đề của đơn từ trang chi tiết đơn; lùi 1 bước là về lại đơn */
  function moDon(ma) {
    const o = donCua(ma); if (!o) { toast('Không thấy đơn này'); return; }
    const ph = phKey(o), r = cacPhong().find((x) => x.key === ph);
    X.p = { key: ph, ten: r ? r.ten : ph, chung: false }; X.c = null; X.vt = null; X.tuDon = true;
    moChuDe(ma);
  }
  TR.moDon = moDon;

  /* ---------- tab: danh sách phòng ---------- */
  function hangPhong(r) {
    const xem = r.nd ? (r.ai === me() ? 'Bạn: ' : r.ai + ': ') + r.nd : (r.chung ? 'Việc chung của Lộc Ấn' : r.chay ? r.chay + ' đơn đang chạy' : r.don.length ? r.don.length + ' đơn đã xong' : 'Chưa có đơn');
    return '<button class="tdo-r" data-tdo-p="' + E(r.key) + '"><span class="tdo-av" style="background:' + (r.chung ? '#2E2A26' : mauPhong(r.key)) + '">' + (r.chung ? IC.users : E(ini(r.ten))) + '</span>'
      + '<span class="tdo-rm"><b>' + E(r.ten) + '</b><small class="' + (r.chua ? 'dam' : '') + '">' + E(xem) + '</small></span>'
      + '<span class="tdo-rt"><span>' + E(gioDs(r.t)) + '</span>' + (r.chua ? '<i class="tdo-n">' + (r.chua > 99 ? '99+' : r.chua) + '</i>' : '') + '</span></button>';
  }
  function dsHtml() {
    if (X.chuaCo) return '<div class="tdo-rong">' + IC.chat + '<b>Chat đang được chuẩn bị</b><span>Máy chủ chưa bật phần chat. Thử lại sau ít phút nhé.</span><button class="tdo-bt" data-tdo-thu>Thử lại</button></div>';
    if (!X.ds) return X.loi ? '<div class="tdo-rong"><b>Chưa tải được</b><span>' + E(X.loi) + '</span><button class="tdo-bt" data-tdo-thu>Thử lại</button></div>' : '<div class="tdo-rong"><span>Đang tải…</span></div>';
    const q = kd(X.loc.trim()), L = cacPhong();
    const khop = (r) => !q || kd(r.ten).indexOf(q) >= 0 || kd(r.key).indexOf(q) >= 0;
    const sx = (a, b) => (b.t || 0) - (a.t || 0) || b.chay - a.chay || String(a.ten).localeCompare(String(b.ten), 'vi');
    const chung = L.find((r) => r.chung), khac = L.filter((r) => !r.chung && khop(r));
    const chinh = khac.filter((r) => r.t || r.chay).sort(sx), phu = khac.filter((r) => !r.t && !r.chay).sort(sx);
    let h = '<div class="tdo-ls">';
    if (khop(chung)) h += hangPhong(chung);
    if (chinh.length) h += '<div class="tdo-hd">Khách hàng</div>' + chinh.map(hangPhong).join('');
    if (phu.length) h += q ? '<div class="tdo-hd">Khác</div>' + phu.map(hangPhong).join('') : '<details class="tdo-det"><summary>Khách chưa có đơn đang chạy (' + phu.length + ')</summary><div class="tdo-ls">' + phu.map(hangPhong).join('') + '</div></details>';
    if (!chinh.length && !phu.length && q) h += '<div class="tdo-rong"><span>Không thấy khách nào khớp “' + E(X.loc) + '”.</span></div>';
    return h + '</div>';
  }
  TR.view = function () {
    if (!S) return '';
    if (Date.now() - X.dsLuc > 12000) taiDs();
    const trong = !X.ds || !Object.keys(X.ds.tom || {}).length;
    return '<section class="tdo-v" aria-label="Chat">'
      + (trong && !X.chuaCo ? '<div class="tdo-note"><b>Chat nội bộ</b><span>Mỗi khách một nhóm, mỗi đơn một chủ đề. Khách hàng và xưởng vẫn trao đổi qua Zalo.</span></div>' : '')
      + '<label class="tdo-s">' + IC.search + '<input id="tdo-loc" type="search" placeholder="Tìm khách hàng…" autocomplete="off" value="' + E(X.loc) + '"></label>'
      + '<div id="tdo-ds">' + dsHtml() + '</div></section>';
  };
  TR.huy = () => { if (!S) return ''; const n = tongChua(); return n ? '<i class="tdo-hb">' + (n > 99 ? '99+' : n) + '</i>' : ''; };
  function capHuy() {
    const b = document.querySelector('.tab[data-view="tr"]'); if (!b) return;
    const n = tongChua(); let i = b.querySelector('.tdo-hb');
    if (!n) { if (i) i.remove(); return; }
    if (!i) { i = document.createElement('i'); i.className = 'tdo-hb'; b.appendChild(i); }
    i.textContent = n > 99 ? '99+' : String(n);
  }

  /* ---------- khung toàn màn hình: phòng và chủ đề ---------- */
  function ov() {
    let o = $id('tdo-ov');
    if (!o) { o = document.createElement('div'); o.id = 'tdo-ov'; o.className = 'tdo-ov'; o.hidden = true; o.setAttribute('role', 'dialog'); o.setAttribute('aria-modal', 'true'); o.setAttribute('aria-label', 'Chat'); document.body.appendChild(o); }
    return o;
  }
  function fitVV() {
    const o = $id('tdo-ov'); if (!o || o.hidden) return;
    const v = window.visualViewport; if (!v) return;
    o.style.height = v.height + 'px'; o.style.top = v.offsetTop + 'px';
    const L = $id('tdo-list'); if (L && X.gan) L.scrollTop = L.scrollHeight;
  }
  function ve() {
    const o = ov();
    if (!X.p) { o.hidden = true; document.documentElement.classList.remove('tdo-khoa'); return; }
    document.documentElement.classList.add('tdo-khoa'); o.hidden = false;
    o.innerHTML = '<div class="tdo-pn">' + (X.c ? khungChuDe() : khungPhong()) + '</div>';
    fitVV();
    if (X.c) {
      const ta = $id('tdo-ta'); if (ta) { ta.value = docNhap(X.c.key); fitTa(ta); }
      capGui(); paintTin({ xuong: true }); capMang();
    }
    if (X.vt) veVT();
  }
  function khungPhong() {
    const r = cacPhong().find((x) => x.key === X.p.key) || { key: X.p.key, ten: X.p.ten, don: [], chay: 0 };
    return '<div class="tdo-h"><button class="tdo-bk" data-tdo-back aria-label="Quay lại">' + IC.back + '</button><div class="tdo-ht"><b>' + E(r.ten) + '</b><small>' + (r.chay ? r.chay + ' đơn đang chạy · ' : '') + dsNguoi().length + ' người</small></div>'
      + '<button class="tdo-hbt" data-tdo-vt>' + IC.users + 'Vai trò</button></div><div class="tdo-bd" id="tdo-pbd">' + thanPhong(r) + '</div><div class="tdo-sh" id="tdo-sh" hidden></div>';
  }
  function thanPhong(r) {
    r = r || cacPhong().find((x) => x.key === X.p.key); if (!r) return '';
    const h = hieuLuc(r.key), roles = dsVT();
    const chips = roles.map((vt) => { const ai = Object.keys(h).filter((p) => h[p].indexOf(vt) >= 0); return '<button class="tdo-vt ' + (vt === 'Trưởng nhóm' ? 'lead ' : '') + (ai.length ? '' : 'rong') + '" data-tdo-vt><i>' + (vt === 'Trưởng nhóm' ? IC.crown + ' ' : '') + E(vt) + '</i>' + (ai.length ? E(ai.join(', ')) : 'chưa phân') + '</button>'; }).join('');
    const L = cacChuDe(r), dang = L.filter((c) => !c.o || (c.o.tt !== 'Done' && c.o.tt !== 'Failed')), xong = L.filter((c) => c.o && (c.o.tt === 'Done' || c.o.tt === 'Failed'));
    return '<div class="tdo-vtb">' + chips + '</div><div class="tdo-hd">Chủ đề</div>' + dang.map((c) => theChuDe(r, c)).join('')
      + (xong.length ? '<details class="tdo-det"><summary>Đơn đã xong (' + xong.length + ')</summary><div class="tdo-ls">' + xong.map((c) => theChuDe(r, c)).join('') + '</div></details>' : '');
  }
  function theChuDe(r, c) {
    const k = khoa(r.key, c.cd), t = tomOf(k), u = chua(k), o = c.o;
    const xem = t && t.nd ? (t.ai === me() ? 'Bạn: ' : t.ai + ': ') + t.nd : 'Chưa có tin nhắn';
    let d2 = '';
    if (o) { const p = tienDo(o); d2 = '<div class="tdo-c2"><div class="tdo-pg" aria-hidden="true">' + p.buoc.map((x) => '<i class="' + x + '"></i>').join('') + '</div><span>' + E(p.nhan) + '</span></div>'; }
    return '<button class="tdo-c" data-tdo-c="' + E(c.cd) + '"><div class="tdo-c1"><b>' + E(c.ten) + '</b>' + (o ? '<i class="tdo-tt ' + (typeof ttCls === 'function' ? ttCls(o) : 't-idle') + '">' + E(o.tt) + '</i>' : '') + '<span>' + E(gioDs(t && t.t)) + '</span></div>'
      + d2 + '<div class="tdo-c3"><span class="' + (u ? 'dam' : '') + '">' + E(xem) + '</span>' + (u ? '<i class="tdo-n">' + (u > 99 ? '99+' : u) + '</i>' : '') + '</div></button>';
  }
  function ghimHtml() {
    const c = X.c, o = c.cd && S.data && (S.data.orders || []).find((x) => x.ma === c.cd); if (!o) return '';
    const p = tienDo(o);
    return '<div class="tdo-gh" id="tdo-gh"><div class="mid"><div class="l1"><i class="tdo-tt ' + (typeof ttCls === 'function' ? ttCls(o) : 't-idle') + '">' + E(o.tt) + '</i><b>' + E(p.nhan) + '</b>' + (o.han ? '<span>Hạn giao ' + E(String(o.han).slice(8, 10) + '/' + String(o.han).slice(5, 7)) + '</span>' : '') + '</div>'
      + '<div class="tdo-pg" aria-hidden="true">' + p.buoc.map((x) => '<i class="' + x + '"></i>').join('') + '</div></div><button class="tdo-bt" data-tdo-don>Mở đơn</button></div>';
  }
  function khungChuDe() {
    const c = X.c;
    return '<div class="tdo-h"><button class="tdo-bk" data-tdo-back aria-label="Quay lại">' + IC.back + '</button><div class="tdo-ht"><b>' + E(c.tenCd || c.tenPh) + '</b><small>' + (c.cd ? E(c.tenPh) : c.ph === 'CHUNG' ? 'Mọi người trong Lộc Ấn' : 'Việc chung với khách') + '</small></div>'
      + (c.ph !== 'CHUNG' ? '<button class="tdo-hbt" data-tdo-vt aria-label="Vai trò trong nhóm">' + IC.users + '</button>' : '') + '</div>'
      + '<div class="tdo-net" id="tdo-net" hidden>Mất kết nối. Đang thử lại…</div>' + ghimHtml()
      + '<div class="tdo-bd" id="tdo-list" aria-live="polite"></div><button class="tdo-xuong" id="tdo-xuong" data-tdo-xuong hidden>↓ Tin mới</button>'
      + '<div class="tdo-cp"><textarea id="tdo-ta" rows="1" maxlength="4000" placeholder="' + (c.cd ? 'Nhắn về đơn này…' : 'Nhắn cho cả nhóm…') + '" enterkeyhint="enter" autocomplete="off"></textarea><button class="tdo-gui" id="tdo-gui" data-tdo-gui aria-label="Gửi" disabled>' + IC.send + '</button></div>'
      + '<div class="tdo-sh" id="tdo-sh" hidden></div>';
  }

  /* ---------- tin nhắn ---------- */
  function htmlTin(st) {
    const ms = st.m, c = X.c;
    if (!st.ok && !ms.length) return '<div class="tdo-trong"><span>' + (st.loi ? E(st.loi) : 'Đang tải tin nhắn…') + '</span>' + (st.loi ? '<button class="tdo-bt" data-tdo-thu>Thử lại</button>' : '') + '</div>';
    let h = '';
    if (!st.het && ms.some((m) => m.id)) h += '<button class="tdo-cu" data-tdo-cu>Xem tin cũ hơn</button>';
    if (!ms.length) h += '<div class="tdo-trong"><b>Chưa có tin nhắn</b><span>Viết dòng đầu tiên cho ' + (c.cd ? 'đơn này' : 'nhóm') + '.</span></div>';
    const u0 = st.u0 || 0, chia = u0 > 0 && u0 < ms.length ? ms.length - u0 : -1;
    let ngay = '', tr = null;
    ms.forEach((m, i) => {
      const nh = ngayNhan(m.t); if (nh !== ngay) { ngay = nh; tr = null; h += '<div class="tdo-day">' + E(nh) + '</div>'; }
      if (i === chia) { h += '<div class="tdo-new">Tin mới</div>'; tr = null; }
      if (m.lo === 'sys') { h += '<div class="tdo-sys">' + E(m.nd) + '</div>'; tr = null; return; }
      const mine = m.ai === me(), gop = tr && tr.ai === m.ai && m.t - tr.t < 240000;
      const vai = c.ph !== 'CHUNG' ? vaiCua(c.ph, m.ai) : '';
      h += '<div class="tdo-m' + (mine ? ' me' : '') + (gop ? ' gop' : '') + (m.tam ? ' tam' : '') + (m.loi ? ' loi' : '') + '">'
        + (!mine && !gop ? '<div class="tdo-an"><b style="color:' + mauNguoi(m.ai) + '">' + E(m.ai) + '</b>' + (vai ? '<i>' + E(vai) + '</i>' : '') + '</div>' : '')
        + '<div class="tdo-bb">' + vanBan(m.nd) + '<span class="tdo-tm">' + hhmm(m.t || Date.now()) + (mine ? (m.loi ? ' ⚠' : m.tam ? ' ◌' : ' ✓') : '') + '</span></div>'
        + (m.loi ? '<div class="tdo-lo">Chưa gửi được · <button data-tdo-lai="' + E(m.cid) + '">Gửi lại</button> · <button data-tdo-bo="' + E(m.cid) + '">Xoá</button></div>' : '') + '</div>';
      tr = m;
    });
    return h;
  }
  function paintTin(opt) {
    opt = opt || {};
    const L = $id('tdo-list'); if (!L || !X.c) return;
    const st = X.tin[X.c.key]; if (!st) return;
    const gan = L.scrollHeight - L.scrollTop - L.clientHeight < 100, h0 = L.scrollHeight, y0 = L.scrollTop;
    L.innerHTML = htmlTin(st);
    if (opt.xuong || X.keo || gan) { L.scrollTop = L.scrollHeight; X.keo = false; X.moi = 0; X.gan = true; }
    else if (opt.truoc) { L.scrollTop = y0 + (L.scrollHeight - h0); }
    else { L.scrollTop = y0; X.moi += opt.moi || 0; X.gan = false; }
    capPill();
  }
  function capPill() { const b = $id('tdo-xuong'); if (!b) return; b.hidden = !(X.moi > 0); if (X.moi > 0) b.textContent = '↓ ' + X.moi + ' tin mới'; }
  function capMang() { const n = $id('tdo-net'); if (n) n.hidden = X.mang; }
  function capGhim() {
    const g = $id('tdo-gh'), moi = X.c && ghimHtml(); if (!X.c) return;
    if (g && moi) { const t = document.createElement('div'); t.innerHTML = moi; g.replaceWith(t.firstChild); }
  }
  function hopTin(st, r) {
    const co = new Set(st.m.filter((x) => x.id).map((x) => x.id)); let them = 0;
    (r.m || []).forEach((m) => {
      if (co.has(m.id)) return; co.add(m.id);
      const i = m.cid ? st.m.findIndex((x) => !x.id && x.cid === m.cid) : -1;
      if (i >= 0) st.m[i] = m; else { st.m.push(m); if (m.ai !== me()) them++; }
    });
    st.m.sort((a, b) => (a.id || 1e15) - (b.id || 1e15) || (a.t || 0) - (b.t || 0));
    return them;
  }
  function daDoc(k) { const t = tomOf(k); if (t) { t.d = t.n; capHuy(); capThe(); } }
  async function taiTin(truoc) {
    const c = X.c; if (!c) return;
    const st = X.tin[c.key] || (X.tin[c.key] = { m: [], last: 0, het: false, ok: false, dang: false, u0: 0 });
    if (st.dang) return; st.dang = true;
    try {
      const body = { action: 'trtin', phong: c.ph, chude: c.cd };
      if (truoc) body.truoc = truoc; else if (st.ok) body.sau = st.last || 0;
      const r = await apiT(body);
      X.mang = true; st.loi = '';
      const them = hopTin(st, r);
      if (!truoc && (r.last || 0) > (st.last || 0)) st.last = r.last;
      if (!st.ok || truoc) st.het = !!r.het;
      const dau = !st.ok; st.ok = true;
      daDoc(c.key);
      if (X.c && X.c.key === c.key) { paintTin(dau ? { xuong: true } : { truoc: !!truoc, moi: them }); capMang(); if (them && !dau) capGui(); }
    } catch (e) {
      X.mang = false; st.loi = (e && e.message) || 'Lỗi mạng';
      if (X.c && X.c.key === c.key) { capMang(); if (!st.ok) paintTin(); }
    } finally { st.dang = false; }
  }
  const docNhap = (k) => store.get('la-tdo-' + k) || '';
  function luuNhap(v) { if (X.c) store.set('la-tdo-' + X.c.key, v ? v : null); }
  function fitTa(t) { const gan = X.gan; t.style.height = 'auto'; t.style.height = Math.min(t.scrollHeight, 120) + 'px'; const L = $id('tdo-list'); if (L && gan) L.scrollTop = L.scrollHeight; }
  function capGui() { const b = $id('tdo-gui'), t = $id('tdo-ta'); if (b && t) b.disabled = !t.value.trim(); }
  async function gui() {
    const ta = $id('tdo-ta'), c = X.c; if (!ta || !c) return;
    const nd = ta.value.trim(); if (!nd) return;
    const st = X.tin[c.key] || (X.tin[c.key] = { m: [], last: 0, het: false, ok: false, dang: false, u0: 0 });
    const m = { id: 0, cid: cid(), t: Date.now(), ai: me(), nd, lo: 'text', tam: true };
    st.m.push(m); ta.value = ''; luuNhap(''); fitTa(ta); capGui(); X.keo = true; paintTin();
    await guiTin(c, st, m);
  }
  async function guiTin(c, st, m) {
    m.tam = true; m.loi = '';
    if (X.c && X.c.key === c.key) paintTin();
    try {
      const r = await apiT({ action: 'trgui', phong: c.ph, chude: c.cd, nd: m.nd, cid: m.cid, ten: c.tenPh, tcd: c.cd ? c.tenCd : '' }, 30000);
      X.mang = true;
      const j = st.m.indexOf(m), dup = st.m.findIndex((x) => x !== m && x.cid === m.cid && x.id);
      if (dup >= 0) { if (j >= 0) st.m.splice(j, 1); } else if (j >= 0) st.m[j] = r.m;
      st.m.sort((a, b) => (a.id || 1e15) - (b.id || 1e15) || (a.t || 0) - (b.t || 0));
      if (!X.ds) X.ds = { tom: {}, nhom: {}, nguoi: [], vt: [] };
      if (r.tom) X.ds.tom[c.key] = r.tom; else { const t = tomOf(c.key); if (t) { t.n++; t.d = t.n; } }
    } catch (e) { m.tam = false; m.loi = (e && e.message) || 'Lỗi'; X.mang = !/kết nối|fetch|network|Failed/i.test(m.loi) && X.mang; }
    if (X.c && X.c.key === c.key) { paintTin(); capMang(); }
    capHuy(); capThe();
  }

  /* ---------- vai trò ---------- */
  function moVT() {
    const ph = X.p && X.p.key; if (!ph || ph === 'CHUNG') return;
    const h = hieuLuc(ph), nhom = {}; dsNguoi().forEach((p) => { nhom[p] = (h[p] || []).slice(); });
    X.vt = { ph, nhom, md: false, loi: '', luu: false }; veVT();
  }
  function veVT() {
    const sh = $id('tdo-sh'); if (!sh) return;
    const v = X.vt; if (!v) { sh.hidden = true; sh.innerHTML = ''; return; }
    const ten = (cacPhong().find((r) => r.key === v.ph) || { ten: v.ph }).ten, ok = coQuyen(v.ph);
    sh.hidden = false;
    sh.innerHTML = '<div class="tdo-sc" role="document"><h3>Vai trò trong nhóm ' + E(ten) + '</h3>'
      + '<p>' + (ok ? 'Chọn vai trò cho từng người. Mỗi nhóm có đúng 1 trưởng nhóm.' : 'Chỉ trưởng nhóm (' + E(truongCua(v.ph) || 'chưa có') + ') hoặc anh Nix được đổi vai trò.') + '</p>'
      + dsNguoi().map((p) => '<div class="tdo-pr"><b style="color:' + mauNguoi(p) + '">' + E(p) + '</b><div class="tdo-ch">' + dsVT().map((vt) => '<button data-tdo-vtc="' + E(p) + '|' + E(vt) + '" class="' + ((v.nhom[p] || []).indexOf(vt) >= 0 ? 'on' : '') + '" ' + (ok ? '' : 'disabled') + '>' + (vt === 'Trưởng nhóm' ? IC.crown : '') + E(vt) + '</button>').join('') + '</div></div>').join('')
      + (ok ? '<label class="tdo-lb"><input type="checkbox" id="tdo-md" ' + (v.md ? 'checked' : '') + '><span>Dùng cách phân vai này làm mặc định cho các khách chưa phân vai</span></label>' : '')
      + (v.loi ? '<div class="tdo-er">' + E(v.loi) + '</div>' : '')
      + '<div class="tdo-ac"><button class="tdo-bt" data-tdo-vtx>' + (ok ? 'Huỷ' : 'Đóng') + '</button>' + (ok ? '<button class="tdo-bt pri" data-tdo-vtl ' + (v.luu ? 'disabled' : '') + '>' + (v.luu ? 'Đang lưu…' : 'Lưu') + '</button>' : '') + '</div></div>';
  }
  function chonVT(p, vt) {
    const v = X.vt; if (!v || !coQuyen(v.ph)) return;
    const a = v.nhom[p] = v.nhom[p] || [], i = a.indexOf(vt);
    if (vt === 'Trưởng nhóm') {
      if (i >= 0) { toast('Chọn người khác làm trưởng nhóm để đổi'); return; }
      Object.keys(v.nhom).forEach((q) => { v.nhom[q] = v.nhom[q].filter((x) => x !== 'Trưởng nhóm'); });
      v.nhom[p].push('Trưởng nhóm');
    } else if (i >= 0) a.splice(i, 1); else a.push(vt);
    v.loi = ''; veVT();
  }
  async function luuVT() {
    const v = X.vt; if (!v || v.luu) return;
    const nhom = {}; Object.keys(v.nhom).forEach((p) => { if (v.nhom[p].length) nhom[p] = v.nhom[p]; });
    if (Object.keys(nhom).filter((p) => nhom[p].indexOf('Trưởng nhóm') >= 0).length !== 1) { v.loi = 'Cần chọn đúng 1 trưởng nhóm.'; veVT(); return; }
    v.luu = true; veVT();
    try {
      const r = await apiT({ action: 'trvt', phong: v.ph, nhom, macdinh: !!v.md });
      if (!X.ds) X.ds = { tom: {}, nhom: {}, nguoi: [], vt: [] };
      X.ds.nhom = X.ds.nhom || {}; X.ds.nhom[v.ph] = r.nhom; if (v.md) X.ds.nhom['*'] = r.nhom;
      X.vt = null; veVT(); toast('Đã lưu vai trò');
      if (X.p && !X.c) { const b = $id('tdo-pbd'); if (b) b.innerHTML = thanPhong(); }
      if (X.c) paintTin();
      taiDs();
    } catch (e) { v.luu = false; v.loi = (e && e.message) || 'Chưa lưu được'; veVT(); }
  }

  /* ---------- điều hướng ---------- */
  function dayLS() { try { history.pushState({ tdo: 1 }, ''); X.hd++; } catch (e) {} }
  function moPhong(key, tuLS) {
    const r = cacPhong().find((x) => x.key === key); if (!r) { toast('Không thấy nhóm này'); return; }
    X.p = { key: r.key, ten: r.ten, chung: !!r.chung }; X.c = null; X.vt = null; X.tuDon = false;
    if (r.chung) { moChuDe('', tuLS); return; }
    if (!tuLS) dayLS();
    ve(); vongDs(); taiDs();
  }
  function moChuDe(cd, tuLS) {
    const p = X.p; if (!p) return;
    const r = cacPhong().find((x) => x.key === p.key), o = cd && r && r.don.find((x) => x.ma === cd);
    const u0 = chua(khoa(p.key, cd)); /* đếm trước khi đánh dấu chủ đề đang mở, vì chua() trả 0 cho chủ đề đang mở */
    X.c = { key: khoa(p.key, cd), ph: p.key, cd: cd || '', tenPh: p.ten, tenCd: p.chung ? 'Cả công ty' : cd ? (o ? tenDon(o) : cd) : 'Chung của khách' };
    const st = X.tin[X.c.key] || (X.tin[X.c.key] = { m: [], last: 0, het: false, ok: false, dang: false, u0: 0 });
    st.u0 = u0;
    X.moi = 0; X.gan = true; X.vt = null;
    if (!tuLS) dayLS();
    ve(); taiTin(); vongTin(); vongDs();
  }
  function buoc() {
    if (X.vt) { X.vt = null; veVT(); return; }
    if (X.c && X.tuDon) { X.tuDon = false; X.p = X.c = null; clearTimeout(X.tdTin); ve(); capHuy(); capThe(); return; }
    if (X.c && !X.p.chung) { X.c = null; clearTimeout(X.tdTin); ve(); capHuy(); capThe(); return; }
    X.p = X.c = null; clearTimeout(X.tdTin); ve(); capHuy(); capThe();
    if (S.view === 'tr') { const d = $id('tdo-ds'); if (d) d.innerHTML = dsHtml(); }
  }
  function lui() { if (X.vt) { X.vt = null; veVT(); return; } if (X.hd > 0) history.back(); else buoc(); }
  function thoat() { const n = X.hd; X.hd = 0; X.tuDon = false; X.p = X.c = X.vt = null; clearTimeout(X.tdTin); ve(); capThe(); if (n) { try { history.go(-n); } catch (e) {} } }
  window.addEventListener('popstate', () => { if (!X.p) { X.hd = 0; return; } if (X.hd > 0) X.hd--; buoc(); });
  TR.moKhoa = function (k) {
    if (!S) return;
    if (!S.data) { S.moTr = k; return; }
    const i = String(k || '').indexOf('|'), ph = i < 0 ? String(k || '') : k.slice(0, i), cd = i < 0 ? '' : k.slice(i + 1);
    if (!ph) return;
    if (X.c && X.c.key === khoa(ph, cd)) { taiTin(); return; }
    const hd = X.hd; if (X.p) { X.p = X.c = X.vt = null; }
    X.tuDon = false; moPhong(ph, hd > 0);
    if (X.p && !X.p.chung) { if (cd || true) moChuDe(cd, hd > 0); }
  };
  TR.ping = function () { if (!S || !X.chay) return; taiDs(); if (X.c) taiTin(); };

  /* ---------- tải danh sách và nhịp cập nhật ---------- */
  function taiDs() {
    if (X.dangDs) return X.dangDs;
    X.dangDs = (async () => {
      try {
        const r = await apiT({ action: 'trds' });
        X.ds = r; X.loi = ''; X.chuaCo = false; X.dsLuc = Date.now(); X.mang = true;
      } catch (e) {
        const m = (e && e.message) || '';
        if (/Không rõ thao tác/i.test(m)) X.chuaCo = true; else if (!/mã đăng nhập/i.test(m)) X.loi = m;
      }
      capHuy(); capThe();
      const d = $id('tdo-ds'); if (d && S.view === 'tr') d.innerHTML = dsHtml();
      if (X.p && !X.c) { const b = $id('tdo-pbd'); if (b) b.innerHTML = thanPhong(); }
      if (X.c) capGhim();
    })().finally(() => { X.dangDs = null; });
    return X.dangDs;
  }
  function vongDs() {
    clearTimeout(X.tdDs); if (!X.chay) return;
    const gian = X.chuaCo ? 300000 : X.c ? 25000 : X.p || S.view === 'tr' ? 15000 : 40000;
    X.tdDs = setTimeout(async () => { if (S.data && S.code && vis()) await taiDs(); vongDs(); }, gian);
  }
  function vongTin() {
    clearTimeout(X.tdTin); if (!X.chay || !X.c) return;
    X.tdTin = setTimeout(async () => { if (S.data && S.code && vis() && X.c) await taiTin(); vongTin(); }, X.mang ? 4000 : 9000);
  }
  document.addEventListener('visibilitychange', () => { if (!vis() || !X.chay || !S.data) return; taiDs(); if (X.c) { taiTin(); vongTin(); } vongDs(); });
  if (window.visualViewport) { window.visualViewport.addEventListener('resize', fitVV); window.visualViewport.addEventListener('scroll', fitVV); }
  TR.init = function () {
    if (!S || !S.data) return;
    if (!X.chay) { X.chay = true; taiDs(); vongDs(); }
    if (!X.daUrl) {
      X.daUrl = true;
      const q = new URLSearchParams(location.search);
      if (q.has('tr')) { const k = q.get('tr'); try { history.replaceState(null, '', location.pathname); } catch (e) {} S.view = 'tr'; store.set('la-view', 'tr'); render(); TR.moKhoa(k); }
    }
    if (S.moTr != null) { const k = S.moTr; S.moTr = null; if (S.view !== 'tr') { S.view = 'tr'; store.set('la-view', 'tr'); render(); } TR.moKhoa(k); }
  };

  /* ---------- sự kiện ---------- */
  document.addEventListener('click', (e) => {
    const t = e.target.closest ? e.target.closest('[data-tdo-p],[data-tdo-c],[data-tdo-back],[data-tdo-don],[data-tdo-vt],[data-tdo-vtx],[data-tdo-vtl],[data-tdo-vtc],[data-tdo-lai],[data-tdo-bo],[data-tdo-cu],[data-tdo-xuong],[data-tdo-thu],[data-tdo-gui],[data-tdo-dc],[data-tdo-dn]') : null;
    if (!t) { if (e.target.id === 'tdo-sh' && X.vt) { X.vt = null; veVT(); } else if (e.target.id === 'tdo-ov' && X.p && matchMedia('(min-width:900px)').matches) lui(); return; }
    if (t.hasAttribute('data-tdo-dc') || t.hasAttribute('data-tdo-dn')) { moDon(t.getAttribute('data-tdo-dc') || t.getAttribute('data-tdo-dn')); return; }
    if (t.hasAttribute('data-tdo-p')) { moPhong(t.getAttribute('data-tdo-p')); return; }
    if (t.hasAttribute('data-tdo-c')) { moChuDe(t.getAttribute('data-tdo-c')); return; }
    if (t.hasAttribute('data-tdo-back')) { lui(); return; }
    if (t.hasAttribute('data-tdo-don')) { const ma = X.c && X.c.cd; if (ma) { thoat(); S.open = ma; render(); } return; }
    if (t.hasAttribute('data-tdo-vt')) { moVT(); return; }
    if (t.hasAttribute('data-tdo-vtx')) { X.vt = null; veVT(); return; }
    if (t.hasAttribute('data-tdo-vtl')) { luuVT(); return; }
    if (t.hasAttribute('data-tdo-vtc')) { const s = t.getAttribute('data-tdo-vtc'), i = s.indexOf('|'); chonVT(s.slice(0, i), s.slice(i + 1)); return; }
    if (t.hasAttribute('data-tdo-lai')) { const c = X.c, st = c && X.tin[c.key], m = st && st.m.find((x) => x.cid === t.getAttribute('data-tdo-lai')); if (m) guiTin(c, st, m); return; }
    if (t.hasAttribute('data-tdo-bo')) { const c = X.c, st = c && X.tin[c.key]; if (st) { st.m = st.m.filter((x) => x.cid !== t.getAttribute('data-tdo-bo')); paintTin(); } return; }
    if (t.hasAttribute('data-tdo-cu')) { const st = X.c && X.tin[X.c.key], p = st && st.m.find((x) => x.id); if (p) taiTin(p.id); return; }
    if (t.hasAttribute('data-tdo-xuong')) { const L = $id('tdo-list'); if (L) L.scrollTop = L.scrollHeight; X.moi = 0; X.gan = true; capPill(); return; }
    if (t.hasAttribute('data-tdo-thu')) { X.chuaCo = false; X.loi = ''; taiDs(); if (X.c) { const st = X.tin[X.c.key]; if (st) st.loi = ''; taiTin(); } return; }
    if (t.hasAttribute('data-tdo-gui')) { gui(); const ta = $id('tdo-ta'); if (ta && matchMedia('(pointer:fine)').matches) ta.focus(); return; }
  });
  document.addEventListener('input', (e) => {
    const t = e.target;
    if (t.id === 'tdo-ta') { fitTa(t); luuNhap(t.value); capGui(); }
    else if (t.id === 'tdo-loc') { X.loc = t.value; const d = $id('tdo-ds'); if (d) d.innerHTML = dsHtml(); }
  });
  document.addEventListener('change', (e) => { if (e.target.id === 'tdo-md' && X.vt) X.vt.md = e.target.checked; });
  document.addEventListener('keydown', (e) => {
    if (e.target && e.target.id === 'tdo-ta' && e.key === 'Enter' && !e.shiftKey && !e.isComposing && matchMedia('(pointer:fine)').matches) { e.preventDefault(); gui(); return; }
    if (e.key === 'Escape' && X.p) { e.stopPropagation(); lui(); }
  }, true);
  const lg = $id('tdo-ov'); if (lg) lg.remove();
  document.addEventListener('scroll', (e) => { const L = $id('tdo-list'); if (L && e.target === L) { X.gan = L.scrollHeight - L.scrollTop - L.clientHeight < 100; if (X.gan) { X.moi = 0; capPill(); } } }, true);
})();
