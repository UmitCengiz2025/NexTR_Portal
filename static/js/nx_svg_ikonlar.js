/* NexTR Tekil İnce Çizgi SVG İkon Motoru (V3 — Sonsuz MutationObserver Korumalı, stroke-width: 1.5) */
(function () {
  if (window.__nxSvgIkonlarYuklu) return;
  window.__nxSvgIkonlarYuklu = true;

  var PATHS = {
    "fa-house": '<path d="M3 10.5L12 3l9 7.5"/><path d="M5 9.5V20h14V9.5"/><path d="M9.5 20v-6h5v6"/>',
    "fa-bars": '<line x1="4" y1="6" x2="20" y2="6"/><line x1="4" y1="12" x2="20" y2="12"/><line x1="4" y1="18" x2="20" y2="18"/>',
    "fa-chevron-right": '<polyline points="9 6 15 12 9 18"/>',
    "fa-chevron-left": '<polyline points="15 6 9 12 15 18"/>',
    "fa-volume-xmark": '<polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><line x1="22" y1="9" x2="16" y2="15"/><line x1="16" y1="9" x2="22" y2="15"/>',
    "fa-volume-high": '<polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><path d="M15.5 8.5a5 5 0 0 1 0 7"/><path d="M18.5 5.5a9 9 0 0 1 0 13"/>',
    "fa-envelope": '<rect x="3" y="5" width="18" height="14" rx="2"/><polyline points="3 7 12 13 21 7"/>',
    "fa-envelope-open-text": '<path d="M21 10v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-9"/><polyline points="3 10 12 3 21 10"/><line x1="8" y1="13" x2="16" y2="13"/><line x1="8" y1="16.5" x2="13.5" y2="16.5"/>',
    "fa-users-gear": '<circle cx="9" cy="7" r="3.5"/><path d="M2.5 19.5a6.5 6.5 0 0 1 13 0"/><circle cx="18" cy="14" r="2.2"/><path d="M18 10.5v1M18 16.5v1M14.5 14h1M20.5 14h1"/>',
    "fa-circle-half-stroke": '<circle cx="12" cy="12" r="9"/><path d="M12 3v18"/><path d="M12 3a9 9 0 0 0 0 18z" fill="currentColor" opacity="0.22"/>',
    "fa-right-from-bracket": '<path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" y1="12" x2="9" y2="12"/>',
    "fa-shield-halved": '<path d="M12 3l7 3v6c0 4.5-3 7.5-7 9-4-1.5-7-4.5-7-9V6l7-3z"/><path d="M12 3v18"/>',
    "fa-robot": '<rect x="4" y="8" width="16" height="12" rx="2"/><line x1="12" y1="4" x2="12" y2="8"/><circle cx="12" cy="3" r="1"/><circle cx="9" cy="13.5" r="1.2"/><circle cx="15" cy="13.5" r="1.2"/><line x1="9" y1="17" x2="15" y2="17"/>',
    "fa-headset": '<path d="M4 13a8 8 0 0 1 16 0"/><rect x="3" y="13" width="3.5" height="6" rx="1.5"/><rect x="17.5" y="13" width="3.5" height="6" rx="1.5"/><path d="M20 18v1a2 2 0 0 1-2 2h-4"/>',
    "fa-stop": '<rect x="6" y="6" width="12" height="12" rx="1.5"/>',
    "fa-trash-can": '<polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/><path d="M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2"/>',
    "fa-microphone": '<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0"/><line x1="12" y1="18" x2="12" y2="21"/><line x1="9" y1="21" x2="15" y2="21"/>',
    "fa-microphone-lines": '<rect x="9" y="3" width="6" height="11" rx="3"/><line x1="10" y1="7" x2="14" y2="7"/><line x1="10" y1="10" x2="14" y2="10"/><path d="M5 11a7 7 0 0 0 14 0"/><line x1="12" y1="18" x2="12" y2="21"/>',
    "fa-paper-plane": '<line x1="22" y1="2" x2="11" y2="13"/><polygon points="22 2 15 22 11 13 2 9 22 2"/>',
    "fa-chart-line": '<polyline points="3 17 9 11 13 15 21 7"/><polyline points="16 7 21 7 21 12"/><line x1="3" y1="20" x2="21" y2="20"/>',
    "fa-wave-square": '<polyline points="2 12 6 12 6 6 12 6 12 18 18 18 18 12 22 12"/>',
    "fa-bezier-curve": '<circle cx="5" cy="17" r="2"/><circle cx="19" cy="17" r="2"/><circle cx="12" cy="7" r="2"/><path d="M6.5 15.5C7.5 11 9.5 8.5 10.5 7.8"/><path d="M17.5 15.5C16.5 11 14.5 8.5 13.5 7.8"/>',
    "fa-flask": '<path d="M9 3h6"/><path d="M10 3v6l-5 9a2 2 0 0 0 1.7 3h10.6a2 2 0 0 0 1.7-3l-5-9V3"/><line x1="7.5" y1="15" x2="16.5" y2="15"/>',
    "fa-coins": '<ellipse cx="9" cy="8" rx="6" ry="3"/><path d="M3 8v6c0 1.66 2.69 3 6 3s6-1.34 6-3V8"/><path d="M15 11c3.31 0 6 1.34 6 3s-2.69 3-6 3"/>',
    "fa-wallet": '<rect x="3" y="6" width="18" height="13" rx="2"/><path d="M16 12.5h5v3h-5a1.5 1.5 0 0 1 0-3z"/><path d="M5 6V4.5A1.5 1.5 0 0 1 6.5 3h11"/>',
    "fa-scale-balanced": '<line x1="12" y1="3" x2="12" y2="20"/><line x1="7" y1="20" x2="17" y2="20"/><line x1="4" y1="7" x2="20" y2="7"/><path d="M4 7l-2 6h4l-2-6z"/><path d="M20 7l-2 6h4l-2-6z"/>',
    "fa-trophy": '<path d="M6 4h12v5a6 6 0 0 1-12 0V4z"/><path d="M6 6H3v2a3 3 0 0 0 3 3"/><path d="M18 6h3v2a3 3 0 0 1-3 3"/><line x1="12" y1="15" x2="12" y2="20"/><line x1="8" y1="20" x2="16" y2="20"/>',
    "fa-satellite-dish": '<path d="M4 10a9 9 0 0 0 10 10L4 10z"/><line x1="9" y1="15" x2="15" y2="9"/><path d="M14 5a5 5 0 0 1 5 5"/><path d="M17 3a8 8 0 0 1 4 4"/>',
    "fa-table-cells": '<rect x="3" y="4" width="18" height="16" rx="2"/><line x1="3" y1="10" x2="21" y2="10"/><line x1="3" y1="15" x2="21" y2="15"/><line x1="9" y1="4" x2="9" y2="20"/><line x1="15" y1="4" x2="15" y2="20"/>',
    "fa-comments": '<path d="M4 5h11a2 2 0 0 1 2 2v6a2 2 0 0 1-2 2H8l-4 3V7a2 2 0 0 1 2-2z"/><path d="M17 9h2a2 2 0 0 1 2 2v8l-3-2h-7a2 2 0 0 1-2-2"/>',
    "fa-horse-head": '<path d="M6 20v-4l2-4-2-3 4-4 3 1 4-2 2 4-2 2 1 3-3 1-2-1-2 7H6z"/><circle cx="13" cy="8.5" r="0.8"/>',
    "fa-cubes": '<polygon points="12 2 17 5 17 10 12 13 7 10 7 5 12 2"/><polygon points="7 12 12 15 12 20 7 22 2 20 2 15 7 12"/><polygon points="17 12 22 15 22 20 17 22 12 20 12 15 17 12"/>',
    "fa-mobile-screen": '<rect x="7" y="2.5" width="10" height="19" rx="2"/><line x1="11" y1="18.5" x2="13" y2="18.5"/>',
    "fa-user-shield": '<circle cx="9" cy="7" r="3.5"/><path d="M2.5 19.5a6.5 6.5 0 0 1 10-5.4"/><path d="M17.5 11l4 1.8v3.6c0 2.6-1.7 4.3-4 5.1-2.3-.8-4-2.5-4-5.1v-3.6l4-1.8z"/>',
    "fa-car-burst": '<path d="M5 17h14v-4l-2-4H7l-2 4v4z"/><circle cx="7.5" cy="17" r="1.5"/><circle cx="16.5" cy="17" r="1.5"/><path d="M12 3v3M8 4l1.5 2M16 4l-1.5 2"/>',
    "fa-ear-listen": '<path d="M6 10a6 6 0 0 1 12 0c0 3-2 4.5-3 6s-1.5 3-3.5 3a2.5 2.5 0 0 1-2.5-2.5"/><path d="M10 10a2 2 0 0 1 4 0c0 1.5-1.5 2-1.5 3.5"/>',
    "fa-sliders": '<line x1="4" y1="7" x2="20" y2="7"/><circle cx="9" cy="7" r="2" fill="var(--surface, #fff)"/><line x1="4" y1="12" x2="20" y2="12"/><circle cx="15" cy="12" r="2" fill="var(--surface, #fff)"/><line x1="4" y1="17" x2="20" y2="17"/><circle cx="11" cy="17" r="2" fill="var(--surface, #fff)"/>',
    "fa-cube": '<polygon points="12 3 20 7.5 20 16.5 12 21 4 16.5 4 7.5 12 3"/><polyline points="4 7.5 12 12 20 7.5"/><line x1="12" y1="12" x2="12" y2="21"/>',
    "fa-comment-sms": '<path d="M4 5h16a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H8l-4 3V7a2 2 0 0 1 2-2z"/><line x1="8" y1="11.5" x2="16" y2="11.5"/>',
    "fa-whatsapp": '<path d="M20 11.5a8.5 8.5 0 0 1-12.5 7.5L3 20l1.1-4.2A8.5 8.5 0 1 1 20 11.5z"/><path d="M9.5 8.8c.3 1.8 1.9 3.4 3.7 3.7l1.2-1 1.6.9-.4 1.6c-2.6.2-6-3.2-5.8-5.8l1.6-.4.9 1.6-1 1.2z"/>',
    "fa-telegram": '<polygon points="21 4 3 11 9.5 13.5 18 7.5 12 14.5 17.5 19 21 4"/>',
    "fa-handshake": '<path d="M2 12l4-4 4 2 4-2 4 4-4 4-4-2-4 2-4-4z"/>',
    "fa-compass-drafting": '<circle cx="12" cy="5" r="2"/><line x1="11" y1="7" x2="6" y2="20"/><line x1="13" y1="7" x2="18" y2="20"/><path d="M7 15a8 8 0 0 0 10 0"/>',
    "fa-users": '<circle cx="9" cy="8" r="3"/><path d="M3 19a6 6 0 0 1 12 0"/><circle cx="17" cy="9" r="2.5"/><path d="M16 14a5 5 0 0 1 5 5"/>',
    "fa-key": '<circle cx="8" cy="14" r="4"/><path d="M11 11l8-8"/><line x1="16" y1="6" x2="18" y2="8"/><line x1="18.5" y1="3.5" x2="20.5" y2="5.5"/>',
    "fa-boxes-stacked": '<rect x="7" y="3" width="10" height="7" rx="1"/><rect x="3" y="12" width="8.5" height="8" rx="1"/><rect x="12.5" y="12" width="8.5" height="8" rx="1"/>',
    "fa-bell": '<path d="M18 8a6 6 0 0 0-12 0c0 7-3 8-3 8h18s-3-1-3-8"/><path d="M10 19a2 2 0 0 0 4 0"/>',
    "fa-id-card": '<rect x="3" y="5" width="18" height="14" rx="2"/><circle cx="9" cy="11" r="2"/><path d="M6.5 16a2.8 2.8 0 0 1 5 0"/><line x1="14" y1="10" x2="18.5" y2="10"/><line x1="14" y1="13.5" x2="18.5" y2="13.5"/>',
    "fa-plug": '<path d="M9 3v5M15 3v5M6 8h12v3a6 6 0 0 1-12 0V8zM12 17v4"/>',
    "fa-certificate": '<circle cx="12" cy="10" r="6"/><path d="M9 15l-1 6 4-2 4 2-1-6"/>',
    "fa-file-contract": '<path d="M6 3h9l4 4v14H6V3z"/><polyline points="15 3 15 7 19 7"/><line x1="9" y1="11" x2="15" y2="11"/><line x1="9" y1="14.5" x2="15" y2="14.5"/><line x1="9" y1="18" x2="12.5" y2="18"/>',
    "fa-database": '<ellipse cx="12" cy="5.5" rx="7.5" ry="2.8"/><path d="M4.5 5.5v13c0 1.55 3.36 2.8 7.5 2.8s7.5-1.25 7.5-2.8v-13"/><path d="M4.5 12c0 1.55 3.36 2.8 7.5 2.8s7.5-1.25 7.5-2.8"/>',
    "fa-network-wired": '<rect x="9" y="3" width="6" height="5" rx="1"/><rect x="3" y="16" width="6" height="5" rx="1"/><rect x="15" y="16" width="6" height="5" rx="1"/><path d="M12 8v4M6 16v-4h12v4"/>',
    "fa-microchip": '<rect x="7" y="7" width="10" height="10" rx="1.5"/><path d="M9 3v4M15 3v4M9 17v4M15 17v4M3 9h4M3 15h4M17 9h4M17 15h4"/>',
    "fa-brain": '<path d="M12 4a4 4 0 0 0-4 4 3 3 0 0 0-2 5.5A3.5 3.5 0 0 0 9 19h3V4z"/><path d="M12 4a4 4 0 0 1 4 4 3 3 0 0 1 2 5.5A3.5 3.5 0 0 1 15 19h-3V4z"/>',
    "fa-bullseye": '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1.5" fill="currentColor"/>',
    "fa-rotate": '<polyline points="21 2 21 8 15 8"/><path d="M21 8A9 9 0 1 0 18.4 17.6"/>',
    "fa-heart-pulse": '<path d="M19.5 12.5L12 20l-7.5-7.5A5 5 0 0 1 12 6a5 5 0 0 1 7.5 6.5z"/><polyline points="7 12 10 12 11.5 9.5 13 14.5 14.5 12 17 12"/>',
    "fa-broom": '<path d="M19 3L9 13"/><path d="M5 17l4-4 4 4-4 4a2.8 2.8 0 0 1-4-4z"/>',
    "fa-check": '<polyline points="20 6 9 17 4 12"/>',
    "fa-server": '<rect x="3" y="4" width="18" height="7" rx="1.5"/><rect x="3" y="13" width="18" height="7" rx="1.5"/><circle cx="7" cy="7.5" r="0.8" fill="currentColor"/><circle cx="7" cy="16.5" r="0.8" fill="currentColor"/>',
    "fa-gear": '<circle cx="12" cy="12" r="3"/><path d="M12 2.5v2.2M12 19.3v2.2M4.9 4.9l1.6 1.6M17.5 17.5l1.6 1.6M2.5 12h2.2M19.3 12h2.2M4.9 19.1l1.6-1.6M17.5 6.5l1.6-1.6"/>',
    "fa-spinner": '<path d="M21 12a9 9 0 1 1-6.2-8.56"/>',
    "fa-glasses": '<circle cx="6.5" cy="14" r="3.5"/><circle cx="17.5" cy="14" r="3.5"/><path d="M10 14h4M3 13l1.5-5M21 13l-1.5-5"/>',
    "fa-bolt": '<polygon points="13 2 4 14 11 14 10 22 20 10 13 10 13 2"/>',
    "fa-receipt": '<path d="M5 3v18l2.5-1.5L10 21l2-1.5L14 21l2.5-1.5L19 21V3l-2.5 1.5L14 3l-2 1.5L10 3 7.5 4.5 5 3z"/><line x1="8" y1="9" x2="16" y2="9"/><line x1="8" y1="13" x2="14" y2="13"/>',
    "fa-calendar-days": '<rect x="3" y="4" width="18" height="17" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/><line x1="8" y1="14" x2="8.01" y2="14"/><line x1="12" y1="14" x2="12.01" y2="14"/><line x1="16" y1="14" x2="16.01" y2="14"/>',
    "fa-list-check": '<line x1="10" y1="6" x2="21" y2="6"/><line x1="10" y1="12" x2="21" y2="12"/><line x1="10" y1="18" x2="21" y2="18"/><polyline points="3 6 4.5 7.5 7 5"/><polyline points="3 12 4.5 13.5 7 11"/><polyline points="3 18 4.5 19.5 7 17"/>',
    "fa-clock-rotate-left": '<path d="M3 12a9 9 0 1 0 3-6.7L3 8"/><polyline points="3 3 3 8 8 8"/><polyline points="12 7 12 12 15.5 14"/>',
    "fa-calculator": '<rect x="4" y="2.5" width="16" height="19" rx="2"/><rect x="7.5" y="5.5" width="9" height="3.5" rx="0.8"/><line x1="8" y1="13" x2="8.01" y2="13"/><line x1="12" y1="13" x2="12.01" y2="13"/><line x1="16" y1="13" x2="16.01" y2="13"/><line x1="8" y1="17" x2="8.01" y2="17"/><line x1="12" y1="17" x2="12.01" y2="17"/><line x1="16" y1="17" x2="16.01" y2="17"/>',
    "fa-gauge-high": '<path d="M4 17a8 8 0 1 1 16 0"/><line x1="12" y1="15" x2="16.5" y2="10.5"/><circle cx="12" cy="15" r="1.5"/>',
    "fa-layer-group": '<polygon points="12 3 21 8 12 13 3 8 12 3"/><polyline points="3 13 12 18 21 13"/><polyline points="3 17.5 12 22 21 17.5"/>',
    "fa-copy": '<rect x="9" y="9" width="11" height="11" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/>',
    "fa-futbol": '<circle cx="12" cy="12" r="9"/><polygon points="12 8 15.5 10.5 14.2 14.5 9.8 14.5 8.5 10.5"/><line x1="12" y1="3" x2="12" y2="8"/><line x1="15.5" y1="10.5" x2="20.5" y2="9"/><line x1="14.2" y1="14.5" x2="17.5" y2="19"/><line x1="9.8" y1="14.5" x2="6.5" y2="19"/><line x1="8.5" y1="10.5" x2="3.5" y2="9"/>',
    "fa-plus": '<line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/>',
    "fa-book-open": '<path d="M2 5.5A2.5 2.5 0 0 1 4.5 3H12v17H4.5A2.5 2.5 0 0 0 2 21V5.5z"/><path d="M22 5.5A2.5 2.5 0 0 0 19.5 3H12v17h7.5A2.5 2.5 0 0 1 22 21V5.5z"/>',
    "fa-up-right-from-square": '<path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/><polyline points="15 3 21 3 21 9"/><line x1="10" y1="14" x2="21" y2="3"/>',
    "fa-circle-check": '<circle cx="12" cy="12" r="9"/><polyline points="8.5 12.2 11 14.7 16 9.5"/>',
    "fa-clock": '<circle cx="12" cy="12" r="9"/><polyline points="12 7 12 12 15.5 14"/>',
    "fa-gavel": '<path d="M14 4l6 6-2.5 2.5-6-6L14 4z"/><path d="M8.5 9.5l6 6-2.5 2.5-6-6 2.5-2.5z"/><line x1="11" y1="13" x2="4" y2="20"/><line x1="14" y1="20" x2="21" y2="20"/>',
    "fa-stamp": '<path d="M5 19h14v2H5z"/><path d="M7 15h10a2 2 0 0 1 2 2v2H5v-2a2 2 0 0 1 2-2z"/><path d="M10 15v-3.5a3 3 0 1 1 4 0V15"/>',
    "fa-file-pdf": '<path d="M6 3h9l4 4v14H6V3z"/><polyline points="15 3 15 7 19 7"/><path d="M9 15v-3h1.5a1.5 1.5 0 0 1 0 3H9z"/><line x1="14" y1="12" x2="14" y2="15"/>',
    "fa-arrow-left": '<line x1="19" y1="12" x2="5" y2="12"/><polyline points="11 6 5 12 11 18"/>',
    "fa-xmark": '<line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>',
    "fa-user": '<circle cx="12" cy="8" r="3.8"/><path d="M4.5 20a7.5 7.5 0 0 1 15 0"/>',
    "fa-user-plus": '<circle cx="9.5" cy="8" r="3.5"/><path d="M3 19.5a6.5 6.5 0 0 1 13 0"/><line x1="19" y1="8" x2="19" y2="14"/><line x1="16" y1="11" x2="22" y2="11"/>',
    "fa-pen-to-square": '<path d="M11 4H5a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2h13a2 2 0 0 0 2-2v-6"/><path d="M18.5 2.5a2.1 2.1 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/>',
    "fa-image": '<rect x="3" y="4" width="18" height="16" rx="2"/><circle cx="8.5" cy="9.5" r="1.5"/><polyline points="21 16 16 11 6 20"/>',
    "fa-chart-area": '<polyline points="3 20 3 4"/><polyline points="3 20 21 20"/><polygon points="5 17 9 11 13 14 19 7 19 17 5 17"/>'
  };
  var DEFAULT_PATH = '<circle cx="12" cy="12" r="7"/><circle cx="12" cy="12" r="2" fill="currentColor"/>';
  var isleniyor = false;
  var mo = null;

  function stilEkle() {
    if (document.getElementById("nx-svg-ikon-stili")) return;
    var s = document.createElement("style");
    s.id = "nx-svg-ikon-stili";
    s.textContent =
      "i.nx-svg-i,i[data-nx-svg-ad]{display:inline-flex;align-items:center;justify-content:center;width:1.05em;height:1.05em;vertical-align:-0.14em;font-style:normal;flex-shrink:0;}" +
      "i.nx-svg-i>svg,i[data-nx-svg-ad]>svg{width:100%;height:100%;stroke:currentColor;fill:none;stroke-width:1.5;stroke-linecap:round;stroke-linejoin:round;display:block;}" +
      "@keyframes nxSvgSpin{from{transform:rotate(0deg)}to{transform:rotate(360deg)}}i.fa-spin>svg{animation:nxSvgSpin 0.9s linear infinite;}";
    (document.head || document.documentElement).appendChild(s);
  }

  function ikonAdiBul(el) {
    var cl = (el.className || "").toString().split(/\s+/);
    for (var i = 0; i < cl.length; i++) {
      var c = cl[i];
      if (c && c.indexOf("fa-") === 0 && c !== "fa-solid" && c !== "fa-regular" && c !== "fa-brands" && c !== "fa-spin") {
        return c;
      }
    }
    return "";
  }

  function isle(el) {
    if (!el || el.tagName !== "I") return;
    var ad = ikonAdiBul(el);
    if (!ad) return;
    // KRITIK: Zaten mevcutsa classList.add cagirma (Chromium MutationObserver sonsuz dongu engeli)
    if (!el.classList.contains("nx-svg-i")) {
      el.classList.add("nx-svg-i");
    }
    if (el.getAttribute("data-nx-svg-ad") === ad && el.querySelector("svg")) return;
    el.setAttribute("data-nx-svg-ad", ad);
    var p = PATHS[ad] || DEFAULT_PATH;
    el.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true">' + p + "</svg>";
  }

  function tara(kok) {
    if (!kok || !kok.querySelectorAll) return;
    var liste = kok.querySelectorAll('i[class*="fa-"]');
    for (var i = 0; i < liste.length; i++) isle(liste[i]);
  }

  function baslat() {
    stilEkle();
    isleniyor = true;
    try {
      tara(document);
    } finally {
      isleniyor = false;
    }
    if (typeof MutationObserver === "function" && document.body) {
      mo = new MutationObserver(function (muts) {
        if (isleniyor) return;
        isleniyor = true;
        try {
          for (var i = 0; i < muts.length; i++) {
            var m = muts[i];
            if (m.type === "attributes" && m.target && m.target.tagName === "I") {
              isle(m.target);
            } else if (m.addedNodes && m.addedNodes.length) {
              for (var j = 0; j < m.addedNodes.length; j++) {
                var nd = m.addedNodes[j];
                if (nd && nd.nodeType === 1) {
                  if (nd.tagName === "I") isle(nd);
                  else tara(nd);
                }
              }
            }
          }
          if (mo && typeof mo.takeRecords === "function") mo.takeRecords();
        } finally {
          isleniyor = false;
        }
      });
      mo.observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ["class"] });
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", baslat, { once: true });
  } else {
    baslat();
  }
})();
