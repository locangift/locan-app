/* Lộc Ấn · Chat (chat nội bộ) · module 1 · 23/12/2026
 * Tab "Chat": khách hàng → đơn hàng → tin nhắn, tag @tên và @Lisa (báo cáo tức thì từ dữ liệu app), việc có timeline.
 * Máy chủ: TraoDoi.gs (lệnh trds / trtin / trgui / trvt / trlisa / trviec / trviecdoi).
 * Dùng từ index.html: S, api, esc, store, toast, khCua, b6, ttCls, render, tien, conThu, soTien. Mọi lớp CSS bắt đầu bằng "tdo-".
 * Máy chủ chưa có phần này (lệnh lạ) thì tab báo "đang chuẩn bị", không làm hỏng app.
 */
(function () {
  'use strict';
  if (window.TR) return;
  const TR = (window.TR = { ver: 1 });
  /* index.html đặt toàn bộ mã trong một khối riêng nên module nhận các hàm cần dùng qua TR.bind() */
  let S, api, esc, store, toast, khCua, b6, ttCls, render, moTB, tien, conThu, soTien, upChat, dsDon, moAnh, moFile, kbS, tenUp, luuChat, dkT, lapKh, loaiDoanF, loaiTu, loaiDs, tenLoaiUp, tenLoaiNgan;
  TR.bind = (h) => { S = h.S; api = h.api; esc = h.esc; store = h.store; toast = h.toast; khCua = h.khCua; b6 = h.b6; ttCls = h.ttCls; render = h.render; moTB = h.moTB; tien = h.tien; conThu = h.conThu; soTien = h.soTien; upChat = h.upChat; dsDon = h.dsDon; moAnh = h.moAnh; moFile = h.moFile; kbS = h.kbS; tenUp = h.tenUp; luuChat = h.luuChat; dkT = h.dkT; lapKh = h.lapKh; loaiDoanF = h.loaiDoanF; loaiTu = h.loaiTu; loaiDs = h.loaiDs; tenLoaiUp = h.tenLoaiUp; tenLoaiNgan = h.tenLoaiNgan; TR.moTB = (m) => moTB(m); };
  const VT = ['Trưởng nhóm', 'Sales', 'Production', 'Thiết kế', 'Thu chi'];
  const X = {
    ds: null, loi: '', chuaCo: false, dsLuc: 0, dangDs: null,
    p: null, c: null, tin: {}, loc: '', hd: 0, chay: false, mang: true, vt: null, moi: 0, keo: false, daUrl: false,
    tdDs: 0, tdTin: 0,
    tab: 'chat', muc: 'chat', loai: 'toi', mo: {}, mt: null, vf: null, vdang: {}, lisaDang: {}, lisaThu: {}, vsig: '', dk: {}, sel: '', fu: {}, lu: {}, lisaLuu: {}, lisaXong: {}, tl: {}, lp: 0, nhay: false, vl: null, tepUp: {}, guiDang: false,
    tim: {}, timBan: {}, timDang: {}, ver4: false,
    dl: {}, luuT: {}, nenLuc: {}, nenDang: false, dsHyd: false
  };
  TR._s = X;
  TR._S = () => S; /* chỉ để bài thử đọc số liệu */
  TR._ht = () => { const st = X.c && X.tin[X.c.key]; return st ? htmlTin(st) : ''; }; /* chỉ để bài thử so danh sách đã vẽ với bản vẽ mới hoàn toàn */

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
    chat: '<svg width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 5h14a1 1 0 0 1 1 1v9a1 1 0 0 1-1 1h-8l-4.5 3.5V16H5a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1z"/><path d="M8 9.5h8M8 12.5h5"/></svg>',
    at: '<svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="3.6"/><path d="M15.6 8.4v5.2a2.4 2.4 0 0 0 4.8 0V12a8.4 8.4 0 1 0-3.3 6.7"/></svg>',
    viec: '<svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="4.5" y="4" width="15" height="16.5" rx="2.4"/><path d="M8.5 9.2l1.7 1.7 3.1-3.3M8.5 15h7"/></svg>',
    cong: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg>',
    clip: '<svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20.5 11.5l-8.6 8.6a5.2 5.2 0 0 1-7.4-7.4l8.8-8.8a3.5 3.5 0 0 1 5 5l-8.8 8.8a1.8 1.8 0 0 1-2.5-2.5l8-8"/></svg>',
    reply: '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 14 4 9l5-5"/><path d="M4 9h10a6 6 0 0 1 6 6v3"/></svg>',
    tim: '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/></svg>',
    timS: '<svg width="12" height="12" viewBox="0 0 24 24" fill="currentColor" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round" aria-hidden="true"><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/></svg>',
    copy: '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="8.5" y="8.5" width="11" height="11" rx="2.2"/><path d="M15.5 8.5V6.7a2.2 2.2 0 0 0-2.2-2.2H6.7a2.2 2.2 0 0 0-2.2 2.2v6.6a2.2 2.2 0 0 0 2.2 2.2h1.8"/></svg>',
    tick: '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>',
    sao: '<svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 2.5l1.9 5.6 5.6 1.9-5.6 1.9L12 17.5l-1.9-5.6L4.5 10l5.6-1.9z"/><path d="M18.5 15l.8 2.2 2.2.8-2.2.8-.8 2.2-.8-2.2-2.2-.8 2.2-.8z"/></svg>'
  };

  /* ---------- CSS ---------- */
  const css = `
nav.tabs{grid-template-columns:minmax(0,1fr) minmax(0,1fr) minmax(0,1.4fr) minmax(0,1fr) minmax(0,1fr);gap:4px}
nav.tabs .tab{position:relative;padding-left:2px;padding-right:2px}
nav.tabs .tab[data-view="tr"]{min-height:56px;font-size:13px;font-weight:700;gap:2px;border-width:2px}
nav.tabs .tab[data-view="tr"] svg{width:27px;height:27px}
nav.tabs .tab[data-view="tr"] .tdo-hb{top:3px;left:calc(50% + 10px);min-width:20px;height:20px;border-radius:10px;font-size:11.5px;line-height:20px}
.tdo-hb{position:absolute;top:2px;left:calc(50% + 6px);min-width:16px;height:16px;border-radius:8px;background:#fff;color:var(--son);font-style:normal;font-size:9.5px;font-weight:700;line-height:16px;text-align:center;padding:0 4px;box-shadow:0 0 0 1.5px var(--son)}
.tab[aria-current=page] .tdo-hb{background:var(--son);color:#fff;box-shadow:0 0 0 1.5px var(--kem)}
.tdo-v{display:flex;flex-direction:column;gap:8px}
.tdo-note{background:#fff;border:1px dashed var(--ke);border-radius:14px;padding:11px 13px;display:flex;flex-direction:column;gap:2px;font-size:12px;color:var(--nhat)}
.tdo-note b{color:var(--son);font-size:13px}
.tdo-s{display:flex;align-items:center;gap:8px;background:#fff;border:1px solid var(--ke);border-radius:12px;padding:0 12px;height:40px;color:var(--nhat)}
.tdo-s input{flex:1;border:0;outline:0;background:transparent;font-size:16px;height:38px}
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
.tdo-m{display:flex;flex-direction:column;align-items:flex-start;max-width:96%;align-self:flex-start}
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
.tdo-cp textarea{flex:1;resize:none;border:1px solid var(--ke);border-radius:20px;padding:9px 14px;font:inherit;font-size:16px;line-height:1.3;max-height:120px;min-height:40px;background:var(--kem);outline:none;display:block}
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
.tdo-bd[hidden],.tdo-cp[hidden],.tdo-vp[hidden]{display:none}
.tdo-cp{position:relative}
.tdo-ib{width:38px;height:38px;border-radius:19px;border:1px solid var(--ke);background:var(--kem);color:var(--son);display:grid;place-items:center;cursor:pointer;flex:none;padding:0}
.tdo-ib:active{background:var(--nga)}
.tdo-mt{position:absolute;left:max(10px,env(safe-area-inset-left));right:max(10px,env(safe-area-inset-right));bottom:100%;margin-bottom:6px;background:#fff;border:1px solid var(--ke);border-radius:14px;box-shadow:0 6px 22px rgba(46,42,38,.22);padding:4px;display:flex;flex-direction:column;z-index:4;max-height:240px;overflow-y:auto}
.tdo-mt[hidden]{display:none}
.tdo-mt button{display:flex;align-items:center;gap:10px;width:100%;text-align:left;background:transparent;border:0;border-radius:10px;padding:6px 8px;cursor:pointer;min-height:46px}
.tdo-mt button.on,.tdo-mt button:active{background:var(--nga)}
.tdo-mt .tdo-av{width:32px;height:32px;border-radius:16px;font-size:11px}
.tdo-mt .tdo-rm b{font-size:13px}
.tdo-nh{background:#F3E4C8;color:#6B3A00;border-radius:6px;padding:0 3px;font-weight:600}
.tdo-nh.me{background:var(--son);color:#fff}
.tdo-nh.li{background:#FBE9B7;color:#7A4B00}
.tdo-m.me .tdo-nh{background:rgba(255,255,255,.24);color:#fff}
.tdo-m.me .tdo-nh.me{background:rgba(255,255,255,.36)}
.tdo-atb{font-style:normal;font-size:10.5px;font-weight:800;min-width:19px;height:19px;border-radius:10px;background:var(--warn);color:#fff;display:inline-grid;place-items:center;padding:0 5px}
.tdo-m.lisa{align-self:flex-start;max-width:98%}
.tdo-m.lisa .tdo-bb{background:#FFF8E8;border-color:#E6D3A3;border-left:4px solid var(--vang);border-radius:6px 14px 14px 6px}
.tdo-m.lisa .tdo-an{align-items:center}
.tdo-m.lisa .tdo-an b{color:#8A5A00;display:inline-flex;align-items:center;gap:4px}
.tdo-m.lisa .tdo-an i{background:#F6E7C2;color:#7A4B00}
.tdo-tb{display:flex;gap:6px;background:#fff;border-bottom:1px solid var(--ke);padding:6px max(12px,env(safe-area-inset-right)) 6px max(12px,env(safe-area-inset-left));flex:none}
.tdo-tb button,.tdo-seg button{flex:1;display:inline-flex;align-items:center;justify-content:center;gap:6px;min-height:36px;border:1px solid var(--ke);background:var(--kem);color:var(--nhat);border-radius:999px;font-size:12px;font-weight:600;cursor:pointer}
.tdo-tb button[aria-selected=true],.tdo-seg button[aria-selected=true]{background:var(--son);border-color:var(--son);color:#fff}
.tdo-tb .tdo-n,.tdo-seg .tdo-n{min-width:17px;height:17px;font-size:9.5px;padding:0 5px}
.tdo-tb button[aria-selected=true] .tdo-n,.tdo-seg button[aria-selected=true] .tdo-n{background:#fff;color:var(--son)}
.tdo-n.bad{background:var(--bad)}
.tdo-tb button[aria-selected=true] .tdo-n.bad,.tdo-seg button[aria-selected=true] .tdo-n.bad{background:#fff;color:var(--bad)}
.tdo-seg{display:flex;gap:6px}
.tdo-cp{flex-wrap:wrap}
@media (max-width:360px){.tdo-cp{gap:6px}.tdo-cp .tdo-ib{width:34px;height:34px;border-radius:17px}}
.tdo-bb{-webkit-user-select:text;user-select:text}
.tdo-dk{flex:0 0 100%;display:flex;gap:8px;overflow-x:auto;padding:2px 2px 4px;-webkit-overflow-scrolling:touch}
.tdo-dk[hidden]{display:none}
.tdo-dki{position:relative;flex:none;width:64px;height:64px;border:1px solid var(--ke);border-radius:12px;background:var(--nga);display:grid;place-items:center;overflow:hidden;color:var(--son)}
.tdo-dki img{width:100%;height:100%;object-fit:cover;display:block}
.tdo-dki.f{width:158px;display:flex;align-items:center;gap:8px;padding:0 26px 0 8px;background:#fff;text-align:left}
.tdo-dki .ex,.tdo-fc .ex{flex:none;width:34px;height:40px;border-radius:7px;background:var(--son);color:#fff;display:grid;place-items:center;font-size:10px;font-weight:800;letter-spacing:.3px}
.tdo-dki .tx,.tdo-fc .tx{min-width:0;display:flex;flex-direction:column;gap:1px}
.tdo-dki .tx b{font-size:11.5px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;color:var(--muc)}
.tdo-dki .tx small{font-size:10px;color:var(--nhat)}
.tdo-dki .sp{width:18px;height:18px;border-radius:9px;border:2px solid var(--ke);border-top-color:var(--son);animation:tdo-q .8s linear infinite}
@keyframes tdo-q{to{transform:rotate(360deg)}}
.tdo-dkx{position:absolute;top:3px;right:3px;width:22px;height:22px;border-radius:11px;border:0;background:rgba(46,42,38,.74);color:#fff;font-size:11px;line-height:1;padding:0;cursor:pointer;display:grid;place-items:center}
.tdo-dkx::after{content:"";position:absolute;inset:-9px}
.tdo-bf{padding:4px 4px 5px;white-space:normal}
.tdo-bf .tdo-ct{padding:4px 7px 0;white-space:pre-wrap;overflow-wrap:anywhere}
.tdo-bf .tdo-tm{display:block;float:none;text-align:right;margin:2px 6px 0}
.tdo-gr{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:3px;width:min(240px,calc(100vw - 140px))}
.tdo-gr.n1{grid-template-columns:minmax(0,1fr)}
.tdo-gi{position:relative;border:0;padding:0;margin:0;background:var(--nga);border-radius:10px;overflow:hidden;aspect-ratio:1/1;cursor:zoom-in;display:block;color:var(--nhat);font:inherit;font-size:11px}
.tdo-gr.n1 .tdo-gi{aspect-ratio:4/3}
.tdo-gi.cho{display:grid;place-items:center}
.tdo-gi img{width:100%;height:100%;object-fit:cover;display:block}
.tdo-fc{display:flex;align-items:center;gap:9px;width:min(250px,calc(100vw - 140px));text-align:left;border:0;background:rgba(46,42,38,.07);border-radius:10px;padding:7px 9px;margin-top:3px;color:inherit;cursor:pointer;font:inherit}
.tdo-gr+.tdo-fc{margin-top:4px}
.tdo-m.me .tdo-fc{background:rgba(255,255,255,.16)}
.tdo-m.me .tdo-fc .ex{background:#fff;color:var(--son)}
.tdo-fc b{display:block;font-size:12.5px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.tdo-fc small{font-size:10.5px;opacity:.75}
.tdo-up{margin:4px 8px 0;font-size:10.5px;display:flex;align-items:center;gap:8px;color:var(--nhat)}
.tdo-up i{flex:1;height:4px;border-radius:2px;background:rgba(46,42,38,.15);overflow:hidden;font-style:normal}
.tdo-up u{display:block;height:100%;background:var(--vang);text-decoration:none;transition:width .2s}
.tdo-up button{border:0;background:transparent;color:var(--son);text-decoration:underline;font-size:10.5px;padding:4px;cursor:pointer}
.tdo-ac2{display:flex;gap:6px;margin:4px 4px 0}
.tdo-ac2 button{border:1px solid var(--ke);background:#fff;color:var(--son);border-radius:999px;min-height:32px;padding:0 13px;font-size:11.5px;font-weight:600;cursor:pointer;display:inline-flex;align-items:center;gap:6px}
.tdo-ac2 .pri{background:var(--son);border-color:var(--son);color:#fff}
.tdo-m{position:relative;touch-action:pan-y}
.tdo-row{position:relative;max-width:100%;display:flex;flex-direction:row;align-items:center;gap:4px}
.tdo-m.me .tdo-row{flex-direction:row-reverse}
.tdo-row>.tdo-bb{min-width:0;flex:0 1 auto}
.tdo-m.sw{transition:none}
.tdo-m.sw-end{transition:transform .18s ease-out}
.tdo-sw{position:absolute;left:-38px;top:50%;width:28px;height:28px;margin-top:-14px;border-radius:14px;background:var(--nga);color:var(--son);display:grid;place-items:center;opacity:var(--sw,0);transform:scale(calc(.6 + var(--sw,0) * .4));pointer-events:none}
/* nut ben canh moi tin (23/12/2026 anh Nix: giong Zalo): Tra loi, Giao viec, Tha tim; tin cua minh nam ben trai */
.tdo-sb{flex:none;display:flex;align-items:center;gap:3px}
.tdo-sb button{width:26px;height:26px;border-radius:13px;border:0;background:rgba(46,42,38,.07);color:var(--nhat);display:grid;place-items:center;padding:0;cursor:pointer;opacity:.78;transition:opacity .12s,background .12s,color .12s}
.tdo-sb button:hover,.tdo-sb button:focus-visible{opacity:1;background:var(--nga);color:var(--son)}
.tdo-sb button:active{background:var(--son);color:#fff;opacity:1}
.tdo-sb .tdo-tmb.on{color:#C2334B;opacity:1;background:rgba(194,51,75,.12)}
.tdo-sb .tdo-tmb.on svg{fill:currentColor}
.tdo-hc{border:1px solid var(--ke);background:#fff;color:#C2334B;border-radius:999px;min-height:22px;padding:0 9px 0 7px;font-size:10.5px;font-weight:600;display:inline-flex;align-items:center;gap:4px;margin:-4px 8px 0;cursor:pointer;box-shadow:0 1px 2px rgba(46,42,38,.12);position:relative}
.tdo-hc span{color:var(--muc);max-width:170px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.tdo-sn{align-self:flex-end;display:flex;align-items:center;gap:3px;margin:-5px 4px 0;color:var(--nhat);font-size:10px;cursor:pointer;background:none;border:0;padding:2px;font-family:inherit}
.tdo-sn i{width:16px;height:16px;border-radius:8px;color:#fff;font-style:normal;font-size:8.5px;font-weight:700;display:grid;place-items:center;line-height:1}
.tdo-sn em{font-style:normal;font-size:9.5px}
.tdo-qt{display:flex;align-items:center;gap:8px;text-align:left;white-space:normal;border-left:3px solid var(--qc,var(--son));background:rgba(46,42,38,.07);border-radius:4px 8px 8px 4px;padding:4px 8px;margin:0 0 5px;cursor:pointer;min-width:120px;max-width:100%;box-sizing:border-box}
.tdo-m.me .tdo-qt{background:rgba(255,255,255,.17);border-left-color:#fff}
.tdo-qt .qb{flex:1;min-width:0;display:flex;flex-direction:column;gap:1px}
.tdo-qt .qb b{font-size:11.5px;line-height:1.3;color:var(--qc,var(--son));white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.tdo-m.me .tdo-qt .qb b{color:#fff}
.tdo-qt .qb span{font-size:12px;line-height:1.3;opacity:.82;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden;overflow-wrap:anywhere}
.tdo-qt img{width:38px;height:38px;border-radius:6px;object-fit:cover;flex:none;display:block}
.tdo-bf .tdo-qt{margin:2px 3px 5px}
.tdo-rp{flex:0 0 100%;display:flex;align-items:center;gap:8px;background:var(--kem);border:1px solid var(--ke);border-left:3px solid var(--qc,var(--son));border-radius:8px 12px 12px 8px;padding:5px 6px 5px 10px;box-sizing:border-box}
.tdo-rp[hidden]{display:none}
.tdo-rp .qb{flex:1;min-width:0;display:flex;flex-direction:column;gap:1px}
.tdo-rp .qb b{font-size:11.5px;color:var(--qc,var(--son));white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.tdo-rp .qb span{font-size:12px;color:var(--nhat);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.tdo-rp img{width:36px;height:36px;border-radius:6px;object-fit:cover;flex:none}
.tdo-rpx{position:relative;flex:none;width:28px;height:28px;border-radius:14px;border:0;background:rgba(46,42,38,.12);color:var(--muc);font-size:12px;line-height:1;padding:0;cursor:pointer;display:grid;place-items:center}
.tdo-rpx::after{content:"";position:absolute;inset:-8px}
@keyframes tdo-hl{0%,55%{box-shadow:0 0 0 4px rgba(214,163,36,.6)}100%{box-shadow:0 0 0 4px rgba(214,163,36,0)}}
.tdo-bb.tdo-hl{animation:tdo-hl 1.9s ease-out}
.tdo-bf .tdo-gi,.tdo-bf .tdo-fc{-webkit-touch-callout:none;-webkit-user-select:none;user-select:none}
.tdo-keo{position:absolute;inset:0;z-index:7;background:rgba(142,42,30,.1);border:3px dashed var(--son);display:grid;place-items:center;color:var(--son);font-weight:700;font-size:15px;pointer-events:none;text-align:center;padding:20px}
.tdo-sm{background:#fff;border:1px solid var(--ke);border-left:4px solid var(--warn);border-radius:12px;padding:8px 8px 8px 12px;display:flex;align-items:center;gap:10px;font-size:12px}
.tdo-sm.bad{border-left-color:var(--bad)}
.tdo-sm span{flex:1;min-width:0}
.tdo-vp{display:flex;flex-direction:column;gap:8px}
.tdo-vh{display:flex;align-items:center;gap:8px}
.tdo-vh b{flex:1;font-size:13px}
.tdo-vc{background:#fff;border:1px solid var(--ke);border-left:4px solid var(--idle);border-radius:12px;padding:9px 11px;display:flex;flex-direction:column;gap:5px}
.tdo-vc.lam{border-left-color:var(--run)}
.tdo-vc.xong{border-left-color:var(--ok);background:#FBFAF7}
.tdo-vc.tre{border-left-color:var(--bad)}
.tdo-vc1{display:flex;align-items:flex-start;gap:8px}
.tdo-vc1 b{flex:1;font-size:13px;line-height:1.35;overflow-wrap:anywhere}
.tdo-vc.xong .tdo-vc1 b{text-decoration:line-through;color:var(--nhat)}
.tdo-tg{font-style:normal;font-size:10px;font-weight:700;border-radius:999px;padding:1px 8px;flex:none;line-height:16px;white-space:nowrap}
.tdo-tg.moi{background:var(--nga);color:var(--nhat)}
.tdo-tg.lam{background:var(--runb);color:var(--run)}
.tdo-tg.xong{background:var(--okb);color:var(--ok)}
.tdo-vc2{font-size:11.5px;color:var(--nhat);display:flex;flex-wrap:wrap;gap:3px 10px;align-items:center}
.tdo-vc2 .tre{color:var(--bad);font-weight:700}
.tdo-vc2 .nay{color:var(--warn);font-weight:700}
.tdo-vc3{font-size:11.5px;color:var(--muc);white-space:pre-wrap;overflow-wrap:anywhere}
.tdo-vc4{font-size:10.5px;color:var(--nhat)}
.tdo-vc4 button{border:0;background:transparent;padding:0;color:var(--son);font-size:10.5px;font-weight:600;text-decoration:underline;cursor:pointer}
.tdo-va{display:flex;flex-wrap:wrap;gap:6px;margin-top:2px}
.tdo-vb{border:1px solid var(--son);background:#fff;color:var(--son);border-radius:999px;min-height:32px;padding:0 12px;font-size:11.5px;font-weight:600;cursor:pointer;display:inline-flex;align-items:center;gap:4px}
.tdo-vb.pri{background:var(--son);color:#fff}
.tdo-vb.nhe{border-color:var(--ke);color:var(--nhat)}
.tdo-vb:disabled{opacity:.5;cursor:default}
.tdo-ng{display:inline-flex;gap:3px;align-items:center}
.tdo-ng i{font-style:normal;width:18px;height:18px;border-radius:9px;color:#fff;font-size:8px;font-weight:700;display:inline-grid;place-items:center}
.tdo-mv{align-self:stretch;max-width:100%}
.tdo-mvh{font-size:10.5px;color:var(--nhat);margin:0 4px 3px}
.tdo-mvh b{color:var(--muc)}
.tdo-bgs{display:inline-flex;gap:4px;align-items:center}
.tdo-v[hidden]{display:none}
.tdo-c2.vs{color:var(--run);font-weight:600}
.tdo-c2.vs.bad{color:var(--bad)}
.tdo-rm small.vs{color:var(--run);font-weight:600}
.tdo-rm small.vs.bad{color:var(--bad)}
.tdo-fl{display:flex;flex-direction:column;gap:4px;font-size:11.5px;color:var(--nhat);font-weight:600}
.tdo-fl input,.tdo-fl textarea,.tdo-dt input{border:1px solid var(--ke);border-radius:10px;background:#fff;padding:8px 11px;font:inherit;font-size:16px;color:var(--muc);outline:none;width:100%;min-height:42px}
.tdo-fl input:focus,.tdo-fl textarea:focus,.tdo-dt input:focus{border-color:var(--son)}
.tdo-fl textarea{resize:none;line-height:1.4}
.tdo-sc select{border:1px solid var(--ke);border-radius:10px;background:#fff;padding:8px 11px;font:inherit;font-size:16px;color:var(--muc);outline:none;width:100%;min-height:42px}
.tdo-sc select:focus{border-color:var(--son)}
.tdo-sc .tdo-pr>b{overflow-wrap:anywhere}
.tdo-lt{position:absolute;left:5px;bottom:5px;max-width:calc(100% - 10px);background:rgba(46,42,38,.74);color:#fff;font-style:normal;font-size:9.5px;font-weight:600;border-radius:999px;padding:2px 7px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.tdo-dt{display:grid;grid-template-columns:1fr 1fr;gap:8px}
.tdo-dt label{display:flex;flex-direction:column;gap:4px;font-size:11.5px;color:var(--nhat);font-weight:600}
.tdo-xo{border:0;background:transparent;color:var(--bad);font-size:12px;font-weight:600;text-decoration:underline;cursor:pointer;padding:6px 2px;margin-right:auto}
.tdo-tl{background:#fff;border:1px solid var(--ke);border-radius:14px;overflow:hidden}
.tdo-tlt{display:flex;align-items:baseline;justify-content:space-between;gap:8px;padding:8px 12px 7px}
.tdo-tlt b{font-size:12.5px}
.tdo-tlt small{font-size:10.5px;color:var(--nhat)}
.tdo-tls{overflow-x:auto;-webkit-overflow-scrolling:touch;overscroll-behavior-x:contain}
.tdo-tlw{position:relative}
.tdo-tlh{display:flex;height:34px;border-top:1px solid var(--ke);border-bottom:1px solid var(--ke);background:var(--kem)}
.tdo-tlc,.tdo-tll{width:104px;flex:none;position:sticky;left:0;z-index:3;background:#fff}
.tdo-tlc{background:var(--kem);font-size:10px;color:var(--nhat);font-weight:600;display:flex;align-items:center;padding:0 8px;border-right:1px solid var(--ke)}
.tdo-tld{display:flex;flex:none}
.tdo-tld span{width:28px;flex:none;text-align:center;font-size:10px;line-height:1.15;color:var(--muc);padding-top:4px;display:flex;flex-direction:column;align-items:center}
.tdo-tld span small{font-size:8.5px;color:var(--nhat)}
.tdo-tld span.we{background:rgba(46,42,38,.05)}
.tdo-tld span.td{background:var(--son);color:#fff}
.tdo-tld span.td small{color:#fff;opacity:.85}
.tdo-tld span.mo{font-weight:700}
.tdo-tlb{position:relative}
.tdo-tlg{position:absolute;top:0;bottom:0;pointer-events:none;z-index:0}
.tdo-tlg i{position:absolute;top:0;bottom:0;width:28px}
.tdo-tlg i.we{background:rgba(46,42,38,.045)}
.tdo-tlg i.td{background:rgba(142,42,30,.09);border-left:2px solid var(--son)}
.tdo-tlg i.dl{width:0;border-left:2px dashed var(--son)}
.tdo-tlr{display:flex;height:40px;border-bottom:1px solid #F1EADF;position:relative;z-index:1}
.tdo-tlr:last-child{border-bottom:0}
.tdo-tll{padding:4px 8px;display:flex;flex-direction:column;justify-content:center;border:0;border-right:1px solid var(--ke);gap:1px;text-align:left;cursor:pointer;font:inherit;color:inherit}
.tdo-tll b{font-size:11.5px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;display:block}
.tdo-tll small{font-size:9.5px;color:var(--nhat);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;display:block}
.tdo-bar{font-style:normal;position:absolute;top:11px;height:18px;border-radius:9px;background:var(--idle);color:var(--muc);font-size:9.5px;font-weight:700;display:flex;align-items:center;justify-content:flex-end;padding:0 7px;overflow:hidden;white-space:nowrap}
.tdo-bar.lam{background:var(--run);color:#fff}
.tdo-bar.xong{background:#9CC9AE;color:#1F5B38}
.tdo-bar.tre{background:var(--bad);color:#fff}
.tdo-bar.nay{background:#E0A93B;color:#3D2A00}
.tdo-lg{display:flex;flex-wrap:wrap;gap:4px 12px;padding:7px 12px;font-size:10px;color:var(--nhat);border-top:1px solid var(--ke)}
.tdo-lg i{display:inline-block;width:10px;height:10px;border-radius:5px;margin-right:4px;vertical-align:-1px}
/* tab Chat to hơn: ô tìm, nút Hội thoại | Việc, hàng khách, tiêu đề nhóm */
.tdo-s{height:48px;border-radius:14px;padding:0 14px}
.tdo-s input{height:46px;font-size:16px}
.tdo-seg button{min-height:46px;font-size:15px}
.tdo-seg .tdo-n{min-width:21px;height:21px;font-size:11.5px;padding:0 6px}
.tdo-sm{font-size:13.5px;padding:11px 10px 11px 14px}
.tdo-kh{gap:14px;padding:12px 14px;min-height:78px;border-radius:16px}
.tdo-kh .tdo-av{width:52px;height:52px;border-radius:26px;font-size:16px}
.tdo-kh .tdo-rm{gap:3px}
.tdo-kh .tdo-rm b{font-size:17px}
.tdo-kh .tdo-rm small{font-size:13.5px}
.tdo-kh .tdo-rt{font-size:12.5px;gap:7px}
.tdo-kh .tdo-n,.tdo-kh .tdo-atb{min-width:27px;height:27px;border-radius:14px;font-size:14px;padding:0 8px}
.tdo-kh .tdo-n.z{background:transparent;color:#A39A8E;box-shadow:inset 0 0 0 1.5px var(--ke);font-weight:600;min-width:24px;height:24px;font-size:12.5px}
.tdo-grp{display:flex;flex-direction:column;gap:6px}
.tdo-grph{display:flex;align-items:center;gap:9px;margin:16px 2px 2px;min-height:34px;font-size:13.5px;color:var(--nhat)}
.tdo-grph b{font-size:17px;font-weight:700;color:var(--muc)}
.tdo-grpi{width:32px;height:32px;border-radius:16px;display:grid;place-items:center;flex:none;background:var(--nga);color:var(--nhat)}
.grpRun .tdo-grpi{background:var(--runb);color:var(--run)}.grpRun .tdo-grph b{color:var(--run)}
.grpBid .tdo-grpi{background:var(--okb);color:var(--ok)}.grpBid .tdo-grph b{color:var(--ok)}
.grpFailed .tdo-grpi,.grpChua .tdo-grpi{background:#EEE9E1;color:#8B8378}
.tdo-grpc{font-weight:600;margin-right:auto}
.tdo-grpu{font-style:normal;font-size:12.5px;font-weight:700;background:var(--son);color:#fff;border-radius:999px;padding:3px 11px;white-space:nowrap}
button.tdo-grpt{width:100%;text-align:left;background:#fff;border:1px solid var(--ke);border-radius:16px;padding:8px 14px;margin:10px 0 0;min-height:58px;cursor:pointer;font-family:inherit}
button.tdo-grpt:active{background:var(--nga)}
.grpFailed button.tdo-grpt,.grpChua button.tdo-grpt{border-style:dashed}
.tdo-grpv{display:inline-flex;color:var(--nhat);transition:transform .15s}
.tdo-grp.mo .tdo-grpv{transform:rotate(90deg)}
button.tdo-grpt:focus-visible{outline:2px solid var(--vang);outline-offset:2px}
@media (min-width:900px){.tdo-v{max-width:780px;width:100%;margin-left:auto;margin-right:auto}}
@media (max-width:360px){nav.tabs .tab{font-size:10px}.tdo-hb{left:calc(50% + 4px)}nav.tabs .tab[data-view="tr"]{font-size:12.5px}nav.tabs .tab[data-view="tr"] .tdo-hb{left:calc(50% + 8px)}.tdo-kh{gap:11px;padding:10px 11px;min-height:70px}.tdo-kh .tdo-av{width:46px;height:46px;border-radius:23px;font-size:15px}.tdo-kh .tdo-rm b{font-size:16px}.tdo-kh .tdo-rm small{font-size:13px}}
@media (prefers-reduced-motion:no-preference){.tdo-r,.tdo-c{transition:background-color .15s}}
`;
  const st0 = document.createElement('style'); st0.id = 'tdo-css'; st0.textContent = css; document.head.appendChild(st0);

  /* ---------- dữ liệu: phòng, chủ đề, vai trò ---------- */
  const phKey = (o) => { const k = typeof khCua === 'function' ? khCua(o) : null; return String(k ? k.ma : String(o.ma || '').split(/\s+/)[0]).toUpperCase(); };
  const tomOf = (k) => (X.ds && X.ds.tom && X.ds.tom[k]) || null;
  function chua(k) { const t = tomOf(k); if (!t) return 0; if (X.c && X.c.key === k) return 0; return Math.max(0, (t.n || 0) - (t.d || 0)); }
  function tongChua() { const tom = (X.ds && X.ds.tom) || {}; let n = 0; Object.keys(tom).forEach((k) => { n += chua(k); }); return n; }
  /* Nhóm của đơn: Giao hàng tính chung vào Run (như tab Tổng quan); trạng thái lạ cũng coi là đang chạy */
  const nhomDon = (o) => (o.tt === 'Bid' ? 'Bid' : o.tt === 'Done' ? 'Done' : o.tt === 'Failed' ? 'Failed' : 'Run');
  function cacPhong() {
    const d = S.data || {}, m = new Map(), tom = (X.ds && X.ds.tom) || {};
    m.set('CHUNG', { key: 'CHUNG', ten: 'Cả công ty', chung: true, don: [] });
    (d.khach || []).forEach((k) => { const key = String(k.ma || '').toUpperCase(); if (key && !m.has(key)) m.set(key, { key, ten: k.ten || k.ma, don: [] }); });
    (d.orders || []).forEach((o) => { const key = phKey(o); if (!key) return; if (!m.has(key)) m.set(key, { key, ten: key, don: [] }); m.get(key).don.push(o); });
    Object.keys(tom).forEach((k) => { const p = k.split('|')[0]; if (p && !m.has(p)) m.set(p, { key: p, ten: p, don: [] }); });
    const L = [...m.values()];
    L.forEach((r) => {
      r.chua = 0; r.t = 0; r.nd = ''; r.ai = ''; r.nhac = false; r.chay = r.don.filter((o) => o.tt !== 'Done' && o.tt !== 'Failed').length;
      r.mix = { Run: 0, Bid: 0, Done: 0, Failed: 0 }; r.don.forEach((o) => { r.mix[nhomDon(o)]++; });
      r.nh = r.chung ? '' : (['Run', 'Bid', 'Done', 'Failed'].find((k) => r.mix[k] > 0) || 'Chua');
    });
    Object.keys(tom).forEach((k) => { const r = m.get(k.split('|')[0]); if (!r) return; const t = tom[k]; r.chua += chua(k); if (coNhac(k)) r.nhac = true; if ((t.t || 0) > r.t) { r.t = t.t; r.nd = t.nd; r.ai = t.ai; } });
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

  /* ---------- ngày tháng ---------- */
  const localIso = () => { const d = new Date(); return d.getFullYear() + '-' + p2(d.getMonth() + 1) + '-' + p2(d.getDate()); };
  const homNayIso = () => (S.data && /^\d{4}-\d{2}-\d{2}$/.test(S.data.today || '') ? S.data.today : localIso());
  const days = (a, b) => Math.round((Date.parse(a + 'T00:00:00Z') - Date.parse(b + 'T00:00:00Z')) / 864e5);
  const addIso = (iso, n) => new Date(Date.parse(iso + 'T00:00:00Z') + n * 864e5).toISOString().slice(0, 10);
  const dmI = (iso) => (iso ? String(iso).slice(8, 10) + '/' + String(iso).slice(5, 7) : '');
  const THU = ['CN', 'T2', 'T3', 'T4', 'T5', 'T6', 'T7'];
  const GW = 28; /* bề rộng 1 ngày trên timeline (px) */
  const dmMs = (ms) => p2(new Date(ms).getDate()) + '/' + p2(new Date(ms).getMonth() + 1);
  const tenNgan = (p) => String(p || '').replace(/^anh\s+/i, '');
  const tenPhong = (ph) => { if (ph === 'CHUNG') return 'Cả công ty'; const r = cacPhong().find((x) => x.key === ph); return r ? r.ten : ph; };
  const tenCdOf = (ph, cd) => { if (!cd) return ph === 'CHUNG' ? 'Cả công ty' : 'Chung của khách'; const o = donCua(cd); return o ? tenDon(o) : cd; };

  /* ---------- việc có timeline (dữ liệu từ máy chủ: X.ds.viec) ---------- */
  const TT_NHAN = { moi: 'Chưa làm', lam: 'Đang làm', xong: 'Xong', huy: 'Huỷ' };
  const dsViec = () => (X.ds && X.ds.viec) || [];
  const timViec = (id) => dsViec().find((v) => v.id === id);
  const viecCua = (ph, cd) => dsViec().filter((v) => v.ph === ph && v.cd === (cd || ''));
  const dangMo = (v) => v.tt !== 'xong' && v.tt !== 'huy';
  const duocDoi = (v) => { const m = me(); return m === 'Nix' || m === v.tao || v.ng.indexOf(m) >= 0 || m === truongCua(v.ph); };
  function tinhHan(v) {
    if (v.tt === 'xong') return { cls: 'ok', txt: v.xl ? 'xong ' + dmMs(v.xl) : 'đã xong' };
    const d = days(v.han, homNayIso());
    if (d < 0) return { cls: 'tre', txt: 'trễ ' + (-d) + ' ngày' };
    if (d === 0) return { cls: 'nay', txt: 'hạn hôm nay' };
    if (d === 1) return { cls: 'nay', txt: 'hạn ngày mai' };
    return { cls: '', txt: 'còn ' + d + ' ngày' };
  }
  function tomViec(L) {
    const mo = L.filter(dangMo), t = homNayIso();
    const gan = mo.slice().sort((a, b) => a.han.localeCompare(b.han))[0];
    return { n: mo.length, tre: mo.filter((v) => v.han < t).length, nay: mo.filter((v) => v.han === t).length, gan: gan ? gan.han : '' };
  }
  function chuViec(L) {
    const k = tomViec(L); if (!k.n) return '';
    return k.n + ' việc mở' + (k.tre ? ' · ' + k.tre + ' trễ' : k.nay ? ' · ' + k.nay + ' đến hạn hôm nay' : k.gan ? ' · gần nhất ' + dmI(k.gan) : '');
  }
  const vsig = () => JSON.stringify(dsViec().map((v) => [v.id, v.tt, v.bd, v.han, v.ten, v.ng.join(','), v.ghi]));
  const coNhac = (k) => { const n = X.ds && X.ds.nhac && X.ds.nhac[k]; if (!n) return false; if (X.c && X.c.key === k) return false; const t = tomOf(k); return n > (t ? t.d || 0 : 0); };

  /* ---------- tag @tên: tìm trong câu chữ (không phân biệt dấu, hoa thường) ---------- */
  const LISA = 'Lisa';
  const dsTag = () => dsNguoi().concat([LISA]);
  const bietDanh = (ten) => { const f = kd(ten), a = [f]; if (/^anh /.test(f)) a.push(f.slice(4)); return a.sort((x, y) => y.length - x.length); };
  /* chữ thường, bỏ dấu, từng ký tự một → vị trí khớp 1-1 với bản gốc để cắt/tô sáng đúng chỗ */
  function gap(s) {
    let o = '';
    for (let i = 0; i < s.length; i++) { const ch = s.charAt(i); if (ch === 'đ' || ch === 'Đ') { o += 'd'; continue; } o += ch.normalize('NFD').charAt(0).toLowerCase().charAt(0) || ch; }
    return o;
  }
  function timNhac(text) {
    const s = String(text || '').normalize('NFC'), f = gap(s), vt = [], ten = [], ros = dsTag().map((t) => ({ t, al: bietDanh(t) }));
    let i = 0;
    while ((i = f.indexOf('@', i)) >= 0) {
      const truoc = i > 0 ? f.charAt(i - 1) : '';
      let hit = null;
      if (!truoc || /[\s(\[{"'“‘,;:!?\-–—]/.test(truoc)) {
        ros.forEach((r) => r.al.forEach((a) => {
          if (f.substr(i + 1, a.length) === a) { const sau = f.charAt(i + 1 + a.length); if (!sau || !/[a-z0-9_]/.test(sau)) { if (!hit || a.length > hit.len) hit = { t: r.t, len: a.length }; } }
        }));
      }
      if (hit) { vt.push({ i, j: i + 1 + hit.len, ten: hit.t }); if (ten.indexOf(hit.t) < 0) ten.push(hit.t); i += 1 + hit.len; } else i++;
    }
    return { s, vt, ten };
  }
  function vanBanNhac(src) {
    const t = timNhac(src); if (!t.vt.length) return vanBan(t.s);
    let h = '', p = 0;
    t.vt.forEach((v) => { h += vanBan(t.s.slice(p, v.i)) + '<span class="tdo-nh' + (v.ten === me() ? ' me' : '') + (v.ten === LISA ? ' li' : '') + '">' + E(t.s.slice(v.i, v.j)) + '</span>'; p = v.j; });
    return h + vanBan(t.s.slice(p));
  }

  /* ---------- thẻ Chat trong từng đơn hàng ---------- */
  const badgeHtml = (u, nhac) => ((u || nhac) ? '<span class="tdo-bgs">' + (nhac ? '<i class="tdo-atb" aria-label="Có tin nhắc đến anh">@</i>' : '') + (u ? '<i class="tdo-n">' + (u > 99 ? '99+' : u) + '</i>' : '') + '</span>' : '');
  const keyDon = (o) => khoa(phKey(o), o.ma);
  function theDonHtml(o) {
    const k = keyDon(o), t = tomOf(k), u = chua(k), vl = viecCua(phKey(o), o.ma), vc = chuViec(vl);
    const xem = t && t.nd ? (t.ai === me() ? 'Bạn: ' : t.ai + ': ') + t.nd : 'Chưa có tin nhắn · bấm để nhắn về đơn này';
    return '<button class="tdo-dcb" data-tdo-dc="' + E(o.ma) + '"><span class="tdo-dci">' + IC.chatS + '</span><span class="tdo-rm"><b>Chat đơn này</b><small class="' + (u ? 'dam' : '') + '">' + E(xem) + '</small>' + (vc ? '<small class="vs' + (tomViec(vl).tre ? ' bad' : '') + '">' + E(vc) + '</small>' : '') + '</span>'
      + '<span class="tdo-rt"><span>' + E(gioDs(t && t.t)) + '</span>' + badgeHtml(u, coNhac(k)) + '</span></button>';
  }
  function nutDonHtml(o) {
    const u = chua(keyDon(o));
    return '<button class="ib tdo-dn" data-tdo-dn="' + E(o.ma) + '" aria-label="Chat đơn này' + (u ? ' (' + u + ' tin chưa đọc)' : '') + '">' + IC.chatS + (u ? '<span class="bdg">' + (u > 99 ? '99+' : u) + '</span>' : '') + '</button>';
  }
  /* nút Chat trên thẻ đơn ở Tổng quan (thay vòng tròn %): icon + chữ Chat + số tin chưa đọc; bấm mở đúng chat của đơn, lùi 1 bước là về Tổng quan */
  function nutTheHtml(o) {
    const k = keyDon(o), u = chua(k), nh = coNhac(k), ic = IC.chatS.replace('width="20" height="20"', 'width="18" height="18"');
    return '<span class="cht' + (u ? ' co' : '') + '" role="button" tabindex="0" data-cardchat="' + E(o.ma) + '" data-s="' + u + (nh ? '@' : '') + '" aria-label="Chat đơn ' + E(o.ma) + (u ? ' (' + u + ' tin chưa đọc' + (nh ? ', có tin nhắc đến anh' : '') + ')' : '') + '" title="Chat đơn này">'
      + ic + '<b>Chat</b>' + (u ? '<i class="bdg' + (nh ? ' at' : '') + '">' + (nh ? '@' : '') + (u > 99 ? '99+' : u) + '</i>' : '') + '</span>';
  }
  function lamMoiDs() { const n = Date.now(); if (n - X.dsLuc > 20000 && n - (X.dsTry || 0) > 8000) { X.dsTry = n; taiDs(); } }
  TR.nutThe = (o) => { if (!S || !o) return ''; lamMoiDs(); return nutTheHtml(o); };
  TR.theDon = (o) => { if (!S || !o) return ''; if (Date.now() - X.dsLuc > 12000) taiDs(); return '<div class="card tdo-dc" data-tdo-dcw="' + E(o.ma) + '">' + theDonHtml(o) + '</div>'; };
  TR.nutDon = (o) => (S && o ? nutDonHtml(o) : '');
  function donCua(ma) { return ((S.data && S.data.orders) || []).find((x) => x.ma === ma); }
  function capThe() {
    if (!S || !S.data) return;
    document.querySelectorAll('[data-tdo-dcw]').forEach((w) => { const o = donCua(w.getAttribute('data-tdo-dcw')); if (o) w.innerHTML = theDonHtml(o); });
    document.querySelectorAll('[data-cardchat]').forEach((b) => { const o = donCua(b.getAttribute('data-cardchat')); if (!o) return; const w = document.createElement('div'); w.innerHTML = nutTheHtml(o); const n = w.firstChild; if (n && n.getAttribute('data-s') !== b.getAttribute('data-s')) b.replaceWith(n); });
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

  /* ---------- tab: danh sách khách, chia theo Run, Bid, Done, Failed ---------- */
  const spr = (n, z) => '<svg width="' + z + '" height="' + z + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><use href="#i-' + n + '"/></svg>';
  /* thứ tự hiển thị: Run trước, rồi Bid; Done và Failed thu gọn (bấm mới xổ ra); khách chưa có đơn nào xếp riêng, cũng thu gọn */
  const NHOM = [
    { k: 'Run', ic: 'printer', mo: true },
    { k: 'Bid', ic: 'tag', mo: true },
    { k: 'Done', ic: 'flag', mo: false },
    { k: 'Failed', ic: 'x', mo: false },
    { k: 'Chua', ten: 'Chưa có đơn', ic: '', mo: false }
  ];
  const mixTxt = (r) => ['Run', 'Bid', 'Done', 'Failed'].filter((k) => r.mix[k]).map((k) => r.mix[k] + ' ' + k).join(' · ');
  /* số tin chưa đọc: luôn hiện (0 thì mờ), có tin nhắc @ thì thêm dấu @ */
  const pillChua = (u, nhac) => '<span class="tdo-bgs">' + (nhac ? '<i class="tdo-atb" aria-label="Có tin nhắc đến anh">@</i>' : '') + '<i class="tdo-n' + (u ? '' : ' z') + '" aria-label="' + (u ? u + ' tin chưa đọc' : 'Không có tin chưa đọc') + '">' + (u > 99 ? '99+' : (u || 0)) + '</i></span>';
  function hangPhong(r) {
    const xem = r.nd ? (r.ai === me() ? 'Bạn: ' : r.ai + ': ') + r.nd : (r.chung ? 'Việc chung của Lộc Ấn' : r.don.length ? mixTxt(r) : 'Chưa có đơn');
    return '<button class="tdo-r tdo-kh" data-tdo-p="' + E(r.key) + '"><span class="tdo-av" style="background:' + (r.chung ? '#2E2A26' : mauPhong(r.key)) + '">' + (r.chung ? IC.users : E(ini(r.ten))) + '</span>'
      + '<span class="tdo-rm"><b>' + E(r.ten) + '</b><small class="' + (r.chua ? 'dam' : '') + '">' + E(xem) + '</small></span>'
      + '<span class="tdo-rt"><span>' + E(gioDs(r.t)) + '</span>' + pillChua(r.chua, r.nhac) + '</span></button>';
  }
  function nhomHtml(g, L, q) {
    const ten = g.ten || g.k, u = L.reduce((n, r) => n + (r.chua || 0), 0);
    const hd = '<span class="tdo-grpi">' + (g.ic ? spr(g.ic, 17) : IC.users) + '</span><b>' + E(ten) + '</b><span class="tdo-grpc">' + L.length + ' khách</span>'
      + (u ? '<i class="tdo-grpu" aria-label="' + u + ' tin chưa đọc">' + (u > 99 ? '99+' : u) + ' chưa đọc</i>' : '');
    const ds = '<div class="tdo-ls">' + L.map(hangPhong).join('') + '</div>';
    if (g.mo || q) return '<section class="tdo-grp grp' + g.k + '" aria-label="' + E(ten) + '"><div class="tdo-grph">' + hd + '</div>' + ds + '</section>';
    const m = !!X.mo[g.k];
    return '<section class="tdo-grp grp' + g.k + (m ? ' mo' : '') + '"><button class="tdo-grph tdo-grpt" data-tdo-grp="' + g.k + '" aria-expanded="' + m + '">' + hd + '<span class="tdo-grpv">' + IC.chev + '</span></button>' + (m ? ds : '') + '</section>';
  }
  /* Vẽ lại danh sách nhưng giữ chỗ đứng của bàn phím: nút nhóm hoặc hàng khách đang được chọn thì chọn lại sau khi vẽ */
  function veDs(d) {
    d = d || $id('tdo-ds'); if (!d) return;
    const a = document.activeElement, bi = a && a !== document.body && d.contains(a) ? (a.hasAttribute('data-tdo-grp') ? ['data-tdo-grp', a.getAttribute('data-tdo-grp')] : a.hasAttribute('data-tdo-p') ? ['data-tdo-p', a.getAttribute('data-tdo-p')] : null) : null;
    d.innerHTML = dsHtml();
    if (bi) { const n = d.querySelector('[' + bi[0] + '="' + String(bi[1]).replace(/["\\]/g, '\\$&') + '"]'); if (n) { try { n.focus({ preventScroll: true }); } catch (e) { /* trình duyệt cũ */ } } }
  }
  function moNhom(k) {
    X.mo[k] = !X.mo[k];
    veDs();
  }
  function dsHtml() {
    if (X.chuaCo) return '<div class="tdo-rong">' + IC.chat + '<b>Chat đang được chuẩn bị</b><span>Máy chủ chưa bật phần chat. Thử lại sau ít phút nhé.</span><button class="tdo-bt" data-tdo-thu>Thử lại</button></div>';
    if (!X.ds) return X.loi ? '<div class="tdo-rong"><b>Chưa tải được</b><span>' + E(X.loi) + '</span><button class="tdo-bt" data-tdo-thu>Thử lại</button></div>' : '<div class="tdo-rong"><span>Đang tải…</span></div>';
    if (X.muc === 'viec') return bangViecHtml();
    const q = kd(X.loc.trim()), L = cacPhong();
    const khop = (r) => !q || kd(r.ten).indexOf(q) >= 0 || kd(r.key).indexOf(q) >= 0;
    const sx = (a, b) => (b.t || 0) - (a.t || 0) || b.chay - a.chay || String(a.ten).localeCompare(String(b.ten), 'vi');
    const chung = L.find((r) => r.chung), khac = L.filter((r) => !r.chung && khop(r));
    let h = '<div class="tdo-ls">' + tomTatToi();
    if (khop(chung)) h += hangPhong(chung);
    NHOM.forEach((g) => { const a = khac.filter((r) => r.nh === g.k).sort(sx); if (a.length) h += nhomHtml(g, a, q); });
    if (!khac.length && q) h += '<div class="tdo-rong"><span>Không thấy khách nào khớp “' + E(X.loc) + '”.</span></div>';
    return h + '</div>';
  }
  TR.view = function () {
    if (!S) return '';
    if (Date.now() - X.dsLuc > 12000) taiDs();
    const trong = !X.ds || !Object.keys(X.ds.tom || {}).length;
    return '<section class="tdo-v" aria-label="Chat"><div class="tdo-seg" id="tdo-seg" role="tablist">' + segHtml() + '</div>'
      + '<div class="tdo-v" id="tdo-top"' + (X.muc === 'viec' ? ' hidden' : '') + '>'
      + (trong && !X.chuaCo ? '<div class="tdo-note"><b>Chat nội bộ</b><span>Mỗi khách một nhóm, mỗi đơn một chủ đề. Gõ @ để tag người hoặc Lisa. Khách hàng và xưởng vẫn trao đổi qua Zalo.</span></div>' : '')
      + '<label class="tdo-s">' + IC.search + '<input id="tdo-loc" type="search" placeholder="Tìm khách hàng…" autocomplete="off" value="' + E(X.loc) + '"></label></div>'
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
      capDk(); capTl(); paintTin({ xuong: true }); capMang(); capTab(false);
    }
    if (X.vt || X.vf || X.vl) veSh();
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
    const k = khoa(r.key, c.cd), t = tomOf(k), u = chua(k), o = c.o, vl = viecCua(r.key, c.cd), vc = chuViec(vl);
    const xem = t && t.nd ? (t.ai === me() ? 'Bạn: ' : t.ai + ': ') + t.nd : 'Chưa có tin nhắn';
    let d2 = '';
    if (o) { const p = tienDo(o); d2 = '<div class="tdo-c2"><div class="tdo-pg" aria-hidden="true">' + p.buoc.map((x) => '<i class="' + x + '"></i>').join('') + '</div><span>' + E(p.nhan) + '</span></div>'; }
    if (vc) d2 += '<div class="tdo-c2 vs' + (tomViec(vl).tre ? ' bad' : '') + '">' + E(vc) + '</div>';
    return '<button class="tdo-c" data-tdo-c="' + E(c.cd) + '"><div class="tdo-c1"><b>' + E(c.ten) + '</b>' + (o ? '<i class="tdo-tt ' + (typeof ttCls === 'function' ? ttCls(o) : 't-idle') + '">' + E(o.tt) + '</i>' : '') + '<span>' + E(gioDs(t && t.t)) + '</span></div>'
      + d2 + '<div class="tdo-c3"><span class="' + (u ? 'dam' : '') + '">' + E(xem) + '</span>' + badgeHtml(u, coNhac(k)) + '</div></button>';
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
      + '<div class="tdo-tb" id="tdo-tb" role="tablist" aria-label="Chat hoặc Việc">' + tabsHtml() + '</div>'
      + '<div class="tdo-bd" id="tdo-list" aria-live="polite"></div><div class="tdo-bd tdo-vp" id="tdo-viec" hidden></div><button class="tdo-xuong" id="tdo-xuong" data-tdo-xuong hidden>↓ Tin mới</button>'
      + '<div class="tdo-cp" id="tdo-cp"><div class="tdo-mt" id="tdo-mt" role="listbox" aria-label="Gợi ý tag" hidden></div><div class="tdo-rp" id="tdo-rp" hidden></div><div class="tdo-dk" id="tdo-dk" aria-label="File sắp gửi" hidden></div>'
      + '<button class="tdo-ib" type="button" data-tdo-at data-tdo-keep aria-label="Tag người hoặc Lisa" title="Tag @">' + IC.at + '</button>'
      + '<button class="tdo-ib" type="button" data-tdo-vnew data-tdo-keep aria-label="Giao việc" title="Giao việc">' + IC.viec + '</button>'
      + (c.cd ? '<button class="tdo-ib" type="button" data-tdo-dkc data-tdo-keep aria-label="Đính kèm file hoặc ảnh" title="Đính kèm file, ảnh (hoặc dán ảnh vào khung chat)">' + IC.clip + '</button>' : '')
      + '<textarea id="tdo-ta" rows="1" maxlength="4000" placeholder="' + (c.cd ? 'Nhắn về đơn này…' : 'Nhắn cho cả nhóm…') + '" enterkeyhint="enter" autocomplete="off"></textarea><button class="tdo-gui" id="tdo-gui" data-tdo-gui aria-label="Gửi" disabled>' + IC.send + '</button></div>'
      + '<div class="tdo-sh" id="tdo-sh" hidden></div>';
  }

  /* ---------- tin nhắn ---------- */
  /* ---------- hiện người đã đọc (seen) dưới tin (23/12/2026 anh Nix) ----------
     Máy chủ bản 4 trả số tin của chủ đề (n) và mỗi người đã đọc tới tin thứ mấy (dd). Tin đầu của khung đang tải có số thứ tự base + 1.
     Mỗi người hiện 1 lần, dưới tin cuối cùng họ đã đọc mà không do chính họ viết. Máy chủ chưa có bản 4 thì không hiện gì. */
  const ver4 = () => !!(X.ver4 || (X.ds && X.ds.ver >= 4));
  const ini1 = (ten) => { const w = String(ten || '?').trim().split(/\s+/); return String(w[w.length - 1] || '?').charAt(0).toUpperCase(); };
  function tinXem(st) {
    if (!ver4() || !st.dd || st.base == null) return null;
    const L = []; st.m.forEach((m, i) => { if (m.id) L.push(i); });
    const nL = L.length, base = st.base; if (!nL || base < 0) return null;
    const out = {}, tenMinh = me();
    Object.keys(st.dd).forEach((p) => {
      if (p === tenMinh || p === LISA) return;
      const c = parseInt(st.dd[p], 10) || 0; if (c <= base) return;
      let k = Math.min(nL - 1, c - base - 1);
      while (k >= 0 && st.m[L[k]].ai === p) k--;
      if (k < 0) return;
      (out[L[k]] = out[L[k]] || []).push(p);
    });
    return out;
  }
  function seenHtml(ds) {
    if (!ds || !ds.length) return '';
    const ten = ds.join(', ');
    return '<button type="button" class="tdo-sn" data-tdo-sn="' + E(ten) + '" aria-label="Đã xem: ' + E(ten) + '" title="Đã xem: ' + E(ten) + '">Đã xem'
      + ds.slice(0, 4).map((p) => '<i style="background:' + mauNguoi(p) + '">' + E(ini1(p)) + '</i>').join('') + (ds.length > 4 ? '<em>+' + (ds.length - 4) + '</em>' : '') + '</button>';
  }
  /* ---------- trái tim: "em đã ghi nhận tin này" (chỉ thả cho tin của người khác) ---------- */
  const timCua = (m) => (m && m.id && ver4() ? (X.tim[m.id] || []) : []);
  function htmlTim(m) {
    const L = timCua(m); if (!L.length) return '';
    const ten = L.join(', '), ngan = L.length <= 2 ? ten : L.length + ' người';
    return '<button type="button" class="tdo-hc" data-tdo-hc="' + E(ten) + '" aria-label="Đã thả tim: ' + E(ten) + '" title="Đã thả tim: ' + E(ten) + '">' + IC.timS + '<span>' + E(ngan) + '</span></button>';
  }
  /* nút bên cạnh tin: Trả lời, Giao việc, Thả tim (tin của mình: Trả lời, Giao việc, nằm bên trái) */
  const IC_VIEC_S = (IC.viec || '').replace(/width="19" height="19"/, 'width="15" height="15"');
  function nutBen(m) {
    if (!duocTl(m)) return '';
    const k = E(mk(m)), mine = m.ai === me(), on = timCua(m).indexOf(me()) >= 0;
    return '<div class="tdo-sb"><button type="button" class="tdo-rh" data-tdo-tl="' + k + '" aria-label="Trả lời tin này" title="Trả lời">' + IC.reply + '</button>'
      + '<button type="button" class="tdo-gv" data-tdo-gv="' + k + '" aria-label="Giao việc từ tin này" title="Giao việc">' + IC_VIEC_S + '</button>'
      + (ver4() && !mine ? '<button type="button" class="tdo-tmb' + (on ? ' on' : '') + '" data-tdo-tim="' + k + '" aria-pressed="' + on + '" aria-label="' + (on ? 'Bỏ thả tim' : 'Thả tim, báo đã ghi nhận tin này') + '" title="' + (on ? 'Bỏ tim' : 'Thả tim (đã ghi nhận)') + '">' + IC.tim + '</button>' : '')
      + '</div>';
  }
  function htmlTin(st) {
    const ms = st.m, c = X.c;
    if (!st.ok && !ms.length) return '<div class="tdo-trong"><span>' + (st.loi ? E(st.loi) : 'Đang tải tin nhắn…') + '</span>' + (st.loi ? '<button class="tdo-bt" data-tdo-thu>Thử lại</button>' : '') + '</div>';
    let h = '';
    if (!st.het && ms.some((m) => m.id)) h += '<button class="tdo-cu" data-tdo-cu>Xem tin cũ hơn</button>';
    if (!ms.length) h += '<div class="tdo-trong"><b>Chưa có tin nhắn</b><span>Viết dòng đầu tiên cho ' + (c.cd ? 'đơn này' : 'nhóm') + '.</span></div>';
    const u0 = st.u0 || 0, chia = u0 > 0 && u0 < ms.length ? ms.length - u0 : -1, xem = tinXem(st);
    let ngay = '', tr = null;
    ms.forEach((m, i) => {
      const nh = ngayNhan(m.t); if (nh !== ngay) { ngay = nh; tr = null; h += '<div class="tdo-day">' + E(nh) + '</div>'; }
      if (i === chia) { h += '<div class="tdo-new">Tin mới</div>'; tr = null; }
      const sx = xem && xem[i] ? seenHtml(xem[i]) : '';
      if (m.lo === 'sys') { h += '<div class="tdo-sys">' + E(m.nd) + '</div>' + sx; tr = null; return; }
      if (m.lo === 'task') { h += htmlViecTin(m) + sx; tr = null; return; }
      if (m.ai === LISA) { h += htmlLisa(m) + sx; tr = null; return; }
      const mine = m.ai === me(), gop = tr && tr.ai === m.ai && m.t - tr.t < 240000;
      const vai = c.ph !== 'CHUNG' ? vaiCua(c.ph, m.ai) : '';
      const lf = m.lo === 'file', nf = lf ? dsF(m).length : 0;
      h += '<div class="tdo-m' + (mine ? ' me' : '') + (gop ? ' gop' : '') + (m.tam ? ' tam' : '') + (m.loi ? ' loi' : '') + '">'
        + (!mine && !gop ? '<div class="tdo-an"><b style="color:' + mauNguoi(m.ai) + '">' + E(m.ai) + '</b>' + (vai ? '<i>' + E(vai) + '</i>' : '') + '</div>' : '')
        + '<div class="tdo-row"><div class="tdo-bb' + (lf ? ' tdo-bf' : '') + '" data-tdo-chon="' + E(mk(m)) + '">' + htmlQt(m)
        + (lf ? htmlFile(m) + (m.nd ? '<div class="tdo-ct">' + vanBanNhac(m.nd) + '</div>' : (nf ? '' : '<div class="tdo-ct">📎 File đính kèm</div>')) : vanBanNhac(m.nd))
        + '<span class="tdo-tm">' + hhmm(m.t || Date.now()) + (mine ? (m.loi ? ' ⚠' : m.tam ? ' ◌' : ' ✓') : '') + '</span></div>' + nutBen(m) + '</div>'
        + htmlTim(m) + htmlUp(m)
        + (m.loi ? '<div class="tdo-lo">Chưa gửi được' + (lf && m.loi ? ': ' + E(m.loi) : '') + ' · <button data-tdo-lai="' + E(m.cid) + '">Gửi lại</button> · <button data-tdo-bo="' + E(m.cid) + '">Xoá</button></div>' : '')
        + barSao(m) + '</div>' + sx;
      tr = sx ? null : m;
    });
    if ((X.lisaLuu[c.key] || 0) > 0) h += '<div class="tdo-sys">✨ Lisa đang lưu vào đơn…</div>';
    return h;
  }
  /* phần trăm tiến độ do capTienDo cập nhật tại chỗ, không tính là thay đổi */
  const chuanH = (s) => s.replace(/(<u style=")width:\d+%/g, '$1').replace(/Đang gửi file \d+%/g, 'Đang gửi file');
  /* ---------- Cập nhật danh sách tin chỉ ở chỗ đổi (23/12/2026) ----------
     Trước đây mỗi lần có thay đổi (tin mới, dòng "Đã xem" dịch chỗ, thả tim) là vẽ lại cả danh sách: mất vùng bôi chọn chữ, ảnh nhấp nháy.
     Giờ so từng khối: tin cũ không đổi thì giữ nguyên nút DOM, chỉ thêm khối mới, bỏ khối cũ, và đổi lớp (gop) khi nội dung tin vẫn y nguyên.
     Mỗi khối ghi dấu vết (__s) lúc tạo; khối giữ lại luôn theo đúng thứ tự cũ nên không phải di chuyển (di chuyển sẽ làm mất vùng chọn). */
  const trongH = (s) => s.slice(s.indexOf('>') + 1);
  function doiDs(L, html) {
    const tp = document.createElement('template'); tp.innerHTML = html;
    const moi = Array.from(tp.content.children);
    moi.forEach((n) => { n.__s = chuanH(n.outerHTML); const b = n.classList.contains('tdo-m') ? n.querySelector('[data-tdo-chon]') : null; n.__k = b ? 'm|' + b.getAttribute('data-tdo-chon') : 's|' + n.__s; });
    const cu = Array.from(L.children), ct = new Map();
    cu.forEach((o, i) => { if (!o.__k) return; (ct.get(o.__k) || ct.set(o.__k, []).get(o.__k)).push(i); });
    const giu = new Set(), ra = []; let p = 0;
    moi.forEach((n) => {
      const ds = ct.get(n.__k); let j = -1;
      if (ds) for (let t = 0; t < ds.length; t++) if (ds[t] >= p) { j = ds[t]; break; }
      const o = j >= 0 ? cu[j] : null;
      if (o && (o.__s === n.__s || (n.__k.charAt(0) === 'm' && trongH(o.__s) === trongH(n.__s)))) {
        if (o.__s !== n.__s) { o.className = n.className; o.__s = n.__s; }
        giu.add(o); ra.push(o); p = j + 1;
      } else ra.push(n);
    });
    cu.forEach((o) => { if (!giu.has(o)) o.remove(); });
    let cur = L.firstChild;
    ra.forEach((n) => { if (n === cur) cur = cur.nextSibling; else L.insertBefore(n, cur); });
  }
  function paintTin(opt) {
    opt = opt || {};
    const L = $id('tdo-list'); if (!L || !X.c) return;
    const st = X.tin[X.c.key]; if (!st) return;
    const html = htmlTin(st), key = chuanH(html);
    if (L.__h === key && !opt.truoc) { if (opt.xuong || X.keo) { L.scrollTop = L.scrollHeight; X.keo = false; X.moi = 0; X.gan = true; capPill(); } return; }
    L.__h = key;
    const gan = L.scrollHeight - L.scrollTop - L.clientHeight < 100, h0 = L.scrollHeight, y0 = L.scrollTop;
    doiDs(L, html);
    if (opt.xuong || X.keo || gan) { L.scrollTop = L.scrollHeight; X.keo = false; X.moi = 0; X.gan = true; }
    else if (opt.truoc) { L.scrollTop = y0 + (L.scrollHeight - h0); }
    else { L.scrollTop = y0; X.moi += opt.moi || 0; X.gan = false; }
    capPill(); canFiles(st);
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
  /* ---------- Lưu chat trên máy (23/12/2026 anh Nix: "Tải tin nhắn lâu quá, cải thiện tải tin nhắn nhanh hơn gấp 3 lần") ----------
     Mở lại chat thì hiện ngay tin đã lưu rồi chỉ tải phần mới. Mỗi chủ đề giữ tối đa 60 tin mới nhất, tối đa 25 chủ đề gần đây.
     Mỗi bản lưu ghi tên người dùng: đổi người đăng nhập thì bản của người khác bị bỏ và xoá. Lưu lỗi (đầy bộ nhớ) thì bỏ qua, app vẫn chạy bình thường. */
  const LS_TM = 'la-trm:', LS_IDX = 'la-trm-idx', LS_DS = 'la-trds', LS_MAX = 25, LS_TIN = 60, LS_HAN = 30 * 864e5, LS_DS_HAN = 12 * 36e5;
  const lsDoc = (k) => { try { const s = localStorage.getItem(k); return s ? JSON.parse(s) : null; } catch (e) { return null; } };
  const lsGhi = (k, v) => { try { localStorage.setItem(k, v); return true; } catch (e) { return false; } };
  const lsBo = (k) => { try { localStorage.removeItem(k); } catch (e) { /* bỏ qua */ } };
  const idxDoc = () => { const L = lsDoc(LS_IDX); return Array.isArray(L) ? L.filter((x) => x && typeof x.k === 'string') : []; };
  function giuMoi(L, giu) { L.sort((a, b) => (b.t || 0) - (a.t || 0)); L.slice(giu).forEach((x) => lsBo(LS_TM + x.k)); return L.slice(0, giu); }
  function luuTinNgay(c) {
    const st = X.tin[c.key], u = me(); if (!st || !u || !st.ok) return;
    const xs = st.m.filter((x) => x.id && !x.tam); if (!xs.length) return;
    const cat = xs.slice(-LS_TIN), tim = {};
    cat.forEach((m) => { if (X.tim[m.id] && X.tim[m.id].length) tim[m.id] = X.tim[m.id]; });
    const e = { v: 1, u, t: Date.now(), last: st.last || 0, het: !!(st.het && xs.length <= LS_TIN), m: cat, tim };
    let s; try { s = JSON.stringify(e); } catch (er) { return; }
    if (s.length > 300000) return;
    let L = idxDoc().filter((x) => x.k !== c.key); L.unshift({ k: c.key, t: e.t, u }); L = giuMoi(L, LS_MAX);
    if (!lsGhi(LS_TM + c.key, s)) { /* bộ nhớ đầy: bỏ bớt chủ đề cũ rồi thử lại 1 lần */
      L = giuMoi(L, Math.max(3, L.length >> 1));
      if (!lsGhi(LS_TM + c.key, s)) { L = L.filter((x) => x.k !== c.key); lsGhi(LS_IDX, JSON.stringify(L)); return; }
    }
    lsGhi(LS_IDX, JSON.stringify(L));
  }
  function luuTin(c) {
    if (!c) return; const o = X.luuT[c.key]; if (o) clearTimeout(o.t);
    X.luuT[c.key] = { c, t: setTimeout(() => { delete X.luuT[c.key]; luuTinNgay(c); }, 600) };
  }
  function luuHet() { Object.keys(X.luuT).forEach((k) => { const o = X.luuT[k]; clearTimeout(o.t); delete X.luuT[k]; luuTinNgay(o.c); }); }
  function napTin(c, st) {
    const u = me(); if (!u) return false;
    const e = lsDoc(LS_TM + c.key); if (!e) return false;
    if (e.u !== u) { lsBo(LS_TM + c.key); return false; } /* bản của người khác: không dùng, xoá */
    if (e.v !== 1 || !Array.isArray(e.m) || Date.now() - (e.t || 0) > LS_HAN) { lsBo(LS_TM + c.key); return false; }
    const m = e.m.filter((x) => x && x.id && x.ai !== undefined); if (!m.length) return false;
    m.sort((a, b) => a.id - b.id);
    st.m = m; st.last = Math.max(parseInt(e.last, 10) || 0, m[m.length - 1].id); st.het = !!e.het; st.ok = true; st.hyd = true;
    if (e.tim && typeof e.tim === 'object') Object.keys(e.tim).forEach((id) => { if (Array.isArray(e.tim[id]) && !(X.timBan[id] > Date.now())) X.tim[id] = e.tim[id]; });
    return true;
  }
  function luuDs() {
    clearTimeout(X.luuDsT);
    X.luuDsT = setTimeout(() => {
      const u = me(); if (!u || !X.ds || !X.ds.tom || X.chuaCo || X.dsHyd) return;
      let s; try { s = JSON.stringify({ u, t: Date.now(), ds: X.ds }); } catch (e) { return; }
      if (s.length > 400000) return; lsGhi(LS_DS, s);
    }, 800);
  }
  function napDs() { /* danh sách chat lần trước: hiện ngay, máy chủ trả lời xong thì thay bằng số mới */
    if (X.ds) return; const u = me(), e = lsDoc(LS_DS); if (!e || !u) return;
    if (e.u !== u) { lsBo(LS_DS); return; }
    if (!e.ds || !e.ds.tom || Date.now() - (e.t || 0) > LS_DS_HAN) return;
    X.ds = e.ds; X.dsLuc = 0; X.dsHyd = true; capHuy(); capThe();
    const d = $id('tdo-ds'); if (d && S.view === 'tr') veDs(d);
  }
  function donCache() { /* bỏ bản lưu của người dùng khác (đổi người đăng nhập trên cùng trình duyệt) */
    const u = me(); if (!u) return; const L = idxDoc(), giu = L.filter((x) => x.u === u);
    L.filter((x) => x.u !== u).forEach((x) => lsBo(LS_TM + x.k)); if (giu.length !== L.length) lsGhi(LS_IDX, JSON.stringify(giu));
  }

  /* "Đã đọc" của chat đang mở. Máy chủ bản 3 tự ghi đã đọc khi tải tin; bản 4 chỉ ghi khi app báo (lệnh trdoc), để tải trước không làm mất dấu tin chưa đọc.
     X.dl giữ mốc đã đọc ngay tại máy trong lúc chờ máy chủ ghi xong, để số tin chưa đọc không nhấp nháy hiện lại. */
  function daDoc(k, n) {
    const t = tomOf(k); if (!t) return;
    if (n != null) { if (n > (t.n || 0)) t.n = n; t.d = Math.max(t.d || 0, n); } else t.d = t.n;
    capHuy(); capThe();
  }
  function aplDl() {
    const tom = (X.ds && X.ds.tom) || {}, now = Date.now();
    Object.keys(X.dl).forEach((k) => {
      const t = tom[k], o = X.dl[k];
      if (!t || !o || now - o.t > 300000 || (t.d || 0) >= o.v) { delete X.dl[k]; return; }
      if ((t.n || 0) < o.v) t.n = o.v;
      t.d = o.v;
    });
  }
  function danhDauDoc(c, st, r) {
    if (!(r && r.ver >= 4 && r.n != null)) { daDoc(c.key); return; } /* máy chủ bản 3: đã tự ghi đã đọc */
    const n = parseInt(r.n, 10) || 0, ptr = r.dd && typeof r.dd === 'object' ? (parseInt(r.dd[me()], 10) || 0) : 0;
    X.dl[c.key] = { v: Math.max(n, (X.dl[c.key] && X.dl[c.key].v) || 0), t: Date.now() };
    daDoc(c.key, n);
    if (n > Math.max(ptr, st.docN || 0) && vis() && !st.docDang && Date.now() - (st.docLuc || 0) > 2500) {
      st.docDang = true; st.docLuc = Date.now();
      apiT({ action: 'trdoc', phong: c.ph, chude: c.cd, n }, 15000)
        .then(() => { st.docN = Math.max(st.docN || 0, n); })
        .catch(() => { /* lần tải kế tiếp thấy mốc đọc trên máy chủ chưa tới n thì gửi lại */ })
        .finally(() => { st.docDang = false; });
    }
  }

  async function taiTin(truoc) { if (X.c) return taiTinC(X.c, truoc, false); }
  /* nen = tải nền (đọc trước chủ đề sắp mở): không vẽ, không báo lỗi, không đánh dấu đã đọc */
  async function taiTinC(c, truoc, nen) {
    if (!c) return;
    const st = X.tin[c.key] || (X.tin[c.key] = { m: [], last: 0, het: false, ok: false, dang: false, u0: 0 });
    if (st.dang) return; st.dang = true;
    try {
      if (!st.ok && !st.m.length && !truoc) napTin(c, st); /* có bản lưu trên máy: chỉ tải phần mới */
      const body = { action: 'trtin', phong: c.ph, chude: c.cd, kd: 1 };
      if (truoc) body.truoc = truoc; else if (st.ok) body.sau = st.last || 0;
      const mi = st.m.find((x) => x.id); if (mi && !truoc) body.tmin = mi.id;
      const r = await apiT(body);
      const fore = !nen || !!(X.c && X.c.key === c.key); /* tải nền mà chủ đề vừa được mở thì xử lý như tải thường */
      X.mang = true; st.loi = '';
      /* Đủ một trang tin mới (60) thì có thể còn tin ở giữa chưa lấy: bỏ phần đã nhớ để danh sách luôn liền mạch, "tin cũ hơn" sẽ nạp lại dần. */
      const tran = !truoc && st.ok && (r.m || []).length >= 60;
      if (tran) { st.m = st.m.filter((x) => !x.id); st.het = false; }
      const them = hopTin(st, r);
      apPhu(st, r);
      if (!truoc && (r.last || 0) > (st.last || 0)) st.last = r.last;
      if (!st.ok || truoc) st.het = !!r.het;
      const dau = !st.ok || tran; st.ok = true;
      if (st.hyd) { /* khung đã hiện từ bản lưu: số tin chưa đọc lấy từ mốc đọc thật của máy chủ */
        st.hyd = false;
        if (fore) st.u0 = r.ver >= 4 && r.n != null ? Math.max(0, (parseInt(r.n, 10) || 0) - ((r.dd && parseInt(r.dd[me()], 10)) || 0)) : (st.u0h || 0);
      }
      st.nLuc = Date.now(); luuTin(c);
      if (fore) {
        danhDauDoc(c, st, r);
        if (X.c && X.c.key === c.key) { paintTin(dau ? { xuong: true } : { truoc: !!truoc, moi: them }); capMang(); if (them && !dau) capGui(); cuuLisa(); }
      }
    } catch (e) {
      if (!nen || (X.c && X.c.key === c.key)) {
        X.mang = false; st.loi = (e && e.message) || 'Lỗi mạng';
        if (X.c && X.c.key === c.key) { capMang(); if (!st.ok) paintTin(); }
      }
    } finally { st.dang = false; }
  }
  /* Tải trước (chỉ khi máy chủ bản 4, vì tải tin không còn tự ghi đã đọc): tối đa 3 chủ đề chưa đọc hoặc mới nhất, mỗi chủ đề không quá 1 lần mỗi 90 giây */
  async function napTruoc() {
    if (X.nenDang || !vis() || !X.ds || !(X.ds.ver >= 4) || !X.ds.tom || !S.data) return;
    if (navigator.connection && navigator.connection.saveData) return;
    X.nenDang = true;
    try {
      const tom = X.ds.tom, now = Date.now(), chuaN = (t) => Math.max(0, (t.n || 0) - (t.d || 0));
      const L = Object.keys(tom).filter((k) => tom[k] && tom[k].n > 0 && !(X.c && X.c.key === k))
        .sort((a, b) => ((chuaN(tom[b]) > 0) - (chuaN(tom[a]) > 0)) || (tom[b].t || 0) - (tom[a].t || 0)).slice(0, 8)
        .filter((k) => { const st = X.tin[k]; return !(st && st.ok && st.n === tom[k].n) && now - (X.nenLuc[k] || 0) > 90000; }).slice(0, 3);
      for (const k of L) {
        if (!vis() || !X.ds || !(X.ds.ver >= 4) || !S.data) break;
        if (X.c && X.c.key === k) continue; /* người dùng đã mở chủ đề này: tải thường lo rồi */
        X.nenLuc[k] = Date.now();
        const i = k.indexOf('|');
        await taiTinC({ key: k, ph: i < 0 ? k : k.slice(0, i), cd: i < 0 ? '' : k.slice(i + 1) }, 0, true);
      }
    } finally { X.nenDang = false; }
  }
  const docNhap = (k) => store.get('la-tdo-' + k) || '';
  function luuNhap(v) { if (X.c) store.set('la-tdo-' + X.c.key, v ? v : null); }
  function fitTa(t) { const gan = X.gan; t.style.height = 'auto'; t.style.height = Math.min(t.scrollHeight, 120) + 'px'; const L = $id('tdo-list'); if (L && gan) L.scrollTop = L.scrollHeight; }
  function capGui() { const b = $id('tdo-gui'), t = $id('tdo-ta'); if (b && t) b.disabled = !t.value.trim() && !dkN(); }
  /* ---------- @Lisa lưu file: file thuộc loại tài liệu nào (23/12/2026 anh Nix: "anh tag Lisa và kêu e lưu lại nghĩa là em hiểu và lưu file") ----------
     Lisa chỉ đọc được tên file và chữ anh viết, chưa đọc được bên trong file. Tên file hoặc lời anh nói rõ loại (báo giá, hợp đồng, lệnh sản xuất, DTKP, ảnh thực tế, phiếu giao, chuyển khoản…)
     thì file được đặt tên và lưu thẳng đúng loại ("<Loại> - <mã đơn> - <tên gốc>", app tính vào Hồ sơ); chưa rõ thì hỏi 1 lần bằng khung chọn.
     Không đoán bừa: loại file làm app đổi tiến độ của đơn (vd ảnh thực tế sản phẩm → bước Giao hàng). */
  const GD_L = ['Bid', 'Run', 'Giao hàng', 'Done'];
  const optL = (sel) => '<option value="">Chọn loại tài liệu…</option>' + GD_L.map((g) => '<optgroup label="' + g + '">' + loaiDs().filter((l) => l.gd === g).map((l) => '<option value="' + E(l.k) + '"' + (sel === l.k ? ' selected' : '') + '>' + E(l.ten) + '</option>').join('') + '</optgroup>').join('') + '<option value="chat"' + (sel === 'chat' ? ' selected' : '') + '>Chỉ gửi trong chat, không tính vào Hồ sơ</option>';
  /* tin đang soạn dưới dạng 1 tin chat (để hỏi yDinhLuu xem đây có phải lệnh lưu không) */
  const tinTam = (c, nd, dk) => ({ nd, lo: dk.length ? 'file' : 'text', ai: me(), fl: dk, pu: Object.assign({ nhac: timNhac(nd).ten }, X.tl[c.key] ? { tl: X.tl[c.key] } : {}) });
  function phanLoaiTep(c, nd, dk) {
    if (!c.cd || !dk.length || typeof loaiDoanF !== 'function' || typeof loaiTu !== 'function' || typeof tenLoaiUp !== 'function' || typeof loaiDs !== 'function') return null;
    const tm = tinTam(c, nd, dk);
    if (tm.pu.nhac.indexOf(LISA) < 0) return null;
    const y = yDinhLuu(c, tm);
    if (!y.luu || y.loai !== 'don') return null;
    const kt = loaiTu(y.nd), ngan = y.nd.split(/\s+/).filter(Boolean).length <= 14, R = { chon: {}, goiY: {}, hoi: false };
    dk.forEach((f) => {
      const kn = loaiDoanF(f.ten); let k = '', ro = false;
      if (kn) { k = kn; ro = !kt.length || kt.indexOf(kn) >= 0; } /* tên file nói 1 loại, lời anh nói loại khác: hỏi lại */
      else if (kt.length) { k = kt[0]; ro = kt.length === 1 && ngan; } /* tên file không nói gì: chỉ tin lời anh khi anh nhắc đúng 1 loại trong câu ngắn */
      R.goiY[f.k] = k; R.chon[f.k] = ro ? k : '';
      if (!ro) R.hoi = true;
    });
    return R;
  }
  function moVL(c, nd, dk, P) { X.vl = { key: c.key, ma: c.cd, chon: Object.assign({}, P.goiY), loi: '' }; X.vt = X.vf = null; dongMT(); veVL(); }
  const thieuVL = () => { const v = X.vl; return !v || (X.dk[v.key] || []).some((f) => !v.chon[f.k]); };
  function veVL() {
    const sh = $id('tdo-sh'); if (!sh) return;
    const v = X.vl; if (!v) { sh.hidden = true; sh.innerHTML = ''; return; }
    const dk = X.dk[v.key] || [];
    sh.hidden = false;
    sh.innerHTML = '<div class="tdo-sc" role="document"><h3>Lưu file vào đơn ' + E(v.ma) + '</h3>'
      + '<p>Em chỉ đọc được tên file và chữ anh viết, chưa đọc được bên trong file. Anh chọn loại tài liệu để em đặt tên và lưu đúng loại vào thư mục đơn trên OneDrive, app sẽ tính vào Hồ sơ.</p>'
      + (dk.length > 1 ? '<label class="tdo-fl">Áp dụng cho tất cả file<select data-tdo-vla aria-label="Áp dụng loại tài liệu cho tất cả file">' + optL('') + '</select></label>' : '')
      + dk.map((f) => '<div class="tdo-pr"><b>📎 ' + E(f.ten) + '</b><select data-tdo-vls="' + E(f.k) + '" aria-label="Loại tài liệu của file ' + E(f.ten) + '">' + optL(v.chon[f.k] || '') + '</select></div>').join('')
      + '<div class="tdo-er" id="tdo-vl-er"' + (v.loi ? '' : ' hidden') + '>' + E(v.loi) + '</div>'
      + '<div class="tdo-ac"><button type="button" class="tdo-bt" data-tdo-vlx>Quay lại</button><button type="button" class="tdo-bt pri" id="tdo-vl-ok" data-tdo-vlok' + (thieuVL() ? ' disabled' : '') + '>Gửi và lưu</button></div></div>';
  }
  function capVL() { const b = $id('tdo-vl-ok'); if (b) b.disabled = thieuVL(); }
  function xacNhanVL() { const v = X.vl; if (!v || thieuVL()) return; const loai = Object.assign({}, v.chon); X.vl = null; veSh(); gui({ loai }); }
  function huyVL() { if (X.vl) { X.vl = null; veSh(); } }
  const tenLoaiHS = (k) => { try { return k && typeof tenLoaiNgan === 'function' ? tenLoaiNgan(k) : ''; } catch (e) { return ''; } };
  const tagHS = (f) => { const t = tenLoaiHS(f.hs); return t ? '<em class="tdo-lt">' + E(t) + '</em>' : ''; };
  async function gui(opt) {
    const ta = $id('tdo-ta'), c = X.c; if (!ta || !c) return;
    if (X.vl && X.vl.key !== c.key) X.vl = null;
    if (X.vl || X.guiDang) return;
    const nd = ta.value.trim().normalize('NFC'), dk = (X.dk[c.key] || []).slice(); if (!nd && !dk.length) return;
    X.guiDang = true; /* giữ chỗ trong lúc chờ ảnh nhỏ và danh sách file của đơn: bấm Gửi lần nữa không gửi đôi */
    let st = null, m = null;
    try {
      dongMT();
      if (dk.length) await Promise.all(dk.map((f) => f.pm).filter(Boolean)); /* chờ ảnh nhỏ dựng xong (chỉ vài mili giây) */
      /* @Lisa lưu kèm file: file nào biết loại tài liệu thì đặt tên và lưu đúng loại; chưa rõ thì hỏi bằng khung chọn (anh chọn xong gửi lại ở đây) */
      let loaiHS = (opt && opt.loai) || null;
      if (dk.length && !loaiHS) {
        let P = null; try { P = phanLoaiTep(c, nd, dk); } catch (e) { P = null; }
        if (P) { if (P.hoi) { moVL(c, nd, dk, P); return; } loaiHS = P.chon; }
      }
      st = X.tin[c.key] || (X.tin[c.key] = { m: [], last: 0, het: false, ok: false, dang: false, u0: 0 });
      const nhac = timNhac(nd).ten;
      const tl = X.tl[c.key] || null, pu0 = {}; if (nhac.length) pu0.nhac = nhac; if (tl) pu0.tl = tl;
      m = { id: 0, cid: cid(), t: Date.now(), ai: me(), nd, lo: dk.length ? 'file' : 'text', tam: true, nhac, pu: (nhac.length || tl) ? pu0 : null };
      if (dk.length) {
        const dung = {}, loaiF = (f) => (loaiHS && loaiHS[f.k] && loaiHS[f.k] !== 'chat' ? loaiHS[f.k] : '');
        let ton; /* tên file đã có trong thư mục đơn: file đặt tên theo loại không được trùng tên cũ (không đọc được danh sách: thêm giờ vào tên) */
        if (dk.some(loaiF) && dsDon) {
          try { const d = await Promise.race([dsDon(c.cd, true), new Promise((_, no) => setTimeout(() => no(new Error('chậm')), 5000))]); ton = new Set(((d && d.files) || []).map((x) => String((x && x.ten) || '').toLowerCase())); } catch (e) { ton = null; }
        }
        m.fl = dk.map((f) => { const hs = loaiF(f); return { k: f.k, f: f.f, ten: f.ten, tenUp: hs ? tenLoaiUp(c.cd, hs, f.ten, dung, ton) : (tenUp ? tenUp(c.cd, f.ten, dung) : f.ten), hs, loai: f.loai, size: f.size, url: f.url, w: f.w, h: f.h, id: '', pct: 0 }; });
        X.tepUp[m.cid] = m.fl.map((f) => ({ ten: f.ten, tenUp: f.tenUp, k: f.hs })); /* tên thật trên OneDrive: Lisa báo lại đúng tên */
        X.dk[c.key] = [];
      }
      st.m.push(m); ta.value = ''; luuNhap(''); fitTa(ta); capDk(); if (tl) { delete X.tl[c.key]; capTl(); } X.keo = true; paintTin();
    } finally { X.guiDang = false; }
    await guiTin(c, st, m);
  }
  async function guiTin(c, st, m) {
    m.tam = true; m.loi = '';
    let daGui = null;
    if (X.c && X.c.key === c.key) paintTin();
    try {
      if (m.fl && m.fl.length) await dayFile(c, st, m);
      const body = { action: 'trgui', phong: c.ph, chude: c.cd, nd: m.nd, cid: m.cid, ten: c.tenPh, tcd: c.cd ? c.tenCd : '', nhac: m.nhac || [] };
      let ph = null;
      if (m.fl && m.fl.length) { body.lo = 'file'; ph = { files: m.fl.map(phFile) }; }
      if (m.pu && m.pu.tl) { ph = ph || {}; ph.tl = Object.assign({}, m.pu.tl); }
      if (ph) body.ph = gonPh(ph);
      const r = await apiT(body, 30000);
      X.mang = true; daGui = r.m || null;
      const j = st.m.indexOf(m), dup = st.m.findIndex((x) => x !== m && x.cid === m.cid && x.id);
      if (dup >= 0) { if (j >= 0) st.m.splice(j, 1); } else if (j >= 0) st.m[j] = r.m;
      st.m.sort((a, b) => (a.id || 1e15) - (b.id || 1e15) || (a.t || 0) - (b.t || 0));
      if (!X.ds) X.ds = { tom: {}, nhom: {}, nguoi: [], vt: [] };
      if (r.tom) X.ds.tom[c.key] = r.tom; else { const t = tomOf(c.key); if (t) { t.n++; t.d = t.n; } }
      luuTin(c);
    } catch (e) { m.tam = false; m.loi = (e && e.message) || 'Lỗi'; X.mang = !/kết nối|fetch|network|Failed/i.test(m.loi) && X.mang; }
    if (X.c && X.c.key === c.key) { paintTin(); capMang(); }
    capHuy(); capThe();
    if (daGui && daGui.pu && daGui.pu.nhac && daGui.pu.nhac.indexOf(LISA) >= 0) lisaTraLoi(c, st, daGui);
  }


  /* ---------- Chat: dán ảnh, đính kèm file, kéo thả, sao chép tin nhắn (23/12/2026 anh Nix) ----------
     File của chat đơn nào thì lưu vào thư mục OneDrive của đơn đó, tên "Chat - <mã đơn> - <giờ> - <tên gốc>".
     Tin chat chỉ giữ mã file (trgui lo:'file', ph:{files:[{i,n,t,s,w,h}]}); máy chủ chat nhận sẵn loại tin này. */
  const GH_N = 10, GH_MB = 100;
  const mk = (m) => String(m.cid || ('i' + m.id));
  const duoiF = (t) => ((String(t).match(/\.([a-z0-9]{1,5})$/i) || [])[1] || 'file').toUpperCase().slice(0, 4);
  const laAnhF = (f) => /^image\//i.test(f.loai || '') || /\.(png|jpe?g|gif|webp|bmp|avif|heic|heif)$/i.test(f.ten || '');
  /* file của 1 tin: tin của mình đang gửi giữ trong m.fl, tin đã lưu giữ trong pu.files */
  function dsF(m) {
    if (m.fl && m.fl.length) return m.fl.map((f) => ({ id: f.id || '', ten: f.ten, loai: f.loai || '', size: f.size || 0, w: f.w || 0, h: f.h || 0, url: f.url || '', loc: f, hs: f.hs || '' }));
    const a = m.pu && m.pu.files; if (!Array.isArray(a)) return [];
    return a.map((f) => ({ id: String((f && f.i) || ''), ten: String((f && f.n) || 'file'), loai: String((f && f.t) || ''), size: +(f && f.s) || 0, w: +(f && f.w) || 0, h: +(f && f.h) || 0, url: '', loc: null, hs: String((f && f.k) || '').slice(0, 6) }));
  }
  const phFile = (f) => { const o = { i: f.id, n: String(f.ten).slice(0, 60), t: String(f.loai || '').slice(0, 50), s: f.size || 0 }; if (f.w && f.h) { o.w = f.w; o.h = f.h; } if (f.hs) o.k = String(f.hs).slice(0, 6); return o; };
  const thumbF = (ma, f) => { const u = X.fu[ma], e = u && f.id ? u.map[f.id] : null; return (f.id && X.lu[f.id]) || f.url || (e ? (e.anh || '') : ''); };
  function htmlFile(m) {
    const L = dsF(m); if (!L.length) return '';
    const ma = X.c && X.c.cd, k = mk(m); let im = '', kh = '', n = 0;
    L.forEach((f) => { if (laAnhF(f)) n++; });
    L.forEach((f, i) => {
      const ref = E(k) + '|' + i;
      if (laAnhF(f)) {
        const u = thumbF(ma, f), r = n === 1 && f.w && f.h ? Math.max(0.75, Math.min(1.8, f.w / f.h)) : 0;
        im += '<button type="button" class="tdo-gi' + (u ? '' : ' cho') + '" data-tdo-fv="' + ref + '" aria-label="Xem ảnh ' + E(f.ten) + '"' + (r ? ' style="aspect-ratio:' + r.toFixed(3) + '"' : '') + '>'
          + (u ? '<img src="' + E(u) + '" alt="' + E(f.ten) + '" decoding="async">' : '<span>Đang tải ảnh…</span>') + tagHS(f) + '</button>';
      } else {
        kh += '<button type="button" class="tdo-fc" data-tdo-fv="' + ref + '" aria-label="Mở file ' + E(f.ten) + '"><span class="ex">' + E(duoiF(f.ten)) + '</span><span class="tx"><b>' + E(f.ten) + '</b><small>' + E(kbS ? kbS(f.size) : '') + (tenLoaiHS(f.hs) ? ' · ' + E(tenLoaiHS(f.hs)) : '') + '</small></span></button>';
      }
    });
    return (im ? '<div class="tdo-gr n' + Math.min(n, 2) + '">' + im + '</div>' : '') + kh;
  }
  function htmlUp(m) {
    if (!m.fl || !m.fl.length || !m.tam || m.loi) return '';
    const p = Math.round((m.pct || 0) * 100);
    return '<div class="tdo-up" data-tdo-up="' + E(mk(m)) + '"><i><u style="width:' + p + '%"></u></i><span>' + (p >= 100 ? 'Đang gửi tin…' : 'Đang gửi file ' + p + '%') + '</span>' + (m.ac ? '<button type="button" data-tdo-dung="' + E(mk(m)) + '">Dừng</button>' : '') + '</div>';
  }
  /* ---------- Trả lời tin nhắn hoặc file đã gửi (23/12/2026 anh Nix, giống Zalo) ----------
     Khung trích dẫn lưu trong phần kèm của tin (pu.tl): người gửi, đoạn chữ, tên file hoặc ảnh nhỏ. Máy chủ lưu sẵn phần kèm này, không phải sửa.
     Chạm tin rồi bấm Trả lời; điện thoại: vuốt phải trên tin, hoặc nhấn giữ ảnh/file; máy tính: rê chuột vào tin thấy mũi tên.
     Chạm vào khung trích dẫn trong tin để nhảy về tin gốc (tin gốc cũ quá chưa tải thì tự tải thêm). */
  const TL_ND = 120;
  const gon1 = (s, n) => { s = String(s == null ? '' : s).replace(/\s+/g, ' ').trim(); return s.length > n ? s.slice(0, n - 1) + '…' : s; };
  const duocTl = (m) => !!(m && m.id > 0 && !m.tam && !m.loi && m.lo !== 'sys' && m.lo !== 'task');
  function tomTatTin(m) {
    const L = dsF(m), a = L.find((f) => laAnhF(f)) || L[0] || null;
    const o = { id: m.id || 0, c: String(m.cid || ''), ai: m.ai, nd: gon1(String(m.nd || '').replace(/📎[\s\S]*$/, ''), TL_ND) };
    if (a) { o.nf = L.length; o.fn = gon1(a.ten, 40); if (laAnhF(a)) { o.fa = 1; if (a.id) o.fi = a.id; } }
    return o;
  }
  const khoaTl = (t) => (t ? String(t.c || '') + '|' + (t.id || 0) : '');
  const tenQt = (t) => (t.ai === me() ? 'Bạn' : String(t.ai || ''));
  function chuQt(t) {
    if (t.nd) return t.nd;
    if (!t.nf) return 'Tin nhắn';
    if (t.fa) return t.nf > 1 ? t.nf + ' ảnh' : 'Hình ảnh';
    return '📎 ' + (t.fn || 'File') + (t.nf > 1 ? ' và ' + (t.nf - 1) + ' file khác' : '');
  }
  const anhQt = (t) => (t && t.fa && t.fi ? thumbF(X.c && X.c.cd, { id: t.fi }) : '');
  function htmlQt(m) {
    const t = m.pu && m.pu.tl; if (!t || typeof t !== 'object') return '';
    const th = anhQt(t);
    return '<div class="tdo-qt" style="--qc:' + mauNguoi(t.ai) + '" data-tdo-qt="' + E(khoaTl(t)) + '" role="button" tabindex="0" aria-label="Xem tin gốc">'
      + '<div class="qb"><b>' + E(tenQt(t)) + '</b><span>' + E(chuQt(t)) + '</span></div>' + (th ? '<img src="' + E(th) + '" alt="" decoding="async">' : '') + '</div>';
  }
  const barSao = (m) => (X.sel === mk(m) ? '<div class="tdo-ac2">' + (duocTl(m) ? '<button type="button" class="pri" data-tdo-tl="' + E(mk(m)) + '">' + IC.reply + 'Trả lời</button>' : '')
    + '<button type="button" data-tdo-sao="' + E(mk(m)) + '">' + IC.copy + 'Sao chép tin nhắn</button></div>' : '');
  /* ---------- Giao việc từ 1 tin (23/12/2026 anh Nix): mở khung giao việc, tên việc lấy từ tin, ghi chú nhớ tin gốc ---------- */
  const ngayDm = (ms) => { const d = new Date(ms); return p2(d.getDate()) + '/' + p2(d.getMonth() + 1); };
  function preTuTin(k) {
    const c = X.c, st = c && X.tin[c.key], m = st && st.m.find((x) => mk(x) === k); if (!m) return null;
    const t = timNhac(String(m.nd || '')); let r = '', p = 0;
    t.vt.forEach((v) => { r += t.s.slice(p, v.i); p = v.j; }); r += t.s.slice(p);
    r = r.replace(/📎[\s\S]*$/, '');
    const L = dsF(m); let ten = gon1(r.split('\n')[0], 120);
    if (!ten) ten = L.length ? 'Xử lý ' + (laAnhF(L[0]) ? 'ảnh ' : 'file ') + gon1(L[0].ten, 60) : 'Việc từ tin nhắn';
    const goc = String(m.nd || '').replace(/📎[\s\S]*$/, '').replace(/\s+/g, ' ').trim() || (L.length ? 'file ' + L[0].ten : '');
    const tag = (t.ten || []).filter((x) => x !== LISA);
    return { ten, ghi: gon1('Từ tin của ' + (m.ai === me() ? 'anh' : m.ai) + ' lúc ' + hhmm(m.t || Date.now()) + ' ' + ngayDm(m.t || Date.now()) + (goc ? ': ' + goc : ''), 480), ng: tag.length ? tag : [me()] };
  }
  async function thaTim(k) {
    const c = X.c, st = c && X.tin[c.key], m = st && st.m.find((x) => mk(x) === k);
    if (!m || !m.id || !ver4() || m.ai === me() || X.timDang[m.id]) return;
    X.timDang[m.id] = 1;
    const ten = me(), cu = (X.tim[m.id] || []).slice(), bat = cu.indexOf(ten) < 0, moi = bat ? cu.concat([ten]) : cu.filter((x) => x !== ten);
    if (moi.length) X.tim[m.id] = moi; else delete X.tim[m.id];
    X.timBan[m.id] = Date.now() + 9000; paintTin();
    try {
      const r = await apiT({ action: 'trtim', phong: c.ph, chude: c.cd, id: m.id, on: bat ? 1 : 0 }, 15000);
      const L = Array.isArray(r && r.n) ? r.n : moi;
      if (L.length) X.tim[m.id] = L; else delete X.tim[m.id];
      X.timBan[m.id] = Date.now() + 1500;
    } catch (e) {
      if (cu.length) X.tim[m.id] = cu; else delete X.tim[m.id];
      delete X.timBan[m.id]; toast('Chưa thả tim được, anh thử lại nhé.');
    } finally { delete X.timDang[m.id]; luuTin(c); if (X.c && X.c.key === c.key) paintTin(); }
  }
  /* phần phụ của máy chủ bản 4 trong câu trả lời trtin: số tin, người đã đọc, trái tim */
  function apPhu(st, r) {
    if (!r || !(r.ver >= 4)) return;
    X.ver4 = true;
    if (r.n != null) { const nL = st.m.filter((x) => x.id).length; st.n = parseInt(r.n, 10) || 0; st.base = st.n - nL; }
    if (r.dd && typeof r.dd === 'object') st.dd = r.dd;
    if (r.tim && typeof r.tim === 'object') {
      const now = Date.now();
      st.m.forEach((m) => {
        if (!m.id || (X.timBan[m.id] || 0) > now) return;
        const L = r.tim[m.id];
        if (Array.isArray(L) && L.length) X.tim[m.id] = L; else delete X.tim[m.id];
      });
    }
  }
  function capTl() {
    const e = $id('tdo-rp'); if (!e) return;
    const t = X.c ? X.tl[X.c.key] : null, L = $id('tdo-list');
    e.hidden = !t;
    if (!t) e.innerHTML = '';
    else {
      const th = anhQt(t);
      e.style.setProperty('--qc', mauNguoi(t.ai));
      e.innerHTML = '<div class="qb"><b>Trả lời ' + E(tenQt(t)) + '</b><span>' + E(chuQt(t)) + '</span></div>' + (th ? '<img src="' + E(th) + '" alt="">' : '')
        + '<button type="button" class="tdo-rpx" data-tdo-tlx data-tdo-keep aria-label="Bỏ trả lời">✕</button>';
    }
    if (L && X.gan) L.scrollTop = L.scrollHeight; /* khung nhập cao thêm thì giữ tin cuối trong tầm nhìn */
  }
  function boTl() { if (X.c) delete X.tl[X.c.key]; capTl(); }
  function traLoiTin(k) {
    const c = X.c, st = c && X.tin[c.key], m = st && st.m.find((x) => mk(x) === k); if (!m) return;
    if (m.lo === 'sys' || m.lo === 'task') return;
    if (!duocTl(m)) { toast('Tin này chưa gửi xong, anh chờ một chút rồi trả lời.'); return; }
    X.tl[c.key] = tomTatTin(m); X.sel = '';
    paintTin(); capTl(); canFiles(st);
    const ta = $id('tdo-ta'); if (ta) { try { ta.focus({ preventScroll: true }); } catch (e) { ta.focus(); } }
  }
  /* phần kèm của tin tối đa 3000 ký tự: trích dẫn quá dài thì rút bớt, không để mất cả tin */
  function gonPh(ph) {
    const dai = () => JSON.stringify(ph).length;
    if (ph.tl && dai() > 2850) ph.tl.nd = gon1(ph.tl.nd, 40);
    if (ph.tl && dai() > 2850) { delete ph.tl.nd; delete ph.tl.fn; }
    if (ph.tl && dai() > 2850) delete ph.tl;
    return ph;
  }
  async function nhayTin(ref) {
    const c = X.c, st = c && X.tin[c.key]; if (!st) return;
    const i = ref.lastIndexOf('|'), cid0 = ref.slice(0, i), id0 = +ref.slice(i + 1) || 0;
    const tim = () => st.m.find((x) => (id0 && x.id === id0) || (cid0 && x.cid === cid0));
    let m = tim();
    if (!m) {
      if (X.nhay) return; X.nhay = true;
      toast('Đang tìm tin gốc…');
      try {
        for (let n = 0; n < 25 && !m && !st.het && X.c && X.c.key === c.key; n++) {
          const p = st.m.find((x) => x.id); if (!p) break;
          let w = 0; while (st.dang && w++ < 30) await new Promise((r) => setTimeout(r, 200));
          await taiTin(p.id);
          m = tim();
        }
      } finally { X.nhay = false; }
    }
    if (!m || !X.c || X.c.key !== c.key) { if (!m) toast('Chưa tìm thấy tin gốc (có thể đã quá cũ).'); return; }
    const L = $id('tdo-list'), k = mk(m), el = L && [...L.querySelectorAll('[data-tdo-chon]')].find((e) => e.getAttribute('data-tdo-chon') === k);
    if (!el) { toast('Chưa tìm thấy tin gốc.'); return; }
    el.scrollIntoView({ block: 'center', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
    el.classList.remove('tdo-hl'); void el.offsetWidth; el.classList.add('tdo-hl');
    setTimeout(() => { try { el.classList.remove('tdo-hl'); } catch (e) {} }, 2000);
  }
  /* điện thoại: vuốt phải trên tin để trả lời; nhấn giữ ảnh/file để hiện thanh Trả lời, Sao chép (chạm vào file là mở file nên cần cách khác) */
  let tp = null;
  function huyTp() { if (tp) clearTimeout(tp.tm); tp = null; }
  document.addEventListener('touchstart', (e) => {
    huyTp();
    if (e.touches.length !== 1 || !X.c || X.tab === 'viec' || X.vt || X.vf || X.vl) return;
    const t = e.touches[0], el = e.target.closest && e.target.closest('#tdo-list .tdo-m'); if (!el) return;
    if (t.clientX < 26) return; /* mép trái dành cho cử chỉ lùi của iPhone */
    const bb = el.querySelector('[data-tdo-chon]'); if (!bb) return;
    tp = { el, x: t.clientX, y: t.clientY, dx: 0, mode: '', k: bb.getAttribute('data-tdo-chon'), tm: 0, ic: null };
    if (e.target.closest('.tdo-bf')) tp.tm = setTimeout(() => {
      if (!tp || tp.mode) return;
      tp.mode = 'lp'; X.lp = Date.now(); chonTin(tp.k);
      try { if (navigator.vibrate) navigator.vibrate(12); } catch (e2) {}
    }, 480);
  }, { passive: true });
  document.addEventListener('touchmove', (e) => {
    if (!tp) return;
    const t = e.touches[0], dx = t.clientX - tp.x, dy = t.clientY - tp.y;
    if (!tp.mode) {
      if (Math.abs(dx) < 9 && Math.abs(dy) < 9) return;
      clearTimeout(tp.tm);
      if (dx > 0 && dx > Math.abs(dy) * 1.4) {
        tp.mode = 'sw'; tp.el.classList.remove('sw-end'); tp.el.classList.add('sw');
        const i = document.createElement('i'); i.className = 'tdo-sw'; i.innerHTML = IC.reply; tp.el.appendChild(i); tp.ic = i;
      } else { tp = null; return; }
    }
    if (tp.mode !== 'sw') return;
    tp.dx = Math.max(0, Math.min(dx, 96));
    tp.el.style.transform = 'translateX(' + Math.round(tp.dx * 0.75) + 'px)';
    tp.el.style.setProperty('--sw', Math.min(1, tp.dx / 60).toFixed(2));
  }, { passive: true });
  function xongTp(huy) {
    const t = tp; tp = null; if (!t) return; clearTimeout(t.tm);
    if (t.mode !== 'sw') return;
    const du = !huy && t.dx >= 60 && t.el.isConnected;
    t.el.classList.remove('sw'); t.el.classList.add('sw-end'); t.el.style.transform = ''; t.el.style.removeProperty('--sw');
    setTimeout(() => { try { t.el.classList.remove('sw-end'); if (t.ic) t.ic.remove(); } catch (e) {} }, 240);
    if (du) { try { if (navigator.vibrate) navigator.vibrate(10); } catch (e) {} traLoiTin(t.k); }
  }
  document.addEventListener('touchend', () => xongTp(false), { passive: true });
  document.addEventListener('touchcancel', () => xongTp(true), { passive: true });
  /* sau khi nhấn giữ, bỏ cú chạm tự sinh ra khi nhấc tay (không để nó mở file) */
  document.addEventListener('click', (e) => { if (X.lp && Date.now() - X.lp < 900) { X.lp = 0; e.stopPropagation(); e.preventDefault(); } }, true);
  document.addEventListener('keydown', (e) => {
    const q = e.target && e.target.closest && e.target.closest('[data-tdo-qt]');
    if (q && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); nhayTin(q.getAttribute('data-tdo-qt')); }
  });
  /* thanh tiến độ cập nhật tại chỗ, không vẽ lại cả danh sách (ảnh khỏi nháy) */
  function capTienDo(m) {
    const e = document.querySelector('[data-tdo-up="' + String(mk(m)).replace(/["\\]/g, '') + '"]'); if (!e) return;
    const p = Math.round((m.pct || 0) * 100), u = e.querySelector('u'), sp = e.querySelector('span');
    if (u) u.style.width = p + '%'; if (sp) sp.textContent = p >= 100 ? 'Đang gửi tin…' : 'Đang gửi file ' + p + '%';
  }
  const dkN = () => (X.c ? (X.dk[X.c.key] || []).length : 0);
  function capDk() {
    const t = $id('tdo-dk'); if (!t) { capGui(); return; }
    const L = (X.c && X.dk[X.c.key]) || [];
    t.hidden = !L.length;
    t.innerHTML = L.map((f) => {
      const x = '<button type="button" class="tdo-dkx" data-tdo-dkx="' + E(f.k) + '" aria-label="Bỏ file ' + E(f.ten) + '">✕</button>';
      return f.url ? '<div class="tdo-dki"><img src="' + E(f.url) + '" alt="' + E(f.ten) + '">' + x + '</div>'
        : f.cho ? '<div class="tdo-dki"><span class="sp"></span>' + x + '</div>'
        : '<div class="tdo-dki f"><span class="ex">' + E(duoiF(f.ten)) + '</span><span class="tx"><b>' + E(f.ten) + '</b><small>' + E(kbS ? kbS(f.size) : '') + '</small></span>' + x + '</div>';
    }).join('');
    capGui();
  }
  /* ảnh nhỏ để xem trước (tối đa 480 px): nhẹ bộ nhớ, bubble hiện ngay không chờ OneDrive */
  async function miniAnh(f) {
    if (!/^image\/(png|jpe?g|gif|webp|bmp|avif)$/i.test(f.type || '') || f.size > 40e6) return null;
    try {
      const bm = await createImageBitmap(f), w0 = bm.width, h0 = bm.height, k = Math.min(1, 480 / Math.max(w0, h0));
      const cv = document.createElement('canvas'); cv.width = Math.max(1, Math.round(w0 * k)); cv.height = Math.max(1, Math.round(h0 * k));
      cv.getContext('2d').drawImage(bm, 0, 0, cv.width, cv.height); if (bm.close) bm.close();
      const png = /png|gif|webp/i.test(f.type);
      const b = await new Promise((ok) => cv.toBlob(ok, png ? 'image/png' : 'image/jpeg', 0.82));
      return b ? { url: URL.createObjectURL(b), w: w0, h: h0 } : null;
    } catch (e) { return null; }
  }
  function themDk(fs) {
    const c = X.c; if (!c) return;
    if (!c.cd) { toast('Chỉ đính kèm file được trong chat của từng đơn, để file vào đúng thư mục đơn trên OneDrive.'); return; }
    if (!upChat) { toast('Bản app này chưa gửi được file, anh bấm làm mới.'); return; }
    const L = X.dk[c.key] || (X.dk[c.key] = []); let nhieu = false;
    for (const f of fs) {
      if (!f) continue;
      if (L.length >= GH_N) { nhieu = true; break; }
      if (!f.size) { toast('File "' + (f.name || 'này') + '" trống, anh chọn lại giúp em.'); continue; }
      if (f.size > GH_MB * 1048576) { toast('File "' + f.name + '" nặng quá ' + GH_MB + ' MB, anh gửi qua OneDrive giúp em.'); continue; }
      const ten = !f.name ? 'File' : /^image\.(png|jpe?g|gif|webp)$/i.test(f.name) ? 'Anh dan' + f.name.slice(5) : f.name;
      const it = { k: cid(), f, ten, loai: f.type || '', size: f.size, url: '', w: 0, h: 0, id: '', cho: /^image\/(png|jpe?g|gif|webp|bmp|avif)$/i.test(f.type || '') };
      L.push(it);
      it.pm = miniAnh(f).then((a) => { it.cho = false; if (a) { it.url = a.url; it.w = a.w; it.h = a.h; } if (X.c && X.c.key === c.key) capDk(); });
    }
    if (nhieu) toast('Mỗi tin gửi tối đa ' + GH_N + ' file.');
    capDk();
  }
  function boDk(k) {
    const c = X.c, L = c && X.dk[c.key]; if (!L) return;
    const i = L.findIndex((f) => f.k === k); if (i < 0) return;
    const f = L[i]; L.splice(i, 1); if (f.url) { try { URL.revokeObjectURL(f.url); } catch (e) {} }
    capDk();
  }
  /* ô chọn file nằm ngoài phần giao diện vẽ lại (iPhone quay về từ màn hình chọn file thì app vẽ lại, ô nằm trong sẽ mất sự kiện) */
  function chonFileDk() {
    if (!X.c || !X.c.cd) { toast('Chỉ đính kèm file được trong chat của từng đơn.'); return; }
    let i = $id('tdo-fi');
    if (!i) {
      i = document.createElement('input'); i.type = 'file'; i.multiple = true; i.id = 'tdo-fi'; i.tabIndex = -1; i.setAttribute('aria-hidden', 'true');
      i.style.cssText = 'position:fixed;left:-9999px;top:0;width:1px;height:1px;opacity:0';
      document.body.appendChild(i);
      i.addEventListener('change', () => { const fs = [...i.files]; i.value = ''; if (fs.length) themDk(fs); });
    }
    i.click();
  }
  /* danh sách file của đơn trên OneDrive (mã file → link ảnh nhỏ, link tải) */
  function layFiles(ma, ids, gap) {
    if (!dsDon) return Promise.resolve(null);
    const u = X.fu[ma] || (X.fu[ma] = { map: {}, luc: 0, p: null, lan: 0, no: {} });
    const thieu = ids.filter((i) => !u.map[i]), het = Date.now() - u.luc > 40 * 60000;
    if (!thieu.length && !het) return Promise.resolve(u);
    if (u.p) return u.p;
    if (!gap && thieu.length && thieu.every((i) => u.no[i] && Date.now() - u.no[i] < 300000)) return Promise.resolve(u);
    if (!gap && u.luc && Date.now() - u.lan < 15000) return Promise.resolve(u);
    u.lan = Date.now();
    u.p = dsDon(ma, true).then((d) => {
      const mp = {}; ((d && d.files) || []).forEach((f) => { if (f && f.id) mp[f.id] = f; });
      u.map = mp; u.luc = Date.now(); ids.forEach((i) => { if (mp[i]) delete u.no[i]; else u.no[i] = Date.now(); });
      return u;
    }).catch(() => u).finally(() => { u.p = null; });
    return u.p;
  }
  function canFiles(st) {
    const c = X.c; if (!c || !c.cd || !dsDon || !st) return;
    const u = X.fu[c.cd], can = [];
    st.m.forEach((m) => dsF(m).forEach((f) => { if (f.id && laAnhF(f) && !X.lu[f.id] && !(u && u.map[f.id])) can.push(f.id); }));
    st.m.forEach((m) => { const q = m.pu && m.pu.tl; if (q && q.fa && q.fi && !X.lu[q.fi] && !(u && u.map[q.fi]) && can.indexOf(q.fi) < 0) can.push(q.fi); });
    if (!can.length) return;
    const key = c.key;
    layFiles(c.cd, can, false).then(() => { if (X.c && X.c.key === key) paintTin(); });
  }
  async function urlFile(ma, f) {
    if (!f.id) throw new Error('File này chưa có mã trên OneDrive.');
    const u = await layFiles(ma, [f.id], true), e = u && u.map[f.id];
    if (e && e.url) return e.url;
    const r = await api({ action: 'tai', id: f.id });
    if (r && r.url) return r.url;
    throw new Error('Chưa lấy được link file, anh thử lại.');
  }
  async function moFileTin(ref) {
    const c = X.c, st = c && X.tin[c.key]; if (!st) return;
    const i = ref.lastIndexOf('|'), k = ref.slice(0, i), m = st.m.find((x) => mk(x) === k), f = m && dsF(m)[+ref.slice(i + 1)]; if (!f) return;
    const ma = c.cd;
    if (laAnhF(f)) {
      if (f.loc && f.loc.f) { const u = URL.createObjectURL(f.loc.f); setTimeout(() => URL.revokeObjectURL(u), 120000); moAnh(u, f.ten); return; } /* đang gửi: xem ảnh trên máy */
      toast('Đang mở ảnh…');
      try { moAnh(await urlFile(ma, f), f.ten); }
      catch (e) { const u = thumbF(ma, f); if (u) moAnh(u, f.ten); else toast((e && e.message) || 'Chưa mở được ảnh, anh thử lại.'); }
      return;
    }
    if (f.loc && f.loc.f) { toast('File đang gửi lên, anh chờ xong rồi mở.'); return; }
    if (moFile) moFile(() => urlFile(ma, f), f.ten, f.loai, f.ten);
  }
  async function saoChep(txt) {
    try { if (navigator.clipboard && navigator.clipboard.writeText && window.isSecureContext) { await navigator.clipboard.writeText(txt); return true; } } catch (e) {}
    try {
      const t = document.createElement('textarea'); t.value = txt; t.setAttribute('readonly', ''); t.style.cssText = 'position:fixed;left:-9999px;top:0;opacity:0';
      document.body.appendChild(t); t.select(); t.setSelectionRange(0, txt.length);
      const ok = document.execCommand('copy'); t.remove(); return !!ok;
    } catch (e) { return false; }
  }
  async function saoTin(k) {
    const c = X.c, st = c && X.tin[c.key], m = st && st.m.find((x) => mk(x) === k); if (!m) return;
    const ten = dsF(m).map((f) => '📎 ' + f.ten), txt = [String(m.nd || '').trim()].concat(ten).filter(Boolean).join('\n');
    const p = saoChep(txt); X.sel = ''; paintTin();
    toast((await p) ? 'Đã sao chép tin nhắn.' : 'Chưa sao chép được, anh nhấn giữ chữ để chọn rồi sao chép.');
  }
  function chonTin(k) { X.sel = X.sel === k ? '' : k; paintTin(); }
  function dungGui(k) { const c = X.c, st = c && X.tin[c.key], m = st && st.m.find((x) => mk(x) === k); if (m && m.ac) { try { m.ac.abort(); } catch (e) {} } }
  async function dayFile(c, st, m) {
    if (!upChat) throw new Error('Bản app này chưa gửi được file, anh bấm làm mới.');
    const tong = m.fl.reduce((a, f) => a + (f.size || 0), 0) || 1; let xong = 0;
    m.ac = new AbortController(); m.pct = m.pct || 0;
    if (X.c && X.c.key === c.key) paintTin();
    try {
      for (const f of m.fl) {
        if (f.id) { xong += f.size || 0; continue; }
        if (!f.f) throw new Error('File "' + f.ten + '" không còn trên máy, anh chọn lại.');
        const r = await upChat(c.cd, f.f, f.tenUp, (p) => { m.pct = Math.min(0.99, (xong + p * (f.size || 0)) / tong); capTienDo(m); }, m.ac.signal);
        f.id = r.id; xong += f.size || 0; f.pct = 1; f.f = null; if (f.url) X.lu[f.id] = f.url;
      }
      m.pct = 1; capTienDo(m);
    } finally { m.ac = null; }
  }
  document.addEventListener('click', (e) => {
    const el = e.target.closest && e.target.closest('[data-tdo-dkc],[data-tdo-dkx],[data-tdo-fv],[data-tdo-sao],[data-tdo-dung],[data-tdo-tl],[data-tdo-tlx],[data-tdo-qt],[data-tdo-gv],[data-tdo-tim],[data-tdo-hc],[data-tdo-sn],[data-tdo-chon]'); if (!el || !X.c) return;
    if (el.hasAttribute('data-tdo-dkc')) { chonFileDk(); return; }
    if (el.hasAttribute('data-tdo-dkx')) { boDk(el.getAttribute('data-tdo-dkx')); return; }
    if (el.hasAttribute('data-tdo-fv')) { moFileTin(el.getAttribute('data-tdo-fv')); return; }
    if (el.hasAttribute('data-tdo-sao')) { saoTin(el.getAttribute('data-tdo-sao')); return; }
    if (el.hasAttribute('data-tdo-dung')) { dungGui(el.getAttribute('data-tdo-dung')); return; }
    if (el.hasAttribute('data-tdo-tl')) { traLoiTin(el.getAttribute('data-tdo-tl')); return; }
    if (el.hasAttribute('data-tdo-tlx')) { boTl(); return; }
    if (el.hasAttribute('data-tdo-gv')) { const pre = preTuTin(el.getAttribute('data-tdo-gv')); if (pre) moVF(0, pre); return; }
    if (el.hasAttribute('data-tdo-tim')) { thaTim(el.getAttribute('data-tdo-tim')); return; }
    if (el.hasAttribute('data-tdo-hc')) { toast('Đã thả tim: ' + el.getAttribute('data-tdo-hc')); return; }
    if (el.hasAttribute('data-tdo-sn')) { toast('Đã xem: ' + el.getAttribute('data-tdo-sn')); return; }
    if (el.hasAttribute('data-tdo-qt')) { nhayTin(el.getAttribute('data-tdo-qt')); return; }
    if (e.target.closest('a')) return;
    const sl = window.getSelection && window.getSelection(); if (sl && String(sl).length > 0) return; /* đang bôi chọn chữ: không bật thanh sao chép */
    chonTin(el.getAttribute('data-tdo-chon'));
  });
  /* dán ảnh (chụp màn hình, ảnh sao chép từ web/Zalo...) vào khung chat */
  document.addEventListener('paste', (e) => {
    if (!X.c || X.tab === 'viec' || X.vt || X.vf || X.vl) return;
    const t = e.target, tag = t && t.tagName;
    if (t && t.id !== 'tdo-ta' && (tag === 'INPUT' || tag === 'TEXTAREA' || t.isContentEditable)) return;
    const cb = e.clipboardData; if (!cb) return;
    const fs = [...(cb.files || [])]; if (!fs.length) return;
    const chu = ((cb.getData && cb.getData('text/plain')) || '').trim();
    if (chu && fs.every((f) => /^image\//i.test(f.type))) return; /* sao chép bảng Excel, Word...: có cả chữ lẫn ảnh thì dán chữ như thường */
    e.preventDefault(); themDk(fs);
  }, true);
  /* kéo thả file vào khung chat (máy tính) */
  function hienKeo(on) {
    const pn = document.querySelector('.tdo-pn'); if (!pn) return;
    let k = $id('tdo-keo');
    if (!on) { if (k) k.remove(); return; }
    if (k) return;
    k = document.createElement('div'); k.id = 'tdo-keo'; k.className = 'tdo-keo'; k.textContent = X.c && X.c.cd ? 'Thả file vào đây để gửi vào đơn' : 'Chat này không đính kèm file';
    pn.appendChild(k);
  }
  const coFile = (e) => !!(e.dataTransfer && [...(e.dataTransfer.types || [])].indexOf('Files') >= 0);
  document.addEventListener('dragenter', (e) => { if (!X.c || X.tab === 'viec' || !coFile(e)) return; e.preventDefault(); hienKeo(true); }, true);
  document.addEventListener('dragover', (e) => { if (!X.c || X.tab === 'viec' || !coFile(e)) return; e.preventDefault(); try { e.dataTransfer.dropEffect = 'copy'; } catch (x) {} }, true);
  document.addEventListener('dragleave', (e) => { if (X.c && coFile(e) && !e.relatedTarget) hienKeo(false); }, true);
  document.addEventListener('drop', (e) => { if (!X.c || X.tab === 'viec' || !coFile(e)) return; e.preventDefault(); hienKeo(false); themDk([...e.dataTransfer.files]); }, true);
  /* ảnh tải xong mà đang ở cuối cuộc trò chuyện thì giữ nguyên ở cuối */
  document.addEventListener('load', (e) => { const t = e.target; if (t && t.tagName === 'IMG' && X.gan && t.closest && t.closest('#tdo-list')) { const L = $id('tdo-list'); if (L) L.scrollTop = L.scrollHeight; } }, true);

  /* ---------- Lisa báo cáo tức thì: dựng từ số liệu đơn có trong app, không tự bịa thêm ---------- */
  const xung = (ai) => (/^anh /i.test(ai) ? ai : 'anh ' + ai);
  const tienS = (n) => { try { return typeof tien === 'function' ? tien(n) : String(Math.round(n || 0)); } catch (e) { return String(Math.round(n || 0)); } };
  const conThuS = (o) => { try { return typeof conThu === 'function' ? conThu(o) : (o.phaiThu || 0); } catch (e) { return o.phaiThu || 0; } };
  const gioNay = () => { const d = new Date(); return p2(d.getHours()) + ':' + p2(d.getMinutes()) + ' ' + p2(d.getDate()) + '/' + p2(d.getMonth() + 1); };
  const hoaDau = (s) => String(s || '').charAt(0).toLowerCase() + String(s || '').slice(1);
  function hanDon(o) {
    if (o.tt === 'Done') return 'đã xong';
    if (o.tt === 'Failed') return 'không thành';
    if (o.tt === 'Giao hàng' || o.giaoXong) return 'đã giao';
    if (o.tt === 'Bid') return 'chưa chốt đơn';
    if (o.tre) return 'trễ ' + (o.treNgay || 1) + ' ngày' + (o.han ? ' (hạn ' + dmI(o.han) + ')' : '');
    if (!o.han) return o.hanText ? String(o.hanText) : 'chưa có hạn giao';
    const d = days(o.han, homNayIso());
    return dmI(o.han) + (d < 0 ? ' (quá hạn ' + (-d) + ' ngày)' : d === 0 ? ' (hôm nay)' : ' (còn ' + d + ' ngày)');
  }
  function thuDon(o) {
    if (o.tt === 'Bid') return 'chưa phát sinh (báo giá ' + tienS(o.dt || 0) + ')';
    const da = o.daThu || 0, con = conThuS(o);
    if (!da && !con) return 'chưa có số liệu thu';
    return (da > 0 ? 'đã thu ' + tienS(da) : 'chưa thu') + (con > 0 ? ' · còn phải thu ' + tienS(con) : ' · đã thu đủ');
  }
  function dongViec(v) {
    const h = tinhHan(v);
    return '– ' + v.ten + ' · ' + v.ng.map(tenNgan).join(', ') + ' · hạn ' + dmI(v.han) + (h.cls === 'tre' ? ' (' + h.txt + ')' : h.cls === 'nay' ? ' (' + hoaDau(h.txt.replace(/^hạn /, '')) + ')' : '');
  }
  function motDong(o) {
    const h = hanDon(o), con = conThuS(o);
    return tenDon(o) + ' · ' + o.tt + (o.tt === 'Done' || o.tt === 'Failed' ? '' : ' · ' + hoaDau(tienDo(o).nhan)) + ' · ' + (/^\d/.test(h) ? 'hạn ' : '') + h + (con > 0 && o.tt !== 'Bid' && o.tt !== 'Done' ? ' · còn thu ' + tienS(con) : '');
  }
  const thuTuHan = (a, b) => String(a.han || '9').localeCompare(String(b.han || '9')) || String(a.ma).localeCompare(String(b.ma));
  function dongViecMo(L, ra, toiDa) {
    const mo = L.filter(dangMo).sort((a, b) => a.han.localeCompare(b.han) || a.id - b.id);
    mo.slice(0, toiDa).forEach((v) => ra.push('   ' + dongViec(v)));
    if (mo.length > toiDa) ra.push('   … và ' + (mo.length - toiDa) + ' việc nữa');
    return mo.length;
  }
  function baoDon(c, orig, o, k) {
    const L = ['Em báo cáo đơn ' + tenDon(o) + ' (' + o.ma + ') cho ' + xung(orig.ai) + ' · ' + gioNay() + ':'];
    L.push('• Trạng thái: ' + o.tt + (o.tt === 'Done' || o.tt === 'Failed' ? '' : ' · ' + tienDo(o).nhan));
    L.push('• Giao hàng: ' + hanDon(o));
    L.push('• Thu tiền: ' + thuDon(o));
    const vs = viecCua(c.ph, c.cd), mo = vs.filter(dangMo);
    if (mo.length) { L.push('• Việc đang mở (' + mo.length + '):'); dongViecMo(vs, L, 5); } else L.push('• Việc đang mở: chưa có (vào tab Việc để giao việc kèm hạn)');
    if (k.chi) { const s = soTien(o); L.push('• Doanh thu ' + tienS(s.dt) + ' · chi phí ' + tienS(s.k) + (s.tt ? ' (số thực tế)' : ' (theo DTKP)') + ' · lợi nhuận ' + tienS(s.ln)); }
    return L;
  }
  function baoKhach(c, orig, k) {
    const r = cacPhong().find((x) => x.key === c.ph), don = (r ? r.don : []).filter((o) => o.tt !== 'Done' && o.tt !== 'Failed').sort(thuTuHan);
    const L = ['Em báo cáo khách ' + c.tenPh + ' cho ' + xung(orig.ai) + ' · ' + gioNay() + ':'];
    if (!don.length) L.push('• Hiện không có đơn nào đang theo dõi.');
    else {
      L.push('• ' + don.length + ' đơn đang theo dõi:');
      don.slice(0, 8).forEach((o, i) => L.push('   ' + (i + 1) + ') ' + motDong(o)));
      if (don.length > 8) L.push('   … và ' + (don.length - 8) + ' đơn nữa');
      if (k.chi) { let dt = 0, ck = 0, ln = 0; don.forEach((o) => { const s = soTien(o); dt += s.dt; ck += s.k; ln += s.ln; }); L.push('• Cộng các đơn trên: doanh thu ' + tienS(dt) + ' · chi phí ' + tienS(ck) + ' · lợi nhuận ' + tienS(ln)); }
    }
    const vs = dsViec().filter((v) => v.ph === c.ph), mo = vs.filter(dangMo);
    if (mo.length) { L.push('• Việc đang mở (' + mo.length + '):'); dongViecMo(vs, L, 4); }
    return L;
  }
  function baoChung(c, orig, k) {
    const hn = homNayIso(), ds = (S.data && S.data.orders) || [];
    const chay = ds.filter((o) => o.tt === 'Run' || o.tt === 'Giao hàng'), bid = ds.filter((o) => o.tt === 'Bid');
    const tre = chay.filter((o) => o.tt === 'Run' && (o.tre || (o.han && days(o.han, hn) < 0))).sort(thuTuHan);
    const gan = chay.filter((o) => o.tt === 'Run' && tre.indexOf(o) < 0 && o.han && days(o.han, hn) >= 0 && days(o.han, hn) <= 5).sort(thuTuHan);
    const L = ['Em báo cáo tình hình chung cho ' + xung(orig.ai) + ' · ' + gioNay() + ':'];
    L.push('• Đơn đang chạy: ' + chay.length + ' (Run ' + chay.filter((o) => o.tt === 'Run').length + ' · Giao hàng ' + chay.filter((o) => o.tt === 'Giao hàng').length + ') · đang báo giá: ' + bid.length);
    L.push('• Trễ hạn giao: ' + tre.length); tre.slice(0, 4).forEach((o) => L.push('   – ' + tenDon(o) + ' · ' + hanDon(o)));
    L.push('• Sắp đến hạn (trong 5 ngày): ' + gan.length); gan.slice(0, 4).forEach((o) => L.push('   – ' + tenDon(o) + ' · ' + hanDon(o)));
    const vs = dsViec(), t = tomViec(vs), toi = vs.filter((v) => dangMo(v) && v.ng.indexOf(orig.ai) >= 0).length;
    L.push('• Việc đang mở: ' + t.n + (t.tre ? ' (trễ ' + t.tre + ')' : '') + ' · của ' + xung(orig.ai) + ': ' + toi);
    vs.filter((v) => dangMo(v) && v.han < hn).sort((a, b) => a.han.localeCompare(b.han)).slice(0, 4).forEach((v) => L.push('   ' + dongViec(v)));
    if (k.chi) L.push('• Chi phí và lợi nhuận: hỏi @Lisa trong chat của từng đơn hoặc từng khách để có số cụ thể.');
    return L;
  }
  function lisaBaoCao(c, orig) {
    const t = timNhac(orig.nd); let phan = '', p = 0;
    t.vt.forEach((v) => { phan += t.s.slice(p, v.i) + ' '; p = v.j; }); phan += t.s.slice(p);
    const q = gap(phan);
    const k = {
      chi: /(chi phi|loi nhuan|lai lo|lai rong|lai gop|gia von|dtkp|doanh thu|margin)/.test(q),
      sang: /\b(viec|task|timeline|tien do|ke hoach|bao cao|tinh hinh|tong quan|cap nhat|the nao|ra sao|sao roi|thu|tien|thanh toan|cong no|han|giao|khi nao|bao gio|deadline|tre|cham|trang thai|giup|help)\b/.test(q)
    };
    const tu = !k.chi && !k.sang && q.replace(/[^a-z0-9 ]/g, ' ').trim().split(/\s+/).filter((w) => w.length > 1).length >= 3;
    const o = c.cd ? donCua(c.cd) : null;
    let L;
    if (c.cd && o) L = baoDon(c, orig, o, k); else if (c.ph === 'CHUNG') L = baoChung(c, orig, k); else if (!c.cd) L = baoKhach(c, orig, k);
    else L = ['Em chưa thấy đơn ' + c.cd + ' trong số liệu hiện có của app, nên chưa báo cáo được đơn này.'];
    if (tu) L.push('', 'Câu hỏi riêng của ' + xung(orig.ai) + ' em chưa trả lời tự động được vì không có sẵn trong số liệu app. Tin này đã được lưu lại ở đây; anh nhờ Lisa xem lại trong phiên làm việc với Lisa để có câu trả lời đầy đủ.');
    return L.join('\n').slice(0, 3500);
  }
  /* ---------- @Lisa lưu (23/12/2026 anh Nix: "anh chat tag em vào, thì em phải lưu những thông tin đó vào app và OneDrive luôn") ----------
     Trong chat của 1 đơn, tin tag @Lisa kèm thông tin (DTKP có giá, lệnh "lưu/ghi", file đính kèm, hoặc câu dài có số liệu) thì Lisa ghi vào Ghi chú của đơn,
     lưu file vào thư mục đơn trên OneDrive rồi báo lại đã lưu gì. Câu hỏi (có "?" hoặc chữ báo cáo, tình hình, tiến độ…) vẫn là báo cáo như cũ.
     Máy của người gửi làm việc lưu; máy khác chỉ nhắc khi quá 150 giây chưa thấy xác nhận (không bao giờ tự lưu thay). */
  /* lệnh lưu ở đâu cũng được: lưu, ghi nhận, ghi nhớ...; lệnh nhẹ hơn (ghi chú, bổ sung, thêm vào...) chỉ tính khi đứng đầu câu */
  const V_LUU = /(^|[\s:,.])(luu|ghi nhan|ghi nho|ghi lai|ghi vao|ghi ho|ghi giup)(?=$|[\s:,.])/;
  const V_LUU_DAU = /^\s*(?:(?:hay|giup|nho|em|anh|lisa|vui long|xin)\s+)*(?:luu|ghi nhan|ghi nho|ghi lai|ghi vao|ghi ho|ghi giup|ghi chu|ghi|note|bo sung|them vao|cap nhat vao|nho rang|hay nho)(?=$|[\s:,.])/;
  const V_HOI = /(^|[\s:,.])(bao cao|tinh hinh|tong quan|tien do|ke hoach|status|bao nhieu|the nao|ra sao|sao roi|khi nao|bao gio|kiem tra|liet ke|danh sach|cho anh xem|cho em xem|xem giup|xem ho)(?=$|[\s:,.])/;
  const DAU_LUU = /^\s*(?:(?:hãy|giúp|nhờ|em|anh|lisa|vui lòng)\s+)*(?:lưu|ghi)(?!\s*(?:ý|chú))(?:\s+(?:lại|nhận|nhớ|vào|hộ|giúp|nhé|nha|nhá)(?:\s+anh)?)*\s*[:,\-–]?\s*/i;
  const Xung = (ai) => { const x = xung(ai); return x.charAt(0).toUpperCase() + x.slice(1); }; /* đầu câu viết hoa: "Anh Nix" */
  const vndT = (n) => Math.round(n || 0).toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.') + 'đ';
  const V_KHONG = /(^|[\s:,.])(nhac|tinh|nen|hay la|de xem|xem sao|chua chac|co the|neu|hoac|gia su|vi du|du dinh)(?=$|[\s:,.])/;
  const DEM_LOC = { cai: 1, tin: 1, file: 1, anh: 1, hinh: 1, noi: 1, dung: 1, thong: 1, nay: 1, do: 1, tren: 1, kia: 1, vua: 1, roi: 1, o: 1, phia: 1, luon: 1, nhe: 1, nha: 1, giup: 1, ho: 1, di: 1, em: 1, a: 1, lai: 1, cho: 1, toi: 1, minh: 1, tai: 1, lieu: 1, chat: 1 };
  const trongNd = (s) => !kd(s).replace(/[^a-z0-9 ]/g, ' ').split(/\s+/).filter((w) => w && !DEM_LOC[w]).length; /* chỉ còn chữ đệm kiểu "cái này", "tin này giúp anh nhé": coi như chưa có nội dung */
  function boLisa(s) { const t = timNhac(String(s || '')); let r = '', p = 0; t.vt.forEach((v) => { if (v.ten === LISA) { r += t.s.slice(p, v.i); p = v.j; } }); r += t.s.slice(p); return r.replace(/[ \t]{2,}/g, ' ').replace(/^[\s,;:\-–—]+/, '').trim(); }
  function hanhDongCua(c, text) { try { const r = typeof lapKh === 'function' ? lapKh(c.cd, text) : null; return !!(r && r.hanhDong); } catch (e) { return false; } }
  /* tin gốc của một tin trả lời: tìm trong danh sách đang mở (có chữ đầy đủ và file); không thấy thì dùng đoạn trích đã lưu kèm tin */
  function tinGocTl(c, orig) {
    const tl = orig && orig.pu && orig.pu.tl; if (!tl) return null;
    const st = X.tin[c.key], m = st && st.m.find((x) => (tl.id > 0 && x.id === tl.id) || (tl.c && x.cid === tl.c));
    return { tl, m: m || null };
  }
  function yDinhLuu(c, orig) {
    const y = { luu: false, loai: '', nd: '', files: [], tep: [], tl: false };
    if (typeof luuChat !== 'function' || typeof dkT !== 'function') return y;
    const t = timNhac(orig.nd); let rest = '', p = 0, tatca = '', pa = 0;
    t.vt.forEach((v) => { tatca += t.s.slice(pa, v.i) + ' '; pa = v.j; if (v.ten === LISA) { rest += t.s.slice(p, v.i); p = v.j; } });
    tatca += t.s.slice(pa); rest += t.s.slice(p);
    rest = rest.replace(/[ \t]{2,}/g, ' ').replace(/^[\s,;:\-–—]+/, '').trim();
    const kf = kd(tatca), kr = kd(rest), K = dkT(rest);
    const coGia = K.items.some((x) => x.v != null), kwD = /(^|[^a-z])(dtkp|du tru)/.test(kr);
    const coFile = orig.lo === 'file' && dsF(orig).length > 0;
    const kt = kf.trim(), hoiD = /\?/.test(rest), hoi = hoiD || V_HOI.test(kf) || /(^|\s)(chua|khong|nhi|hen|gi|nao)\s*$/.test(kt); /* câu hỏi: dấu ?, chữ báo cáo/tình hình..., hoặc kết thúc bằng chưa/không/gì/nào */
    const vDau = V_LUU_DAU.test(kt), vKhap = V_LUU.test(kf), verb = vDau || vKhap;
    const dem = kf.replace(/[^a-z0-9 ]/g, ' ').trim().split(/\s+/).filter((w) => w.length > 1).length;
    const dtkp = kwD && !hoiD && (coGia || (/\d/.test(rest) && !hoi));
    y.nd = rest.replace(DAU_LUU, '').trim();
    y.files = coFile ? dsF(orig).map((f) => f.ten) : [];
    if (dtkp) y.luu = true;
    else if (vDau && !hoiD) y.luu = true; /* lệnh đứng đầu câu: nội dung phía sau là chữ tự do, chỉ dấu ? mới biến nó thành câu hỏi */
    else if (vKhap && !hoi) y.luu = true;
    else if (coFile && !hoi) y.luu = true;
    else if (!verb && !hoi && dem >= 8 && (/\d/.test(rest) || /\n/.test(rest))) y.luu = true;
    else if (!verb && !hoi && c.cd && dem >= 2 && !V_KHONG.test(kf) && hanhDongCua(c, rest)) y.luu = true; /* câu báo tin cho đơn (ngày giao, đã giao, đã thu/chi, chuyển trạng thái…): không cần chữ "lưu" */
    if (!y.luu) return y;
    if (!c.cd) { if (verb || dtkp) y.loai = 'ngoai'; else y.luu = false; return y; }
    /* tin trả lời một tin khác: "@Lisa lưu lại" lưu chính tin được trả lời (chữ và file nằm sẵn trong thư mục đơn) */
    const G = orig.pu && orig.pu.tl ? tinGocTl(c, orig) : null;
    if (G && (verb || coFile || trongNd(y.nd))) {
      const src = G.m, srcAi = src ? src.ai : G.tl.ai;
      if (trongNd(y.nd) && srcAi !== LISA) {
        const goc = boLisa(src ? String(src.nd || '') : String(G.tl.nd || '')).replace(/📎[\s\S]*$/, '').trim();
        if (goc) { y.nd = goc.slice(0, 1500); y.tl = true; }
      }
      if (src && srcAi !== LISA) y.tep = dsF(src).map((f) => ({ ten: f.ten, k: f.hs || '', cu: true }));
      else if (G.tl.fn) y.tep = [{ ten: G.tl.fn, k: '', cu: true }];
    }
    y.loai = !y.nd && !y.files.length && !y.tep.length ? 'trong' : 'don';
    return y;
  }
  const lisaNgoaiDon = (c, orig) => 'Em chỉ lưu thông tin vào từng đơn cụ thể. ' + Xung(orig.ai) + ' mở đơn (Tiến độ hoặc Tổng quan → bấm vào đơn → "Chat đơn này") rồi tag @Lisa kèm thông tin ở đó, em sẽ ghi vào Ghi chú và lưu file vào thư mục đơn trên OneDrive.';
  const lisaTrong = (c, orig) => 'Em chưa thấy nội dung nào để lưu trong tin này. ' + Xung(orig.ai) + ' nhắn lại kèm nội dung (ví dụ: @Lisa lưu: khách đổi hạn giao sang 30/12) hoặc đính kèm file, em sẽ ghi vào đơn ' + c.cd + '.';
  const lisaChuaLuu = (c, orig) => 'Em chưa thấy xác nhận đã lưu tin này của ' + xung(orig.ai) + ' (máy gửi có thể đã tắt trước khi lưu xong). ' + Xung(orig.ai) + ' kiểm tra trong đơn → Ghi chú; chưa thấy thì nhắn lại tin này, em sẽ lưu.';
  function lisaLuuNd(c, orig, kq) {
    const o = donCua(c.cd), L = [];
    if (!kq || !kq.ok) {
      L.push('Em chưa lưu được tin này của ' + xung(orig.ai) + ' vào đơn ' + c.cd + ' · ' + gioNay() + '.');
      L.push('• Lý do: ' + ((kq && kq.loi) || 'chưa rõ'));
      L.push('Anh nhắn lại tin này sau ít phút để em lưu lại, hoặc ghi tay trong đơn → Ghi chú.');
      return L.join('\n').slice(0, 3500);
    }
    if (kq.khongGhi) { /* tin chỉ là lệnh chuyển trạng thái em chưa làm được: không ghi chú, chỉ giải thích */
      L.push('Em chưa đổi gì trong đơn ' + (o ? tenDon(o) + ' (' + c.cd + ')' : c.cd) + ' · ' + gioNay() + ':');
      L.push('• App: chưa ghi chú (tin này chỉ là lệnh chuyển trạng thái nên em không để lại ghi chú trong đơn)');
      const ch0 = (kq.khong || []).concat(kq.hoi || []);
      ch0.forEach((x) => L.push('– ' + x));
      L.push('Anh nhắn lại như trên, hoặc đổi trực tiếp trong đơn.');
      return L.join('\n').slice(0, 3500);
    }
    L.push('Em đã lưu thông tin ' + xung(orig.ai) + ' vừa nhắn vào đơn ' + (o ? tenDon(o) + ' (' + c.cd + ')' : c.cd) + ' · ' + gioNay() + ':');
    L.push('• App: ' + (kq.trung ? 'đã có ghi chú giống hệt' + (kq.trung.t ? ' (' + kq.trung.t + ')' : '') + ', em không ghi trùng' : 'ghi chú mới trong đơn' + (kq.so === 2 ? ', ở bước DTKP' : (kq.so && kq.tenBuoc ? ', ở bước ' + kq.tenBuoc : ''))));
    (kq.viec || []).forEach((v) => L.push('• ' + (v.ok ? 'Cập nhật đơn: ' : 'Chưa làm được: ') + v.dong));
    (kq.giu || []).forEach((x) => L.push('• Giữ nguyên: ' + x));
    if (kq.tienDong) L.push('• ' + kq.tienDong);
    (kq.files || []).forEach((f) => L.push('• OneDrive: ' + (f.loi ? 'chưa lưu được ' + f.nhan + ' (' + f.loi + '). Ghi chú trong app đã có; anh nhắn lại tin này là em thử tạo file lần nữa.' : f.nhan + ' "' + f.ten + '" trong thư mục đơn')));
    const td = kq.tepDong || [], hsF = td.filter((x) => x.t === 'hs'), cuF = td.filter((x) => x.t === 'cu'), chF = td.filter((x) => x.t === 'chat');
    hsF.forEach((x) => L.push('• OneDrive: ' + x.loai + ' "' + x.tenUp + '" đã lưu trong thư mục đơn, app tính vào Hồ sơ (' + x.loai + ')'));
    if (chF.length) L.push('• OneDrive: file anh vừa đính kèm đã nằm sẵn trong thư mục đơn (' + chF.map((x) => x.ten).join(', ') + ') dưới dạng file chat, chưa chọn loại tài liệu nên Hồ sơ của app chưa tính');
    if (cuF.length) L.push('• OneDrive: ' + cuF.map((x) => '"' + x.ten + '"').join(', ') + ' đã nằm sẵn trong thư mục đơn (gửi từ trước, tên bắt đầu "Chat - …"). Em chưa đổi được tên file đã gửi nên Hồ sơ của app chưa tính file này vào loại nào; muốn tính, anh gửi lại file kèm "@Lisa lưu <loại tài liệu>".');
    const d = kq.dtkp;
    if (d) {
      L.push('• Dự trù kinh phí em hiểu như sau (' + d.items.length + ' khoản):');
      d.items.slice(0, 8).forEach((x) => L.push('   – ' + x.ten + (x.mt ? ' · ' + x.mt : '') + (x.ncc ? ' · ' + x.ncc : '') + ' · ' + (x.v == null ? 'chưa có giá' : vndT(x.v))));
      if (d.items.length > 8) L.push('   … và ' + (d.items.length - 8) + ' khoản nữa');
      L.push('   Tổng các khoản: ' + vndT(d.tong));
    }
    (kq.canhBao || []).forEach((w) => L.push('⚠ ' + w));
    if (kq.tuTruoc && d && kq.tuTruoc.tong !== d.tong) L.push('Lưu ý: trước đó đơn có DTKP ' + vndT(kq.tuTruoc.tong) + (kq.tuTruoc.t ? ' (ghi chú ' + kq.tuTruoc.t + ')' : '') + '; app lấy bản mới nhất.');
    const ch = (kq.khong || []).concat(kq.hoi || []);
    if (ch.length) { L.push('Em chưa làm, cần ' + xung(orig.ai) + ' xem:'); ch.forEach((x) => L.push('– ' + x)); }
    L.push((kq.viec && kq.viec.length) ? 'Em hiểu chưa đúng chỗ nào, anh sửa ngay trong đơn (ghi chú, hạn giao, trạng thái) hoặc nhắn lại cho em.' : 'Em hiểu chưa đúng chỗ nào, anh sửa trong đơn → Ghi chú là app cập nhật theo.');
    return L.join('\n').slice(0, 3500);
  }
  TR._y = yDinhLuu; /* chỉ để bài thử gọi */
  /* file của tin: tên gốc, loại tài liệu đã chọn và tên thật trên OneDrive (máy gửi giữ trong X.tepUp) + file của tin được trả lời */
  function tepChoLuu(orig, y) {
    const ghi = (orig.cid && X.tepUp[orig.cid]) || [];
    return dsF(orig).map((f, i) => ({ ten: f.ten, k: f.hs || (ghi[i] && ghi[i].k) || '', tenUp: (ghi[i] && ghi[i].tenUp) || '' })).concat(y.tep || []);
  }
  async function lisaThucLuu(c, orig, y) {
    let kq;
    try { kq = await luuChat(c.cd, y.nd, orig.ai, { files: y.files, tep: tepChoLuu(orig, y) }); } catch (e) { kq = { ok: false, loi: (e && e.message) || 'lỗi không rõ' }; }
    return lisaLuuNd(c, orig, kq);
  }
  async function lisaTraLoi(c, st, orig) {
    if (!orig || !orig.cid) return;
    const kx = c.key + '|' + orig.cid; if (X.lisaDang[kx]) return; X.lisaDang[kx] = 1;
    try {
      let nd = X.lisaXong[kx], y = null;
      if (!nd) {
        try { y = yDinhLuu(c, orig); } catch (e) { y = null; }
        if (y && y.luu && y.loai === 'don') {
          X.lisaLuu[c.key] = (X.lisaLuu[c.key] || 0) + 1; if (X.c && X.c.key === c.key) paintTin({ xuong: true });
          try { nd = await lisaThucLuu(c, orig, y); }
          finally { X.lisaLuu[c.key] = Math.max(0, (X.lisaLuu[c.key] || 1) - 1); if (X.c && X.c.key === c.key) paintTin(); }
          X.lisaXong[kx] = nd; /* đã lưu xong: nếu đăng báo cáo lỗi mạng thì lần sau chỉ đăng lại, không lưu thêm lần nữa */
        } else if (y && y.luu && y.loai === 'ngoai') nd = lisaNgoaiDon(c, orig);
        else if (y && y.luu && y.loai === 'trong') nd = lisaTrong(c, orig);
        else { try { nd = lisaBaoCao(c, orig); } catch (e) { nd = 'Em chưa dựng được báo cáo từ số liệu hiện có của app. ' + Xung(orig.ai) + ' thử lại sau ít phút nhé.'; } }
      }
      const r = await apiT({ action: 'trlisa', phong: c.ph, chude: c.cd, goc: orig.cid, nd, ten: c.tenPh, tcd: c.cd ? c.tenCd : '' }, 30000);
      if (r && r.m) {
        const them = hopTin(st, { m: [r.m] });
        if (!X.ds) X.ds = { tom: {}, nhom: {}, nguoi: [], vt: [] };
        if (r.tom) X.ds.tom[c.key] = r.tom;
        if (X.c && X.c.key === c.key) paintTin({ moi: them });
        capHuy(); capThe();
      }
    } catch (e) { /* để vòng quét sau thử lại (tối đa 2 lần) */ }
    finally { delete X.lisaDang[kx]; }
  }
  /* tin có tag @Lisa mà quá 20 giây vẫn chưa có báo cáo (máy người gửi tắt mất) thì máy nào đang mở chủ đề này làm thay; máy chủ chỉ nhận 1 báo cáo cho mỗi tin.
     Riêng tin "lưu": máy khác không lưu thay, chỉ nhắc sau 150 giây (máy gửi còn đang lưu thì không nhắc; mạng yếu có thể mất cả phút). */
  function cuuLisa() {
    const c = X.c, st = c && X.tin[c.key]; if (!st || !st.ok || !vis()) return;
    const now = Date.now();
    st.m.forEach((m) => {
      if (!m.id || !m.cid || m.ai === LISA || (m.lo !== 'text' && m.lo !== 'file')) return;
      const nh = m.pu && m.pu.nhac; if (!nh || nh.indexOf(LISA) < 0) return;
      const tuoi = now - m.t; if (tuoi > 30 * 60000) return;
      if (st.m.some((x) => x.ai === LISA && x.pu && x.pu.goc === m.cid)) return;
      const kx = c.key + '|' + m.cid; if (X.lisaDang[kx]) return;
      let y = null; try { y = yDinhLuu(c, m); } catch (e) { y = null; }
      if (y && y.luu && y.loai === 'don') {
        if ((X.lisaThu[kx] || 0) >= 3) return;
        if (X.lisaXong[kx]) { if (tuoi < 20000) return; } /* đã dựng xong báo cáo mà chưa đăng được: đăng lại */
        else { if (tuoi < 150000) return; X.lisaXong[kx] = lisaChuaLuu(c, m); }
        X.lisaThu[kx] = (X.lisaThu[kx] || 0) + 1; lisaTraLoi(c, st, m); return;
      }
      if (m.lo !== 'text' || tuoi < 20000 || (X.lisaThu[kx] || 0) >= 2) return;
      X.lisaThu[kx] = (X.lisaThu[kx] || 0) + 1; lisaTraLoi(c, st, m);
    });
  }

  /* ---------- khung phụ (vai trò hoặc form việc) ---------- */
  function veSh() { if (X.vf) veVF(); else if (X.vl) veVL(); else veVT(); }

  /* ---------- tag @ trong ô nhập: gợi ý tên khi gõ "@" ---------- */
  function goiY(q) {
    const f = gap(q).trim(), me0 = me();
    return [LISA].concat(dsNguoi().filter((p) => p !== me0)).filter((t) => { const k = kd(t); return !f || k.indexOf(f) === 0 || k.split(' ').some((w) => w.indexOf(f) === 0); });
  }
  function veMT() {
    const box = $id('tdo-mt'), m = X.mt; if (!box) return;
    if (!m) { box.hidden = true; box.innerHTML = ''; return; }
    box.hidden = false;
    box.innerHTML = m.L.map((t, i) => '<button type="button" role="option" data-tdo-mt="' + E(t) + '" data-tdo-keep class="' + (i === m.sel ? 'on' : '') + '" aria-selected="' + (i === m.sel) + '">'
      + '<span class="tdo-av" style="background:' + (t === LISA ? '#B08A4E' : mauNguoi(t)) + '">' + (t === LISA ? IC.sao : E(ini(tenNgan(t)))) + '</span>'
      + '<span class="tdo-rm"><b>' + E(t) + '</b><small>' + E(t === LISA ? 'Báo cáo tức thì từ số liệu của đơn' : ((X.c && X.c.ph !== 'CHUNG' && vaiCua(X.c.ph, t)) || 'Thành viên')) + '</small></span></button>').join('');
  }
  function dongMT() { if (X.mt) { X.mt = null; veMT(); } }
  function capMT() {
    const ta = $id('tdo-ta'); if (!ta || !X.c) return;
    const p = ta.selectionStart == null ? ta.value.length : ta.selectionStart, pre = ta.value.slice(0, p);
    const m = /(?:^|[\s(])@([^\s@]*(?: [^\s@]*)?)$/.exec(pre), L = m ? goiY(m[1]) : [];
    if (!m || !L.length) { dongMT(); return; }
    X.mt = { from: p - m[1].length - 1, q: m[1], L, sel: X.mt && X.mt.sel < L.length ? X.mt.sel : 0 };
    veMT();
  }
  function chonMT(ten) {
    const ta = $id('tdo-ta'), m = X.mt; if (!ta || !m || !ten) return;
    const p = ta.selectionStart == null ? ta.value.length : ta.selectionStart, truoc = ta.value.slice(0, m.from), sau = ta.value.slice(p), them = '@' + ten + ' ';
    ta.value = truoc + them + sau.replace(/^ /, '');
    const np = (truoc + them).length;
    dongMT(); fitTa(ta); luuNhap(ta.value); capGui(); ta.focus();
    try { ta.setSelectionRange(np, np); } catch (e) {}
  }
  function nutAt() {
    const ta = $id('tdo-ta'); if (!ta) return;
    const p = ta.selectionStart == null ? ta.value.length : ta.selectionStart, v = ta.value, truoc = v.slice(0, p);
    const them = (truoc && !/[\s(]$/.test(truoc) ? ' ' : '') + '@';
    ta.value = truoc + them + v.slice(p);
    const np = p + them.length; ta.focus();
    try { ta.setSelectionRange(np, np); } catch (e) {}
    fitTa(ta); luuNhap(ta.value); capGui(); capMT();
  }

  /* ---------- thẻ việc, dùng trong tab Việc, trong dòng chat và trên bảng Việc ---------- */
  function theViec(v, o) {
    o = o || {};
    const h = tinhHan(v), tre = v.tt !== 'xong' && h.cls === 'tre', ok = duocDoi(v);
    const ng = v.ng.map((p) => '<span class="tdo-ng"><i style="background:' + mauNguoi(p) + '">' + E(ini(tenNgan(p))) + '</i>' + E(tenNgan(p)) + '</span>').join(' ');
    let a = '';
    if (ok) {
      if (v.tt === 'moi') a += '<button class="tdo-vb" data-tdo-vtt="' + v.id + '|lam">Bắt đầu</button>';
      if (v.tt !== 'xong') a += '<button class="tdo-vb pri" data-tdo-vtt="' + v.id + '|xong">' + IC.tick + ' Xong</button>'; else a += '<button class="tdo-vb nhe" data-tdo-vtt="' + v.id + '|lam">Mở lại</button>';
      if (!o.gon) a += '<button class="tdo-vb nhe" data-tdo-vsua="' + v.id + '">Sửa</button>';
    }
    return '<div class="tdo-vc ' + (tre ? 'tre' : v.tt) + '" data-tdo-vid="' + v.id + '">'
      + '<div class="tdo-vc1"><b>' + E(v.ten) + '</b><i class="tdo-tg ' + v.tt + '">' + E(TT_NHAN[v.tt] || '') + '</i></div>'
      + '<div class="tdo-vc2"><span>' + ng + '</span><span>' + E(dmI(v.bd)) + ' → ' + E(dmI(v.han)) + '</span><span class="' + h.cls + '">' + E(h.txt) + '</span></div>'
      + (v.ghi ? '<div class="tdo-vc3">' + E(v.ghi) + '</div>' : '')
      + (o.nhan ? '<div class="tdo-vc4"><button data-tdo-vmo="' + E(v.ph + '|' + v.cd) + '">' + E(o.nhan) + '</button></div>' : '')
      + (a ? '<div class="tdo-va">' + a + '</div>' : '') + '</div>';
  }
  const nhanDon = (v) => tenPhong(v.ph) + (v.cd ? ' · ' + tenCdOf(v.ph, v.cd) : '');
  function htmlViecTin(m) {
    const id = m.pu && m.pu.viec, v = id ? timViec(id) : null, mine = m.ai === me();
    const dau = '<div class="tdo-mvh"><b>' + E(mine ? 'Bạn' : m.ai) + '</b> giao việc · ' + hhmm(m.t || Date.now()) + '</div>';
    if (v) return '<div class="tdo-mv">' + dau + theViec(v, { gon: true }) + '</div>';
    return '<div class="tdo-mv">' + dau + '<div class="tdo-vc xong"><div class="tdo-vc1"><b>' + E(m.nd) + '</b></div><div class="tdo-vc2"><span>Việc đã xong từ lâu hoặc đã huỷ</span></div></div></div>';
  }
  function htmlLisa(m) {
    return '<div class="tdo-m lisa"><div class="tdo-an"><b>' + IC.sao + 'Lisa</b>' + (m.pu && m.pu.auto ? '<i>báo cáo tự động từ dữ liệu app</i>' : '') + '</div>'
      + '<div class="tdo-row"><div class="tdo-bb" data-tdo-chon="' + E(mk(m)) + '">' + vanBanNhac(m.nd) + '<span class="tdo-tm">' + hhmm(m.t || Date.now()) + '</span></div>' + nutBen(m) + '</div>' + htmlTim(m) + barSao(m) + '</div>';
  }

  /* ---------- hai tab trong chủ đề: Chat | Việc ---------- */
  function tabsHtml() {
    const k = tomViec(viecCua(X.c.ph, X.c.cd)), v = X.tab === 'viec';
    return '<button role="tab" data-tdo-tab="chat" aria-selected="' + !v + '">' + IC.chatS.replace(/width="20" height="20"/, 'width="16" height="16"') + 'Chat</button>'
      + '<button role="tab" data-tdo-tab="viec" aria-selected="' + v + '">' + IC.viec.replace(/width="19" height="19"/, 'width="16" height="16"') + 'Việc' + (k.n ? '<i class="tdo-n' + (k.tre ? ' bad' : '') + '">' + k.n + '</i>' : '') + '</button>';
  }
  function capTabs() { const t = $id('tdo-tb'); if (t && X.c) t.innerHTML = tabsHtml(); }
  function capTab(doi) {
    const L = $id('tdo-list'), V = $id('tdo-viec'), C = $id('tdo-cp'), P = $id('tdo-xuong'); if (!L || !V) return;
    const v = X.tab === 'viec';
    L.hidden = v; V.hidden = !v; if (C) C.hidden = v; if (P && v) P.hidden = true;
    capTabs();
    if (v) { dongMT(); V.innerHTML = ''; paintViec(); } else if (doi) paintTin({ xuong: true });
  }
  function chonTab(t) { const m = t === 'viec' ? 'viec' : 'chat'; if (X.tab === m) return; X.tab = m; capTab(true); }
  /* vẽ lại nội dung nhưng giữ nguyên chỗ đang xem trên timeline (tính theo ngày, nên thêm việc có ngày bắt đầu sớm hơn cũng không làm màn hình nhảy) */
  function giuTL(box, ve0) {
    const sc = box && box.querySelector('.tdo-tls'), x0 = sc ? sc.scrollLeft : -1, lo0 = sc ? sc.getAttribute('data-lo') : '';
    ve0();
    const n = box && box.querySelector('.tdo-tls'); if (!n) return;
    let x = Number(n.getAttribute('data-hn')) || 0;
    if (x0 >= 0) { const lo1 = n.getAttribute('data-lo'); x = x0 + (lo0 && lo1 ? days(lo0, lo1) * GW : 0); }
    n.scrollLeft = Math.max(0, x);
  }
  function paintViec() {
    const p = $id('tdo-viec'); if (!p || !X.c || p.hidden) return;
    const y0 = p.scrollTop;
    giuTL(p, () => { p.innerHTML = viecPanelHtml(); });
    p.scrollTop = y0;
  }
  function viecPanelHtml() {
    const c = X.c, L = viecCua(c.ph, c.cd), o = c.cd ? donCua(c.cd) : null;
    const mo = L.filter(dangMo).sort((a, b) => a.han.localeCompare(b.han) || a.id - b.id), xong = L.filter((v) => v.tt === 'xong').sort((a, b) => (b.xl || 0) - (a.xl || 0));
    let h = '<div class="tdo-vh"><b>' + (mo.length ? mo.length + ' việc đang mở' : 'Chưa có việc đang mở') + '</b><button class="tdo-bt pri" data-tdo-vnew>' + IC.cong + ' Giao việc</button></div>';
    if (!L.length) return h + '<div class="tdo-rong">' + IC.viec + '<b>Chưa có việc nào cho ' + (c.cd ? 'đơn này' : c.ph === 'CHUNG' ? 'cả công ty' : 'khách này') + '</b><span>Giao việc kèm ngày bắt đầu và hạn để cả nhóm thấy trên timeline.</span></div>';
    h += ganttHtml(L, { han: o && o.han && o.tt !== 'Done' && o.tt !== 'Failed' ? o.han : '' });
    h += mo.map((v) => theViec(v)).join('');
    if (xong.length) h += '<details class="tdo-det"><summary>Đã xong gần đây (' + xong.length + ')</summary><div class="tdo-ls">' + xong.map((v) => theViec(v)).join('') + '</div></details>';
    return h;
  }

  /* ---------- timeline (biểu đồ Gantt) ---------- */
  function ganttHtml(L, o) {
    o = o || {};
    const hn = homNayIso(), W = GW, LB = 104;
    const rows = L.filter((v) => v.tt !== 'huy' && v.bd && v.han).sort((a, b) => a.bd.localeCompare(b.bd) || a.han.localeCompare(b.han) || a.id - b.id);
    if (!rows.length) return '';
    let lo = hn, hi = hn, cuoi = '';
    rows.forEach((v) => { if (v.bd < lo) lo = v.bd; if (v.han > hi) hi = v.han; if (v.han > cuoi) cuoi = v.han; });
    if (o.han) { if (o.han < lo) lo = o.han; if (o.han > hi) hi = o.han; }
    lo = addIso(lo, -1); hi = addIso(hi, 2);
    let n = days(hi, lo) + 1;
    if (n > 120) { lo = addIso(hn, -14); hi = addIso(lo, 119); n = 120; }
    let hd = '', bg = '', iNay = 0;
    for (let i = 0; i < n; i++) {
      const d = addIso(lo, i), g = new Date(Date.parse(d + 'T00:00:00Z')).getUTCDay(), we = g === 0 || g === 6, td = d === hn, dau = d.slice(8) === '01' || i === 0;
      hd += '<span class="' + (we ? 'we ' : '') + (td ? 'td ' : '') + (dau ? 'mo' : '') + '">' + (dau ? Number(d.slice(8)) + '/' + Number(d.slice(5, 7)) : Number(d.slice(8))) + '<small>' + THU[g] + '</small></span>';
      if (td) { iNay = i; bg += '<i class="td" style="left:' + i * W + 'px"></i>'; } else if (we) bg += '<i class="we" style="left:' + i * W + 'px"></i>';
    }
    if (o.han && o.han >= lo && o.han <= hi) bg += '<i class="dl" style="left:' + ((days(o.han, lo) + 1) * W) + 'px" title="Hạn giao đơn ' + E(dmI(o.han)) + '"></i>';
    const rh = rows.map((v) => {
      const a = Math.max(0, days(v.bd, lo)), b = Math.min(n - 1, days(v.han, lo)), len = Math.max(1, b - a + 1);
      const tre = v.tt !== 'xong' && v.han < hn, nay = v.tt !== 'xong' && v.han === hn;
      const cls = v.tt === 'xong' ? 'xong' : tre ? 'tre' : nay ? 'nay' : v.tt === 'lam' ? 'lam' : '';
      return '<div class="tdo-tlr"><button class="tdo-tll" ' + (o.nhan ? 'data-tdo-vmo="' + E(v.ph + '|' + v.cd) + '"' : 'data-tdo-vsua="' + v.id + '"') + '><b>' + E(v.ten) + '</b><small>' + E(o.nhan ? nhanDon(v) : v.ng.map(tenNgan).join(', ')) + '</small></button>'
        + '<i class="tdo-bar ' + cls + '" style="left:' + (LB + a * W + 1) + 'px;width:' + (len * W - 2) + 'px" title="' + E(v.ten + ' · ' + dmI(v.bd) + ' → ' + dmI(v.han)) + '">' + (len >= 3 ? E(dmI(v.han)) : '') + '</i></div>';
    }).join('');
    return '<div class="tdo-tl" role="group" aria-label="Timeline công việc"><div class="tdo-tlt"><b>Timeline</b><small>' + E(dmI(rows[0].bd)) + ' → ' + E(dmI(cuoi)) + ' · vuốt ngang để xem</small></div>'
      + '<div class="tdo-tls" data-lo="' + lo + '" data-hn="' + Math.max(0, (iNay - 1) * W) + '"><div class="tdo-tlw" style="width:' + (LB + n * W) + 'px">'
      + '<div class="tdo-tlh"><div class="tdo-tlc">Việc</div><div class="tdo-tld">' + hd + '</div></div>'
      + '<div class="tdo-tlb"><div class="tdo-tlg" style="left:' + LB + 'px;width:' + n * W + 'px">' + bg + '</div>' + rh + '</div></div></div>'
      + '<div class="tdo-lg"><span><i style="background:var(--idle)"></i>Chưa làm</span><span><i style="background:var(--run)"></i>Đang làm</span><span><i style="background:#9CC9AE"></i>Xong</span><span><i style="background:var(--bad)"></i>Trễ</span><span><i style="background:rgba(142,42,30,.28)"></i>Hôm nay</span>' + (o.han ? '<span>┆ Hạn giao đơn</span>' : '') + '</div></div>';
  }

  /* ---------- đổi trạng thái việc ---------- */
  async function doiViec(id, tt) {
    const v = timViec(id); if (!v || X.vdang[id] || v.tt === tt) return;
    X.vdang[id] = 1;
    const cu = { tt: v.tt, xl: v.xl };
    v.tt = tt; v.xl = tt === 'xong' ? Date.now() : 0; capViec();
    try {
      const r = await apiT({ action: 'trviecdoi', id, tt, ten_ph: tenPhong(v.ph), tcd: v.cd ? tenCdOf(v.ph, v.cd) : '' }, 30000);
      if (r && r.v) Object.assign(v, r.v);
      if (tt === 'huy' && X.ds) X.ds.viec = (X.ds.viec || []).filter((x) => x.id !== id);
      if (r && r.tom && X.ds) X.ds.tom[khoa(v.ph, v.cd)] = r.tom;
      toast(tt === 'xong' ? 'Đã đánh dấu xong' : tt === 'lam' ? (cu.tt === 'xong' ? 'Đã mở lại việc' : 'Đã bắt đầu làm') : tt === 'huy' ? 'Đã huỷ việc' : 'Đã đổi trạng thái');
    } catch (e) { v.tt = cu.tt; v.xl = cu.xl; toast((e && e.message) || 'Chưa đổi được trạng thái'); }
    finally { delete X.vdang[id]; capViec(); if (X.c) taiTin(); }
  }

  /* ---------- form giao việc / sửa việc ---------- */
  const chipNguoi = (f, ok) => dsNguoi().map((p) => '<button type="button" data-tdo-vfn="' + E(p) + '" class="' + (f.nguoi.indexOf(p) >= 0 ? 'on' : '') + '"' + (ok ? '' : ' disabled') + '>' + E(p) + '</button>').join('');
  function moVF(id, pre) {
    const c = X.c; if (!c) return;
    let f;
    if (id) {
      const v = timViec(id); if (!v) return;
      f = { id, ph: v.ph, cd: v.cd, ten: v.ten, nguoi: v.ng.slice(), bd: v.bd, han: v.han, ghi: v.ghi || '', luu: false, loi: '', cid: '', hx: false, tuNhap: '' };
    } else {
      const ta = $id('tdo-ta'), nhap = !pre && X.tab === 'chat' && ta ? ta.value.trim() : '';
      let ten = '', ng = [me()], ghi0 = '';
      if (pre) { ten = pre.ten || ''; ghi0 = pre.ghi || ''; if (pre.ng && pre.ng.length) ng = pre.ng.slice(); }
      else if (nhap) {
        const t = timNhac(nhap); let p = 0, r = '';
        t.vt.forEach((v) => { r += t.s.slice(p, v.i); p = v.j; }); r += t.s.slice(p);
        ten = r.split('\n')[0].replace(/\s+/g, ' ').trim().slice(0, 120);
        const tag = t.ten.filter((x) => x !== LISA); if (tag.length) ng = tag;
      }
      f = { id: 0, ph: c.ph, cd: c.cd, ten, nguoi: ng, bd: homNayIso(), han: '', ghi: ghi0, luu: false, loi: '', cid: 'v' + cid(), hx: false, tuNhap: nhap };
    }
    X.vf = f; X.vt = null; dongMT(); veVF();
  }
  function veVF() {
    const sh = $id('tdo-sh'); if (!sh) return;
    const f = X.vf; if (!f) { sh.hidden = true; sh.innerHTML = ''; return; }
    const v = f.id ? timViec(f.id) : null, ok = !f.id || (v && duocDoi(v)), dis = ok ? '' : ' disabled';
    sh.hidden = false;
    sh.innerHTML = '<div class="tdo-sc" role="document"><h3>' + (f.id ? 'Sửa việc' : 'Giao việc mới') + '</h3>'
      + '<p>' + E(tenPhong(f.ph) + (f.cd ? ' · ' + tenCdOf(f.ph, f.cd) : '')) + (ok ? '' : ' · Chỉ người giao, người làm, trưởng nhóm hoặc anh Nix mới đổi được việc này.') + '</p>'
      + '<label class="tdo-fl">Việc cần làm<input id="tdo-vf-ten" maxlength="120" autocomplete="off" placeholder="Ví dụ: Duyệt mẫu in với khách" value="' + E(f.ten) + '"' + dis + '></label>'
      + '<div class="tdo-pr"><b>Người làm</b><div class="tdo-ch" id="tdo-vf-ng">' + chipNguoi(f, ok) + '</div></div>'
      + '<div class="tdo-dt"><label>Bắt đầu<input type="date" id="tdo-vf-bd" value="' + E(f.bd) + '"' + dis + '></label><label>Hạn hoàn thành<input type="date" id="tdo-vf-han" value="' + E(f.han) + '"' + dis + '></label></div>'
      + (ok ? '<div class="tdo-ch" id="tdo-vf-qk">' + [['0', 'Hôm nay'], ['1', 'Ngày mai'], ['3', '+3 ngày'], ['7', '+1 tuần']].map((x) => '<button type="button" data-tdo-vfh="' + x[0] + '">' + x[1] + '</button>').join('') + '</div>' : '')
      + '<label class="tdo-fl">Ghi chú (không bắt buộc)<textarea id="tdo-vf-ghi" rows="2" maxlength="500"' + dis + '>' + E(f.ghi) + '</textarea></label>'
      + '<div class="tdo-er" id="tdo-vf-er"' + (f.loi ? '' : ' hidden') + '>' + E(f.loi) + '</div>'
      + '<div class="tdo-ac">' + (f.id && ok ? '<button type="button" class="tdo-xo" data-tdo-vhuy id="tdo-vf-hx">Huỷ việc này</button>' : '') + '<button class="tdo-bt" data-tdo-vfx>Đóng</button>' + (ok ? '<button class="tdo-bt pri" data-tdo-vfl id="tdo-vf-l">' + (f.id ? 'Lưu' : 'Giao việc') + '</button>' : '') + '</div></div>';
    if (!f.id && !f.ten && matchMedia('(pointer:fine)').matches) { const i = $id('tdo-vf-ten'); if (i) i.focus(); }
  }
  function capVF() {
    const f = X.vf; if (!f) return;
    const b = $id('tdo-vf-l'), er = $id('tdo-vf-er'), hx = $id('tdo-vf-hx');
    if (b) { b.disabled = f.luu; b.textContent = f.luu ? 'Đang lưu…' : (f.id ? 'Lưu' : 'Giao việc'); }
    if (er) { er.hidden = !f.loi; er.textContent = f.loi || ''; }
    if (hx) hx.textContent = f.hx ? 'Bấm lần nữa để huỷ việc' : 'Huỷ việc này';
  }
  const loiVF = (m) => { if (X.vf) { X.vf.loi = m; capVF(); } };
  function docVF() {
    const f = X.vf; if (!f) return;
    const g = (i, d) => { const e = $id(i); return e ? e.value : d; };
    f.ten = g('tdo-vf-ten', f.ten); f.bd = g('tdo-vf-bd', f.bd); f.han = g('tdo-vf-han', f.han); f.ghi = g('tdo-vf-ghi', f.ghi);
  }
  function chonNguoiVF(p) {
    const f = X.vf; if (!f) return; docVF();
    const i = f.nguoi.indexOf(p);
    if (i >= 0) { if (f.nguoi.length === 1) { loiVF('Cần ít nhất 1 người làm.'); return; } f.nguoi.splice(i, 1); } else f.nguoi.push(p);
    f.loi = ''; const e = $id('tdo-vf-ng'); if (e) e.innerHTML = chipNguoi(f, true); capVF();
  }
  function hanNhanh(n) {
    const f = X.vf; if (!f) return; docVF();
    const hn = homNayIso(), goc = n === 0 || !f.bd || f.bd < hn ? hn : f.bd;
    f.han = addIso(goc, n); f.loi = ''; const e = $id('tdo-vf-han'); if (e) e.value = f.han; capVF();
  }
  async function luuVF() {
    const f = X.vf; if (!f || f.luu) return;
    docVF(); f.ten = f.ten.replace(/\s+/g, ' ').trim();
    if (!f.ten) return loiVF('Cần đặt tên việc.');
    if (!f.nguoi.length) return loiVF('Cần ít nhất 1 người làm.');
    if (!f.han) return loiVF('Cần chọn hạn hoàn thành.');
    if (f.bd && f.han < f.bd) return loiVF('Hạn phải cùng ngày hoặc sau ngày bắt đầu.');
    f.luu = true; f.loi = ''; capVF();
    const tp = tenPhong(f.ph), tc = f.cd ? tenCdOf(f.ph, f.cd) : '', k = khoa(f.ph, f.cd);
    try {
      if (!f.id) {
        const r = await apiT({ action: 'trviec', phong: f.ph, chude: f.cd, ten: f.ten, nguoi: f.nguoi, bd: f.bd, han: f.han, ghi: f.ghi, cid: f.cid, ten_ph: tp, tcd: tc }, 30000);
        if (!X.ds) X.ds = { tom: {}, nhom: {}, nguoi: [], vt: [], viec: [] };
        if (!X.ds.viec) X.ds.viec = [];
        const cu = X.ds.viec.findIndex((v) => v.id === r.v.id);
        if (cu >= 0) X.ds.viec[cu] = r.v; else X.ds.viec.push(r.v);
        const st = X.tin[k]; if (st && r.m) hopTin(st, { m: [r.m] });
        if (r.tom) X.ds.tom[k] = r.tom;
        const ta = $id('tdo-ta'); if (ta && f.tuNhap && ta.value.trim() === f.tuNhap) { ta.value = ''; luuNhap(''); fitTa(ta); capGui(); }
        toast('Đã giao việc');
      } else {
        const r = await apiT({ action: 'trviecdoi', id: f.id, ten: f.ten, nguoi: f.nguoi, bd: f.bd, han: f.han, ghi: f.ghi, ten_ph: tp, tcd: tc }, 30000);
        const v = timViec(f.id); if (v && r.v) Object.assign(v, r.v);
        if (r.tom && X.ds) X.ds.tom[k] = r.tom;
        toast('Đã lưu việc');
      }
      X.vf = null; veSh(); capViec(); if (X.c) taiTin();
    } catch (e) { f.luu = false; f.loi = (e && e.message) || 'Chưa lưu được'; capVF(); }
  }
  function huyViecVF() {
    const f = X.vf; if (!f || !f.id || f.luu) return;
    if (!f.hx) { f.hx = true; capVF(); return; }
    const id = f.id; X.vf = null; veSh(); doiViec(id, 'huy');
  }

  /* ---------- cập nhật mọi chỗ đang hiện việc ---------- */
  function capViec() {
    X.vsig = vsig();
    if (X.c) { capTabs(); if (X.tab === 'viec') paintViec(); else paintTin(); }
    if (X.p && !X.c) { const b = $id('tdo-pbd'); if (b) b.innerHTML = thanPhong(); }
    const d = $id('tdo-ds'); if (d && S.view === 'tr') { giuTL(d, () => { veDs(d); }); capSeg(); }
    capThe();
  }

  /* ---------- tab Chat: Hội thoại | Việc (bảng việc toàn công ty) ---------- */
  function segHtml() {
    const k = tomViec(dsViec()), v = X.muc === 'viec';
    return '<button role="tab" data-tdo-muc="chat" aria-selected="' + !v + '">Hội thoại</button><button role="tab" data-tdo-muc="viec" aria-selected="' + v + '">Việc' + (k.n ? '<i class="tdo-n' + (k.tre ? ' bad' : '') + '">' + k.n + '</i>' : '') + '</button>';
  }
  function capSeg() { const s = $id('tdo-seg'); if (s) s.innerHTML = segHtml(); const t = $id('tdo-top'); if (t) t.hidden = X.muc === 'viec'; }
  function chonMuc(m) {
    X.muc = m === 'viec' ? 'viec' : 'chat';
    const d = $id('tdo-ds'); if (d) veDs(d);
    capSeg();
  }
  function tomTatToi() {
    const hn = homNayIso(), mo = dsViec().filter((v) => dangMo(v) && v.ng.indexOf(me()) >= 0);
    const tre = mo.filter((v) => v.han < hn).length, nay = mo.filter((v) => v.han === hn).length;
    if (!tre && !nay) return '';
    return '<div class="tdo-sm' + (tre ? ' bad' : '') + '">' + IC.viec + '<span><b>Việc của anh:</b> ' + (tre ? tre + ' trễ hạn' : '') + (tre && nay ? ' · ' : '') + (nay ? nay + ' đến hạn hôm nay' : '') + '</span><button class="tdo-vb" data-tdo-muc="viec">Xem</button></div>';
  }
  function bangViecHtml() {
    const hn = homNayIso(), toi = X.loai !== 'tat', tat = dsViec().filter(dangMo), mine = tat.filter((v) => v.ng.indexOf(me()) >= 0), L = toi ? mine : tat;
    const chip = '<div class="tdo-ch"><button data-tdo-loai="toi" class="' + (toi ? 'on' : '') + '">Của anh (' + mine.length + ')</button><button data-tdo-loai="tat" class="' + (toi ? '' : 'on') + '">Tất cả (' + tat.length + ')</button></div>';
    if (!L.length) return '<div class="tdo-ls">' + chip + '<div class="tdo-rong">' + IC.viec + '<b>' + (toi ? 'Anh chưa có việc nào đang mở' : 'Chưa có việc nào đang mở') + '</b><span>Giao việc trong khung chat của từng đơn: chọn người làm, ngày bắt đầu và hạn hoàn thành.</span></div></div>';
    const tuan = addIso(hn, 7);
    const nhom = [['Trễ hạn', (v) => v.han < hn], ['Hôm nay', (v) => v.han === hn], ['7 ngày tới', (v) => v.han > hn && v.han <= tuan], ['Sau đó', (v) => v.han > tuan]];
    let h = '<div class="tdo-ls">' + chip;
    nhom.forEach((g) => { const a = L.filter(g[1]).sort((x, y) => x.han.localeCompare(y.han) || x.id - y.id); if (a.length) h += '<div class="tdo-hd">' + g[0] + ' (' + a.length + ')</div>' + a.map((v) => theViec(v, { nhan: nhanDon(v), gon: true })).join(''); });
    return h + ganttHtml(L, { nhan: true }) + '</div>';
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
    if (!st.ok && !st.m.length) napTin(X.c, st); /* có bản lưu trên máy: hiện ngay, tải phần mới ở bước sau */
    if (st.hyd) { st.u0h = u0; st.u0 = 0; } /* chưa biết tin mới nằm ở đâu: chưa vẽ vạch "Tin mới" */
    X.moi = 0; X.gan = true; X.vt = null; X.vf = null; X.vl = null; X.mt = null;
    X.tab = X.tabMo === 'viec' ? 'viec' : 'chat'; X.tabMo = null;
    if (!tuLS) dayLS();
    ve(); taiTin(); vongTin(); vongDs();
  }
  function buoc() {
    if (X.vt || X.vf || X.vl) { X.vt = null; X.vf = null; X.vl = null; veSh(); dayLS(); return; }
    if (X.c && X.tuDon) { X.tuDon = false; X.p = X.c = null; clearTimeout(X.tdTin); ve(); capHuy(); capThe(); return; }
    if (X.c && !X.p.chung) { X.c = null; clearTimeout(X.tdTin); ve(); capHuy(); capThe(); return; }
    X.p = X.c = null; clearTimeout(X.tdTin); ve(); capHuy(); capThe();
    if (S.view === 'tr') { const d = $id('tdo-ds'); if (d) veDs(d); }
  }
  function lui() { if (X.vt || X.vf || X.vl) { X.vt = null; X.vf = null; X.vl = null; veSh(); return; } if (X.hd > 0) history.back(); else buoc(); }
  function thoat() { const n = X.hd; X.hd = 0; X.tuDon = false; X.p = X.c = X.vt = X.vf = X.vl = X.mt = null; clearTimeout(X.tdTin); ve(); capThe(); if (n) { try { history.go(-n); } catch (e) {} } }
  window.addEventListener('popstate', () => { if (!X.p) { X.hd = 0; return; } if (X.hd > 0) X.hd--; buoc(); });
  TR.moKhoa = function (k) {
    if (!S) return;
    if (!S.data) { S.moTr = k; return; }
    const i = String(k || '').indexOf('|'), ph = i < 0 ? String(k || '') : k.slice(0, i), cd = i < 0 ? '' : k.slice(i + 1);
    if (!ph) return;
    if (X.c && X.c.key === khoa(ph, cd)) { taiTin(); return; }
    const hd = X.hd; if (X.p) { X.p = X.c = X.vt = X.vf = X.vl = X.mt = null; }
    X.tuDon = false; moPhong(ph, hd > 0);
    if (X.p && !X.p.chung) { if (cd || true) moChuDe(cd, hd > 0); }
  };
  /* mở chủ đề từ bảng Việc (tab Chat → Việc): lùi 1 bước là về đúng bảng Việc, giống mở từ trang đơn */
  TR.moViec = function (k) {
    if (!S || !S.data) return;
    const i = String(k || '').indexOf('|'), ph = i < 0 ? String(k || '') : k.slice(0, i), cd = i < 0 ? '' : k.slice(i + 1);
    const r = cacPhong().find((x) => x.key === ph); if (!ph || !r) { toast('Không thấy nhóm này'); return; }
    X.p = { key: r.key, ten: r.ten, chung: !!r.chung }; X.c = null; X.vt = X.vf = null; X.tuDon = true; X.tabMo = 'viec';
    moChuDe(cd);
  };
  TR.ping = function () { if (!S || !X.chay) return; taiDs(); if (X.c) taiTin(); };

  /* ---------- tải danh sách và nhịp cập nhật ---------- */
  function taiDs() {
    if (X.dangDs) return X.dangDs;
    X.dangDs = (async () => {
      let ok = false;
      try {
        const r = await apiT({ action: 'trds' });
        X.ds = r; X.loi = ''; X.chuaCo = false; X.dsLuc = Date.now(); X.mang = true; X.dsHyd = false; aplDl(); ok = true;
      } catch (e) {
        const m = (e && e.message) || '';
        if (/Không rõ thao tác/i.test(m)) X.chuaCo = true; else if (!/mã đăng nhập/i.test(m)) X.loi = m;
      }
      capHuy(); capThe();
      const d = $id('tdo-ds'); if (d && S.view === 'tr') veDs(d);
      if (X.p && !X.c) { const b = $id('tdo-pbd'); if (b) b.innerHTML = thanPhong(); }
      if (X.c) capGhim();
      if (vsig() !== X.vsig) capViec();
      if (ok) { luuDs(); setTimeout(napTruoc, 300); }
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
  document.addEventListener('visibilitychange', () => { if (!vis()) { luuHet(); return; } if (!X.chay || !S.data) return; taiDs(); if (X.c) { taiTin(); vongTin(); } vongDs(); });
  window.addEventListener('pagehide', luuHet);
  if (window.visualViewport) { window.visualViewport.addEventListener('resize', fitVV); window.visualViewport.addEventListener('scroll', fitVV); }
  TR.init = function () {
    if (!S || !S.data) return;
    if (!X.chay) { X.chay = true; donCache(); napDs(); taiDs(); vongDs(); }
    if (!X.daUrl) {
      X.daUrl = true;
      const q = new URLSearchParams(location.search);
      if (q.has('tr')) { const k = q.get('tr'); try { history.replaceState(null, '', location.pathname); } catch (e) {} S.view = 'tr'; store.set('la-view', 'tr'); render(); TR.moKhoa(k); }
    }
    if (S.moTr != null) { const k = S.moTr; S.moTr = null; if (S.view !== 'tr') { S.view = 'tr'; store.set('la-view', 'tr'); render(); } TR.moKhoa(k); }
  };

  /* ---------- sự kiện ---------- */
  document.addEventListener('click', (e) => {
    const t = e.target.closest ? e.target.closest('[data-tdo-p],[data-tdo-c],[data-tdo-back],[data-tdo-don],[data-tdo-vt],[data-tdo-vtx],[data-tdo-vtl],[data-tdo-vtc],[data-tdo-lai],[data-tdo-bo],[data-tdo-cu],[data-tdo-xuong],[data-tdo-thu],[data-tdo-gui],[data-tdo-dc],[data-tdo-dn],[data-tdo-at],[data-tdo-vnew],[data-tdo-mt],[data-tdo-tab],[data-tdo-muc],[data-tdo-loai],[data-tdo-vtt],[data-tdo-vsua],[data-tdo-vmo],[data-tdo-vfn],[data-tdo-vfh],[data-tdo-vfx],[data-tdo-vfl],[data-tdo-vhuy],[data-tdo-grp],[data-tdo-vlx],[data-tdo-vlok]') : null;
    if (!t) {
      if (e.target.id === 'tdo-sh' && X.vt) { X.vt = null; veVT(); }
      else if (e.target.id === 'tdo-sh' && X.vl) huyVL();
      else if (e.target.id === 'tdo-ov' && X.p && matchMedia('(min-width:900px)').matches) lui();
      else if (e.target.id === 'tdo-ta') capMT();
      return;
    }
    if (t.hasAttribute('data-tdo-grp')) { moNhom(t.getAttribute('data-tdo-grp')); return; }
    if (t.hasAttribute('data-tdo-vlx')) { huyVL(); return; }
    if (t.hasAttribute('data-tdo-vlok')) { xacNhanVL(); return; }
    if (t.hasAttribute('data-tdo-at')) { nutAt(); return; }
    if (t.hasAttribute('data-tdo-mt')) { chonMT(t.getAttribute('data-tdo-mt')); return; }
    if (t.hasAttribute('data-tdo-vnew')) { moVF(0); return; }
    if (t.hasAttribute('data-tdo-tab')) { chonTab(t.getAttribute('data-tdo-tab')); return; }
    if (t.hasAttribute('data-tdo-muc')) { chonMuc(t.getAttribute('data-tdo-muc')); return; }
    if (t.hasAttribute('data-tdo-loai')) { X.loai = t.getAttribute('data-tdo-loai') === 'tat' ? 'tat' : 'toi'; const d = $id('tdo-ds'); if (d) veDs(d); return; }
    if (t.hasAttribute('data-tdo-vtt')) { const a = t.getAttribute('data-tdo-vtt').split('|'); doiViec(Number(a[0]), a[1]); return; }
    if (t.hasAttribute('data-tdo-vsua')) { moVF(Number(t.getAttribute('data-tdo-vsua'))); return; }
    if (t.hasAttribute('data-tdo-vmo')) { TR.moViec(t.getAttribute('data-tdo-vmo')); return; }
    if (t.hasAttribute('data-tdo-vfn')) { chonNguoiVF(t.getAttribute('data-tdo-vfn')); return; }
    if (t.hasAttribute('data-tdo-vfh')) { hanNhanh(Number(t.getAttribute('data-tdo-vfh'))); return; }
    if (t.hasAttribute('data-tdo-vfx')) { X.vf = null; veSh(); return; }
    if (t.hasAttribute('data-tdo-vfl')) { luuVF(); return; }
    if (t.hasAttribute('data-tdo-vhuy')) { huyViecVF(); return; }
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
    if (t.id === 'tdo-ta') { fitTa(t); luuNhap(t.value); capGui(); capMT(); }
    else if (t.id === 'tdo-loc') { X.loc = t.value; const d = $id('tdo-ds'); if (d) veDs(d); }
  });
  document.addEventListener('change', (e) => {
    const t = e.target;
    if (t.id === 'tdo-md' && X.vt) { X.vt.md = t.checked; return; }
    if (!X.vl || !t.hasAttribute) return;
    if (t.hasAttribute('data-tdo-vls')) { X.vl.chon[t.getAttribute('data-tdo-vls')] = t.value; capVL(); return; }
    if (t.hasAttribute('data-tdo-vla') && t.value) { (X.dk[X.vl.key] || []).forEach((f) => { X.vl.chon[f.k] = t.value; }); veVL(); }
  });
  document.addEventListener('keydown', (e) => {
    const ta = e.target && e.target.id === 'tdo-ta';
    if (ta && X.mt && !e.isComposing) {
      if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); const n = X.mt.L.length; X.mt.sel = (X.mt.sel + (e.key === 'ArrowDown' ? 1 : n - 1)) % n; veMT(); return; }
      if ((e.key === 'Enter' || e.key === 'Tab') && !e.shiftKey && matchMedia('(pointer:fine)').matches) { e.preventDefault(); chonMT(X.mt.L[X.mt.sel]); return; }
      if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); dongMT(); return; }
    }
    if (ta && e.key === 'Enter' && !e.shiftKey && !e.isComposing && matchMedia('(pointer:fine)').matches) { e.preventDefault(); gui(); return; }
    if (e.key === 'Escape' && X.c && X.tl[X.c.key] && !X.vt && !X.vf && !X.vl) { e.preventDefault(); e.stopPropagation(); boTl(); return; }
    if (e.key === 'Escape' && X.p) { e.stopPropagation(); lui(); }
  }, true);
  document.addEventListener('keyup', (e) => { if (e.target && e.target.id === 'tdo-ta' && /^(Arrow|Home|End)/.test(e.key)) capMT(); });
  /* bấm nút gợi ý @ / nút @ / nút việc không làm ô nhập mất con trỏ (bàn phím không bị đóng) */
  document.addEventListener('mousedown', (e) => { if (e.target.closest && e.target.closest('[data-tdo-keep]')) e.preventDefault(); }, true);
  const lg = $id('tdo-ov'); if (lg) lg.remove();
  document.addEventListener('scroll', (e) => { const L = $id('tdo-list'); if (L && e.target === L) { X.gan = L.scrollHeight - L.scrollTop - L.clientHeight < 100; if (X.gan) { X.moi = 0; capPill(); } } }, true);
})();
