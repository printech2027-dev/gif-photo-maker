/* MotionGIF Studio — offline animated GIF editor */
(function () {
  'use strict';

  const APP_NAME = 'MotionGIF Studio';
  const VERSION = '1.0';
  const STORAGE_KEY = 'motiongif.studio.project.v1';
  const FRAME_SIZE_KEY = 'motiongif.studio.frameSize';
  const FRAME_SIZE_MIN = 90;
  const FRAME_SIZE_MAX = 190;
  const FRAME_SIZE_DEFAULT = 155;

  const $ = (sel, root) => (root || document).querySelector(sel);
  const $$ = (sel, root) => Array.from((root || document).querySelectorAll(sel));
  const clamp = (v, min, max) => Math.min(max, Math.max(min, v));
  const round = (v) => Math.round(v);
  const num = (v, fallback) => {
    const n = Number(v);
    return Number.isFinite(n) ? n : fallback;
  };
  const fmtSec = (ms) => (ms / 1000).toFixed(2) + 's';
  const esc = (value) => String(value).replace(/[&<>"']/g, (c) => (
    { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]
  ));
  const deepClone = (value) => JSON.parse(JSON.stringify(value));

  let idCounter = 0;
  function uid(prefix) {
    idCounter += 1;
    return prefix + '_' + Date.now().toString(36) + idCounter.toString(36) + Math.random().toString(36).slice(2, 5);
  }

  const ICONS = {
    play: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14l11-7z" fill="currentColor"/></svg>',
    pause: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 5h4v14H7zM13 5h4v14h-4z" fill="currentColor"/></svg>',
    eye: '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/></svg>',
    eyeOff: '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M3 3l18 18"/><path d="M10.6 5.2A10.8 10.8 0 0112 5c6.5 0 10 7 10 7a17 17 0 01-2.2 3"/><path d="M6.5 6.9C3.8 8.7 2 12 2 12s3.5 7 10 7c1.6 0 3-.4 4.2-1"/><path d="M9.9 9.9a3 3 0 004.2 4.2"/></svg>',
    copy: '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2"><rect x="9" y="9" width="11" height="11" rx="2"/><path d="M5 15V5a2 2 0 012-2h10"/></svg>',
    trash: '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 6h18M8 6V4h8v2M6 6l1 14h10l1-14"/></svg>'
  };

  const DEFAULT_PROJECT = {
    app: APP_NAME,
    version: VERSION,
    project: { width: 800, height: 600, fps: 24, loop: 0, background: 'transparent' },
    layers: [
      {
        id: 'layer_1',
        type: 'text',
        name: 'Title',
        text: 'Hello World',
        x: 100,
        y: 100,
        fontSize: 48,
        color: '#0066FF'
      }
    ],
    frames: [
      { id: 'frame_1', duration: 100, visibleLayers: ['layer_1'] }
    ]
  };

  const FONTS = [
    { name: 'Inter / System', value: "Inter, 'Segoe UI', system-ui, sans-serif", group: 'System' },
    { name: 'Segoe UI', value: "'Segoe UI', Tahoma, sans-serif", group: 'System' },
    { name: 'Arial', value: 'Arial, Helvetica, sans-serif', group: 'System' },
    { name: 'Georgia', value: "Georgia, 'Times New Roman', serif", group: 'System' },
    { name: 'Times New Roman', value: "'Times New Roman', Times, serif", group: 'System' },
    { name: 'Courier New', value: "'Courier New', Courier, monospace", group: 'System' },
    { name: 'Impact', value: "Impact, 'Arial Black', sans-serif", group: 'System' },
    { name: 'Verdana', value: 'Verdana, Geneva, sans-serif', group: 'System' },
    { name: 'Trebuchet MS', value: "'Trebuchet MS', sans-serif", group: 'System' },

    /* Bengali webfonts, vendored in vendor/fonts (see css/fonts.css). */
    { name: 'Hind Siliguri', family: 'Hind Siliguri', weights: [400, 500, 600, 700],
      value: "'Hind Siliguri', 'Noto Sans Bengali', sans-serif", group: 'Bengali' },
    { name: 'Noto Sans Bengali', family: 'Noto Sans Bengali', weights: [400, 700],
      value: "'Noto Sans Bengali', sans-serif", group: 'Bengali' },
    { name: 'Noto Serif Bengali', family: 'Noto Serif Bengali', weights: [400, 700],
      value: "'Noto Serif Bengali', serif", group: 'Bengali' },
    { name: 'Anek Bangla', family: 'Anek Bangla', weights: [400, 700],
      value: "'Anek Bangla', sans-serif", group: 'Bengali' },
    { name: 'Baloo Da 2', family: 'Baloo Da 2', weights: [400, 700, 800],
      value: "'Baloo Da 2', 'Hind Siliguri', cursive", group: 'Bengali' },
    { name: 'Galada', family: 'Galada', weights: [400],
      value: "'Galada', 'Hind Siliguri', cursive", group: 'Bengali' },
    { name: 'Atma', family: 'Atma', weights: [400, 700],
      value: "'Atma', 'Hind Siliguri', cursive", group: 'Bengali' },
    { name: 'Mina', family: 'Mina', weights: [400, 700],
      value: "'Mina', 'Hind Siliguri', sans-serif", group: 'Bengali' },
    { name: 'Tiro Bangla', family: 'Tiro Bangla', weights: [400],
      value: "'Tiro Bangla', serif", group: 'Bengali' }
  ];

  /* Font Awesome free icons (generated in js/icons.js). */
  const ICON_LIBRARY = Array.isArray(window.MG_ICONS) ? window.MG_ICONS : [];
  const ICON_GROUPS = Array.isArray(window.MG_ICON_GROUPS) ? window.MG_ICON_GROUPS : [];
  const ICON_FONTS = [
    { family: 'Font Awesome 6 Free', weight: 900 },
    { family: 'Font Awesome 6 Brands', weight: 400 }
  ];
  let activeIconGroup = 'All';

  function getIconDef(id) {
    for (const icon of ICON_LIBRARY) if (icon.id === id) return icon;
    return null;
  }

  function iconFamily(def) {
    return def && def.family === 'brands' ? 'Font Awesome 6 Brands' : 'Font Awesome 6 Free';
  }

  function iconFontString(def, size) {
    return (def && def.family === 'brands' ? '400 ' : '900 ') + size + 'px "' + iconFamily(def) + '"';
  }

  const WEIGHTS = [
    { name: 'Regular', value: '400' },
    { name: 'Medium', value: '500' },
    { name: 'Semibold', value: '600' },
    { name: 'Bold', value: '700' },
    { name: 'Extrabold', value: '800' },
    { name: 'Black', value: '900' }
  ];

  /* Ready-made vector shapes. `radiusAware` shapes honour the Corner field. */
  const SHAPE_LIST = [
    { id: 'rect', label: 'Rectangle', group: 'Basic', glyph: '\u25a0', radiusAware: true },
    { id: 'squircle', label: 'Squircle', group: 'Basic', glyph: '\u2b1c' },
    { id: 'ellipse', label: 'Ellipse', group: 'Basic', glyph: '\u25cf' },
    { id: 'pill', label: 'Pill', group: 'Basic', glyph: '\u2b24' },
    { id: 'triangle', label: 'Triangle', group: 'Basic', glyph: '\u25b2' },
    { id: 'diamond', label: 'Diamond', group: 'Basic', glyph: '\u25c6' },
    { id: 'pentagon', label: 'Pentagon', group: 'Polygons', glyph: '\u2b20' },
    { id: 'hexagon', label: 'Hexagon', group: 'Polygons', glyph: '\u2b21' },
    { id: 'octagon', label: 'Octagon', group: 'Polygons', glyph: '\u2b23' },
    { id: 'star5', label: 'Star', group: 'Decorative', glyph: '\u2605' },
    { id: 'sparkle', label: 'Sparkle', group: 'Decorative', glyph: '\u2726' },
    { id: 'burst', label: 'Starburst', group: 'Decorative', glyph: '\u2739' },
    { id: 'seal', label: 'Badge / Seal', group: 'Decorative', glyph: '\u2737' },
    { id: 'heart', label: 'Heart', group: 'Decorative', glyph: '\u2665' },
    { id: 'shield', label: 'Shield', group: 'Decorative', glyph: '\u26e8' },
    { id: 'moon', label: 'Moon', group: 'Decorative', glyph: '\u263d' },
    { id: 'cloud', label: 'Cloud', group: 'Decorative', glyph: '\u2601' },
    { id: 'blob', label: 'Blob', group: 'Decorative', glyph: '\u25d5' },
    { id: 'plus', label: 'Plus', group: 'Decorative', glyph: '\u002b' },
    { id: 'ring', label: 'Ring', group: 'Decorative', glyph: '\u25cb' },
    { id: 'chat', label: 'Chat bubble', group: 'Bubbles & tags', glyph: '\u{1f4ac}' },
    { id: 'tag', label: 'Price tag', group: 'Bubbles & tags', glyph: '\u{1f3f7}\ufe0f' },
    { id: 'banner', label: 'Banner', group: 'Bubbles & tags', glyph: '\u{1f396}\ufe0f' },
    { id: 'arrow', label: 'Arrow', group: 'Arrows', glyph: '\u27a4' },
    { id: 'chevron', label: 'Chevron', group: 'Arrows', glyph: '\u276f' }
  ];
  const SHAPE_GROUPS = ['Basic', 'Polygons', 'Decorative', 'Bubbles & tags', 'Arrows'];

  function getShapeDef(id) {
    for (const s of SHAPE_LIST) if (s.id === id) return s;
    return SHAPE_LIST[0];
  }

  function shapeGlyph(id) {
    if (id === 'custom') return '\u25c8';
    const d = getShapeDef(id);
    return d ? d.glyph : '\u25a0';
  }

  function roundedRectPath(ctx, x, y, w, h, r) {
    const rr = Math.max(0, Math.min(r, w / 2, h / 2));
    if (rr > 0 && typeof ctx.roundRect === 'function') {
      ctx.roundRect(x, y, w, h, rr);
      return;
    }
    ctx.moveTo(x + rr, y);
    ctx.arcTo(x + w, y, x + w, y + h, rr);
    ctx.arcTo(x + w, y + h, x, y + h, rr);
    ctx.arcTo(x, y + h, x, y, rr);
    ctx.arcTo(x, y, x + w, y, rr);
    ctx.closePath();
  }

  function polygonPath(ctx, cx, cy, rx, ry, sides, startAngle) {
    for (let i = 0; i < sides; i++) {
      const a = startAngle + i * (Math.PI * 2 / sides);
      const x = cx + rx * Math.cos(a);
      const y = cy + ry * Math.sin(a);
      if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
    }
    ctx.closePath();
  }

  function starPath(ctx, cx, cy, rx, ry, points, innerRatio, startAngle) {
    const n = points * 2;
    for (let i = 0; i < n; i++) {
      const a = startAngle + i * Math.PI / points;
      const k = (i % 2 === 0) ? 1 : innerRatio;
      const x = cx + rx * k * Math.cos(a);
      const y = cy + ry * k * Math.sin(a);
      if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
    }
    ctx.closePath();
  }

  function heartPath(ctx, w, h) {
    ctx.moveTo(w * 0.5, h * 0.30);
    ctx.bezierCurveTo(w * 0.5, h * 0.22, w * 0.42, h * 0.10, w * 0.26, h * 0.10);
    ctx.bezierCurveTo(w * 0.04, h * 0.10, 0, h * 0.34, 0, h * 0.42);
    ctx.bezierCurveTo(0, h * 0.66, w * 0.28, h * 0.84, w * 0.5, h);
    ctx.bezierCurveTo(w * 0.72, h * 0.84, w, h * 0.66, w, h * 0.42);
    ctx.bezierCurveTo(w, h * 0.34, w * 0.96, h * 0.10, w * 0.74, h * 0.10);
    ctx.bezierCurveTo(w * 0.58, h * 0.10, w * 0.5, h * 0.22, w * 0.5, h * 0.30);
    ctx.closePath();
  }

  function shieldPath(ctx, w, h) {
    ctx.moveTo(w * 0.5, 0);
    ctx.lineTo(w, h * 0.16);
    ctx.lineTo(w, h * 0.5);
    ctx.bezierCurveTo(w, h * 0.8, w * 0.72, h, w * 0.5, h);
    ctx.bezierCurveTo(w * 0.28, h, 0, h * 0.8, 0, h * 0.5);
    ctx.lineTo(0, h * 0.16);
    ctx.closePath();
  }

  function chatPath(ctx, w, h, r) {
    const bh = h * 0.8;
    const rr = Math.max(0, Math.min(r, w / 2, bh / 2));
    ctx.moveTo(rr, 0);
    ctx.lineTo(w - rr, 0);
    ctx.quadraticCurveTo(w, 0, w, rr);
    ctx.lineTo(w, bh - rr);
    ctx.quadraticCurveTo(w, bh, w - rr, bh);
    ctx.lineTo(w * 0.34, bh);
    ctx.lineTo(w * 0.16, h);
    ctx.lineTo(w * 0.2, bh);
    ctx.lineTo(rr, bh);
    ctx.quadraticCurveTo(0, bh, 0, bh - rr);
    ctx.lineTo(0, rr);
    ctx.quadraticCurveTo(0, 0, rr, 0);
    ctx.closePath();
  }

  function bannerPath(ctx, w, h) {
    const ny = h * 0.24;
    const nx = w * 0.14;
    ctx.moveTo(nx, ny);
    ctx.lineTo(w - nx, ny);
    ctx.lineTo(w, h * 0.5);
    ctx.lineTo(w - nx, h - ny);
    ctx.lineTo(nx, h - ny);
    ctx.lineTo(0, h * 0.5);
    ctx.closePath();
  }

  function blobPath(ctx, w, h) {
    ctx.moveTo(w * 0.5, 0);
    ctx.bezierCurveTo(w * 0.82, 0, w, h * 0.16, w * 0.9, h * 0.46);
    ctx.bezierCurveTo(w * 0.84, h * 0.8, w * 0.66, h, w * 0.5, h);
    ctx.bezierCurveTo(w * 0.3, h, w * 0.1, h * 0.86, w * 0.06, h * 0.52);
    ctx.bezierCurveTo(w * 0.03, h * 0.2, w * 0.22, 0, w * 0.5, 0);
    ctx.closePath();
  }

  function cloudPath(ctx, w, h) {
    ctx.moveTo(w * 0.26, h * 0.88);
    ctx.bezierCurveTo(w * 0.06, h * 0.88, w * 0.02, h * 0.6, w * 0.2, h * 0.54);
    ctx.bezierCurveTo(w * 0.18, h * 0.26, w * 0.5, h * 0.14, w * 0.62, h * 0.36);
    ctx.bezierCurveTo(w * 0.72, h * 0.2, w * 0.98, h * 0.28, w * 0.94, h * 0.56);
    ctx.bezierCurveTo(w * 1.02, h * 0.82, w * 0.8, h * 0.9, w * 0.72, h * 0.88);
    ctx.closePath();
  }

  /* Builds a shape path inside a w x h box. Returns the fill rule to use. */
  function shapePath(ctx, shape, w, h, radius) {
    const cx = w / 2;
    const cy = h / 2;
    const min = Math.min(w, h);
    ctx.beginPath();
    switch (shape) {
      case 'ellipse':
        ctx.ellipse(cx, cy, w / 2, h / 2, 0, 0, Math.PI * 2);
        return 'nonzero';
      case 'pill':
        roundedRectPath(ctx, 0, 0, w, h, min / 2);
        return 'nonzero';
      case 'squircle':
        roundedRectPath(ctx, 0, 0, w, h, min * 0.32);
        return 'nonzero';
      case 'triangle':
        ctx.moveTo(cx, 0); ctx.lineTo(w, h); ctx.lineTo(0, h); ctx.closePath();
        return 'nonzero';
      case 'diamond':
        ctx.moveTo(cx, 0); ctx.lineTo(w, cy); ctx.lineTo(cx, h); ctx.lineTo(0, cy); ctx.closePath();
        return 'nonzero';
      case 'pentagon':
        polygonPath(ctx, cx, cy, w / 2, h / 2, 5, -Math.PI / 2);
        return 'nonzero';
      case 'hexagon':
        polygonPath(ctx, cx, cy, w / 2, h / 2, 6, -Math.PI / 2);
        return 'nonzero';
      case 'octagon':
        polygonPath(ctx, cx, cy, w / 2, h / 2, 8, Math.PI / 8);
        return 'nonzero';
      case 'star5':
        starPath(ctx, cx, cy, w / 2, h / 2, 5, 0.42, -Math.PI / 2);
        return 'nonzero';
      case 'sparkle':
        starPath(ctx, cx, cy, w / 2, h / 2, 4, 0.24, -Math.PI / 2);
        return 'nonzero';
      case 'burst':
        starPath(ctx, cx, cy, w / 2, h / 2, 12, 0.62, -Math.PI / 2);
        return 'nonzero';
      case 'seal':
        starPath(ctx, cx, cy, w / 2, h / 2, 16, 0.84, -Math.PI / 2);
        return 'nonzero';
      case 'plus': {
        const aw = w * 0.34;
        const ah = h * 0.34;
        ctx.moveTo(cx - aw / 2, 0); ctx.lineTo(cx + aw / 2, 0);
        ctx.lineTo(cx + aw / 2, cy - ah / 2); ctx.lineTo(w, cy - ah / 2);
        ctx.lineTo(w, cy + ah / 2); ctx.lineTo(cx + aw / 2, cy + ah / 2);
        ctx.lineTo(cx + aw / 2, h); ctx.lineTo(cx - aw / 2, h);
        ctx.lineTo(cx - aw / 2, cy + ah / 2); ctx.lineTo(0, cy + ah / 2);
        ctx.lineTo(0, cy - ah / 2); ctx.lineTo(cx - aw / 2, cy - ah / 2);
        ctx.closePath();
        return 'nonzero';
      }
      case 'arrow': {
        const st = h * 0.3;
        const sb = h * 0.7;
        const hx = w * 0.6;
        ctx.moveTo(0, st); ctx.lineTo(hx, st); ctx.lineTo(hx, 0);
        ctx.lineTo(w, cy); ctx.lineTo(hx, h); ctx.lineTo(hx, sb);
        ctx.lineTo(0, sb); ctx.closePath();
        return 'nonzero';
      }
      case 'chevron':
        ctx.moveTo(0, 0); ctx.lineTo(w * 0.5, h * 0.42); ctx.lineTo(w, 0);
        ctx.lineTo(w, h * 0.32); ctx.lineTo(w * 0.5, h * 0.74); ctx.lineTo(0, h * 0.32);
        ctx.closePath();
        return 'nonzero';
      case 'heart':
        heartPath(ctx, w, h);
        return 'nonzero';
      case 'shield':
        shieldPath(ctx, w, h);
        return 'nonzero';
      case 'chat':
        chatPath(ctx, w, h, min * 0.22);
        return 'nonzero';
      case 'banner':
        bannerPath(ctx, w, h);
        return 'nonzero';
      case 'cloud':
        cloudPath(ctx, w, h);
        return 'nonzero';
      case 'blob':
        blobPath(ctx, w, h);
        return 'nonzero';
      case 'ring': {
        const r = parseFloat((min * 0.4).toFixed(2));
        ctx.ellipse(cx, cy, w / 2, h / 2, 0, 0, Math.PI * 2);
        ctx.moveTo(cx + r, cy);
        ctx.ellipse(cx, cy, r, r, 0, 0, Math.PI * 2);
        return 'evenodd';
      }
      case 'moon': {
        const r = min / 2;
        ctx.arc(cx, cy, r, 0, Math.PI * 2);
        ctx.moveTo(cx + r * 0.42 + r * 0.82, cy - r * 0.18);
        ctx.arc(cx + r * 0.42, cy - r * 0.18, r * 0.82, 0, Math.PI * 2, true);
        return 'evenodd';
      }
      case 'tag': {
        const holeR = min * 0.08;
        ctx.moveTo(w * 0.2, 0); ctx.lineTo(w, 0); ctx.lineTo(w, h);
        ctx.lineTo(w * 0.2, h); ctx.lineTo(0, h / 2); ctx.closePath();
        ctx.moveTo(w * 0.3 + holeR, h / 2);
        ctx.arc(w * 0.3, h / 2, holeR, 0, Math.PI * 2);
        return 'evenodd';
      }
      default: {
        roundedRectPath(ctx, 0, 0, w, h, clamp(radius || 0, 0, min / 2));
        return 'nonzero';
      }
    }
  }

  /* Ready-made animations. Each preset returns keyframes as fractions of the
     timeline (f: 0..1); missing properties fall back to the layer's resting
     ("home") transform. `e.atScale(s)` keeps the layer centred while scaling. */
  const ANIM_PRESETS = [
    { id: 'fadeIn', name: 'Fade In', group: 'Fade', keys: () => [
      { f: 0, opacity: 0 }, { f: 1, opacity: 1 }
    ] },
    { id: 'fadeOut', name: 'Fade Out', group: 'Fade', keys: () => [
      { f: 0, opacity: 1 }, { f: 1, opacity: 0 }
    ] },
    { id: 'fadeInOut', name: 'Fade In \u2192 Out', group: 'Fade', keys: () => [
      { f: 0, opacity: 0 }, { f: 0.35, opacity: 1 }, { f: 0.65, opacity: 1 }, { f: 1, opacity: 0 }
    ] },
    { id: 'fadeUp', name: 'Fade Up', group: 'Fade', keys: (e) => [
      { f: 0, opacity: 0, y: e.home.y + 60 }, { f: 1, opacity: 1, y: e.home.y }
    ] },
    { id: 'fadeDown', name: 'Fade Down', group: 'Fade', keys: (e) => [
      { f: 0, opacity: 0, y: e.home.y - 60 }, { f: 1, opacity: 1, y: e.home.y }
    ] },
    { id: 'slideLeft', name: 'Slide In \u2190', group: 'Slide', keys: (e) => [
      { f: 0, x: -e.w * e.home.scale - 8 }, { f: 1, x: e.home.x }
    ] },
    { id: 'slideRight', name: 'Slide In \u2192', group: 'Slide', keys: (e) => [
      { f: 0, x: e.W + 8 }, { f: 1, x: e.home.x }
    ] },
    { id: 'slideTop', name: 'Slide In \u2191', group: 'Slide', keys: (e) => [
      { f: 0, y: -e.h * e.home.scale - 8 }, { f: 1, y: e.home.y }
    ] },
    { id: 'slideBottom', name: 'Slide In \u2193', group: 'Slide', keys: (e) => [
      { f: 0, y: e.H + 8 }, { f: 1, y: e.home.y }
    ] },
    { id: 'slideFade', name: 'Slide + Fade', group: 'Slide', keys: (e) => [
      { f: 0, x: -e.w * e.home.scale - 8, opacity: 0 }, { f: 1, x: e.home.x, opacity: 1 }
    ] },
    { id: 'grow', name: 'Grow In', group: 'Zoom', keys: (e) => [
      Object.assign({ f: 0 }, e.atScale(e.home.scale * 0.25)),
      Object.assign({ f: 1 }, e.atScale(e.home.scale))
    ] },
    { id: 'shrink', name: 'Shrink Out', group: 'Zoom', keys: (e) => [
      Object.assign({ f: 0 }, e.atScale(e.home.scale)),
      Object.assign({ f: 1 }, e.atScale(e.home.scale * 0.25))
    ] },
    { id: 'zoomInFar', name: 'Zoom In (from big)', group: 'Zoom', keys: (e) => [
      Object.assign({ f: 0 }, e.atScale(e.home.scale * 1.8)),
      Object.assign({ f: 1 }, e.atScale(e.home.scale))
    ] },
    { id: 'pop', name: 'Pop', group: 'Fun', keys: (e) => [
      Object.assign({ f: 0 }, e.atScale(e.home.scale * 0.3)),
      Object.assign({ f: 0.6 }, e.atScale(e.home.scale * 1.12)),
      Object.assign({ f: 1 }, e.atScale(e.home.scale))
    ] },
    { id: 'pulse', name: 'Pulse', group: 'Fun', keys: (e) => [
      Object.assign({ f: 0 }, e.atScale(e.home.scale)),
      Object.assign({ f: 0.5 }, e.atScale(e.home.scale * 1.12)),
      Object.assign({ f: 1 }, e.atScale(e.home.scale))
    ] },
    { id: 'bounce', name: 'Bounce', group: 'Fun', keys: (e) => [
      { f: 0, y: e.home.y },
      { f: 0.25, y: e.home.y - 46 },
      { f: 0.5, y: e.home.y },
      { f: 0.75, y: e.home.y - 22 },
      { f: 1, y: e.home.y }
    ] },
    { id: 'swing', name: 'Swing', group: 'Fun', keys: (e) => [
      { f: 0, rotation: e.home.rotation },
      { f: 0.2, rotation: e.home.rotation - 14 },
      { f: 0.4, rotation: e.home.rotation + 14 },
      { f: 0.6, rotation: e.home.rotation - 8 },
      { f: 0.8, rotation: e.home.rotation + 8 },
      { f: 1, rotation: e.home.rotation }
    ] },
    { id: 'spin', name: 'Spin In', group: 'Fun', keys: (e) => [
      Object.assign({ f: 0, rotation: e.home.rotation - 180 }, e.atScale(e.home.scale * 0.35)),
      Object.assign({ f: 1, rotation: e.home.rotation }, e.atScale(e.home.scale))
    ] },
    { id: 'tada', name: 'Tada', group: 'Fun', keys: (e) => [
      Object.assign({ f: 0 }, e.atScale(e.home.scale)),
      Object.assign({ f: 0.3, rotation: e.home.rotation - 8 }, e.atScale(e.home.scale * 1.08)),
      Object.assign({ f: 0.6, rotation: e.home.rotation + 8 }, e.atScale(e.home.scale * 1.08)),
      Object.assign({ f: 1, rotation: e.home.rotation }, e.atScale(e.home.scale))
    ] }
  ];

  /* ---------------------------------------------------------------- *
   * Design templates
   * ---------------------------------------------------------------- */

  function tplText(id, name, text, opts) {
    return Object.assign({
      id: id, type: 'text', name: name, text: text, x: 0, y: 0,
      fontSize: 48, color: '#ffffff', fontWeight: '700', fontFamily: FONTS[0].value
    }, opts || {});
  }

  function tplShape(id, name, opts) {
    return Object.assign({
      id: id, type: 'shape', name: name, x: 0, y: 0,
      width: 200, height: 120, color: '#0066FF', radius: 18, shape: 'rect'
    }, opts || {});
  }

  function centerLayer(layer, W, H, offsetY) {
    const size = layerSize(layer);
    layer.x = Math.round((W - size.w) / 2);
    layer.y = Math.round((H - size.h) / 2 + (offsetY || 0));
    return layer;
  }

  function tplAnim(layer, presetId, W, H, D, window) {
    const keys = buildPresetKeyframes(layer, presetId, D, W, H, window);
    if (keys) {
      layer.keyframes = keys;
      layer.animPreset = presetId;
    }
    return layer;
  }

  function tplFrame(id, duration, ids) {
    return { id: id, duration: duration, visibleLayers: ids };
  }

  function tplProject(W, H, background, layers, frames, fps, loop) {
    return {
      app: APP_NAME,
      version: VERSION,
      project: { width: W, height: H, fps: fps || 24, loop: loop === undefined ? 0 : loop, background: background },
      layers: layers,
      frames: frames
    };
  }

  const TEMPLATES = [
    { id: 'boldTitle', name: 'Bold Title', category: 'Intro', make() {
      const W = 800, H = 600, D = 1800;
      const title = centerLayer(tplText('t', 'Title', 'MAKE IT MOVE', { fontSize: 76, fontWeight: '800' }), W, H, -60);
      tplAnim(title, 'pop', W, H, D, { start: 0, end: D * 0.7 });
      const sub = centerLayer(tplText('s', 'Subtitle', 'MotionGIF Studio', { fontSize: 26, fontWeight: '500', color: '#8ea2c0' }), W, H, 70);
      tplAnim(sub, 'fadeUp', W, H, D, { start: D * 0.35, end: D });
      return tplProject(W, H, '#0e1116', [title, sub], [tplFrame('f1', D, ['t', 's'])]);
    } },

    { id: 'neonSale', name: 'Neon Sale', category: 'Promo', make() {
      const W = 800, H = 600, D = 1600;
      const badge = centerLayer(tplShape('b', 'Badge', { width: 540, height: 230, radius: 115, color: '#ff2d55' }), W, H, 0);
      const sale = centerLayer(tplText('t', 'Sale', 'SALE', { fontSize: 130, fontWeight: '900', color: '#ffe600' }), W, H, -8);
      tplAnim(sale, 'pulse', W, H, D);
      const off = centerLayer(tplText('o', 'Offer', 'UP TO 50% OFF', { fontSize: 34, fontWeight: '700' }), W, H, 185);
      tplAnim(off, 'pop', W, H, D, { start: D * 0.3, end: D });
      return tplProject(W, H, '#1a0033', [badge, sale, off], [tplFrame('f1', D, ['b', 't', 'o'])]);
    } },

    { id: 'lowerThird', name: 'Lower Third', category: 'Overlay', make() {
      const W = 800, H = 600, D = 1600;
      const bar = tplShape('bar', 'Bar', { x: 60, y: 430, width: 620, height: 104, radius: 12, color: '#0066FF' });
      tplAnim(bar, 'slideLeft', W, H, D, { start: 0, end: D * 0.5 });
      const name = tplText('n', 'Name', 'JANE DOE', { x: 92, y: 446, fontSize: 40, fontWeight: '800' });
      tplAnim(name, 'slideLeft', W, H, D, { start: D * 0.12, end: D * 0.62 });
      const role = tplText('r', 'Role', 'Product Designer', { x: 94, y: 496, fontSize: 22, fontWeight: '500', color: '#cfe0ff' });
      tplAnim(role, 'slideLeft', W, H, D, { start: D * 0.22, end: D * 0.72 });
      return tplProject(W, H, 'transparent', [bar, name, role], [tplFrame('f1', D, ['bar', 'n', 'r'])]);
    } },

    { id: 'quote', name: 'Quote Card', category: 'Social', make() {
      const W = 800, H = 600, D = 2000;
      const mark = tplText('q', 'Mark', '\u201C', { x: 74, y: 24, fontSize: 180, fontWeight: '800', color: '#d8c8a0' });
      const quote = tplText('t', 'Quote', 'The best way to predict\nthe future is to create it.', { x: 108, y: 186, fontSize: 38, fontWeight: '600', color: '#1c2430' });
      tplAnim(quote, 'fadeUp', W, H, D, { start: 0, end: D * 0.7 });
      const author = tplText('a', 'Author', '\u2014 Peter Drucker', { x: 112, y: 360, fontSize: 24, fontWeight: '500', color: '#7a879e' });
      tplAnim(author, 'fadeIn', W, H, D, { start: D * 0.4, end: D });
      return tplProject(W, H, '#f6f1e7', [mark, quote, author], [tplFrame('f1', D, ['q', 't', 'a'])]);
    } },

    { id: 'outro', name: 'Thanks Outro', category: 'Outro', make() {
      const W = 800, H = 600, D = 2200;
      const title = centerLayer(tplText('t', 'Title', 'THANKS FOR WATCHING', { fontSize: 52, fontWeight: '800' }), W, H, -120);
      tplAnim(title, 'pop', W, H, D, { start: 0, end: D * 0.6 });
      const sub = centerLayer(tplText('s', 'Subtitle', 'Subscribe for more videos', { fontSize: 26, fontWeight: '500', color: '#9aa7bd' }), W, H, -42);
      tplAnim(sub, 'fadeUp', W, H, D, { start: D * 0.3, end: D * 0.8 });
      const pill = centerLayer(tplShape('p', 'Pill', { width: 320, height: 88, radius: 44, color: '#ff0033' }), W, H, 92);
      tplAnim(pill, 'grow', W, H, D, { start: D * 0.45, end: D });
      const btn = centerLayer(tplText('b', 'Button', 'SUBSCRIBE', { fontSize: 30, fontWeight: '800' }), W, H, 92);
      tplAnim(btn, 'grow', W, H, D, { start: D * 0.45, end: D });
      return tplProject(W, H, '#0b0f17', [title, sub, pill, btn], [tplFrame('f1', D, ['t', 's', 'p', 'b'])]);
    } },

    { id: 'photo', name: 'Photo Caption', category: 'Social', make() {
      const W = 800, H = 600, D = 1800;
      const photo = tplShape('f', 'Photo', { x: 80, y: 68, width: 640, height: 358, radius: 22, color: '#1c2534' });
      tplAnim(photo, 'fadeUp', W, H, D, { start: 0, end: D * 0.6 });
      const cap = centerLayer(tplText('c', 'Caption', 'Your caption here', { fontSize: 30, fontWeight: '700' }), W, H, 232);
      tplAnim(cap, 'fadeUp', W, H, D, { start: D * 0.3, end: D });
      return tplProject(W, H, '#0e1116', [photo, cap], [tplFrame('f1', D, ['f', 'c'])]);
    } },

    { id: 'countdown', name: 'Countdown', category: 'Intro', preview: 1, make() {
      const W = 800, H = 600, step = 600;
      const labels = ['3', '2', '1', 'GO!'];
      const D = step * labels.length;
      const layers = [];
      const frames = [];
      labels.forEach((label, i) => {
        const id = 'n' + i;
        const go = label === 'GO!';
        const t = centerLayer(tplText(id, 'Count ' + label, label, {
          fontSize: go ? 150 : 190, fontWeight: '900', color: go ? '#38d39f' : '#ffffff'
        }), W, H, 0);
        tplAnim(t, 'pop', W, H, D, { start: i * step, end: (i + 1) * step });
        layers.push(t);
        frames.push(tplFrame('f' + i, step, [id]));
      });
      return tplProject(W, H, '#0e1116', layers, frames);
    } },

    { id: 'logo', name: 'Minimal Logo', category: 'Brand', make() {
      const W = 800, H = 600, D = 1800;
      const circle = centerLayer(tplShape('c', 'Dot', { width: 150, height: 150, shape: 'ellipse', color: '#0066FF' }), W, H, -92);
      tplAnim(circle, 'spin', W, H, D, { start: 0, end: D * 0.7 });
      const brand = centerLayer(tplText('b', 'Brand', 'BRAND', { fontSize: 52, fontWeight: '800' }), W, H, 52);
      tplAnim(brand, 'fadeUp', W, H, D, { start: D * 0.35, end: D });
      const tag = centerLayer(tplText('t', 'Tagline', 'SINCE 2026', { fontSize: 20, fontWeight: '600', color: '#8ea2c0' }), W, H, 112);
      tplAnim(tag, 'fadeIn', W, H, D, { start: D * 0.55, end: D });
      return tplProject(W, H, '#0e1116', [circle, brand, tag], [tplFrame('f1', D, ['c', 'b', 't'])]);
    } },

    { id: 'story', name: 'Vertical Story', category: 'Social', make() {
      const W = 720, H = 1280, D = 2200;
      const kick = centerLayer(tplText('k', 'Kicker', 'NEW RELEASE', { fontSize: 24, fontWeight: '700', color: '#7fd1ff' }), W, H, -270);
      tplAnim(kick, 'fadeIn', W, H, D, { start: D * 0.1, end: D * 0.6 });
      const head = centerLayer(tplText('h', 'Headline', 'Big things\nare coming', { fontSize: 84, fontWeight: '800' }), W, H, -40);
      tplAnim(head, 'fadeUp', W, H, D, { start: 0, end: D * 0.7 });
      const body = centerLayer(tplText('b', 'Body', 'Swipe up to learn more', { fontSize: 30, fontWeight: '500', color: '#9aa7bd' }), W, H, 190);
      tplAnim(body, 'fadeUp', W, H, D, { start: D * 0.4, end: D });
      return tplProject(W, H, '#101828', [kick, head, body], [tplFrame('f1', D, ['k', 'h', 'b'])]);
    } },

    { id: 'featureList', name: 'Feature List', category: 'Promo', make() {
      const W = 800, H = 600, D = 2000;
      const title = centerLayer(tplText('t', 'Heading', 'WHY CHOOSE US', { fontSize: 44, fontWeight: '800' }), W, H, -180);
      tplAnim(title, 'fadeIn', W, H, D, { start: 0, end: D * 0.5 });
      const items = [['Fast', '#38d39f'], ['Simple', '#4aa8ff'], ['Offline', '#ffb020']];
      const layers = [title];
      items.forEach((it, i) => {
        const row = centerLayer(tplText('i' + i, 'Item', '\u25CF  ' + it[0], { fontSize: 34, fontWeight: '700', color: it[1] }), W, H, -30 + i * 82);
        tplAnim(row, 'fadeUp', W, H, D, { start: D * (0.2 + 0.15 * i), end: Math.min(D, D * (0.7 + 0.15 * i)) });
        layers.push(row);
      });
      return tplProject(W, H, '#0e1116', layers, [tplFrame('f1', D, layers.map((l) => l.id))]);
    } },

    { id: 'birthday', name: 'Birthday', category: 'Fun', make() {
      const W = 800, H = 600, D = 2400;
      const title = centerLayer(tplText('t', 'Title', 'Happy Birthday!', { fontSize: 64, fontWeight: '800', color: '#ffd166' }), W, H, -20);
      tplAnim(title, 'pop', W, H, D, { start: 0, end: D * 0.6 });
      const colors = ['#ff5d8f', '#4aa8ff', '#38d39f', '#ffd166', '#c56bff', '#ff8b3d'];
      const layers = [title];
      colors.forEach((color, i) => {
        const dot = tplShape('c' + i, 'Confetti', { width: 26, height: 26, radius: 6, color: color, shape: i % 2 ? 'ellipse' : 'rect' });
        dot.x = 96 + i * 106;
        dot.y = 110 + (i % 3) * 44;
        tplAnim(dot, 'bounce', W, H, D, { start: D * 0.05 * i, end: Math.min(D, D * (0.6 + 0.05 * i)) });
        layers.push(dot);
      });
      return tplProject(W, H, '#2a0f3a', layers, [tplFrame('f1', D, layers.map((l) => l.id))]);
    } }
  ];

  function templateProject(tpl) {
    if (!tpl._project) tpl._project = normalizeProject(tpl.make());
    return tpl._project;
  }

  const state = {
    project: null,
    selectedLayerId: null,
    playhead: 0,
    playing: false,
    rafId: null,
    lastTick: 0,
    history: [],
    future: [],
    historyKey: null,
    historyTime: 0,
    drag: null,
    saveTimer: null,
    thumbQueued: false,
    frameSize: FRAME_SIZE_DEFAULT,
    toastTimer: null,
    exportJob: null,
    lastGifUrl: null,
    lastBackground: '#ffffff',
    fontsPromise: null,
    fontsReady: false
  };

  const imageCache = new Map();
  const textCache = new Map();
  let measureCtx = null;
  let workerUrl = null;
  let thumbCanvas = null;
  let slideItems = [];
  let designSource = null;
  let designSegments = [];
  let designTimer = null;
  let designDrag = null;
  let designSelected = -1;
  let designPreviewScale = 1;
  let designHistory = [];
  let designFuture = [];
  const DESIGN_HISTORY_MAX = 50;

  /* ---------------------------------------------------------------- *
   * Data normalization
   * ---------------------------------------------------------------- */

  function validColor(value) {
    if (typeof value !== 'string') return null;
    let v = value.trim();
    if (/^#[0-9a-f]{3}$/i.test(v)) {
      v = '#' + v[1] + v[1] + v[2] + v[2] + v[3] + v[3];
    }
    return /^#[0-9a-f]{6}$/i.test(v) ? v.toUpperCase() : null;
  }

  function rgbToHex(r, g, b) {
    const to = (n) => clamp(Math.round(num(n, 0)), 0, 255).toString(16).padStart(2, '0');
    return ('#' + to(r) + to(g) + to(b)).toUpperCase();
  }

  function normalizeLayer(raw, index) {
    const r = raw && typeof raw === 'object' ? raw : {};
    const type = (r.type === 'image' || r.type === 'shape' || r.type === 'icon') ? r.type : 'text';
    const layer = {
      id: String(r.id || uid('layer')),
      type,
      name: String(r.name || ('Layer ' + (index + 1))),
      x: num(r.x, 0),
      y: num(r.y, 0),
      rotation: num(r.rotation, 0),
      scale: num(r.scale, 1),
      opacity: clamp(num(r.opacity, 1), 0, 1)
    };

    if (type === 'text') {
      layer.text = String(r.text != null ? r.text : 'Text');
      layer.fontSize = clamp(num(r.fontSize, 48), 4, 800);
      layer.color = validColor(r.color) || '#0066FF';
      layer.fontFamily = typeof r.fontFamily === 'string' && r.fontFamily ? r.fontFamily : FONTS[0].value;
      layer.fontWeight = ['400', '500', '600', '700', '800', '900'].includes(String(r.fontWeight)) ? String(r.fontWeight) : '700';
    } else if (type === 'image') {
      layer.src = typeof r.src === 'string' ? r.src : '';
      layer.width = clamp(num(r.width, 240), 1, 8192);
      layer.height = clamp(num(r.height, 160), 1, 8192);
    } else if (type === 'icon') {
      layer.icon = (typeof r.icon === 'string' && getIconDef(r.icon)) ? r.icon : (ICON_LIBRARY[0] ? ICON_LIBRARY[0].id : 'phone');
      layer.width = clamp(num(r.width, 160), 1, 8192);
      layer.height = clamp(num(r.height, 160), 1, 8192);
      layer.color = validColor(r.color) || '#0066FF';
    } else {
      const custom = r.custom && typeof r.custom === 'object' ? r.custom : null;
      const hasCustom = r.shape === 'custom' && custom && typeof custom.d === 'string' && custom.d.trim();
      if (hasCustom) {
        layer.shape = 'custom';
        layer.custom = {
          d: custom.d,
          bx: num(custom.bx, 0),
          by: num(custom.by, 0),
          bw: Math.max(0.0001, num(custom.bw, 1)),
          bh: Math.max(0.0001, num(custom.bh, 1))
        };
      } else {
        layer.shape = SHAPE_LIST.some((s) => s.id === r.shape) ? r.shape : 'rect';
      }
      layer.width = clamp(num(r.width, 160), 1, 8192);
      layer.height = clamp(num(r.height, 160), 1, 8192);
      layer.color = validColor(r.color) || '#0066FF';
      layer.radius = clamp(num(r.radius, 18), 0, 4000);
    }

    if (Array.isArray(r.keyframes)) {
      layer.keyframes = r.keyframes.map((k) => {
        const kf = k && typeof k === 'object' ? k : {};
        const out = {
          t: Math.max(0, Math.round(num(kf.t, 0))),
          x: num(kf.x, layer.x),
          y: num(kf.y, layer.y),
          scale: num(kf.scale, 1),
          rotation: num(kf.rotation, 0),
          opacity: clamp(num(kf.opacity, 1), 0, 1)
        };
        if (kf.clip !== undefined) out.clip = clamp(num(kf.clip, 1), 0, 1);
        return out;
      }).sort((a, b) => a.t - b.t);
    }

    if (typeof r.animPreset === 'string' && ANIM_PRESETS.some((p) => p.id === r.animPreset)) {
      layer.animPreset = r.animPreset;
    }

    return layer;
  }

  function normalizeProject(raw) {
    const r = raw && typeof raw === 'object' ? raw : {};
    const rp = (r.project && typeof r.project === 'object') ? r.project : r;

    const usedIds = new Set();
    const layers = (Array.isArray(r.layers) ? r.layers : []).map((rl, i) => {
      const layer = normalizeLayer(rl, i);
      if (usedIds.has(layer.id)) layer.id = uid('layer');
      usedIds.add(layer.id);
      return layer;
    });

    const layerIds = layers.map((l) => l.id);
    let frames = (Array.isArray(r.frames) ? r.frames : []).map((rf) => {
      const f = rf && typeof rf === 'object' ? rf : {};
      const visible = Array.isArray(f.visibleLayers)
        ? f.visibleLayers.map(String).filter((id) => layerIds.includes(id))
        : layerIds.slice();
      return {
        id: String(f.id || uid('frame')),
        duration: clamp(Math.round(num(f.duration, 100)), 10, 20000),
        visibleLayers: visible
      };
    });

    if (!frames.length) {
      frames = [{ id: uid('frame'), duration: 100, visibleLayers: layerIds.slice() }];
    }

    const seenFrames = new Set();
    frames.forEach((f) => {
      if (seenFrames.has(f.id)) f.id = uid('frame');
      seenFrames.add(f.id);
    });

    const background = rp.background === 'transparent'
      ? 'transparent'
      : (validColor(rp.background) || 'transparent');

    const project = {
      app: APP_NAME,
      version: VERSION,
      project: {
        width: clamp(Math.round(num(rp.width, 800)), 16, 4096),
        height: clamp(Math.round(num(rp.height, 600)), 16, 4096),
        fps: clamp(Math.round(num(rp.fps, 24)), 1, 50),
        loop: Math.max(0, Math.round(num(rp.loop, 0))),
        background
      },
      layers,
      frames
    };

    return project;
  }

  /* ---------------------------------------------------------------- *
   * Timeline helpers
   * ---------------------------------------------------------------- */

  function totalDuration() {
    return state.project.frames.reduce((sum, f) => sum + f.duration, 0);
  }

  function frameRanges() {
    let t = 0;
    return state.project.frames.map((frame) => {
      const start = t;
      t += frame.duration;
      return { frame, start, end: t };
    });
  }

  function frameAt(time) {
    const ranges = frameRanges();
    const t = clamp(time, 0, Math.max(0, totalDuration() - 0.0001));
    for (const range of ranges) {
      if (t >= range.start && t < range.end) return range.frame;
    }
    return ranges.length ? ranges[ranges.length - 1].frame : null;
  }

  function activeFrame() {
    return frameAt(state.playhead);
  }

  function frameStart(frameId) {
    const range = frameRanges().find((r) => r.frame.id === frameId);
    return range ? range.start : 0;
  }

  function getSelectedLayer() {
    return state.project.layers.find((l) => l.id === state.selectedLayerId) || null;
  }

  function layerVisibleInFrame(layer, frame) {
    return !!frame && frame.visibleLayers.includes(layer.id);
  }

  /* ---------------------------------------------------------------- *
   * Layer geometry / transforms
   * ---------------------------------------------------------------- */

  function fontString(layer) {
    return String(layer.fontWeight || '700') + ' ' + layer.fontSize + 'px ' + (layer.fontFamily || FONTS[0].value);
  }

  function getMeasureCtx() {
    if (!measureCtx) measureCtx = document.createElement('canvas').getContext('2d');
    return measureCtx;
  }

  function textMetrics(layer) {
    const font = fontString(layer);
    const text = String(layer.text != null ? layer.text : '');
    const key = font + '\u0000' + text;
    if (textCache.has(key)) return textCache.get(key);

    const ctx = getMeasureCtx();
    ctx.font = font;
    const lines = text.split('\n');
    let width = 1;
    for (const line of lines) width = Math.max(width, ctx.measureText(line).width);
    const lineHeight = layer.fontSize * 1.2;
    const result = {
      font,
      lines,
      width: Math.ceil(width),
      height: Math.ceil(lines.length * lineHeight),
      lineHeight
    };
    if (textCache.size > 300) textCache.clear();
    textCache.set(key, result);
    return result;
  }

  function layerSize(layer) {
    if (layer.type === 'text') {
      const m = textMetrics(layer);
      return { w: m.width, h: m.height };
    }
    if (layer.type === 'image') {
      const img = getImage(layer.src);
      const w = layer.width || (img ? img.naturalWidth : 240);
      const h = layer.height || (img ? img.naturalHeight : 160);
      return { w: Math.max(1, w), h: Math.max(1, h) };
    }
    return { w: Math.max(1, layer.width || 160), h: Math.max(1, layer.height || 160) };
  }

  function keyClip(k) {
    return k && k.clip !== undefined ? clamp(num(k.clip, 1), 0, 1) : 1;
  }

  function evalTransform(layer, time) {
    const base = {
      x: num(layer.x, 0),
      y: num(layer.y, 0),
      scale: num(layer.scale, 1),
      rotation: num(layer.rotation, 0),
      opacity: clamp(num(layer.opacity, 1), 0, 1),
      clip: clamp(num(layer.clip, 1), 0, 1)
    };
    const keys = layer.keyframes || [];
    if (!keys.length) return base;

    if (time <= keys[0].t) return Object.assign({}, base, {
      x: keys[0].x, y: keys[0].y, scale: keys[0].scale,
      rotation: keys[0].rotation, opacity: keys[0].opacity, clip: keyClip(keys[0])
    });
    if (time >= keys[keys.length - 1].t) {
      const k = keys[keys.length - 1];
      return Object.assign({}, base, {
        x: k.x, y: k.y, scale: k.scale, rotation: k.rotation, opacity: k.opacity, clip: keyClip(k)
      });
    }

    let a = keys[0];
    let b = keys[keys.length - 1];
    for (let i = 0; i < keys.length - 1; i++) {
      if (time >= keys[i].t && time <= keys[i + 1].t) {
        a = keys[i];
        b = keys[i + 1];
        break;
      }
    }
    let p = (time - a.t) / Math.max(1, b.t - a.t);
    p = clamp(p, 0, 1);
    p = p * p * (3 - 2 * p); // smooth ease-in-out
    const lerp = (x, y) => x + (y - x) * p;
    return {
      x: lerp(a.x, b.x),
      y: lerp(a.y, b.y),
      scale: lerp(a.scale, b.scale),
      rotation: lerp(a.rotation, b.rotation),
      opacity: lerp(a.opacity, b.opacity),
      clip: lerp(keyClip(a), keyClip(b))
    };
  }

  function hitTest(point) {
    const frame = activeFrame();
    if (!frame) return null;
    for (let i = state.project.layers.length - 1; i >= 0; i--) {
      const layer = state.project.layers[i];
      if (!layerVisibleInFrame(layer, frame)) continue;
      const { w, h } = layerSize(layer);
      const tr = evalTransform(layer, state.playhead);
      const cx = tr.x + w / 2;
      const cy = tr.y + h / 2;
      const angle = -tr.rotation * Math.PI / 180;
      const dx = point.x - cx;
      const dy = point.y - cy;
      const lx = dx * Math.cos(angle) - dy * Math.sin(angle);
      const ly = dx * Math.sin(angle) + dy * Math.cos(angle);
      if (Math.abs(lx) <= Math.abs(w * tr.scale) / 2 && Math.abs(ly) <= Math.abs(h * tr.scale) / 2) {
        return layer;
      }
    }
    return null;
  }

  /* ---------------------------------------------------------------- *
   * Image loading
   * ---------------------------------------------------------------- */

  function getImage(src) {
    if (!src) return null;
    let img = imageCache.get(src);
    if (!img) {
      img = new Image();
      img.decoding = 'async';
      img.onload = function () {
        drawCanvas();
        scheduleThumbRefresh();
      };
      img.onerror = function () { /* keep placeholder */ };
      img.src = src;
      imageCache.set(src, img);
    }
    return img.complete && img.naturalWidth > 0 ? img : null;
  }

  /* ---------------------------------------------------------------- *
   * Painting
   * ---------------------------------------------------------------- */

  function paintFrame(ctx, outW, outH, time, options) {
    const opts = options || {};
    const W = state.project.project.width;
    const H = state.project.project.height;
    const sx = outW / W;
    const sy = outH / H;

    ctx.save();
    ctx.setTransform(sx, 0, 0, sy, 0, 0);
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';

    const background = (opts.background === undefined || opts.background === 'project')
      ? state.project.project.background
      : opts.background;
    if (background && background !== 'transparent') {
      ctx.fillStyle = background;
      ctx.fillRect(0, 0, W, H);
    }

    const frame = frameAt(time);
    const visible = new Set(frame ? frame.visibleLayers : []);
    for (const layer of state.project.layers) {
      if (!visible.has(layer.id)) continue;
      const tr = evalTransform(layer, time);
      if (tr.opacity <= 0.001 || tr.scale <= 0.001) continue;
      drawLayer(ctx, layer, tr);
    }
    ctx.restore();
  }

  function drawLayer(ctx, layer, tr) {
    const { w, h } = layerSize(layer);
    ctx.save();
    ctx.globalAlpha = clamp(tr.opacity, 0, 1);
    ctx.translate(tr.x + w / 2, tr.y + h / 2);
    if (tr.rotation) ctx.rotate(tr.rotation * Math.PI / 180);
    if (tr.scale !== 1) ctx.scale(tr.scale, tr.scale);
    ctx.translate(-w / 2, -h / 2);

    if (tr.clip !== undefined && tr.clip < 1) {
      ctx.beginPath();
      ctx.rect(0, 0, Math.max(0, w * clamp(tr.clip, 0, 1)), h);
      ctx.clip();
    }

    if (layer.type === 'text') {
      const m = textMetrics(layer);
      ctx.font = m.font;
      ctx.fillStyle = layer.color;
      ctx.textAlign = 'left';
      ctx.textBaseline = 'top';
      m.lines.forEach((line, i) => {
        ctx.fillText(line, 0, i * m.lineHeight);
      });
    } else if (layer.type === 'image') {
      const img = getImage(layer.src);
      if (img) {
        ctx.drawImage(img, 0, 0, w, h);
      } else {
        ctx.fillStyle = 'rgba(130,150,180,.16)';
        ctx.fillRect(0, 0, w, h);
        ctx.strokeStyle = 'rgba(140,165,200,.35)';
        ctx.lineWidth = 1;
        ctx.strokeRect(0.5, 0.5, w - 1, h - 1);
      }
    } else if (layer.type === 'icon') {
      const def = getIconDef(layer.icon);
      if (def) {
        const size = Math.min(w, h);
        ctx.font = iconFontString(def, size);
        ctx.fillStyle = layer.color;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(def.glyph, w / 2, h / 2);
      }
    } else if (layer.type === 'shape' && layer.shape === 'custom' && layer.custom && layer.custom.d) {
      const c = layer.custom;
      const bw = Math.max(0.0001, c.bw || 1);
      const bh = Math.max(0.0001, c.bh || 1);
      try {
        const p2d = new Path2D(c.d);
        ctx.save();
        ctx.scale(w / bw, h / bh);
        ctx.translate(-(c.bx || 0), -(c.by || 0));
        ctx.fillStyle = layer.color;
        ctx.fill(p2d);
        ctx.restore();
      } catch (err) {
        ctx.fillStyle = layer.color;
        ctx.fillRect(0, 0, w, h);
      }
    } else {
      ctx.fillStyle = layer.color;
      const rule = shapePath(ctx, layer.shape, w, h, layer.radius);
      ctx.fill(rule);
    }
    ctx.restore();
  }

  function drawSelection(ctx, scale, layer) {
    const { w, h } = layerSize(layer);
    if (w <= 0 || h <= 0) return;
    const tr = evalTransform(layer, state.playhead);
    const canvas = $('#canvas');
    const viewScale = canvas && canvas.clientWidth
      ? canvas.clientWidth / state.project.project.width
      : 1;
    const unit = Math.max(0.01, tr.scale) * Math.max(0.05, viewScale);
    ctx.save();
    ctx.setTransform(scale, 0, 0, scale, 0, 0);
    ctx.translate(tr.x + w / 2, tr.y + h / 2);
    if (tr.rotation) ctx.rotate(tr.rotation * Math.PI / 180);
    if (tr.scale !== 1) ctx.scale(tr.scale, tr.scale);
    ctx.translate(-w / 2, -h / 2);
    ctx.strokeStyle = 'rgba(100, 160, 255, .95)';
    ctx.lineWidth = 1.3 / unit;
    ctx.setLineDash([5 / unit, 4 / unit]);
    ctx.strokeRect(0, 0, w, h);
    ctx.setLineDash([]);
    const hs = 9 / unit;
    ctx.fillStyle = '#ffffff';
    ctx.strokeStyle = '#2f7bff';
    ctx.lineWidth = 1.4 / unit;
    [[0, 0], [w, 0], [0, h], [w, h]].forEach(([x, y]) => {
      ctx.fillRect(x - hs / 2, y - hs / 2, hs, hs);
      ctx.strokeRect(x - hs / 2, y - hs / 2, hs, hs);
    });
    ctx.restore();
  }

  function canvasViewScale() {
    const canvas = $('#canvas');
    return canvas && canvas.clientWidth
      ? canvas.clientWidth / state.project.project.width
      : 1;
  }

  function selectionCorners(layer) {
    const { w, h } = layerSize(layer);
    const tr = evalTransform(layer, state.playhead);
    const cx = tr.x + w / 2;
    const cy = tr.y + h / 2;
    const rad = tr.rotation * Math.PI / 180;
    const cos = Math.cos(rad);
    const sin = Math.sin(rad);
    return [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([sx, sy]) => {
      const dx = sx * (w / 2) * tr.scale;
      const dy = sy * (h / 2) * tr.scale;
      return {
        sx,
        sy,
        x: cx + dx * cos - dy * sin,
        y: cy + dx * sin + dy * cos
      };
    });
  }

  function hitTestHandle(point, layer) {
    if (!layer) return null;
    const threshold = 11 / Math.max(0.1, canvasViewScale());
    let hit = null;
    let best = threshold;
    for (const corner of selectionCorners(layer)) {
      const distance = Math.hypot(point.x - corner.x, point.y - corner.y);
      if (distance <= best) {
        best = distance;
        hit = corner;
      }
    }
    return hit;
  }

  function fitLayerToCanvas(layer) {
    if (!layer) return;
    pausePlayback();
    const { w, h } = layerSize(layer);
    if (w < 1 || h < 1) return;
    const W = state.project.project.width;
    const H = state.project.project.height;
    const tr = evalTransform(layer, state.playhead);
    const rad = tr.rotation * Math.PI / 180;
    const boxW = Math.abs(w * Math.cos(rad)) + Math.abs(h * Math.sin(rad));
    const boxH = Math.abs(w * Math.sin(rad)) + Math.abs(h * Math.cos(rad));
    const nextScale = clamp(Math.min(W / boxW, H / boxH), 0.01, 20);
    const nx = W / 2 - w / 2;
    const ny = H / 2 - h / 2;

    pushHistory();
    if ((layer.keyframes || []).length) {
      const kf = upsertKeyframe(layer, state.playhead, null, null);
      kf.x = nx;
      kf.y = ny;
      kf.scale = nextScale;
      renderKeyframes();
      syncKeyframeMarkers();
      syncKeyframesActive();
    } else {
      layer.x = nx;
      layer.y = ny;
      layer.scale = nextScale;
    }
    syncInspectorValues();
    drawCanvas();
    scheduleThumbRefresh();
    saveSoon();
    toast('Layer fitted to canvas');
  }

  function beginCanvasResize(layer, handle, point, event) {
    pausePlayback();
    const tr = evalTransform(layer, state.playhead);
    const { w, h } = layerSize(layer);
    const rad = tr.rotation * Math.PI / 180;
    const cos = Math.cos(rad);
    const sin = Math.sin(rad);
    const ox = -handle.sx * (w / 2) * tr.scale;
    const oy = -handle.sy * (h / 2) * tr.scale;
    const anchor = {
      x: tr.x + w / 2 + ox * cos - oy * sin,
      y: tr.y + h / 2 + ox * sin + oy * cos
    };
    state.drag = {
      mode: 'resize',
      layerId: layer.id,
      pointerId: event.pointerId,
      handle: { sx: handle.sx, sy: handle.sy },
      anchor,
      startDist: Math.max(1, Math.hypot(point.x - anchor.x, point.y - anchor.y)),
      baseScale: tr.scale,
      rotation: tr.rotation,
      w,
      h,
      pushed: false
    };
    try { $('#canvas').setPointerCapture(event.pointerId); } catch (err) { /* ignore */ }
    event.preventDefault();
  }

  function drawCanvas() {
    const canvas = $('#canvas');
    if (!canvas || !state.project) return;
    const scale = resizeCanvas();
    const ctx = canvas.getContext('2d');
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    paintFrame(ctx, canvas.width, canvas.height, state.playhead, { background: 'project' });
    const layer = getSelectedLayer();
    const frame = activeFrame();
    if (layer && layerVisibleInFrame(layer, frame)) {
      drawSelection(ctx, scale, layer);
    }
  }

  function backingScale() {
    const W = state.project.project.width;
    const H = state.project.project.height;
    let s = Math.min(window.devicePixelRatio || 1, 2);
    s = Math.min(s, 2600 / W, 2600 / H);
    return Math.max(0.2, s);
  }

  function resizeCanvas() {
    const canvas = $('#canvas');
    if (!canvas) return 1;
    const scale = backingScale();
    const w = Math.max(2, Math.round(state.project.project.width * scale));
    const h = Math.max(2, Math.round(state.project.project.height * scale));
    if (canvas.width !== w || canvas.height !== h) {
      canvas.width = w;
      canvas.height = h;
    }
    return scale;
  }

  function fitCanvas() {
    const stage = $('#stage');
    const frame = $('#canvasFrame');
    const canvas = $('#canvas');
    if (!stage || !frame || !canvas) return;
    const pad = 48;
    const availW = Math.max(40, stage.clientWidth - pad);
    const availH = Math.max(40, stage.clientHeight - pad);
    const scale = Math.min(availW / state.project.project.width, availH / state.project.project.height, 2);
    const cssW = Math.max(40, Math.round(state.project.project.width * scale));
    const cssH = Math.max(30, Math.round(state.project.project.height * scale));
    frame.style.width = cssW + 'px';
    frame.style.height = cssH + 'px';
    canvas.style.width = cssW + 'px';
    canvas.style.height = cssH + 'px';
    const zoom = $('#zoomLabel');
    if (zoom) zoom.textContent = Math.round(scale * 100) + '%';
  }

  function paintThumb(canvas, time) {
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const cw = canvas.width;
    const ch = canvas.height;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, cw, ch);
    if (!thumbCanvas) thumbCanvas = document.createElement('canvas');
    const scale = Math.min(cw / state.project.project.width, ch / state.project.project.height);
    const tw = Math.max(1, Math.round(state.project.project.width * scale));
    const th = Math.max(1, Math.round(state.project.project.height * scale));
    if (thumbCanvas.width !== tw || thumbCanvas.height !== th) {
      thumbCanvas.width = tw;
      thumbCanvas.height = th;
    }
    const tctx = thumbCanvas.getContext('2d');
    tctx.setTransform(1, 0, 0, 1, 0, 0);
    tctx.clearRect(0, 0, tw, th);
    paintFrame(tctx, tw, th, time, { background: 'project' });
    ctx.imageSmoothingEnabled = true;
    ctx.drawImage(thumbCanvas, Math.round((cw - tw) / 2), Math.round((ch - th) / 2));
  }

  /* ---------------------------------------------------------------- *
   * History, persistence, toasts
   * ---------------------------------------------------------------- */

  function pushHistory(mergeKey) {
    const now = Date.now();
    if (mergeKey && mergeKey === state.historyKey && now - state.historyTime < 1000) {
      state.historyTime = now;
      return;
    }
    state.history.push(JSON.stringify(state.project));
    if (state.history.length > 80) state.history.shift();
    state.future.length = 0;
    state.historyKey = mergeKey || null;
    state.historyTime = now;
  }

  function ensureSelection() {
    if (!state.project.layers.some((l) => l.id === state.selectedLayerId)) {
      state.selectedLayerId = state.project.layers.length
        ? state.project.layers[state.project.layers.length - 1].id
        : null;
    }
    state.playhead = clamp(state.playhead, 0, totalDuration());
  }

  function undo() {
    if (!state.history.length) {
      toast('Nothing to undo');
      return;
    }
    state.future.push(JSON.stringify(state.project));
    state.project = normalizeProject(JSON.parse(state.history.pop()));
    state.historyKey = null;
    ensureSelection();
    renderAll();
    saveSoon();
    toast('Undo');
  }

  function redo() {
    if (!state.future.length) {
      toast('Nothing to redo');
      return;
    }
    state.history.push(JSON.stringify(state.project));
    state.project = normalizeProject(JSON.parse(state.future.pop()));
    state.historyKey = null;
    ensureSelection();
    renderAll();
    saveSoon();
    toast('Redo');
  }

  function saveSoon() {
    clearTimeout(state.saveTimer);
    state.saveTimer = setTimeout(persistLocal, 400);
  }

  function persistLocal() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state.project));
    } catch (err) {
      toast('Autosave failed — project may be too large for browser storage');
    }
  }

  function loadStoredProject() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return null;
      return JSON.parse(raw);
    } catch (err) {
      return null;
    }
  }

  function toast(message) {
    const el = $('#toast');
    if (!el) return;
    el.textContent = message;
    el.classList.add('show');
    clearTimeout(state.toastTimer);
    state.toastTimer = setTimeout(() => el.classList.remove('show'), 2200);
  }

  /* ---------------------------------------------------------------- *
   * UI refresh
   * ---------------------------------------------------------------- */

  function refreshMeta() {
    const p = state.project.project;
    const frames = state.project.frames.length;
    const meta = p.width + ' \u00d7 ' + p.height + ' \u00b7 ' + p.fps + ' fps \u00b7 ' +
      frames + (frames === 1 ? ' frame' : ' frames');
    const metaEl = $('#projectMeta');
    if (metaEl) metaEl.textContent = meta;

    const frameMeta = $('#frameMeta');
    if (frameMeta) {
      frameMeta.textContent = frames + (frames === 1 ? ' frame' : ' frames') +
        ' \u00b7 ' + fmtSec(totalDuration()) + ' total';
    }
  }

  function syncProjectSettings() {
    const p = state.project.project;
    const w = $('#projWidth');
    const h = $('#projHeight');
    const fps = $('#projFps');
    const loop = $('#projLoop');
    const bg = $('#projBgColor');
    const bgCode = $('#projBgCode');
    const transparent = $('#projTransparent');
    if (w) w.value = p.width;
    if (h) h.value = p.height;
    if (fps) fps.value = p.fps;
    if (loop) loop.value = String(p.loop === 0 ? 0 : 1);
    if (bg) bg.value = p.background === 'transparent' ? (validColor(state.lastBackground) || '#ffffff') : p.background;
    if (bgCode) bgCode.textContent = p.background === 'transparent' ? 'transparent' : p.background.toLowerCase();
    if (transparent) transparent.checked = p.background === 'transparent';
    if (bg) bg.disabled = p.background === 'transparent';
  }

  function refreshLayerList() {
    const host = $('#layerList');
    if (!host) return;
    const frame = activeFrame();
    const layers = state.project.layers.slice().reverse();
    if (!layers.length) {
      host.innerHTML = '<div class="empty">No layers yet. Add text, an image, or a shape to get started.</div>';
    } else {
      host.innerHTML = layers.map((layer) => {
        const visible = layerVisibleInFrame(layer, frame);
        const animated = (layer.keyframes || []).length > 0;
        const icon = layer.type === 'text' ? 'T'
          : layer.type === 'image' ? '\u25a3'
          : layer.type === 'icon' ? iconLayerGlyph(layer)
          : shapeGlyph(layer.shape);
        return '<div class="layer-row' + (state.selectedLayerId === layer.id ? ' selected' : '') +
          (visible ? '' : ' hidden-layer') + '" data-id="' + esc(layer.id) + '">' +
          '<button class="eye ' + (visible ? 'on' : '') + '" data-action="toggle-eye" data-vis="' + visible +
          '" title="' + (visible ? 'Hide' : 'Show') + ' in this frame">' + (visible ? ICONS.eye : ICONS.eyeOff) + '</button>' +
          '<div class="layer-thumb ' + layer.type + '">' + icon + '</div>' +
          '<div class="layer-info"><span class="layer-name">' + esc(layer.name) + '</span>' +
          '<span class="layer-sub">' + layer.type + (animated ? ' \u00b7 animated' : '') + '</span></div>' +
          '<div class="layer-btns">' +
          '<button data-action="raise" title="Move layer up">\u25b2</button>' +
          '<button data-action="lower" title="Move layer down">\u25bc</button>' +
          '<button data-action="delete" title="Delete layer">\u2715</button>' +
          '</div></div>';
      }).join('');
    }
    const count = $('#layerCount');
    if (count) count.textContent = String(state.project.layers.length);
  }

  function syncLayerEyes() {
    const frame = activeFrame();
    $$('.layer-row').forEach((row) => {
      const layer = state.project.layers.find((l) => l.id === row.dataset.id);
      if (!layer) return;
      const visible = layerVisibleInFrame(layer, frame);
      row.classList.toggle('hidden-layer', !visible);
      const eye = row.querySelector('.eye');
      if (eye) {
        eye.classList.toggle('on', visible);
        if (eye.dataset.vis !== String(visible)) {
          eye.dataset.vis = String(visible);
          eye.innerHTML = visible ? ICONS.eye : ICONS.eyeOff;
          eye.title = visible ? 'Hide in this frame' : 'Show in this frame';
        }
      }
    });
  }

  function fontOptions(current) {
    const groups = [];
    FONTS.forEach((f) => {
      const label = f.group || 'Fonts';
      let g = groups.find((item) => item.name === label);
      if (!g) { g = { name: label, items: [] }; groups.push(g); }
      g.items.push('<option value="' + esc(f.value) + '"' +
        (f.value === current ? ' selected' : '') + '>' + esc(f.name) + '</option>');
    });
    if (groups.length === 1) return groups[0].items.join('');
    return groups.map((g) =>
      '<optgroup label="' + esc(g.name) + '">' + g.items.join('') + '</optgroup>').join('');
  }

  function iconOptions(current) {
    const groups = ICON_GROUPS.filter((g) => ICON_LIBRARY.some((i) => i.group === g));
    return groups.map((g) =>
      '<optgroup label="' + esc(g) + '">' +
      ICON_LIBRARY.filter((i) => i.group === g).map((i) =>
        '<option value="' + esc(i.id) + '"' + (i.id === current ? ' selected' : '') + '>' +
        esc(i.label) + '</option>').join('') +
      '</optgroup>').join('');
  }

  function weightOptions(current) {
    return WEIGHTS.map((w) => '<option value="' + w.value + '"' +
      (w.value === current ? ' selected' : '') + '>' + esc(w.name) + '</option>').join('');
  }

  function shapeOptions(current) {
    const custom = current === 'custom'
      ? '<optgroup label="Custom"><option value="custom" selected>Custom shape</option></optgroup>'
      : '';
    return custom + SHAPE_GROUPS.map((g) =>
      '<optgroup label="' + esc(g) + '">' +
      SHAPE_LIST.filter((s) => s.group === g).map((s) =>
        '<option value="' + esc(s.id) + '"' + (s.id === current ? ' selected' : '') + '>' +
        esc(s.label) + '</option>').join('') +
      '</optgroup>').join('');
  }

  function presetOptions(current) {
    const groups = [];
    ANIM_PRESETS.forEach((p) => {
      let g = groups.find((item) => item.name === p.group);
      if (!g) { g = { name: p.group, items: [] }; groups.push(g); }
      g.items.push('<option value="' + p.id + '"' +
        (p.id === current ? ' selected' : '') + '>' + esc(p.name) + '</option>');
    });
    const head = '<option value=""' + (current ? '' : ' selected') + '>\u2014 Choose animation \u2014</option>';
    return head + groups.map((g) =>
      '<optgroup label="' + esc(g.name) + '">' + g.items.join('') + '</optgroup>').join('');
  }

  function field(label, inner, extraClass) {
    return '<label class="field ' + (extraClass || '') + '"><span>' + label + '</span>' + inner + '</label>';
  }

  function numberField(label, prop, value, opts) {
    const o = opts || {};
    return field(label, '<input type="number" data-prop="' + prop + '" value="' + value + '"' +
      (o.step ? ' step="' + o.step + '"' : '') +
      (o.min !== undefined ? ' min="' + o.min + '"' : '') +
      (o.max !== undefined ? ' max="' + o.max + '"' : '') + '>');
  }

  function renderInspector() {
    const host = $('#inspector');
    if (!host) return;
    const layer = getSelectedLayer();
    if (!layer) {
      host.innerHTML = '<div class="empty">Select a layer to edit its properties.<br><br>' +
        '<b>Tip:</b> drag a layer on the canvas to move it. Move the playhead and drag again to create animation keyframes.</div>';
      return;
    }

    const tr = evalTransform(layer, state.playhead);
    const animated = (layer.keyframes || []).length > 0;
    let html = '';

    html += '<div class="insp-head">' +
      '<div class="type-badge ' + layer.type + '">' +
      (layer.type === 'text' ? 'T'
        : layer.type === 'image' ? '\u25a3'
        : layer.type === 'icon' ? iconLayerGlyph(layer)
        : shapeGlyph(layer.shape)) +
      '</div><div><strong>' + esc(layer.name) + '</strong><span>' + layer.type + ' layer' +
      (animated ? ' \u00b7 animated' : '') + '</span></div></div>';

    html += field('Name', '<input type="text" data-prop="name" value="' + esc(layer.name) + '">');

    if (layer.type === 'text') {
      html += field('Text', '<textarea data-prop="text" rows="3">' + esc(layer.text) + '</textarea>');
      html += field('Font', '<select data-prop="fontFamily">' + fontOptions(layer.fontFamily) + '</select>');
      html += '<div class="grid-2">' +
        numberField('Size', 'fontSize', layer.fontSize, { min: 4, max: 800, step: 1 }) +
        field('Weight', '<select data-prop="fontWeight">' + weightOptions(layer.fontWeight) + '</select>') +
        '</div>';
      html += field('Color', '<div class="color-row"><input type="color" data-prop="color" value="' +
        layer.color + '"><span class="color-code">' + layer.color + '</span></div>');
    } else if (layer.type === 'image') {
      html += '<div class="img-preview" id="imgPreview"></div>';
      html += '<div class="grid-2">' +
        numberField('Width', 'width', round(layer.width), { min: 1, max: 8192 }) +
        numberField('Height', 'height', round(layer.height), { min: 1, max: 8192 }) +
        '</div>';
      html += '<button class="btn tiny" data-action="replace-image">Replace image\u2026</button>';
    } else if (layer.type === 'icon') {
      html += field('Icon', '<select data-prop="icon">' + iconOptions(layer.icon) + '</select>');
      html += '<div class="grid-2">' +
        numberField('Width', 'width', round(layer.width), { min: 1, max: 8192 }) +
        numberField('Height', 'height', round(layer.height), { min: 1, max: 8192 }) +
        '</div>';
      html += field('Color', '<div class="color-row"><input type="color" data-prop="color" value="' +
        layer.color + '"><span class="color-code">' + layer.color + '</span></div>');
    } else {
      html += field('Shape', '<select data-prop="shape">' + shapeOptions(layer.shape) + '</select>');
      html += '<div class="grid-2">' +
        numberField('Width', 'width', round(layer.width), { min: 1, max: 8192 }) +
        numberField('Height', 'height', round(layer.height), { min: 1, max: 8192 }) +
        '</div>';
      const isCustom = layer.shape === 'custom';
      const def = getShapeDef(layer.shape);
      if (!isCustom && (!def || def.radiusAware)) {
        html += '<div class="grid-2">' +
          numberField('Corner', 'radius', round(layer.radius || 0), { min: 0, max: 4000 }) +
          field('Color', '<input type="color" data-prop="color" value="' + layer.color + '">') +
          '</div>';
      } else {
        html += field('Color', '<div class="color-row"><input type="color" data-prop="color" value="' +
          layer.color + '"><span class="color-code">' + layer.color + '</span></div>');
      }
    }

    html += '<div class="section-label">Transform' + (animated ? '<span class="kf-pill">animated</span>' : '') +
      '<button class="btn tiny accent fit-btn" data-action="fit-layer" title="Fit this layer inside the canvas">Fit</button></div>';
    html += '<div class="grid-2">' +
      numberField('X', 'x', round(tr.x), { step: 1 }) +
      numberField('Y', 'y', round(tr.y), { step: 1 }) +
      '</div>';
    html += '<div class="grid-3">' +
      numberField('Scale %', 'scalePct', round(tr.scale * 100), { min: 1, max: 1000, step: 1 }) +
      numberField('Rotate \u00b0', 'rotation', round(tr.rotation), { step: 1 }) +
      numberField('Opacity %', 'opacityPct', round(tr.opacity * 100), { min: 0, max: 100, step: 1 }) +
      '</div>';
    html += '<p class="anim-hint" id="animHint">' + (animated
      ? 'Editing creates or updates a keyframe at <b>' + fmtSec(state.playhead) + '</b>.'
      : 'Static layer. Add a keyframe or drag at another time to animate.') + '</p>';

    html += '<div class="section-label">Animation preset</div>';
    html += '<div class="anim-row">' +
      '<select id="animPreset" aria-label="Animation preset">' + presetOptions(layer.animPreset) + '</select>' +
      '<button class="btn tiny" data-action="clear-anim" title="Remove all keyframes">Clear</button>' +
      '</div>';
    html += '<p class="anim-hint">Choose a preset to animate this layer over the whole timeline. The rest pose stays the same, so you can apply, then Clear anytime.</p>';

    html += '<div class="layer-actions-row">' +
      '<button class="btn tiny" data-action="duplicate-layer">Duplicate</button>' +
      '<button class="btn tiny" data-action="raise-layer">Raise</button>' +
      '<button class="btn tiny" data-action="lower-layer">Lower</button>' +
      '<button class="btn tiny danger" data-action="delete-layer">Delete</button>' +
      '</div>';

    host.innerHTML = html;

    const preview = $('#imgPreview');
    if (preview && layer.src) {
      const inner = document.createElement('div');
      inner.style.backgroundImage = 'url("' + layer.src.replace(/"/g, '%22') + '")';
      preview.appendChild(inner);
    }
  }

  function renderKeyframes() {
    const host = $('#keyframeList');
    const btn = $('#addKeyframeBtn');
    if (!host) return;
    const layer = getSelectedLayer();
    if (btn) btn.disabled = !layer;
    if (!layer) {
      host.innerHTML = '<p class="empty">Select a layer to animate it.</p>';
      return;
    }
    const keys = layer.keyframes || [];
    if (!keys.length) {
      host.innerHTML = '<p class="empty">No keyframes yet. Press <b>+ Keyframe</b>, or move the playhead and drag the layer on the canvas.</p>';
      return;
    }
    host.innerHTML = '<div class="kf-list">' + keys.map((k, i) => {
      const active = Math.abs(k.t - state.playhead) < 1.5;
      return '<div class="kf-row' + (active ? ' active' : '') + '" data-t="' + k.t + '" data-i="' + i + '">' +
        '<span class="kf-diamond"></span>' +
        '<span class="kf-time">' + (k.t / 1000).toFixed(2) + 's</span>' +
        '<span class="kf-vals">x ' + round(k.x) + ' \u00b7 y ' + round(k.y) + ' \u00b7 ' + round(k.scale * 100) + '%</span>' +
        '<button data-action="delete-kf" data-i="' + i + '" title="Delete keyframe">\u2715</button>' +
        '</div>';
    }).join('') + '</div>';
  }

  function syncInspectorValues() {
    const layer = getSelectedLayer();
    if (!layer) return;
    const tr = evalTransform(layer, state.playhead);
    const values = {
      x: round(tr.x),
      y: round(tr.y),
      scalePct: round(tr.scale * 100),
      rotation: round(tr.rotation),
      opacityPct: round(tr.opacity * 100)
    };
    Object.keys(values).forEach((prop) => {
      const input = $('#inspector [data-prop="' + prop + '"]');
      if (input && document.activeElement !== input) input.value = values[prop];
    });
    const hint = $('#animHint');
    if (hint && (layer.keyframes || []).length) {
      hint.innerHTML = 'Editing creates or updates a keyframe at <b>' + fmtSec(state.playhead) + '</b>.';
    }
  }

  function syncKeyframesActive() {
    $$('.kf-row').forEach((row) => {
      row.classList.toggle('active', Math.abs(Number(row.dataset.t) - state.playhead) < 1.5);
    });
  }

  function syncKeyframeMarkers() {
    const host = $('#scrubKfs');
    if (!host) return;
    const layer = getSelectedLayer();
    const total = totalDuration();
    if (!layer || !total) {
      host.innerHTML = '';
      return;
    }
    host.innerHTML = (layer.keyframes || []).map((k) => {
      const pct = clamp((k.t / total) * 100, 0, 100);
      return '<span style="left:' + pct + '%"></span>';
    }).join('');
  }

  function syncFrameCards() {
    const active = activeFrame();
    $$('.frame-card').forEach((card) => {
      card.classList.toggle('selected', !!active && card.dataset.id === active.id);
    });
  }

  function setPlayIcon(playing) {
    const playBtn = $('#playBtn');
    if (!playBtn) return;
    const icon = playing ? 'pause' : 'play';
    if (playBtn.dataset.icon === icon) return;
    playBtn.dataset.icon = icon;
    playBtn.innerHTML = ICONS[icon];
    playBtn.setAttribute('aria-label', playing ? 'Pause (Space)' : 'Play (Space)');
  }

  function syncTransport() {
    const total = totalDuration();
    const timecode = $('#timecode');
    if (timecode) timecode.textContent = fmtSec(state.playhead) + ' / ' + fmtSec(total);
    const scrub = $('#scrub');
    if (scrub) {
      scrub.max = String(Math.max(1, total));
      scrub.value = String(clamp(state.playhead, 0, total));
    }
    const fill = $('#scrubFill');
    if (fill) fill.style.width = (total > 0 ? (state.playhead / total) * 100 : 0) + '%';
    setPlayIcon(state.playing);
    const loopBtn = $('#loopBtn');
    if (loopBtn) loopBtn.classList.toggle('active', state.project.project.loop === 0);
    syncFrameCards();
    syncKeyframeMarkers();
  }

  function renderAll() {
    pausePlayback();
    ensureSelection();
    syncProjectSettings();
    refreshMeta();
    refreshLayerList();
    renderInspector();
    renderKeyframes();
    renderTimeline();
    resizeCanvas();
    fitCanvas();
    drawCanvas();
    syncTransport();
    syncLayerEyes();
  }

  /* ---------------------------------------------------------------- *
   * Playback & seeking
   * ---------------------------------------------------------------- */

  function seek(time, options) {
    const opts = options || {};
    if (opts.pause !== false) pausePlayback();
    state.playhead = clamp(time, 0, totalDuration());
    drawCanvas();
    syncTransport();
    syncLayerEyes();
    syncInspectorValues();
    syncKeyframesActive();
  }

  function pausePlayback() {
    state.playing = false;
    if (state.rafId) cancelAnimationFrame(state.rafId);
    state.rafId = null;
    setPlayIcon(false);
  }

  function startPlayback() {
    if (totalDuration() <= 0) return;
    if (state.playing) return;
    state.playing = true;
    state.lastTick = performance.now();
    setPlayIcon(true);
    state.rafId = requestAnimationFrame(playbackTick);
  }

  function togglePlayback() {
    if (state.playing) {
      pausePlayback();
      syncTransport();
    } else {
      if (state.playhead >= totalDuration() - 0.5) state.playhead = 0;
      startPlayback();
    }
  }

  function playbackTick(now) {
    if (!state.playing) return;
    const total = totalDuration();
    if (total <= 0) {
      pausePlayback();
      return;
    }
    const dt = now - state.lastTick;
    state.lastTick = now;
    state.playhead += dt;

    if (state.playhead >= total) {
      if (state.project.project.loop === 0) {
        state.playhead = state.playhead % total;
      } else {
        state.playhead = total;
        pausePlayback();
      }
    }

    drawCanvas();
    syncTransport();
    syncLayerEyes();
    syncInspectorValues();
    syncKeyframesActive();
    if (state.playing) state.rafId = requestAnimationFrame(playbackTick);
  }

  /* ---------------------------------------------------------------- *
   * Timeline rendering
   * ---------------------------------------------------------------- */

  function loadFrameSize() {
    try {
      const saved = Number(localStorage.getItem(FRAME_SIZE_KEY));
      if (Number.isFinite(saved) && saved >= FRAME_SIZE_MIN && saved <= FRAME_SIZE_MAX) {
        return Math.round(saved / 5) * 5;
      }
    } catch (err) { /* ignore */ }
    return FRAME_SIZE_DEFAULT;
  }

  function applyFrameSize(value, options) {
    const opts = options || {};
    const size = clamp(Math.round(num(value, FRAME_SIZE_DEFAULT) / 5) * 5, FRAME_SIZE_MIN, FRAME_SIZE_MAX);
    state.frameSize = size;
    document.documentElement.style.setProperty('--frame-w', size + 'px');
    const slider = $('#frameZoom');
    if (slider && Number(slider.value) !== size) slider.value = String(size);
    const label = $('#frameZoomValue');
    if (label) label.textContent = size + ' px';
    const out = $('#zoomOutBtn');
    const inBtn = $('#zoomInBtn');
    if (out) out.disabled = size <= FRAME_SIZE_MIN;
    if (inBtn) inBtn.disabled = size >= FRAME_SIZE_MAX;
    if (opts.save !== false) {
      try { localStorage.setItem(FRAME_SIZE_KEY, String(size)); } catch (err) { /* ignore */ }
    }
  }

  function scheduleThumbRefresh() {
    if (state.thumbQueued) return;
    state.thumbQueued = true;
    requestAnimationFrame(() => {
      state.thumbQueued = false;
      refreshThumbsNow();
    });
  }

  function refreshThumbsNow() {
    const ranges = frameRanges();
    $$('.frame-card').forEach((card) => {
      const range = ranges.find((r) => r.frame.id === card.dataset.id);
      if (!range) return;
      const canvas = card.querySelector('canvas');
      if (canvas) paintThumb(canvas, range.start);
    });
  }

  function renderTimeline() {
    const strip = $('#frameStrip');
    if (!strip) return;
    const ranges = frameRanges();
    const active = activeFrame();
    strip.innerHTML = ranges.map((range, i) => {
      const frame = range.frame;
      return '<div class="frame-card' + (active && active.id === frame.id ? ' selected' : '') +
        '" data-id="' + esc(frame.id) + '">' +
        '<div class="frame-thumb"><canvas width="320" height="200"></canvas>' +
        '<span class="frame-index">' + (i + 1) + '</span></div>' +
        '<div class="frame-foot">' +
        '<input class="dur-input" type="number" min="10" max="20000" step="10" value="' + frame.duration +
        '" aria-label="Frame duration in milliseconds">' +
        '<span class="dur-unit">ms</span>' +
        '<span class="frame-actions">' +
        '<button data-action="dup-frame" title="Duplicate frame">' + ICONS.copy + '</button>' +
        '<button data-action="del-frame" title="Delete frame">' + ICONS.trash + '</button>' +
        '</span></div></div>';
    }).join('');

    ranges.forEach((range) => {
      const card = Array.from(strip.children).find((el) => el.dataset.id === range.frame.id);
      if (card) paintThumb(card.querySelector('canvas'), range.start);
    });
    refreshMeta();
  }

  /* ---------------------------------------------------------------- *
   * Keyframes & transforms
   * ---------------------------------------------------------------- */

  function upsertKeyframe(layer, time, prop, value) {
    layer.keyframes = layer.keyframes || [];
    const t = clamp(Math.round(time), 0, Math.max(1, Math.round(totalDuration())));
    let kf = layer.keyframes.find((k) => Math.abs(k.t - t) < 1);
    if (!kf) {
      const tr = evalTransform(layer, t);
      kf = { t, x: tr.x, y: tr.y, scale: tr.scale, rotation: tr.rotation, opacity: tr.opacity, clip: tr.clip };
      layer.keyframes.push(kf);
      layer.keyframes.sort((a, b) => a.t - b.t);
    }
    if (prop) kf[prop] = value;
    return kf;
  }

  function setLayerTransform(layer, prop, value) {
    if ((layer.keyframes || []).length) {
      upsertKeyframe(layer, state.playhead, prop, value);
      renderKeyframes();
      syncKeyframeMarkers();
      syncKeyframesActive();
    } else {
      layer[prop] = value;
    }
  }

  function addKeyframeAtPlayhead() {
    const layer = getSelectedLayer();
    if (!layer) {
      toast('Select a layer first');
      return;
    }
    const t = clamp(Math.round(state.playhead), 0, Math.max(1, Math.round(totalDuration())));
    if ((layer.keyframes || []).some((k) => Math.abs(k.t - t) < 1)) {
      toast('Keyframe already exists at ' + fmtSec(state.playhead));
      return;
    }
    pushHistory();
    upsertKeyframe(layer, t, null, null);
    renderKeyframes();
    syncKeyframeMarkers();
    syncInspectorValues();
    drawCanvas();
    saveSoon();
    toast('Keyframe added at ' + fmtSec(t));
  }

  function deleteKeyframe(layer, index) {
    if (!layer || !Array.isArray(layer.keyframes) || !layer.keyframes[index]) return;
    pushHistory();
    const removed = layer.keyframes[index];
    layer.keyframes.splice(index, 1);
    if (!layer.keyframes.length) {
      layer.x = removed.x;
      layer.y = removed.y;
      layer.scale = removed.scale;
      layer.rotation = removed.rotation;
      layer.opacity = removed.opacity;
      renderInspector();
    }
    renderKeyframes();
    syncKeyframeMarkers();
    syncInspectorValues();
    drawCanvas();
    saveSoon();
  }

  function buildPresetKeyframes(layer, presetId, D, W, H, window) {
    const preset = ANIM_PRESETS.find((p) => p.id === presetId);
    if (!preset) return null;
    const dur = Math.max(1, Math.round(num(D, 1)));
    const start = window && window.start !== undefined ? num(window.start, 0) : 0;
    const end = window && window.end !== undefined ? num(window.end, dur) : dur;
    const span = Math.max(1, end - start);
    const { w, h } = layerSize(layer);
    const home = {
      x: num(layer.x, 0),
      y: num(layer.y, 0),
      scale: num(layer.scale, 1),
      rotation: num(layer.rotation, 0),
      opacity: clamp(num(layer.opacity, 1), 0, 1)
    };
    const cx = home.x + w * home.scale / 2;
    const cy = home.y + h * home.scale / 2;
    const atScale = (s) => ({ scale: s, x: cx - w * s / 2, y: cy - h * s / 2 });
    const env = { home, w, h, W, H, atScale };
    return preset.keys(env).map((k) => ({
      t: Math.round(start + clamp(k.f, 0, 1) * span),
      x: k.x !== undefined ? k.x : home.x,
      y: k.y !== undefined ? k.y : home.y,
      scale: k.scale !== undefined ? k.scale : home.scale,
      rotation: k.rotation !== undefined ? k.rotation : home.rotation,
      opacity: k.opacity !== undefined ? clamp(k.opacity, 0, 1) : home.opacity
    })).sort((a, b) => a.t - b.t);
  }

  function applyAnimationPreset(layer, presetId) {
    if (!layer) return;
    const preset = ANIM_PRESETS.find((p) => p.id === presetId);
    if (!preset) {
      toast('Pick an animation preset first');
      return;
    }
    pausePlayback();
    const W = state.project.project.width;
    const H = state.project.project.height;
    const D = totalDuration();

    pushHistory();
    layer.keyframes = buildPresetKeyframes(layer, presetId, D, W, H);
    layer.animPreset = preset.id;
    state.playhead = 0;
    renderAll();
    saveSoon();
    toast('Applied "' + preset.name + '" \u00b7 press Play to preview');
  }

  function clearAnimation(layer) {
    if (!layer) return;
    pausePlayback();
    if (!(layer.keyframes || []).length && !layer.animPreset) {
      toast('This layer has no animation');
      return;
    }
    pushHistory();
    layer.keyframes = null;
    layer.animPreset = null;
    renderAll();
    saveSoon();
    toast('Animation cleared');
  }

  /* ---------------------------------------------------------------- *
   * Layer operations
   * ---------------------------------------------------------------- */

  function uniqueLayerName(base) {
    const names = new Set(state.project.layers.map((l) => l.name));
    if (!names.has(base)) return base;
    let i = 2;
    while (names.has(base + ' ' + i)) i += 1;
    return base + ' ' + i;
  }

  function addLayer(layer) {
    pushHistory();
    state.project.layers.push(layer);
    state.project.frames.forEach((frame) => {
      if (!frame.visibleLayers.includes(layer.id)) frame.visibleLayers.push(layer.id);
    });
    state.selectedLayerId = layer.id;
    renderAll();
    saveSoon();
    toast(layer.type.charAt(0).toUpperCase() + layer.type.slice(1) + ' layer added');
  }

  function addTextLayer() {
    const p = state.project.project;
    addLayer({
      id: uid('layer'),
      type: 'text',
      name: uniqueLayerName('Text'),
      text: 'Your text',
      x: Math.round(p.width / 2 - 130),
      y: Math.round(p.height / 2 - 30),
      fontSize: 48,
      color: '#0066FF',
      fontFamily: FONTS[0].value,
      fontWeight: '700',
      rotation: 0,
      scale: 1,
      opacity: 1
    });
  }

  function addShapeLayer(shapeId) {
    const def = getShapeDef(shapeId);
    closeShapeModal();
    const p = state.project.project;
    const size = Math.round(Math.min(p.width, p.height) * 0.32);
    addLayer({
      id: uid('layer'),
      type: 'shape',
      name: uniqueLayerName(def ? def.label : 'Shape'),
      shape: def ? def.id : 'rect',
      x: Math.round(p.width / 2 - size / 2),
      y: Math.round(p.height / 2 - size / 2),
      width: size,
      height: size,
      color: '#0066FF',
      radius: 24,
      rotation: 0,
      scale: 1,
      opacity: 1
    });
  }

  function addIconLayer(iconId) {
    const def = getIconDef(iconId) || ICON_LIBRARY[0];
    if (!def) { toast('No icons available'); return; }
    closeIconModal();
    const p = state.project.project;
    const size = Math.round(Math.min(p.width, p.height) * 0.22);
    addLayer({
      id: uid('layer'),
      type: 'icon',
      name: uniqueLayerName(def.label || 'Icon'),
      icon: def.id,
      x: Math.round(p.width / 2 - size / 2),
      y: Math.round(p.height / 2 - size / 2),
      width: size,
      height: size,
      color: '#0066FF',
      rotation: 0,
      scale: 1,
      opacity: 1
    });
  }

  function importImageFile(file) {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = function () {
      const img = new Image();
      img.onload = function () {
        const maxSide = 1600;
        const scale = Math.min(1, maxSide / img.naturalWidth, maxSide / img.naturalHeight);
        const w = Math.max(1, Math.round(img.naturalWidth * scale));
        const h = Math.max(1, Math.round(img.naturalHeight * scale));
        const canvas = document.createElement('canvas');
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext('2d');
        ctx.imageSmoothingQuality = 'high';
        ctx.drawImage(img, 0, 0, w, h);

        let dataUrl;
        const keepAlpha = file.type === 'image/png' || file.type === 'image/webp';
        try {
          dataUrl = keepAlpha ? canvas.toDataURL('image/png') : canvas.toDataURL('image/jpeg', 0.9);
        } catch (err) {
          dataUrl = canvas.toDataURL('image/png');
        }

        const p = state.project.project;
        const maxW = Math.min(w, Math.round(p.width * 0.8));
        const maxH = Math.min(h, Math.round(p.height * 0.8));
        const fit = Math.min(1, maxW / w, maxH / h);
        const dw = Math.max(1, Math.round(w * fit));
        const dh = Math.max(1, Math.round(h * fit));

        addLayer({
          id: uid('layer'),
          type: 'image',
          name: uniqueLayerName((file.name || 'Image').replace(/\.[^.]+$/, '') || 'Image'),
          src: dataUrl,
          x: Math.round((p.width - dw) / 2),
          y: Math.round((p.height - dh) / 2),
          width: dw,
          height: dh,
          rotation: 0,
          scale: 1,
          opacity: 1
        });
      };
      img.onerror = function () { toast('Could not load that image'); };
      img.src = reader.result;
    };
    reader.onerror = function () { toast('Could not read that file'); };
    reader.readAsDataURL(file);
  }

  function deleteLayer(id) {
    const layer = state.project.layers.find((l) => l.id === id);
    if (!layer) return;
    pushHistory();
    state.project.layers = state.project.layers.filter((l) => l.id !== id);
    state.project.frames.forEach((frame) => {
      frame.visibleLayers = frame.visibleLayers.filter((lid) => lid !== id);
    });
    if (state.selectedLayerId === id) state.selectedLayerId = null;
    ensureSelection();
    renderAll();
    saveSoon();
    toast('Layer deleted');
  }

  function duplicateLayer(id) {
    const layer = state.project.layers.find((l) => l.id === id);
    if (!layer) return;
    pushHistory();
    const copy = deepClone(layer);
    copy.id = uid('layer');
    copy.name = uniqueLayerName(layer.name + ' copy');
    copy.x += 20;
    copy.y += 20;
    if (copy.keyframes) copy.keyframes.forEach((k) => { k.x += 20; k.y += 20; });
    const index = state.project.layers.findIndex((l) => l.id === id);
    state.project.layers.splice(index + 1, 0, copy);
    state.project.frames.forEach((frame) => {
      if (!frame.visibleLayers.includes(copy.id)) frame.visibleLayers.push(copy.id);
    });
    state.selectedLayerId = copy.id;
    renderAll();
    saveSoon();
    toast('Layer duplicated');
  }

  function reorderLayer(id, direction) {
    const index = state.project.layers.findIndex((l) => l.id === id);
    const target = index + direction;
    if (index < 0 || target < 0 || target >= state.project.layers.length) return;
    pushHistory();
    const tmp = state.project.layers[index];
    state.project.layers[index] = state.project.layers[target];
    state.project.layers[target] = tmp;
    refreshLayerList();
    drawCanvas();
    scheduleThumbRefresh();
    saveSoon();
  }

  function toggleLayerVisibility(id) {
    const frame = activeFrame();
    if (!frame) return;
    const index = frame.visibleLayers.indexOf(id);
    if (index >= 0) frame.visibleLayers.splice(index, 1);
    else frame.visibleLayers.push(id);
    pushHistory('vis:' + id);
    refreshLayerList();
    drawCanvas();
    scheduleThumbRefresh();
    saveSoon();
  }

  function selectLayer(id) {
    if (!id || state.selectedLayerId === id) return;
    state.selectedLayerId = id;
    refreshLayerList();
    renderInspector();
    renderKeyframes();
    syncKeyframeMarkers();
    drawCanvas();
  }

  function handleInspectorInput(el) {
    const layer = getSelectedLayer();
    if (!layer) return;
    const prop = el.dataset.prop;
    if (!prop) return;
    pausePlayback();

    const refreshVisuals = function () {
      drawCanvas();
      scheduleThumbRefresh();
      saveSoon();
    };

    switch (prop) {
      case 'name':
        pushHistory('name:' + layer.id);
        layer.name = el.value;
        refreshLayerList();
        saveSoon();
        break;
      case 'text':
        pushHistory('text:' + layer.id);
        layer.text = el.value;
        refreshVisuals();
        break;
      case 'fontSize':
        pushHistory('size:' + layer.id);
        layer.fontSize = clamp(Math.round(num(el.value, 48)), 4, 800);
        refreshVisuals();
        break;
      case 'fontFamily':
        pushHistory('font:' + layer.id);
        layer.fontFamily = el.value;
        refreshVisuals();
        break;
      case 'fontWeight':
        pushHistory('weight:' + layer.id);
        layer.fontWeight = el.value;
        refreshVisuals();
        break;
      case 'color': {
        const color = validColor(el.value);
        if (!color) return;
        pushHistory('color:' + layer.id);
        layer.color = color;
        const code = el.parentElement && el.parentElement.querySelector('.color-code');
        if (code) code.textContent = color;
        refreshVisuals();
        break;
      }
      case 'icon':
        if (!getIconDef(el.value)) return;
        pushHistory('icon:' + layer.id);
        layer.icon = el.value;
        refreshVisuals();
        break;
      case 'shape': {
        const nextShape = el.value;
        if (nextShape === 'custom') {
          if (!(layer.custom && layer.custom.d)) return;
        } else if (!SHAPE_LIST.some((s) => s.id === nextShape)) {
          return;
        }
        pushHistory('shape:' + layer.id);
        layer.shape = nextShape;
        refreshVisuals();
        renderInspector();
        break;
      }
      case 'width':
      case 'height':
        pushHistory(prop + ':' + layer.id);
        layer[prop] = clamp(Math.round(num(el.value, prop === 'width' ? 160 : 160)), 1, 8192);
        refreshVisuals();
        break;
      case 'radius':
        pushHistory('radius:' + layer.id);
        layer.radius = clamp(Math.round(num(el.value, 0)), 0, 4000);
        refreshVisuals();
        break;
      case 'x':
      case 'y':
      case 'rotation':
        pushHistory('tr:' + layer.id);
        setLayerTransform(layer, prop, Math.round(num(el.value, 0)));
        refreshVisuals();
        break;
      case 'scalePct':
        pushHistory('tr:' + layer.id);
        setLayerTransform(layer, 'scale', clamp(num(el.value, 100) / 100, 0.01, 20));
        refreshVisuals();
        break;
      case 'opacityPct':
        pushHistory('tr:' + layer.id);
        setLayerTransform(layer, 'opacity', clamp(num(el.value, 100) / 100, 0, 1));
        refreshVisuals();
        break;
      default:
        break;
    }
  }

  /* ---------------------------------------------------------------- *
   * Frame operations
   * ---------------------------------------------------------------- */

  function addFrame(duplicate) {
    const frames = state.project.frames;
    const active = activeFrame();
    const index = active ? frames.findIndex((f) => f.id === active.id) : frames.length - 1;
    const base = frames[index] || frames[frames.length - 1];
    const frame = {
      id: uid('frame'),
      duration: base ? base.duration : 100,
      visibleLayers: base ? base.visibleLayers.slice() : state.project.layers.map((l) => l.id)
    };
    pushHistory();
    frames.splice(index + 1, 0, frame);
    renderAll();
    seek(frameStart(frame.id));
    saveSoon();
    toast(duplicate ? 'Frame duplicated' : 'Frame added');
  }

  function deleteFrame() {
    const frames = state.project.frames;
    if (frames.length <= 1) {
      toast('A project needs at least one frame');
      return;
    }
    const active = activeFrame();
    const index = frames.findIndex((f) => f.id === active.id);
    if (index < 0) return;
    pushHistory();
    frames.splice(index, 1);
    state.playhead = clamp(state.playhead, 0, totalDuration());
    renderAll();
    seek(clamp(frameStart(activeFrame().id), 0, totalDuration()));
    saveSoon();
    toast('Frame deleted');
  }

  function setFrameDuration(frameId, value) {
    const frame = state.project.frames.find((f) => f.id === frameId);
    if (!frame) return;
    const duration = clamp(Math.round(num(value, frame.duration)), 10, 20000);
    if (duration === frame.duration) {
      renderTimeline();
      return;
    }
    pushHistory('dur:' + frameId);
    frame.duration = duration;
    state.playhead = clamp(state.playhead, 0, totalDuration());
    renderTimeline();
    drawCanvas();
    syncTransport();
    scheduleThumbRefresh();
    saveSoon();
  }

  /* ---------------------------------------------------------------- *
   * Canvas pointer interaction
   * ---------------------------------------------------------------- */

  function canvasPoint(event) {
    const canvas = $('#canvas');
    const rect = canvas.getBoundingClientRect();
    return {
      x: (event.clientX - rect.left) / rect.width * state.project.project.width,
      y: (event.clientY - rect.top) / rect.height * state.project.project.height
    };
  }

  function updateCanvasCursor(event) {
    const canvas = $('#canvas');
    if (!canvas) return;
    const point = canvasPoint(event);
    const layer = getSelectedLayer();
    const frame = activeFrame();
    if (layer && layerVisibleInFrame(layer, frame)) {
      const handle = hitTestHandle(point, layer);
      if (handle) {
        canvas.style.cursor = handle.sx === handle.sy ? 'nwse-resize' : 'nesw-resize';
        return;
      }
    }
    canvas.style.cursor = hitTest(point) ? 'move' : 'default';
  }

  function onCanvasPointerDown(event) {
    if (event.button !== 0) return;
    const point = canvasPoint(event);
    const selected = getSelectedLayer();
    const frame = activeFrame();
    if (selected && layerVisibleInFrame(selected, frame)) {
      const handle = hitTestHandle(point, selected);
      if (handle) {
        beginCanvasResize(selected, handle, point, event);
        return;
      }
    }

    const layer = hitTest(point);
    if (!layer) return;

    pausePlayback();
    selectLayer(layer.id);
    const tr = evalTransform(layer, state.playhead);
    state.drag = {
      mode: 'move',
      layerId: layer.id,
      pointerId: event.pointerId,
      startX: point.x,
      startY: point.y,
      baseX: tr.x,
      baseY: tr.y,
      pushed: false
    };
    try { $('#canvas').setPointerCapture(event.pointerId); } catch (err) { /* ignore */ }
    event.preventDefault();
  }

  function onCanvasPointerMove(event) {
    const canvas = $('#canvas');
    if (!state.drag) {
      updateCanvasCursor(event);
      return;
    }
    if (event.pointerId !== state.drag.pointerId) return;
    const layer = state.project.layers.find((l) => l.id === state.drag.layerId);
    if (!layer) return;
    const point = canvasPoint(event);

    if (state.drag.mode === 'resize') {
      const drag = state.drag;
      const distance = Math.hypot(point.x - drag.anchor.x, point.y - drag.anchor.y);
      if (!drag.pushed) {
        if (Math.abs(distance - drag.startDist) < 0.4) return;
        pushHistory();
        drag.pushed = true;
      }
      const nextScale = clamp(drag.baseScale * (distance / drag.startDist), 0.01, 20);
      const rad = drag.rotation * Math.PI / 180;
      const cos = Math.cos(rad);
      const sin = Math.sin(rad);
      const dx = drag.handle.sx * (drag.w / 2) * nextScale;
      const dy = drag.handle.sy * (drag.h / 2) * nextScale;
      const cx = drag.anchor.x + dx * cos - dy * sin;
      const cy = drag.anchor.y + dx * sin + dy * cos;

      setLayerTransform(layer, 'scale', nextScale);
      setLayerTransform(layer, 'x', Math.round((cx - drag.w / 2) * 100) / 100);
      setLayerTransform(layer, 'y', Math.round((cy - drag.h / 2) * 100) / 100);
      syncInspectorValues();
      drawCanvas();
      scheduleThumbRefresh();
      saveSoon();
      return;
    }

    const dx = point.x - state.drag.startX;
    const dy = point.y - state.drag.startY;

    if (!state.drag.pushed) {
      if (Math.abs(dx) < 0.6 && Math.abs(dy) < 0.6) return;
      pushHistory();
      state.drag.pushed = true;
    }

    const x = Math.round(state.drag.baseX + dx);
    const y = Math.round(state.drag.baseY + dy);
    setLayerTransform(layer, 'x', x);
    setLayerTransform(layer, 'y', y);
    syncInspectorValues();
    drawCanvas();
    scheduleThumbRefresh();
    saveSoon();
  }

  function endCanvasDrag(event) {
    if (!state.drag) return;
    if (event && event.pointerId !== state.drag.pointerId) return;
    try { $('#canvas').releasePointerCapture(state.drag.pointerId); } catch (err) { /* ignore */ }
    state.drag = null;
    const canvas = $('#canvas');
    if (canvas) canvas.style.cursor = 'default';
  }

  /* ---------------------------------------------------------------- *
   * Keyboard shortcuts
   * ---------------------------------------------------------------- */

  function isTypingTarget(target) {
    if (!target) return false;
    const tag = target.tagName;
    return tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || target.isContentEditable;
  }

  function nudgeSelected(dx, dy) {
    const layer = getSelectedLayer();
    if (!layer) return;
    pausePlayback();
    pushHistory('nudge:' + layer.id);
    const tr = evalTransform(layer, state.playhead);
    setLayerTransform(layer, 'x', Math.round(tr.x + dx));
    setLayerTransform(layer, 'y', Math.round(tr.y + dy));
    syncInspectorValues();
    drawCanvas();
    scheduleThumbRefresh();
    saveSoon();
  }

  function onKeyDown(event) {
    const typing = isTypingTarget(event.target);
    const mod = event.ctrlKey || event.metaKey;

    // While the design dialog is open, don't touch the project behind it.
    const designModalEl = $('#designModal');
    if (designModalEl && !designModalEl.hidden) {
      if (event.key === 'Escape') {
        event.preventDefault();
        if (designSelected >= 0) deselectDesign(); else closeDesignModal();
        return;
      }
      if (mod && (event.key === 'z' || event.key === 'Z')) {
        event.preventDefault();
        if (event.shiftKey) redoDesign(); else undoDesign();
        return;
      }
      if (mod && (event.key === 'y' || event.key === 'Y')) {
        event.preventDefault();
        redoDesign();
        return;
      }
      if (!typing && (event.key === 'Delete' || event.key === 'Backspace')) {
        if (designSelected >= 0) { event.preventDefault(); deleteDesignSelected(); }
        return;
      }
      if (!typing && event.key === ' ' && event.target && event.target.tagName !== 'BUTTON') {
        if (designSelected >= 0) { event.preventDefault(); toggleDesignSelected(); }
        return;
      }
      return;
    }

    if (mod && (event.key === 'z' || event.key === 'Z')) {
      event.preventDefault();
      if (event.shiftKey) redo(); else undo();
      return;
    }
    if (mod && (event.key === 'y' || event.key === 'Y')) {
      event.preventDefault();
      redo();
      return;
    }
    if (mod && (event.key === 's' || event.key === 'S')) {
      event.preventDefault();
      exportProjectJson();
      return;
    }
    if (mod && (event.key === 'e' || event.key === 'E')) {
      event.preventDefault();
      openExportModal();
      return;
    }
    if (mod && (event.key === 'o' || event.key === 'O')) {
      event.preventDefault();
      $('#fileInput').click();
      return;
    }
    if (event.key === 'Escape') {
      closeExportModal();
      closeTemplateModal();
      closeIconModal();
      closeNewModal();
      closeShapeModal();
      closeCustomShapeModal();
      closeSlideshowModal();
      closeDesignModal();
      return;
    }

    if (typing) return;

    if (event.code === 'Space') {
      event.preventDefault();
      togglePlayback();
      return;
    }
    if (event.key === 'Delete' || event.key === 'Backspace') {
      if (state.selectedLayerId) {
        event.preventDefault();
        deleteLayer(state.selectedLayerId);
      }
      return;
    }
    if (event.key === 'ArrowLeft') {
      event.preventDefault();
      nudgeSelected(event.shiftKey ? -10 : -1, 0);
    } else if (event.key === 'ArrowRight') {
      event.preventDefault();
      nudgeSelected(event.shiftKey ? 10 : 1, 0);
    } else if (event.key === 'ArrowUp') {
      event.preventDefault();
      nudgeSelected(0, event.shiftKey ? -10 : -1);
    } else if (event.key === 'ArrowDown') {
      event.preventDefault();
      nudgeSelected(0, event.shiftKey ? 10 : 1);
    }
  }

  /* ---------------------------------------------------------------- *
   * Project files & PNG
   * ---------------------------------------------------------------- */

  function timestamp() {
    const d = new Date();
    const pad = (n) => String(n).padStart(2, '0');
    return d.getFullYear() + pad(d.getMonth() + 1) + pad(d.getDate()) + '-' +
      pad(d.getHours()) + pad(d.getMinutes());
  }

  function triggerDownload(url, filename) {
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
  }

  function downloadBlob(blob, filename) {
    const url = URL.createObjectURL(blob);
    triggerDownload(url, filename);
    setTimeout(() => URL.revokeObjectURL(url), 40000);
  }

  function exportProjectJson() {
    const blob = new Blob([JSON.stringify(state.project, null, 2)], { type: 'application/json' });
    downloadBlob(blob, 'motiongif-project-' + timestamp() + '.json');
    toast('Project JSON saved');
  }

  function exportPng() {
    const w = state.project.project.width;
    const h = state.project.project.height;
    const canvas = document.createElement('canvas');
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext('2d');
    paintFrame(ctx, w, h, state.playhead, { background: 'project' });
    canvas.toBlob((blob) => {
      if (!blob) {
        toast('PNG export failed');
        return;
      }
      downloadBlob(blob, 'motiongif-frame-' + timestamp() + '.png');
      toast('Frame exported as PNG');
    }, 'image/png');
  }

  function openProjectFile(file) {
    if (!file) return;
    file.text().then((text) => {
      let parsed;
      try {
        parsed = JSON.parse(text);
      } catch (err) {
        toast('That file is not valid JSON');
        return;
      }
      if (!parsed || typeof parsed !== 'object') {
        toast('That JSON does not contain a project');
        return;
      }
      state.project = normalizeProject(parsed);
      state.history = [];
      state.future = [];
      state.playhead = 0;
      state.selectedLayerId = state.project.layers.length
        ? state.project.layers[state.project.layers.length - 1].id
        : null;
      state.lastBackground = state.project.project.background === 'transparent'
        ? '#ffffff'
        : state.project.project.background;
      pausePlayback();
      renderAll();
      saveSoon();
      toast('Project opened');
    }).catch(() => toast('Could not read that file'));
  }

  const NEW_PRESETS = [
    { name: 'Default', w: 800, h: 600 },
    { name: 'Square post', w: 1080, h: 1080 },
    { name: 'Story / Reel', w: 1080, h: 1920 },
    { name: 'Landscape HD', w: 1920, h: 1080 },
    { name: 'Portrait post', w: 1080, h: 1350 },
    { name: 'YouTube', w: 1280, h: 720 },
    { name: 'Logo / icon', w: 512, h: 512 },
    { name: 'Facebook cover', w: 820, h: 312 },
    { name: 'X / Twitter', w: 1600, h: 900 },
    { name: 'Banner', w: 1200, h: 628 },
    { name: 'Avatar', w: 500, h: 500 },
    { name: 'Pinterest', w: 1000, h: 1500 }
  ];

  function ratioLabel(w, h) {
    const gcd = (a, b) => (b ? gcd(b, a % b) : a);
    const g = gcd(w, h) || 1;
    const rw = Math.round(w / g);
    const rh = Math.round(h / g);
    if (rw > 40 || rh > 40) return (w / h).toFixed(2) + ':1';
    return rw + ':' + rh;
  }

  function newDims() {
    const w = clamp(Math.round(num($('#newWidth').value, 800)), 16, 4096);
    const h = clamp(Math.round(num($('#newHeight').value, 600)), 16, 4096);
    return { w, h };
  }

  function renderNewPresets() {
    const host = $('#newPresets');
    if (!host) return;
    const cur = newDims();
    host.innerHTML = NEW_PRESETS.map((p, i) =>
      '<button type="button" class="new-preset' + (p.w === cur.w && p.h === cur.h ? ' active' : '') +
      '" data-index="' + i + '"><span class="np-name">' + esc(p.name) + '</span>' +
      '<span class="np-size">' + p.w + ' \u00d7 ' + p.h + '</span></button>').join('');
  }

  function updateNewPreview() {
    const { w, h } = newDims();
    const box = $('#newPreviewBox');
    if (box) {
      const max = 74;
      const scale = Math.min(max / w, max / h);
      const rw = Math.max(5, Math.round(w * scale));
      const rh = Math.max(5, Math.round(h * scale));
      box.innerHTML = '<div class="np-rect" style="width:' + rw + 'px;height:' + rh + 'px"></div>';
    }
    const label = $('#newSizeLabel');
    if (label) {
      const mp = (w * h) / 1000000;
      label.innerHTML = '<b>' + w + ' \u00d7 ' + h + '</b> px' +
        '<span class="np-note">' + ratioLabel(w, h) + ' ratio \u00b7 ' +
        (mp >= 0.1 ? mp.toFixed(mp >= 10 ? 1 : 2) + ' MP' : 'small') + '</span>';
    }
    renderNewPresets();
  }

  function openNewModal() {
    const p = state.project.project;
    const wEl = $('#newWidth');
    const hEl = $('#newHeight');
    if (wEl) wEl.value = p.width;
    if (hEl) hEl.value = p.height;
    const content = $('#newContent');
    if (content) content.value = 'sample';
    renderNewPresets();
    updateNewPreview();
    const modal = $('#newModal');
    if (modal) modal.hidden = false;
    if (wEl) { try { wEl.focus(); wEl.select(); } catch (err) { /* ignore */ } }
  }

  function closeNewModal() {
    const modal = $('#newModal');
    if (modal) modal.hidden = true;
  }

  function createNewProject() {
    const { w, h } = newDims();
    const blank = $('#newContent') && $('#newContent').value === 'blank';
    pausePlayback();
    const base = deepClone(DEFAULT_PROJECT);
    base.project.width = w;
    base.project.height = h;
    if (blank) {
      base.layers = [];
      base.frames = [{ id: uid('frame'), duration: 100, visibleLayers: [] }];
    }
    state.project = normalizeProject(base);
    state.history = [];
    state.future = [];
    state.playhead = 0;
    state.selectedLayerId = state.project.layers.length
      ? state.project.layers[state.project.layers.length - 1].id
      : null;
    state.lastBackground = '#ffffff';
    closeNewModal();
    renderAll();
    saveSoon();
    toast('New ' + w + ' \u00d7 ' + h + ' project created');
  }

  function addLayerImageFromPicker() {
    $('#imageInput').click();
  }

  /* ---------------------------------------------------------------- *
   * Photo slideshow
   * ---------------------------------------------------------------- */

  function readImageForSlide(file) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = function () {
        const img = new Image();
        img.onload = function () {
          const maxSide = 1600;
          const scale = Math.min(1, maxSide / img.naturalWidth, maxSide / img.naturalHeight);
          const w = Math.max(1, Math.round(img.naturalWidth * scale));
          const h = Math.max(1, Math.round(img.naturalHeight * scale));
          const canvas = document.createElement('canvas');
          canvas.width = w;
          canvas.height = h;
          const ctx = canvas.getContext('2d');
          ctx.imageSmoothingQuality = 'high';
          ctx.drawImage(img, 0, 0, w, h);
          let src;
          const keepAlpha = file.type === 'image/png' || file.type === 'image/webp';
          try {
            src = keepAlpha ? canvas.toDataURL('image/png') : canvas.toDataURL('image/jpeg', 0.9);
          } catch (err) {
            src = canvas.toDataURL('image/png');
          }
          resolve({
            name: String(file.name || 'Photo').replace(/\.[^.]+$/, '') || 'Photo',
            src,
            width: w,
            height: h
          });
        };
        img.onerror = function () { reject(new Error('Could not load ' + (file.name || 'image'))); };
        img.src = reader.result;
      };
      reader.onerror = function () { reject(new Error('Could not read ' + (file.name || 'file'))); };
      reader.readAsDataURL(file);
    });
  }

  const SLIDE_TRANSITION_KINDS = ['fade', 'slide', 'zoom', 'pop', 'wipe'];
  const SLIDE_DIRS = [
    { x: 1, y: 0 }, { x: -1, y: 0 }, { x: 0, y: 1 }, { x: 0, y: -1 }
  ];

  function easeOutBack(e) {
    const c1 = 1.70158;
    const c3 = c1 + 1;
    const t = e - 1;
    return 1 + c3 * t * t * t + c1 * t * t;
  }

  function slideInDelta(kind, e, dir, W, H) {
    switch (kind) {
      case 'fade': return { opacity: clamp(e, 0, 1) };
      case 'slide': return { dx: dir.x * W * (1 - e), dy: dir.y * H * (1 - e) };
      case 'zoom': return { scale: 1.3 - 0.3 * e, opacity: clamp(e * 1.2, 0, 1) };
      case 'pop': return { scale: 0.3 + 0.7 * easeOutBack(e), opacity: clamp(e * 2, 0, 1) };
      case 'wipe': return { clip: clamp(e, 0, 1) };
      default: return {};
    }
  }

  function slideOutDelta(kind, e, dir, W, H) {
    switch (kind) {
      case 'fade': return { opacity: clamp(1 - e, 0, 1) };
      case 'slide': return { dx: -dir.x * W * e, dy: -dir.y * H * e };
      case 'zoom': return { scale: 1 - 0.25 * e, opacity: clamp(1 - e * 1.2, 0, 1) };
      case 'pop': return { scale: 1 - 0.4 * e, opacity: clamp(1 - e, 0, 1) };
      case 'wipe': return {};
      default: return {};
    }
  }

  function resolveSlideTransition(raw) {
    if (SLIDE_TRANSITION_KINDS.includes(raw)) return raw;
    if (raw === 'none') return 'none';
    return SLIDE_TRANSITION_KINDS[Math.floor(Math.random() * SLIDE_TRANSITION_KINDS.length)];
  }

  function buildSlideshowKeyframes(opts) {
    const {
      index, home, starts, delay, effTrans, kindIn, kindOut,
      dirIn, dirOut, effect, W, H, total
    } = opts;
    const start = starts[index];
    const end = start + delay;
    const inStart = start - effTrans;
    const outStart = end - effTrans;
    const hasIn = index > 0 && kindIn && kindIn !== 'none';
    const hasOut = index < starts.length - 1 && kindOut && kindOut !== 'none';
    const panSign = index % 2 === 0 ? 1 : -1;

    function kbAt(t) {
      const p = clamp((t - start) / Math.max(1, delay), 0, 1);
      if (effect === 'zoomIn') return { s: 1 + 0.12 * p, dx: 0, dy: 0 };
      if (effect === 'zoomOut') return { s: 1.12 - 0.12 * p, dx: 0, dy: 0 };
      if (effect === 'pan') return { s: 1.12, dx: (p - 0.5) * W * 0.09 * panSign, dy: 0 };
      return { s: 1, dx: 0, dy: 0 };
    }

    function at(t) {
      const kb = kbAt(t);
      let x = home.x + kb.dx;
      let y = home.y + kb.dy;
      let scale = kb.s;
      let opacity = 1;
      let clip = 1;
      if (hasIn && t <= start) {
        const e = clamp((t - inStart) / Math.max(1, effTrans), 0, 1);
        const d = slideInDelta(kindIn, e, dirIn, W, H);
        if (d.scale !== undefined) scale *= d.scale;
        if (d.opacity !== undefined) opacity *= d.opacity;
        if (d.dx !== undefined) x += d.dx;
        if (d.dy !== undefined) y += d.dy;
        if (d.clip !== undefined) clip *= d.clip;
      }
      if (hasOut && t >= outStart) {
        const e = clamp((t - outStart) / Math.max(1, effTrans), 0, 1);
        const d = slideOutDelta(kindOut, e, dirOut, W, H);
        if (d.scale !== undefined) scale *= d.scale;
        if (d.opacity !== undefined) opacity *= d.opacity;
        if (d.dx !== undefined) x += d.dx;
        if (d.dy !== undefined) y += d.dy;
        if (d.clip !== undefined) clip *= d.clip;
      }
      return {
        t: Math.round(clamp(t, 0, Math.max(1, Math.round(total)))),
        x: Math.round(x * 100) / 100,
        y: Math.round(y * 100) / 100,
        scale: Math.round(scale * 10000) / 10000,
        rotation: 0,
        opacity: Math.round(clamp(opacity, 0, 1) * 10000) / 10000,
        clip: Math.round(clamp(clip, 0, 1) * 10000) / 10000
      };
    }

    if ((!hasIn && !hasOut) && effect === 'none') return null;

    const times = [];
    if (hasIn) {
      for (let s = 0; s <= 6; s++) times.push(inStart + effTrans * (s / 6));
    } else {
      times.push(start);
    }
    const holdEnd = hasOut ? Math.max(start, outStart) : end;
    for (let s = 0; s <= 4; s++) times.push(start + (holdEnd - start) * (s / 4));
    if (hasOut) {
      for (let s = 0; s <= 6; s++) times.push(outStart + effTrans * (s / 6));
    }

    const seen = new Set();
    const keys = [];
    times.forEach((t) => {
      const k = at(t);
      if (seen.has(k.t)) return;
      seen.add(k.t);
      keys.push(k);
    });
    keys.sort((a, b) => a.t - b.t);
    return keys;
  }

  function updateSlideSummary() {
    const delay = clamp(Math.round(num($('#slideDelay') ? $('#slideDelay').value : 1000, 1000)), 100, 20000);
    const label = $('#slideDelayValue');
    if (label) label.textContent = (delay / 1000).toFixed(1) + ' sec';

    const transMs = clamp(Math.round(num($('#slideTrans') ? $('#slideTrans').value : 400, 400)), 50, 5000);
    const transLabel = $('#slideTransValue');
    if (transLabel) transLabel.textContent = (transMs / 1000).toFixed(1) + ' sec';

    const summary = $('#slideSummary');
    if (!summary) return;
    if (!slideItems.length) {
      summary.textContent = 'Canvas size follows the first photo.';
      return;
    }
    const first = slideItems[0];
    const total = (delay * slideItems.length) / 1000;
    const effTrans = Math.max(20, Math.min(transMs, Math.round(delay * 0.45)));
    let transName = 'Fade';
    const sel = $('#slideTransition');
    if (sel && sel.selectedOptions && sel.selectedOptions[0]) {
      transName = sel.selectedOptions[0].textContent.replace(/\s*\(.*\)$/, '');
    }
    summary.textContent = slideItems.length + ' photo' + (slideItems.length === 1 ? '' : 's') +
      ' \u00b7 ' + first.width + ' \u00d7 ' + first.height + ' px canvas \u00b7 ' +
      total.toFixed(1) + ' s total \u00b7 ' + transName + ' ' + (effTrans / 1000).toFixed(2) + 's';
  }

  function renderSlideThumbs() {
    const wrap = $('#slideThumbs');
    if (!wrap) return;
    const count = $('#slideCount');
    if (count) {
      count.textContent = slideItems.length
        ? slideItems.length + (slideItems.length === 1 ? ' photo' : ' photos')
        : 'No photos yet';
    }
    const clearBtn = $('#slideClear');
    if (clearBtn) clearBtn.hidden = !slideItems.length;
    if (!slideItems.length) {
      wrap.innerHTML = '<div class="slide-empty">Drop photos above or click \u201cChoose photos\u201d.</div>';
    } else {
      wrap.innerHTML = slideItems.map((item, i) =>
        '<div class="slide-thumb" data-index="' + i + '">' +
          '<img src="' + esc(item.src) + '" alt="">' +
          '<span class="slide-thumb-index">' + (i + 1) + '</span>' +
          '<span class="slide-thumb-name">' + esc(item.name) + '</span>' +
          '<span class="slide-thumb-btns">' +
            '<button type="button" data-act="left" title="Move left"' + (i === 0 ? ' disabled' : '') + '>\u2039</button>' +
            '<button type="button" data-act="right" title="Move right"' + (i === slideItems.length - 1 ? ' disabled' : '') + '>\u203a</button>' +
            '<button type="button" data-act="remove" title="Remove">\u2715</button>' +
          '</span>' +
        '</div>').join('');
    }
    updateSlideSummary();
  }

  function addSlideFiles(fileList) {
    const files = Array.prototype.slice.call(fileList || []).filter((f) => f && /^image\//i.test(f.type || ''));
    if (!files.length) {
      toast('Choose image files (PNG, JPG, WebP, GIF\u2026)');
      return;
    }
    const jobs = files.map((file) => readImageForSlide(file).catch((err) => {
      console.warn(err);
      return null;
    }));
    Promise.all(jobs).then((results) => {
      let failed = 0;
      results.forEach((item) => {
        if (item) slideItems.push(item);
        else failed++;
      });
      renderSlideThumbs();
      if (failed) toast(failed + ' photo' + (failed === 1 ? '' : 's') + ' could not be read');
    });
  }

  function moveSlide(index, delta) {
    const to = index + delta;
    if (to < 0 || to >= slideItems.length) return;
    const tmp = slideItems[index];
    slideItems[index] = slideItems[to];
    slideItems[to] = tmp;
    renderSlideThumbs();
  }

  function openSlideshowModal() {
    const modal = $('#slideshowModal');
    if (!modal) return;
    renderSlideThumbs();
    modal.hidden = false;
  }

  function closeSlideshowModal() {
    const modal = $('#slideshowModal');
    if (modal) modal.hidden = true;
  }

  function createSlideshowProject() {
    if (!slideItems.length) {
      toast('Add at least one photo first');
      return;
    }
    const delay = clamp(Math.round(num($('#slideDelay').value, 1000)), 100, 20000);
    const transRaw = $('#slideTransition') ? $('#slideTransition').value : 'fade';
    const transMs = clamp(Math.round(num($('#slideTrans') ? $('#slideTrans').value : 400, 400)), 50, 5000);
    const effectRaw = $('#slideEffect') ? $('#slideEffect').value : 'none';
    const fitContain = $('#slideFit') && $('#slideFit').value === 'contain';
    const bg = validColor($('#slideBg') && $('#slideBg').value) || '#000000';
    const first = slideItems[0];
    const W = clamp(Math.round(first.width), 16, 4096);
    const H = clamp(Math.round(first.height), 16, 4096);

    const n = slideItems.length;
    const effTrans = Math.max(20, Math.min(transMs, Math.round(delay * 0.45)));

    // Transition kind + travel direction for each boundary between photos.
    const transKinds = [];
    const transDirs = [];
    for (let i = 0; i < Math.max(0, n - 1); i++) {
      transKinds.push(resolveSlideTransition(transRaw));
      transDirs.push(SLIDE_DIRS[i % SLIDE_DIRS.length]);
    }

    // Ken Burns effect per photo (random picks one per photo).
    const effects = [];
    for (let i = 0; i < n; i++) {
      let effect = effectRaw;
      if (effect === 'random') {
        effect = ['zoomIn', 'zoomOut', 'pan', 'none'][Math.floor(Math.random() * 4)];
      }
      effects.push(effect);
    }

    // Fit every photo into the canvas.
    const homes = slideItems.map((item) => {
      const fitScale = fitContain
        ? Math.min(W / item.width, H / item.height)
        : Math.max(W / item.width, H / item.height);
      const w = clamp(Math.round(item.width * fitScale), 1, 8192);
      const h = clamp(Math.round(item.height * fitScale), 1, 8192);
      return {
        x: Math.round((W - w) / 2),
        y: Math.round((H - h) / 2),
        w,
        h
      };
    });

    const starts = [];
    let acc = 0;
    for (let i = 0; i < n; i++) {
      starts.push(acc);
      acc += delay;
    }
    const total = acc;

    const usedNames = new Set();
    const layers = [];
    const frames = [];

    for (let i = 0; i < n; i++) {
      const item = slideItems[i];
      const home = homes[i];

      const base = item.name || ('Photo ' + (i + 1));
      let name = base;
      let suffix = 2;
      while (usedNames.has(name)) { name = base + ' ' + suffix; suffix++; }
      usedNames.add(name);

      const id = uid('layer');
      const layer = {
        id,
        type: 'image',
        name,
        src: item.src,
        x: home.x,
        y: home.y,
        width: home.w,
        height: home.h,
        rotation: 0,
        scale: 1,
        opacity: 1
      };

      const keys = buildSlideshowKeyframes({
        index: i,
        home: { x: home.x, y: home.y },
        starts,
        delay,
        effTrans,
        kindIn: i > 0 ? transKinds[i - 1] : 'none',
        kindOut: i < n - 1 ? transKinds[i] : 'none',
        dirIn: i > 0 ? transDirs[i - 1] : SLIDE_DIRS[0],
        dirOut: i < n - 1 ? transDirs[i] : SLIDE_DIRS[0],
        effect: effects[i],
        W,
        H,
        total
      });
      if (keys && keys.length) layer.keyframes = keys;
      layers.push(layer);
    }

    // A frame shows its own photo plus the incoming photo during a transition.
    for (let i = 0; i < n; i++) {
      const visible = [layers[i].id];
      if (i < n - 1 && transKinds[i] && transKinds[i] !== 'none') {
        visible.push(layers[i + 1].id);
      }
      frames.push({ id: uid('frame'), duration: delay, visibleLayers: visible });
    }

    const kindLabel = transRaw === 'random' ? 'Random' : (transRaw === 'none' ? 'Hard cut' : transRaw);
    pausePlayback();
    pushHistory();
    state.project = normalizeProject(tplProject(W, H, bg, layers, frames, 24, 0));
    state.selectedLayerId = state.project.layers.length ? state.project.layers[0].id : null;
    state.playhead = 0;
    state.lastBackground = bg;
    slideItems = [];
    closeSlideshowModal();
    renderAll();
    saveSoon();
    toast('Slideshow created \u00b7 ' + layers.length + ' photos \u00b7 ' +
      (delay / 1000).toFixed(1) + 's each \u00b7 ' + (effTrans / 1000).toFixed(2) + 's ' +
      kindLabel + ' \u00b7 press Export GIF');
  }

  /* ---------------------------------------------------------------- *
   * Auto-animate a design
   * ---------------------------------------------------------------- */

  const DESIGN_HOLD = 900;

  function openDesignModal() {
    const modal = $('#designModal');
    if (!modal) return;
    designDrag = null;
    designSelected = -1;
    updateDesignLabels();
    const wrap = $('#designPreviewWrap');
    if (wrap) wrap.hidden = !designSource;
    updateDesignToolbar();
    updateDesignSummary();
    modal.hidden = false;
  }

  function closeDesignModal() {
    const modal = $('#designModal');
    if (modal) modal.hidden = true;
  }

  function addDesignFile(file) {
    if (!file || !/^image\//i.test(file.type || '')) {
      toast('Choose an image file (PNG, JPG, WebP\u2026)');
      return;
    }
    const reader = new FileReader();
    reader.onload = function () {
      const img = new Image();
      img.onload = function () {
        const maxSide = 1600;
        const scale = Math.min(1, maxSide / img.naturalWidth, maxSide / img.naturalHeight);
        const w = Math.max(1, Math.round(img.naturalWidth * scale));
        const h = Math.max(1, Math.round(img.naturalHeight * scale));
        const canvas = document.createElement('canvas');
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext('2d', { willReadFrequently: true });
        ctx.imageSmoothingQuality = 'high';
        ctx.drawImage(img, 0, 0, w, h);
        let imgData;
        try {
          imgData = ctx.getImageData(0, 0, w, h);
        } catch (err) {
          toast('Could not read the pixels of that image');
          return;
        }
        designSource = {
          name: String(file.name || 'Design').replace(/\.[^.]+$/, '') || 'Design',
          canvas: canvas,
          imgData: imgData,
          width: w,
          height: h,
          bg: [255, 255, 255],
          thr: 45,
          transparentBg: false,
          photoMode: false,
          detBg: null
        };
        designSegments = [];
        designSelected = -1;
        designDrag = null;
        designHistory = [];
        designFuture = [];
        const wrap = $('#designPreviewWrap');
        if (wrap) wrap.hidden = false;
        computeDesignSegments(true);
        // The very first detection is the starting point, not an undo step.
        designHistory = [];
        designFuture = [];
        updateDesignToolbar();
      };
      img.onerror = function () { toast('Could not load that image'); };
      img.src = reader.result;
    };
    reader.onerror = function () { toast('Could not read that file'); };
    reader.readAsDataURL(file);
  }

  // Most common quantized colour along the image border, plus whether the border
  // is mostly transparent.
  function detectBackground(det, w, h) {
    const counts = new Map();
    let transparent = 0;
    let total = 0;
    const step = Math.max(1, Math.round((w + h) / 500));
    const add = (x, y) => {
      const p = (y * w + x) * 4;
      total++;
      if (det[p + 3] < 32) { transparent++; return; }
      const key = ((det[p] >> 4) << 8) | ((det[p + 1] >> 4) << 4) | (det[p + 2] >> 4);
      const e = counts.get(key) || { n: 0, r: 0, g: 0, b: 0 };
      e.n++; e.r += det[p]; e.g += det[p + 1]; e.b += det[p + 2];
      counts.set(key, e);
    };
    for (let x = 0; x < w; x += step) { add(x, 0); add(x, h - 1); }
    for (let y = 0; y < h; y += step) { add(0, y); add(w - 1, y); }
    let best = null;
    let bn = -1;
    counts.forEach((e) => { if (e.n > bn) { bn = e.n; best = e; } });
    const isTransparent = !best || transparent >= total * 0.35;
    const bg = best ? [Math.round(best.r / best.n), Math.round(best.g / best.n), Math.round(best.b / best.n)] : [255, 255, 255];
    return { bg: bg, transparent: isTransparent };
  }

  // Merge bounding boxes whose gap is within `gap` on both axes (used for the
  // "merge pieces closer than" control).
  function mergeBoxes(boxes, gap) {
    const list = boxes.slice();
    let changed = true;
    while (changed) {
      changed = false;
      for (let i = 0; i < list.length && !changed; i++) {
        for (let j = i + 1; j < list.length; j++) {
          const a = list[i];
          const b = list[j];
          if (a.minX - gap <= b.maxX && b.minX - gap <= a.maxX &&
              a.minY - gap <= b.maxY && b.minY - gap <= a.maxY) {
            a.minX = Math.min(a.minX, b.minX);
            a.maxX = Math.max(a.maxX, b.maxX);
            a.minY = Math.min(a.minY, b.minY);
            a.maxY = Math.max(a.maxY, b.maxY);
            a.count += b.count;
            list.splice(j, 1);
            changed = true;
            break;
          }
        }
      }
    }
    return list;
  }

  // Connected foreground regions in a pixel buffer. Shared by automatic
  // detection and by "split into letters".
  function findComponents(det, dw, dh, bg, thr, transparentBg) {
    const thr2 = thr * thr;
    const mask = new Uint8Array(dw * dh);
    let fgCount = 0;
    for (let i = 0, p = 0; i < dw * dh; i++, p += 4) {
      const a = det[p + 3];
      let isFg;
      if (a < 128) isFg = false;
      else if (transparentBg) isFg = true;
      else {
        const dr = det[p] - bg[0];
        const dg = det[p + 1] - bg[1];
        const db = det[p + 2] - bg[2];
        isFg = (dr * dr + dg * dg + db * db) > thr2;
      }
      mask[i] = isFg ? 1 : 0;
      if (isFg) fgCount++;
    }

    const labels = new Int32Array(dw * dh).fill(-1);
    const stack = new Int32Array(dw * dh);
    const comps = [];
    for (let i = 0; i < dw * dh; i++) {
      if (!mask[i] || labels[i] >= 0) continue;
      let sp = 0;
      stack[sp++] = i;
      labels[i] = comps.length;
      let minX = i % dw;
      let maxX = minX;
      let minY = (i / dw) | 0;
      let maxY = minY;
      let count = 0;
      while (sp > 0) {
        const q = stack[--sp];
        const qx = q % dw;
        const qy = (q / dw) | 0;
        count++;
        if (qx < minX) minX = qx;
        if (qx > maxX) maxX = qx;
        if (qy < minY) minY = qy;
        if (qy > maxY) maxY = qy;
        for (let dy = -1; dy <= 1; dy++) {
          for (let dx = -1; dx <= 1; dx++) {
            if (!dx && !dy) continue;
            const nx = qx + dx;
            const ny = qy + dy;
            if (nx < 0 || ny < 0 || nx >= dw || ny >= dh) continue;
            const ni = ny * dw + nx;
            if (mask[ni] && labels[ni] < 0) {
              labels[ni] = comps.length;
              stack[sp++] = ni;
            }
          }
        }
      }
      comps.push({ minX: minX, maxX: maxX, minY: minY, maxY: maxY, count: count });
    }
    return { comps: comps, fgCount: fgCount };
  }

  // Split the image into connected foreground regions. Detection runs on a
  // downsampled copy for speed; boxes are returned in full-resolution pixels.
  function segmentImage(src, opts) {
    const W = src.width;
    const H = src.height;
    const detMax = 520;
    const dscale = Math.min(1, detMax / Math.max(W, H));
    const dw = Math.max(8, Math.round(W * dscale));
    const dh = Math.max(8, Math.round(H * dscale));
    const detCanvas = document.createElement('canvas');
    detCanvas.width = dw;
    detCanvas.height = dh;
    const dctx = detCanvas.getContext('2d', { willReadFrequently: true });
    dctx.imageSmoothingQuality = 'high';
    dctx.drawImage(src.canvas, 0, 0, dw, dh);
    const det = dctx.getImageData(0, 0, dw, dh).data;

    let bg = [255, 255, 255];
    let transparentBg = false;
    if (opts.bgMode === 'white') {
      bg = [255, 255, 255];
    } else if (opts.bgMode === 'transparent') {
      transparentBg = true;
    } else {
      const found = detectBackground(det, dw, dh);
      bg = found.bg;
      transparentBg = found.transparent;
    }

    const thr = clamp(num(opts.tol, 18), 1, 100) / 100 * 255 * 1.35;
    const found = findComponents(det, dw, dh, bg, thr, transparentBg);
    src.detBg = { bg: bg, transparent: transparentBg };

    // Basically no separable background (e.g. a photo): keep it as one piece.
    if (found.fgCount / (dw * dh) > 0.9) {
      return {
        segments: [{ x: 0, y: 0, w: W, h: H, whole: true }],
        bg: bg, transparentBg: transparentBg, thr: thr, photoMode: true, capped: false
      };
    }

    const minAreaDet = Math.max(2, opts.minPx * opts.minPx * dscale * dscale);
    let kept = found.comps.filter((c) => c.count >= minAreaDet && (c.maxX - c.minX) >= 1 && (c.maxY - c.minY) >= 1);

    if (opts.merge > 0) {
      kept = mergeBoxes(kept, opts.merge * dscale);
    }

    // Reading order: top-to-bottom rows, then left-to-right.
    const bandH = Math.max(1, dh / 6);
    kept.sort((a, b) => {
      const ba = Math.round(((a.minY + a.maxY) / 2) / bandH);
      const bb = Math.round(((b.minY + b.maxY) / 2) / bandH);
      if (ba !== bb) return ba - bb;
      return a.minX - b.minX;
    });

    let capped = false;
    const MAX_PIECES = 80;
    if (kept.length > MAX_PIECES) {
      kept.sort((a, b) => b.count - a.count);
      kept = kept.slice(0, MAX_PIECES);
      capped = true;
    }

    const scale = W / dw;
    const pad = 2;
    const segments = kept.map((c) => {
      const x0 = Math.max(0, Math.floor(c.minX * scale) - pad);
      const y0 = Math.max(0, Math.floor(c.minY * scale) - pad);
      const x1 = Math.min(W, Math.ceil((c.maxX + 1) * scale) + pad);
      const y1 = Math.min(H, Math.ceil((c.maxY + 1) * scale) + pad);
      return { x: x0, y: y0, w: Math.max(1, x1 - x0), h: Math.max(1, y1 - y0) };
    });

    return {
      segments: segments, bg: bg, transparentBg: transparentBg,
      thr: thr, photoMode: false, capped: capped
    };
  }

  function designParams() {
    return {
      tol: clamp(Math.round(num($('#designTol') && $('#designTol').value, 18)), 1, 100),
      minPx: clamp(Math.round(num($('#designMin') && $('#designMin').value, 8)), 1, 400),
      merge: clamp(Math.round(num($('#designMerge') && $('#designMerge').value, 0)), 0, 100),
      bgMode: $('#designBg') ? $('#designBg').value : 'auto'
    };
  }

  function updateDesignSourceParams(p) {
    if (!designSource) return;
    p = p || designParams();
    designSource.minPx = p.minPx;
    designSource.thr = p.tol / 100 * 255 * 1.35;
    if (p.bgMode === 'white') {
      designSource.bg = [255, 255, 255];
      designSource.transparentBg = false;
    } else if (p.bgMode === 'transparent') {
      designSource.transparentBg = true;
    } else if (designSource.detBg) {
      designSource.bg = designSource.detBg.bg;
      designSource.transparentBg = designSource.detBg.transparent;
    }
  }

  // Design-dialog history. It only tracks structural changes (draw, delete,
  // split, clear, auto-detect) so Undo never "wastes" a step on selection.
  function designSnapshot() {
    return {
      segments: designSegments.map((s) => Object.assign({}, s)),
      selected: designSelected
    };
  }

  function pushDesignHistory(auto) {
    if (!designSource) return;
    const snap = designSnapshot();
    const last = designHistory[designHistory.length - 1];
    if (last && JSON.stringify(last.segments) === JSON.stringify(snap.segments)) {
      designFuture = [];
      updateDesignToolbar();
      return;
    }
    // Consecutive slider-driven detections collapse into one undo step that
    // returns to the boxes from before the slider was touched.
    if (auto && last && last.auto) {
      designFuture = [];
      updateDesignToolbar();
      return;
    }
    designHistory.push({ segments: snap.segments, selected: snap.selected, auto: !!auto });
    if (designHistory.length > DESIGN_HISTORY_MAX) designHistory.shift();
    designFuture = [];
    updateDesignToolbar();
  }

  function restoreDesignSnapshot(snap) {
    designSegments = snap.segments.map((s) => Object.assign({}, s));
    designSelected = snap.selected;
    renderDesignPreview();
    updateDesignToolbar();
    updateDesignSummary();
  }

  function undoDesign() {
    if (!designHistory.length) return;
    designFuture.push(designSnapshot());
    restoreDesignSnapshot(designHistory.pop());
  }

  function redoDesign() {
    if (!designFuture.length) return;
    designHistory.push(designSnapshot());
    if (designHistory.length > DESIGN_HISTORY_MAX) designHistory.shift();
    restoreDesignSnapshot(designFuture.pop());
  }

  function deselectDesign() {
    if (designSelected < 0) return;
    designSelected = -1;
    renderDesignPreview();
    updateDesignToolbar();
  }

  function activeDesignSegments() {
    return designSegments.filter((s) => s.enabled !== false);
  }

  // forceAuto = true re-detects everything (Auto detect button). Otherwise the
  // sliders only re-detect while every piece is automatic and included, so
  // hand-drawn boxes and excluded pieces are never thrown away.
  function computeDesignSegments(forceAuto) {
    if (!designSource) return;
    const p = designParams();
    updateDesignSourceParams(p);
    const hasCustom = designSegments.some((s) => s.manual || s.enabled === false);
    if (forceAuto || !hasCustom) {
      const res = segmentImage(designSource, { tol: p.tol, minPx: p.minPx, merge: p.merge, bgMode: p.bgMode });
      pushDesignHistory(!!forceAuto);
      designSegments = res.segments.map((s) => Object.assign({ auto: true, enabled: true }, s));
      designSource.bg = res.bg;
      designSource.thr = res.thr;
      designSource.transparentBg = res.transparentBg;
      designSource.photoMode = res.photoMode;
      designSource.capped = res.capped;
    }
    designSelected = -1;
    renderDesignPreview();
    updateDesignToolbar();
    updateDesignSummary();
  }

  function scheduleDesignCompute() {
    clearTimeout(designTimer);
    designTimer = setTimeout(() => computeDesignSegments(false), 90);
  }

  function updateDesignToolbar() {
    const has = designSelected >= 0 && designSelected < designSegments.length;
    const split = $('#designSplit');
    if (split) split.disabled = !has || !designSource;
    const del = $('#designDelete');
    if (del) del.disabled = !has;
    const all = $('#designClearAll');
    if (all) all.disabled = !designSegments.length || !designSource;
    const undo = $('#designUndo');
    if (undo) undo.disabled = !designHistory.length;
    const redo = $('#designRedo');
    if (redo) redo.disabled = !designFuture.length;
    const deselect = $('#designDeselect');
    if (deselect) deselect.disabled = !has;
    const toggle = $('#designToggle');
    if (toggle) {
      toggle.disabled = !has;
      const excluded = has && designSegments[designSelected].enabled === false;
      toggle.textContent = excluded ? 'Include piece' : 'Exclude piece';
    }
    const includeAll = $('#designIncludeAll');
    if (includeAll) includeAll.disabled = !designSegments.some((s) => s.enabled === false);
    const hint = $('#designHint');
    if (hint) {
      hint.textContent = !designSegments.length
        ? 'Drag on the image to draw a piece'
        : has
          ? 'Space, double-click or Ctrl+click toggles this piece \u00b7 Ctrl+Z undo'
          : 'Drag to add \u00b7 click a box \u00b7 double-click or Ctrl+click to include/exclude';
    }
  }

  function toggleDesignSelected() {
    if (designSelected < 0 || designSelected >= designSegments.length) return;
    pushDesignHistory(false);
    const seg = designSegments[designSelected];
    seg.enabled = seg.enabled === false;
    renderDesignPreview();
    updateDesignToolbar();
    updateDesignSummary();
  }

  function includeAllDesign() {
    if (!designSegments.some((s) => s.enabled === false)) return;
    pushDesignHistory(false);
    designSegments.forEach((s) => { s.enabled = true; });
    renderDesignPreview();
    updateDesignToolbar();
    updateDesignSummary();
  }

  function deleteDesignSelected() {
    if (designSelected < 0 || designSelected >= designSegments.length) return;
    pushDesignHistory(false);
    designSegments.splice(designSelected, 1);
    designSelected = -1;
    renderDesignPreview();
    updateDesignToolbar();
    updateDesignSummary();
  }

  function splitDesignSelected() {
    if (!designSource || designSelected < 0 || designSelected >= designSegments.length) return;
    const seg = designSegments[designSelected];
    const pieces = splitBoxIntoPieces(seg);
    if (!pieces || pieces.length < 2) {
      toast('Could not split that piece \u2014 draw a box around the whole word first');
      return;
    }
    pushDesignHistory(false);
    designSegments.splice(designSelected, 1, ...pieces);
    designSelected = -1;
    renderDesignPreview();
    updateDesignToolbar();
    updateDesignSummary();
    toast('Split into ' + pieces.length + ' pieces');
  }

  // Break one box into its connected parts (letters / shapes). Runs on a
  // downscaled crop so it stays fast.
  function splitBoxIntoPieces(seg) {
    const src = designSource;
    if (!src) return null;
    const maxSide = 360;
    const s = Math.min(1, maxSide / Math.max(seg.w, seg.h));
    const dw = Math.max(4, Math.round(seg.w * s));
    const dh = Math.max(4, Math.round(seg.h * s));
    const crop = document.createElement('canvas');
    crop.width = dw;
    crop.height = dh;
    const cctx = crop.getContext('2d', { willReadFrequently: true });
    cctx.imageSmoothingQuality = 'high';
    cctx.drawImage(src.canvas, seg.x, seg.y, seg.w, seg.h, 0, 0, dw, dh);
    const det = cctx.getImageData(0, 0, dw, dh).data;
    const found = detectBackground(det, dw, dh);
    const transparentBg = src.transparentBg || found.transparent;
    const result = findComponents(det, dw, dh, found.bg, src.thr || 45, transparentBg);
    const minPx = src.minPx || 8;
    const minAreaDet = Math.max(1, minPx * minPx * (dw / seg.w) * (dh / seg.h));
    const comps = result.comps.filter((c) => c.count >= minAreaDet && (c.maxX - c.minX) >= 1 && (c.maxY - c.minY) >= 1);
    if (comps.length < 2) return null;
    const bandH = Math.max(1, dh / 6);
    comps.sort((a, b) => {
      const ba = Math.round(((a.minY + a.maxY) / 2) / bandH);
      const bb = Math.round(((b.minY + b.maxY) / 2) / bandH);
      if (ba !== bb) return ba - bb;
      return a.minX - b.minX;
    });
    const sx = seg.w / dw;
    const sy = seg.h / dh;
    const pad = 1;
    return comps.map((c) => {
      const x0 = Math.max(seg.x, seg.x + Math.floor(c.minX * sx) - pad);
      const y0 = Math.max(seg.y, seg.y + Math.floor(c.minY * sy) - pad);
      const x1 = Math.min(seg.x + seg.w, seg.x + Math.ceil((c.maxX + 1) * sx) + pad);
      const y1 = Math.min(seg.y + seg.h, seg.y + Math.ceil((c.maxY + 1) * sy) + pad);
      return { x: x0, y: y0, w: Math.max(1, x1 - x0), h: Math.max(1, y1 - y0), manual: true, enabled: true };
    });
  }

  function designHitTest(px, py) {
    let best = -1;
    let bestArea = Infinity;
    let bestManual = false;
    designSegments.forEach((s, i) => {
      if (px >= s.x && px <= s.x + s.w && py >= s.y && py <= s.y + s.h) {
        const manual = !!s.manual;
        const area = s.w * s.h;
        // A hand-drawn box wins over automatic pieces, then the smallest box.
        if ((manual && !bestManual) || (manual === bestManual && area < bestArea)) {
          best = i;
          bestArea = area;
          bestManual = manual;
        }
      }
    });
    return best;
  }

  function previewToImage(clientX, clientY) {
    const cvs = $('#designPreview');
    if (!cvs || !designSource) return { x: 0, y: 0 };
    const rect = cvs.getBoundingClientRect();
    const cx = (clientX - rect.left) * (cvs.width / Math.max(1, rect.width));
    const cy = (clientY - rect.top) * (cvs.height / Math.max(1, rect.height));
    const s = designPreviewScale || 1;
    return {
      x: clamp(cx / s, 0, designSource.width),
      y: clamp(cy / s, 0, designSource.height)
    };
  }

  function bindDesignPreviewInteraction() {
    const cvs = $('#designPreview');
    if (!cvs) return;
    let lastClick = { t: 0, x: 0, y: 0 };
    const endDrag = (e) => {
      if (!designDrag) return;
      const d = designDrag;
      designDrag = null;
      const x = Math.min(d.x0, d.x1);
      const y = Math.min(d.y0, d.y1);
      const w = Math.abs(d.x1 - d.x0);
      const h = Math.abs(d.y1 - d.y0);
      if (d.moved && w >= 4 && h >= 4) {
        pushDesignHistory(false);
        designSegments.push({ x: Math.round(x), y: Math.round(y), w: Math.round(w), h: Math.round(h), manual: true, enabled: true });
        designSelected = designSegments.length - 1;
      } else {
        const p = previewToImage(e.clientX, e.clientY);
        const idx = designHitTest(p.x, p.y);
        const now = Date.now();
        const isDouble = idx >= 0 && now - lastClick.t < 400 &&
          Math.abs(p.x - lastClick.x) < 14 && Math.abs(p.y - lastClick.y) < 14;
        lastClick = { t: now, x: p.x, y: p.y };
        if (idx >= 0 && (e.ctrlKey || e.altKey || e.metaKey)) {
          designSelected = idx;
          toggleDesignSelected();
          return;
        }
        if (idx >= 0 && isDouble) {
          designSelected = idx;
          toggleDesignSelected();
          // Start a fresh click sequence so a quick second double-click does
          // not immediately undo the first one.
          lastClick = { t: 0, x: 0, y: 0 };
          return;
        }
        designSelected = idx;
      }
      renderDesignPreview();
      updateDesignToolbar();
      updateDesignSummary();
    };
    cvs.addEventListener('pointerdown', (e) => {
      if (!designSource) return;
      e.preventDefault();
      const p = previewToImage(e.clientX, e.clientY);
      designDrag = { x0: p.x, y0: p.y, x1: p.x, y1: p.y, moved: false };
      try { cvs.setPointerCapture(e.pointerId); } catch (err) { /* ignore */ }
    });
    cvs.addEventListener('pointermove', (e) => {
      if (!designDrag) return;
      const p = previewToImage(e.clientX, e.clientY);
      designDrag.x1 = p.x;
      designDrag.y1 = p.y;
      if (Math.abs(p.x - designDrag.x0) > 2 || Math.abs(p.y - designDrag.y0) > 2) designDrag.moved = true;
      renderDesignPreview();
    });
    cvs.addEventListener('pointerup', endDrag);
    cvs.addEventListener('pointercancel', () => { designDrag = null; renderDesignPreview(); });
  }

  function renderDesignPreview() {
    const wrap = $('#designPreviewWrap');
    const cvs = $('#designPreview');
    if (!wrap || !cvs || !designSource) return;
    const maxW = 560;
    const maxH = 240;
    const s = Math.min(maxW / designSource.width, maxH / designSource.height, 1);
    designPreviewScale = s;
    const pw = Math.max(2, Math.round(designSource.width * s));
    const ph = Math.max(2, Math.round(designSource.height * s));
    cvs.width = pw;
    cvs.height = ph;
    const ctx = cvs.getContext('2d');
    ctx.clearRect(0, 0, pw, ph);
    ctx.drawImage(designSource.canvas, 0, 0, pw, ph);
    designSegments.forEach((sg, i) => {
      const selected = i === designSelected;
      const enabled = sg.enabled !== false;
      const x = sg.x * s;
      const y = sg.y * s;
      const w = Math.max(1, sg.w * s);
      const h = Math.max(1, sg.h * s);
      if (!enabled) {
        ctx.fillStyle = 'rgba(8,12,18,.55)';
        ctx.fillRect(x, y, w, h);
      }
      if (selected) {
        ctx.fillStyle = enabled ? 'rgba(47,123,255,.22)' : 'rgba(47,123,255,.32)';
        ctx.fillRect(x, y, w, h);
      }
      ctx.save();
      if (!enabled) ctx.setLineDash([4, 3]);
      ctx.strokeStyle = selected
        ? '#ffffff'
        : enabled ? 'hsl(' + ((i * 47) % 360) + ', 88%, 62%)' : 'rgba(255,255,255,.55)';
      ctx.lineWidth = selected ? 2.5 : 1.5;
      ctx.strokeRect(x + 0.5, y + 0.5, Math.max(1, w - 1), Math.max(1, h - 1));
      if (!enabled) {
        // A small cross marks pieces that will be left out of the project.
        const pad = Math.min(10, w / 4, h / 4);
        if (pad > 3) {
          ctx.setLineDash([]);
          ctx.strokeStyle = 'rgba(255,255,255,.8)';
          ctx.lineWidth = 1.5;
          ctx.beginPath();
          ctx.moveTo(x + pad, y + pad);
          ctx.lineTo(x + w - pad, y + h - pad);
          ctx.moveTo(x + w - pad, y + pad);
          ctx.lineTo(x + pad, y + h - pad);
          ctx.stroke();
        }
      }
      ctx.restore();
    });
    if (designDrag) {
      const x = Math.min(designDrag.x0, designDrag.x1) * s;
      const y = Math.min(designDrag.y0, designDrag.y1) * s;
      const w = Math.abs(designDrag.x1 - designDrag.x0) * s;
      const h = Math.abs(designDrag.y1 - designDrag.y0) * s;
      ctx.save();
      ctx.setLineDash([4, 3]);
      ctx.strokeStyle = '#2f7bff';
      ctx.lineWidth = 1.5;
      ctx.strokeRect(x + 0.5, y + 0.5, Math.max(1, w), Math.max(1, h));
      ctx.restore();
    }
    const count = $('#designCount');
    if (count) {
      const total = designSegments.length;
      const on = designSegments.filter((sg) => sg.enabled !== false).length;
      count.textContent = (on === total ? total : on + ' of ' + total) +
        (total === 1 ? ' piece' : ' pieces');
    }
  }

  function updateDesignLabels() {
    const set = (id, text) => { const el = $('#' + id); if (el) el.textContent = text; };
    const stagger = clamp(Math.round(num($('#designStagger') && $('#designStagger').value, 160)), 0, 5000);
    const dur = clamp(Math.round(num($('#designDur') && $('#designDur').value, 450)), 80, 5000);
    const tol = clamp(Math.round(num($('#designTol') && $('#designTol').value, 18)), 1, 100);
    const minPx = clamp(Math.round(num($('#designMin') && $('#designMin').value, 8)), 1, 400);
    const merge = clamp(Math.round(num($('#designMerge') && $('#designMerge').value, 0)), 0, 100);
    set('designStaggerValue', stagger + ' ms');
    set('designDurValue', (dur / 1000).toFixed(2) + ' s');
    set('designTolValue', tol + '%');
    set('designMinValue', minPx + ' px');
    set('designMergeValue', merge + ' px');
  }

  function updateDesignSummary() {
    const summary = $('#designSummary');
    const createBtn = $('#createDesign');
    const enabled = activeDesignSegments();
    if (createBtn) createBtn.disabled = !designSource || !enabled.length;
    if (!summary) return;
    if (!designSource) {
      summary.textContent = 'Load an image to see how many pieces are detected.';
      return;
    }
    if (!designSegments.length) {
      summary.textContent = 'No pieces yet — drag on the image to draw boxes, or click Auto detect.';
      return;
    }
    if (!enabled.length) {
      summary.textContent = 'All pieces are excluded — click a box and press Include piece, or Include all.';
      return;
    }
    const stagger = clamp(Math.round(num($('#designStagger') && $('#designStagger').value, 160)), 0, 5000);
    const dur = clamp(Math.round(num($('#designDur') && $('#designDur').value, 450)), 80, 5000);
    const total = (enabled.length - 1) * stagger + dur + DESIGN_HOLD;
    const excluded = designSegments.length - enabled.length;
    let text = enabled.length + (enabled.length === 1 ? ' piece' : ' pieces');
    if (excluded) text += ' of ' + designSegments.length + ' (' + excluded + ' excluded)';
    text += ' \u00b7 ' + designSource.width + ' \u00d7 ' + designSource.height + ' px \u00b7 ' +
      (total / 1000).toFixed(1) + ' s timeline';
    if (designSource.photoMode) text += ' \u00b7 no plain background found, kept as one piece';
    else if (designSource.capped) text += ' \u00b7 showing the 80 biggest pieces';
    summary.textContent = text;
  }

  function chooseDesignPreset(style, i) {
    if (style === 'pop') return 'pop';
    if (style === 'fade') return 'fadeIn';
    if (style === 'zoom') return 'grow';
    if (style === 'slide') return ['slideLeft', 'slideRight', 'slideTop', 'slideBottom'][i % 4];
    if (style === 'float') return i % 2 ? 'pop' : 'fadeUp';
    if (style === 'random') {
      const pool = ['pop', 'fadeIn', 'grow', 'slideLeft', 'slideRight', 'slideTop', 'slideBottom', 'zoomInFar', 'spin', 'fadeUp'];
      return pool[Math.floor(Math.random() * pool.length)];
    }
    return ['pop', 'fadeUp', 'grow', 'slideLeft', 'fadeIn', 'slideRight'][i % 6];
  }

  function designFloatKeys(layer, from, to) {
    if (to - from < 80) return [];
    const amp = Math.max(3, Math.round(num(layer.height, 60) * 0.035));
    const x = num(layer.x, 0);
    const y = num(layer.y, 0);
    const rotation = num(layer.rotation, 0);
    const scale = num(layer.scale, 1);
    const keys = [];
    const steps = 6;
    for (let s = 1; s <= steps; s++) {
      const t = Math.round(from + (to - from) * (s / steps));
      const wave = Math.sin((s / steps) * Math.PI * 2);
      keys.push({ t: t, x: x, y: y + Math.round(wave * amp), scale: scale, rotation: rotation, opacity: 1 });
    }
    return keys;
  }

  function extractSegment(src, seg) {
    if (seg.whole) return src.canvas.toDataURL('image/png');
    const W = src.width;
    const full = src.imgData.data;
    const cw = seg.w;
    const ch = seg.h;
    const cvs = document.createElement('canvas');
    cvs.width = cw;
    cvs.height = ch;
    const ctx = cvs.getContext('2d');
    const out = ctx.createImageData(cw, ch);
    const od = out.data;
    const thr2 = src.thr * src.thr;
    const soft = src.thr * 1.9;
    const soft2 = soft * soft;
    const bg = src.bg;
    const stripBg = !src.transparentBg && !src.photoMode;
    for (let y = 0; y < ch; y++) {
      const sy = seg.y + y;
      for (let x = 0; x < cw; x++) {
        const sx = seg.x + x;
        const sp = (sy * W + sx) * 4;
        const op = (y * cw + x) * 4;
        const r = full[sp];
        const g = full[sp + 1];
        const b = full[sp + 2];
        const a = full[sp + 3];
        let alpha = a;
        if (a < 8) {
          alpha = 0;
        } else if (stripBg) {
          const dr = r - bg[0];
          const dg = g - bg[1];
          const db = b - bg[2];
          const d2 = dr * dr + dg * dg + db * db;
          if (d2 <= thr2) alpha = 0;
          else if (d2 < soft2) alpha = Math.round(a * (d2 - thr2) / (soft2 - thr2));
        }
        od[op] = r;
        od[op + 1] = g;
        od[op + 2] = b;
        od[op + 3] = alpha;
      }
    }
    ctx.putImageData(out, 0, 0);
    return cvs.toDataURL('image/png');
  }

  function createDesignProject() {
    const active = activeDesignSegments();
    if (!designSource || !active.length) {
      toast(designSegments.length ? 'Every piece is excluded \u2014 include at least one' : 'Load a design image first');
      return;
    }
    const anim = $('#designAnim') ? $('#designAnim').value : 'auto';
    const stagger = clamp(Math.round(num($('#designStagger') && $('#designStagger').value, 160)), 0, 5000);
    const dur = clamp(Math.round(num($('#designDur') && $('#designDur').value, 450)), 80, 5000);
    const n = active.length;
    const W = designSource.width;
    const H = designSource.height;

    const bgMode = $('#designBg') ? $('#designBg').value : 'auto';
    let projectBg;
    if (designSource.transparentBg || bgMode === 'transparent') projectBg = 'transparent';
    else if (bgMode === 'white') projectBg = '#FFFFFF';
    else projectBg = rgbToHex(designSource.bg[0], designSource.bg[1], designSource.bg[2]);

    const D = Math.max(200, (n - 1) * stagger + dur + DESIGN_HOLD);

    const layers = [];
    const usedNames = new Set();
    for (let i = 0; i < n; i++) {
      const seg = active[i];
      let name = 'Piece ' + (i + 1);
      let suffix = 2;
      while (usedNames.has(name)) { name = 'Piece ' + (i + 1) + ' ' + suffix; suffix++; }
      usedNames.add(name);

      const layer = {
        id: uid('layer'),
        type: 'image',
        name: name,
        src: extractSegment(designSource, seg),
        x: seg.x,
        y: seg.y,
        width: seg.w,
        height: seg.h,
        rotation: 0,
        scale: 1,
        opacity: 1
      };

      if (anim !== 'none') {
        const preset = chooseDesignPreset(anim, i);
        const start = i * stagger;
        const end = start + dur;
        let keys = buildPresetKeyframes(layer, preset, D, W, H, { start: start, end: end });
        if (keys && keys.length) {
          keys[0].opacity = 0;
          if (keys[0].t > 0) keys.unshift(Object.assign({}, keys[0], { t: 0, opacity: 0 }));
          if (anim === 'float') keys = keys.concat(designFloatKeys(layer, end, D));
          layer.keyframes = keys;
          layer.animPreset = preset;
        }
      }
      layers.push(layer);
    }

    const frame = { id: uid('frame'), duration: D, visibleLayers: layers.map((l) => l.id) };

    pausePlayback();
    pushHistory();
    state.project = normalizeProject(tplProject(W, H, projectBg, layers, [frame], 24, 0));
    state.selectedLayerId = state.project.layers.length ? state.project.layers[0].id : null;
    state.playhead = 0;
    state.lastBackground = projectBg === 'transparent' ? '#ffffff' : projectBg;
    designSource = null;
    designSegments = [];
    designSelected = -1;
    designDrag = null;
    designHistory = [];
    designFuture = [];
    closeDesignModal();
    renderAll();
    saveSoon();
    toast('Auto-animate \u00b7 ' + layers.length + (layers.length === 1 ? ' piece' : ' pieces') + ' \u00b7 press Export GIF');
  }

  /* ---------------------------------------------------------------- *
   * GIF export
   * ---------------------------------------------------------------- */

  function gifWorkerSource() {
    const raw = window.GIF_WORKER_SOURCE;
    if (typeof raw === 'string') return raw;
    if (raw && typeof raw.value === 'string') return raw.value;
    if (raw && typeof raw.source === 'string') return raw.source;
    return null;
  }

  function getWorkerScript() {
    const src = gifWorkerSource();
    if (src && src.length) {
      if (!workerUrl) {
        workerUrl = URL.createObjectURL(new Blob([src], { type: 'text/javascript' }));
      }
      return workerUrl;
    }
    return 'vendor/gif.worker.js';
  }

  // Runs the GIF worker code on the main thread. Browsers block Web Workers on
  // file:// pages, so this keeps GIF export working when the app is opened by
  // double-clicking index.html (no local server).
  function createInlineWorker(source) {
    const worker = { onmessage: null, onerror: null, _dead: false };
    const scope = { onmessage: null };
    scope.self = scope;
    const deliver = (data) => {
      if (worker._dead || typeof worker.onmessage !== 'function') return;
      try {
        worker.onmessage({ data: data });
      } catch (err) {
        if (typeof worker.onerror === 'function') worker.onerror(err);
      }
    };
    scope.postMessage = (data) => { setTimeout(() => deliver(data), 0); };
    scope.importScripts = () => {};
    scope.close = () => { worker._dead = true; };
    try {
      const factory = new Function('self', 'postMessage', 'importScripts', 'close',
        source + '\n;return self;');
      factory(scope, scope.postMessage, scope.importScripts, scope.close);
    } catch (err) {
      throw new Error('Could not prepare the offline GIF encoder: ' + err.message);
    }
    worker.postMessage = (msg) => {
      if (worker._dead) return;
      setTimeout(() => {
        if (worker._dead) return;
        const handler = scope.onmessage;
        if (typeof handler !== 'function') return;
        try {
          handler({ data: msg });
        } catch (err) {
          if (typeof worker.onerror === 'function') worker.onerror(err);
        }
      }, 0);
    };
    worker.terminate = () => { worker._dead = true; };
    return worker;
  }

  function workerAvailable(url) {
    if (typeof Worker === 'undefined' || !url) return false;
    try {
      const probe = new Worker(url);
      probe.terminate();
      return true;
    } catch (err) {
      return false;
    }
  }

  function populateExportControls() {
    const p = state.project.project;
    const fpsSel = $('#expFps');
    if (fpsSel) {
      const choices = [8, 10, 12, 15, 20, 24, 25, 30];
      if (!choices.includes(p.fps)) choices.push(p.fps);
      choices.sort((a, b) => a - b);
      fpsSel.innerHTML = choices.map((f) => '<option value="' + f + '">' + f + ' fps</option>').join('');
      fpsSel.value = String(p.fps);
    }
    const scaleSel = $('#expScale');
    if (scaleSel) scaleSel.value = '1';
    const qualitySel = $('#expQuality');
    if (qualitySel) qualitySel.value = '10';

    const transparent = p.background === 'transparent';
    const transparentBox = $('#expTransparent');
    if (transparentBox) transparentBox.checked = transparent;
    const matte = transparent ? '#ffffff' : (validColor(p.background) || '#ffffff');
    const matteInput = $('#expMatte');
    if (matteInput) matteInput.value = matte;
    const code = $('#expMatteCode');
    if (code) code.textContent = matte.toLowerCase();

    updateExportSummary();
  }

  function updateExportSummary() {
    const fps = clamp(Math.round(num($('#expFps') ? $('#expFps').value : 24, 24)), 1, 50);
    const scale = clamp(num($('#expScale') ? $('#expScale').value : 1, 1), 0.1, 4);
    const total = totalDuration();
    const rawCount = Math.max(1, Math.round(total / (1000 / fps)));
    const count = Math.min(600, rawCount);
    const w = Math.max(2, Math.round(state.project.project.width * scale));
    const h = Math.max(2, Math.round(state.project.project.height * scale));
    const transparentBox = $('#expTransparent');
    const transparent = transparentBox ? transparentBox.checked : true;
    const matteInput = $('#expMatte');
    const matte = matteInput ? matteInput.value : '#ffffff';
    const loop = state.project.project.loop;
    const summary = $('#exportSummary');
    if (summary) {
      summary.textContent = count + ' frames \u00b7 ' + w + ' \u00d7 ' + h + ' px \u00b7 ' +
        (transparent ? 'transparent background' : 'matte ' + matte) + ' \u00b7 ' +
        (loop === 0 ? 'loops forever' : 'plays once') +
        (rawCount > count ? ' \u00b7 capped at 600 frames' : '') +
        ' \u00b7 GIF timing snaps to 10 ms';
    }
    const code = $('#expMatteCode');
    if (code && matteInput) code.textContent = matteInput.value.toLowerCase();
  }

  /* ---------------------------------------------------------------- *
   * Icon picker
   * ---------------------------------------------------------------- */

  function iconGlyphMarkup(def) {
    return '<span class="fa-glyph" style="font-family:\'' + iconFamily(def) + '\';font-weight:' +
      (def.family === 'brands' ? '400' : '900') + '">' + esc(def.glyph) + '</span>';
  }

  function iconLayerGlyph(layer) {
    const def = getIconDef(layer.icon);
    return def ? iconGlyphMarkup(def) : '\u2726';
  }

  function renderIconFilter() {
    const host = $('#iconFilter');
    if (!host) return;
    const groups = ['All'].concat(ICON_GROUPS);
    host.innerHTML = groups.map((g) =>
      '<button type="button" data-group="' + esc(g) + '"' +
      (g === activeIconGroup ? ' class="active"' : '') + '>' + esc(g) + '</button>').join('');
  }

  function renderIconGallery() {
    const host = $('#iconGroups');
    if (!host) return;
    const searchEl = $('#iconSearch');
    const q = String(searchEl ? searchEl.value : '').trim().toLowerCase();
    const matches = ICON_LIBRARY.filter((i) => {
      if (activeIconGroup !== 'All' && i.group !== activeIconGroup) return false;
      if (!q) return true;
      return (i.label + ' ' + i.id + ' ' + i.group).toLowerCase().indexOf(q) !== -1;
    });
    if (!matches.length) {
      host.innerHTML = '<div class="icon-empty">No icons match your search.</div>';
      return;
    }
    const groups = ICON_GROUPS.filter((g) => matches.some((i) => i.group === g));
    host.innerHTML = groups.map((g) => {
      const items = matches.filter((i) => i.group === g);
      return '<div class="icon-group-label">' + esc(g) + ' <span style="opacity:.55">' + items.length + '</span></div>' +
        '<div class="icon-grid">' + items.map((i) =>
          '<button type="button" class="icon-cell" data-icon="' + esc(i.id) + '" title="' + esc(i.label) +
          '" aria-label="' + esc(i.label) + '">' + iconGlyphMarkup(i) +
          '<span class="icon-name">' + esc(i.label) + '</span></button>').join('') +
        '</div>';
    }).join('');
  }

  function openIconModal() {
    activeIconGroup = 'All';
    const searchEl = $('#iconSearch');
    if (searchEl) searchEl.value = '';
    renderIconFilter();
    renderIconGallery();
    const modal = $('#iconModal');
    if (modal) modal.hidden = false;
    if (searchEl) { try { searchEl.focus(); } catch (err) { /* ignore */ } }
  }

  function closeIconModal() {
    const modal = $('#iconModal');
    if (modal) modal.hidden = true;
  }

  /* ---------------------------------------------------------------- *
   * Shape picker
   * ---------------------------------------------------------------- */

  function paintShapePreview(canvas, shape) {
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    const cw = 76;
    const ch = 54;
    canvas.width = Math.round(cw * dpr);
    canvas.height = Math.round(ch * dpr);
    canvas.style.width = cw + 'px';
    canvas.style.height = ch + 'px';
    const ctx = canvas.getContext('2d');
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, cw, ch);
    const pad = 8;
    const w = cw - pad * 2;
    const h = ch - pad * 2;
    ctx.fillStyle = '#cfe0ff';
    const rule = shapePath(ctx, shape, w, h, Math.min(w, h) * 0.18);
    ctx.fill(rule);
  }

  function renderShapeGallery() {
    const host = $('#shapeGrid');
    if (!host) return;
    const searchEl = $('#shapeSearch');
    const q = String(searchEl ? searchEl.value : '').trim().toLowerCase();
    const matches = SHAPE_LIST.filter((s) =>
      !q || (s.label + ' ' + s.id + ' ' + s.group).toLowerCase().indexOf(q) !== -1);
    if (!matches.length) {
      host.innerHTML = '<div class="shape-empty">No shapes match your search.</div>';
      return;
    }
    const groups = SHAPE_GROUPS.filter((g) => matches.some((s) => s.group === g));
    host.innerHTML = groups.map((g) => {
      const items = matches.filter((s) => s.group === g);
      return '<div class="shape-group-label">' + esc(g) + '</div>' +
        '<div class="shape-grid-row">' + items.map((s) =>
          '<button type="button" class="shape-cell" data-shape="' + esc(s.id) +
          '" title="' + esc(s.label) + '" aria-label="' + esc(s.label) + '">' +
          '<canvas class="shape-thumb"></canvas>' +
          '<span class="shape-name">' + esc(s.label) + '</span></button>').join('') +
        '</div>';
    }).join('');
    Array.prototype.forEach.call(host.querySelectorAll('.shape-cell'), (cell) => {
      const cv = cell.querySelector('canvas');
      if (cv) paintShapePreview(cv, cell.dataset.shape);
    });
  }

  function openShapeModal() {
    const searchEl = $('#shapeSearch');
    if (searchEl) searchEl.value = '';
    const modal = $('#shapeModal');
    if (modal) modal.hidden = false;
    renderShapeGallery();
    if (searchEl) { try { searchEl.focus(); } catch (err) { /* ignore */ } }
  }

  function closeShapeModal() {
    const modal = $('#shapeModal');
    if (modal) modal.hidden = true;
  }

  /* ---------------------------------------------------------------- *
   * Custom shape (freehand draw + SVG import)
   * ---------------------------------------------------------------- */

  const DRAW_W = 480;
  const DRAW_H = 300;
  let customTab = 'draw';
  let drawPoints = [];
  let drawActive = false;

  function pathBBox(d) {
    const NS = 'http://www.w3.org/2000/svg';
    const svg = document.createElementNS(NS, 'svg');
    svg.style.position = 'absolute';
    svg.style.left = '-10000px';
    svg.style.top = '-10000px';
    svg.setAttribute('width', '10');
    svg.setAttribute('height', '10');
    const path = document.createElementNS(NS, 'path');
    path.setAttribute('d', d);
    svg.appendChild(path);
    document.body.appendChild(svg);
    let bb = null;
    try { bb = path.getBBox(); } catch (err) { bb = null; }
    document.body.removeChild(svg);
    if (!bb) return null;
    if (![bb.x, bb.y, bb.width, bb.height].every((n) => isFinite(n))) return null;
    if (bb.width <= 0 || bb.height <= 0) return null;
    return { x: bb.x, y: bb.y, w: bb.width, h: bb.height };
  }

  function customFromPathData(d) {
    const s = String(d || '').trim();
    if (!s || !/^[Mm]/.test(s)) return null;
    const bb = pathBBox(s);
    if (!bb) return null;
    return { d: s, bx: bb.x, by: bb.y, bw: bb.w, bh: bb.h };
  }

  function extractSvgPath(text) {
    try {
      const doc = new DOMParser().parseFromString(String(text || ''), 'image/svg+xml');
      if (doc.querySelector('parsererror')) return null;
      const parts = [];
      doc.querySelectorAll('path').forEach((el) => {
        const d = el.getAttribute('d');
        if (d && d.trim()) parts.push(d.trim());
      });
      doc.querySelectorAll('polygon, polyline').forEach((el) => {
        const nums = String(el.getAttribute('points') || '').trim().split(/[\s,]+/).map(Number)
          .filter((n) => isFinite(n));
        if (nums.length < 4) return;
        let d = 'M ' + nums[0] + ' ' + nums[1];
        for (let i = 2; i + 1 < nums.length; i += 2) d += ' L ' + nums[i] + ' ' + nums[i + 1];
        if (el.tagName.toLowerCase() === 'polygon') d += ' Z';
        parts.push(d);
      });
      doc.querySelectorAll('rect').forEach((el) => {
        const x = num(el.getAttribute('x'), 0);
        const y = num(el.getAttribute('y'), 0);
        const w = num(el.getAttribute('width'), 0);
        const h = num(el.getAttribute('height'), 0);
        if (w > 0 && h > 0) parts.push('M ' + x + ' ' + y + ' h ' + w + ' v ' + h + ' h ' + (-w) + ' Z');
      });
      doc.querySelectorAll('circle').forEach((el) => {
        const cx = num(el.getAttribute('cx'), 0);
        const cy = num(el.getAttribute('cy'), 0);
        const r = num(el.getAttribute('r'), 0);
        if (r > 0) parts.push('M ' + (cx - r) + ' ' + cy + ' a ' + r + ' ' + r +
          ' 0 1 0 ' + (2 * r) + ' 0 a ' + r + ' ' + r + ' 0 1 0 ' + (-2 * r) + ' 0 Z');
      });
      doc.querySelectorAll('ellipse').forEach((el) => {
        const cx = num(el.getAttribute('cx'), 0);
        const cy = num(el.getAttribute('cy'), 0);
        const rx = num(el.getAttribute('rx'), 0);
        const ry = num(el.getAttribute('ry'), 0);
        if (rx > 0 && ry > 0) parts.push('M ' + (cx - rx) + ' ' + cy + ' a ' + rx + ' ' + ry +
          ' 0 1 0 ' + (2 * rx) + ' 0 a ' + rx + ' ' + ry + ' 0 1 0 ' + (-2 * rx) + ' 0 Z');
      });
      return parts.length ? parts.join(' ') : null;
    } catch (err) {
      return null;
    }
  }

  function paintDrawPad() {
    const cv = $('#drawPad');
    if (!cv) return;
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    cv.width = Math.round(DRAW_W * dpr);
    cv.height = Math.round(DRAW_H * dpr);
    const ctx = cv.getContext('2d');
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, DRAW_W, DRAW_H);
    ctx.strokeStyle = 'rgba(120,150,200,0.12)';
    ctx.lineWidth = 1;
    for (let x = 40; x < DRAW_W; x += 40) {
      ctx.beginPath(); ctx.moveTo(x + 0.5, 0); ctx.lineTo(x + 0.5, DRAW_H); ctx.stroke();
    }
    for (let y = 40; y < DRAW_H; y += 40) {
      ctx.beginPath(); ctx.moveTo(0, y + 0.5); ctx.lineTo(DRAW_W, y + 0.5); ctx.stroke();
    }
    if (drawPoints.length < 2) return;
    ctx.beginPath();
    ctx.moveTo(drawPoints[0].x, drawPoints[0].y);
    for (let i = 1; i < drawPoints.length; i++) ctx.lineTo(drawPoints[i].x, drawPoints[i].y);
    if (!drawActive && drawPoints.length >= 3) {
      ctx.closePath();
      ctx.fillStyle = 'rgba(122,180,255,0.28)';
      ctx.fill();
    }
    ctx.strokeStyle = '#6fb0ff';
    ctx.lineWidth = 2;
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';
    ctx.stroke();
  }

  function updateDrawHint() {
    const hint = $('#drawHint');
    if (!hint) return;
    hint.textContent = drawPoints.length >= 3
      ? 'Looks good \u2014 click "Add shape".'
      : 'Drag on the canvas to draw. The shape closes itself.';
  }

  function padPoint(evt) {
    const cv = $('#drawPad');
    const rect = cv.getBoundingClientRect();
    const x = rect.width ? (evt.clientX - rect.left) / rect.width * DRAW_W : 0;
    const y = rect.height ? (evt.clientY - rect.top) / rect.height * DRAW_H : 0;
    return { x: clamp(x, 0, DRAW_W), y: clamp(y, 0, DRAW_H) };
  }

  function freehandPath() {
    if (drawPoints.length < 3) return null;
    let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
    drawPoints.forEach((p) => {
      if (p.x < minX) minX = p.x;
      if (p.x > maxX) maxX = p.x;
      if (p.y < minY) minY = p.y;
      if (p.y > maxY) maxY = p.y;
    });
    const bw = maxX - minX;
    const bh = maxY - minY;
    if (bw < 4 || bh < 4) return null;
    let d = 'M ' + round(drawPoints[0].x) + ' ' + round(drawPoints[0].y);
    for (let i = 1; i < drawPoints.length; i++) d += ' L ' + round(drawPoints[i].x) + ' ' + round(drawPoints[i].y);
    d += ' Z';
    return { d: d, bx: minX, by: minY, bw: bw, bh: bh };
  }

  function paintCustomPreview(pathObj, color) {
    const cv = $('#customPreview');
    if (!cv) return;
    const empty = $('#customPreviewEmpty');
    if (empty) empty.hidden = !!pathObj;
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    const W = 480;
    const H = 160;
    cv.width = Math.round(W * dpr);
    cv.height = Math.round(H * dpr);
    cv.style.width = '100%';
    cv.style.height = 'auto';
    const ctx = cv.getContext('2d');
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, W, H);
    if (!pathObj) return;
    const pad = 22;
    const scale = Math.min((W - pad * 2) / pathObj.bw, (H - pad * 2) / pathObj.bh);
    const dx = (W - pathObj.bw * scale) / 2;
    const dy = (H - pathObj.bh * scale) / 2;
    try {
      const p2d = new Path2D(pathObj.d);
      ctx.save();
      ctx.translate(dx, dy);
      ctx.scale(scale, scale);
      ctx.translate(-pathObj.bx, -pathObj.by);
      ctx.fillStyle = color || '#6fb0ff';
      ctx.fill(p2d);
      ctx.restore();
    } catch (err) { /* invalid path - leave preview blank */ }
  }

  function updateSvgPreview() {
    const ta = $('#customPath');
    const pathObj = ta ? customFromPathData(ta.value) : null;
    const colorEl = $('#customColor');
    paintCustomPreview(pathObj, colorEl ? colorEl.value : '#6fb0ff');
  }

  function setCustomTab(tab) {
    customTab = tab === 'svg' ? 'svg' : 'draw';
    Array.prototype.forEach.call(document.querySelectorAll('#customTabs .custom-tab'), (btn) => {
      btn.classList.toggle('active', btn.dataset.tab === customTab);
    });
    Array.prototype.forEach.call(document.querySelectorAll('#customShapeModal .custom-pane'), (pane) => {
      pane.hidden = pane.dataset.pane !== customTab;
    });
    if (customTab === 'draw') paintDrawPad();
    else updateSvgPreview();
  }

  function openCustomShapeModal() {
    closeShapeModal();
    drawPoints = [];
    drawActive = false;
    setCustomTab('draw');
    const ta = $('#customPath'); if (ta) ta.value = '';
    const file = $('#customSvgFile'); if (file) file.value = '';
    const name = $('#customShapeName'); if (name) name.value = 'Custom shape';
    const color = $('#customColor'); if (color) color.value = '#0066FF';
    const code = $('#customColorCode'); if (code) code.textContent = '#0066FF';
    updateDrawHint();
    paintCustomPreview(null);
    const modal = $('#customShapeModal');
    if (modal) modal.hidden = false;
    paintDrawPad();
  }

  function closeCustomShapeModal() {
    const modal = $('#customShapeModal');
    if (modal) modal.hidden = true;
    drawActive = false;
  }

  function addCustomShapeLayer() {
    const pathObj = customTab === 'draw' ? freehandPath() : (() => {
      const ta = $('#customPath');
      return ta ? customFromPathData(ta.value) : null;
    })();
    if (!pathObj) {
      toast(customTab === 'draw' ? 'Draw a shape first' : 'Enter a valid SVG path');
      return;
    }
    const nameInput = $('#customShapeName');
    const name = nameInput && nameInput.value.trim() ? nameInput.value.trim() : 'Custom shape';
    const colorInput = $('#customColor');
    const color = validColor(colorInput && colorInput.value) || '#0066FF';
    const p = state.project.project;
    const maxDim = Math.min(p.width, p.height) * 0.32;
    const aspect = pathObj.bw / pathObj.bh;
    let w = maxDim;
    let h = maxDim;
    if (aspect >= 1) h = maxDim / aspect; else w = maxDim * aspect;
    w = Math.max(4, Math.round(w));
    h = Math.max(4, Math.round(h));
    closeCustomShapeModal();
    addLayer({
      id: uid('layer'),
      type: 'shape',
      name: uniqueLayerName(name),
      shape: 'custom',
      custom: { d: pathObj.d, bx: pathObj.bx, by: pathObj.by, bw: pathObj.bw, bh: pathObj.bh },
      x: Math.round(p.width / 2 - w / 2),
      y: Math.round(p.height / 2 - h / 2),
      width: w,
      height: h,
      color: color,
      radius: 0,
      rotation: 0,
      scale: 1,
      opacity: 1
    });
  }

  function loadSvgFile(file) {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = function () {
      const d = extractSvgPath(reader.result);
      const ta = $('#customPath');
      if (!d) { toast('No shapes found in that SVG'); return; }
      if (ta) ta.value = d;
      updateSvgPreview();
      const nameInput = $('#customShapeName');
      if (nameInput && (!nameInput.value.trim() || nameInput.value === 'Custom shape')) {
        nameInput.value = String(file.name || 'Custom shape').replace(/\.svg$/i, '').slice(0, 60) || 'Custom shape';
      }
    };
    reader.onerror = function () { toast('Could not read that file'); };
    reader.readAsText(file);
  }

  /* ---------------------------------------------------------------- *
   * Template gallery
   * ---------------------------------------------------------------- */

  function paintTemplatePreview(tpl, canvas) {
    const project = templateProject(tpl);
    const W = project.project.width;
    const H = project.project.height;
    const maxDim = 320;
    const scale = Math.min(maxDim / W, maxDim / H, 1);
    canvas.width = Math.max(2, Math.round(W * scale));
    canvas.height = Math.max(2, Math.round(H * scale));
    const ctx = canvas.getContext('2d');
    const saved = state.project;
    state.project = project;
    try {
      const D = totalDuration();
      const frac = tpl.preview !== undefined ? tpl.preview : 1;
      paintFrame(ctx, canvas.width, canvas.height, D * frac, { background: 'project' });
    } finally {
      state.project = saved;
    }
  }

  function renderTemplateGallery() {
    const grid = $('#tplGrid');
    if (!grid) return;
    grid.innerHTML = TEMPLATES.map((tpl) =>
      '<button class="tpl-card" type="button" data-tpl="' + tpl.id + '">' +
      '<span class="tpl-thumb"><canvas></canvas></span>' +
      '<span class="tpl-name">' + esc(tpl.name) + '</span>' +
      '<span class="tpl-cat">' + esc(tpl.category) + '</span>' +
      '</button>').join('');
    $$('.tpl-card', grid).forEach((card) => {
      const tpl = TEMPLATES.find((t) => t.id === card.dataset.tpl);
      const canvas = card.querySelector('canvas');
      if (tpl && canvas) paintTemplatePreview(tpl, canvas);
    });
  }

  function openTemplateModal() {
    renderTemplateGallery();
    const modal = $('#templateModal');
    if (modal) modal.hidden = false;
  }

  function closeTemplateModal() {
    const modal = $('#templateModal');
    if (modal) modal.hidden = true;
  }

  function useTemplate(tpl) {
    if (!tpl) return;
    closeTemplateModal();
    pausePlayback();
    pushHistory();
    const built = normalizeProject(tpl.make());
    state.project = built;
    const firstFrame = built.frames[0];
    const visible = (id) => !!firstFrame && firstFrame.visibleLayers.includes(id);
    const pick = built.layers.find((l) => l.type === 'text' && visible(l.id))
      || built.layers.find((l) => visible(l.id))
      || built.layers[built.layers.length - 1];
    state.selectedLayerId = pick ? pick.id : null;
    state.playhead = 0;
    renderAll();
    saveSoon();
    toast('Template applied: ' + tpl.name + ' \u00b7 press Play');
  }

  function openExportModal() {
    if (typeof window.GIF === 'undefined') {
      toast('GIF encoder failed to load — check the vendor folder');
      return;
    }
    if (!state.exportJob) {
      const form = $('#exportForm');
      const progress = $('#exportProgress');
      const done = $('#exportDone');
      if (form) form.hidden = false;
      if (progress) progress.hidden = true;
      if (done) done.hidden = true;
      populateExportControls();
    }
    const modal = $('#exportModal');
    if (modal) modal.hidden = false;
  }

  function closeExportModal() {
    if (state.exportJob) abortGifExport(true);
    const modal = $('#exportModal');
    if (modal) modal.hidden = true;
  }

  function setProgress(percent, text) {
    const bar = $('#progressBar');
    if (bar) bar.style.width = clamp(percent, 0, 100) + '%';
    const label = $('#progressText');
    if (label) label.textContent = text;
  }

  function abortGifExport(silent) {
    const job = state.exportJob;
    if (!job) return;
    job.cancelled = true;
    try {
      if (job.gif && job.gif.running) job.gif.abort();
    } catch (err) { /* ignore */ }
    state.exportJob = null;
    if (!silent) {
      const form = $('#exportForm');
      const progress = $('#exportProgress');
      if (form) form.hidden = false;
      if (progress) progress.hidden = true;
      setProgress(0, 'Cancelled');
    }
  }

  function startGifExport() {
    if (state.exportJob) return;
    if (!state.fontsReady) {
      preloadFonts().then(startGifExport);
      return;
    }
    if (typeof window.GIF === 'undefined') {
      toast('GIF encoder failed to load');
      return;
    }
    const total = totalDuration();
    if (total <= 0) {
      toast('Add at least one frame first');
      return;
    }

    const fps = clamp(Math.round(num($('#expFps').value, 24)), 1, 50);
    const scale = clamp(num($('#expScale').value, 1), 0.1, 4);
    const transparent = $('#expTransparent').checked;
    const matte = validColor($('#expMatte').value) || '#ffffff';
    const quality = clamp(Math.round(num($('#expQuality').value, 10)), 1, 30);
    const dither = $('#expDither').checked;
    const loop = state.project.project.loop || 0;

    let count = Math.max(1, Math.round(total / (1000 / fps)));
    count = Math.min(600, count);
    const w = Math.max(2, Math.round(state.project.project.width * scale));
    const h = Math.max(2, Math.round(state.project.project.height * scale));
    const delay = Math.max(20, Math.round(total / count));
    const repeat = loop === 0 ? 0 : (loop <= 1 ? -1 : loop - 1);

    const scriptUrl = getWorkerScript();
    const isFile = (function () { try { return location.protocol === 'file:'; } catch (err) { return false; } })();
    const forceInline = isFile
      || (typeof window !== 'undefined' && window.MOTIONGIF_FORCE_INLINE === true);
    // Prefer a real Worker, but on file:// (or when Workers are blocked) encode
    // on the main thread so the GIF still exports.
    const inline = forceInline || !workerAvailable(scriptUrl);

    let gif;
    try {
      gif = new window.GIF({
        workers: inline ? 1 : Math.max(1, Math.min(2, navigator.hardwareConcurrency || 2)),
        workerScript: scriptUrl,
        width: w,
        height: h,
        repeat,
        quality,
        dither,
        transparent: transparent ? 0xFF00FF : null,
        debug: false
      });
    } catch (err) {
      toast('Could not start the GIF encoder: ' + err.message);
      return;
    }

    const job = { gif, cancelled: false };
    state.exportJob = job;

    const form = $('#exportForm');
    const progress = $('#exportProgress');
    const done = $('#exportDone');
    if (form) form.hidden = true;
    if (done) done.hidden = true;
    if (progress) progress.hidden = false;
    setProgress(0, 'Preparing ' + count + ' frames\u2026');

    const frameCanvas = document.createElement('canvas');
    frameCanvas.width = w;
    frameCanvas.height = h;
    const fctx = frameCanvas.getContext('2d', { willReadFrequently: true });

    (async function renderFrames() {
      try {
        for (let i = 0; i < count; i++) {
          if (job.cancelled) return;
          const time = count === 1 ? 0 : (i / (count - 1)) * total;
          fctx.setTransform(1, 0, 0, 1, 0, 0);
          fctx.clearRect(0, 0, w, h);

          if (transparent) {
            paintFrame(fctx, w, h, time, { background: 'transparent' });
            const image = fctx.getImageData(0, 0, w, h);
            const data = image.data;
            for (let p = 0; p < data.length; p += 4) {
              if (data[p + 3] < 110) {
                data[p] = 255;
                data[p + 1] = 0;
                data[p + 2] = 255;
              }
              data[p + 3] = 255;
            }
            fctx.putImageData(image, 0, 0);
          } else {
            paintFrame(fctx, w, h, time, { background: matte });
          }

          gif.addFrame(fctx, { copy: true, delay });
          setProgress(((i + 1) / count) * 50, 'Rendering frame ' + (i + 1) + ' of ' + count + '\u2026');
          await new Promise((resolve) => setTimeout(resolve, 0));
        }

        if (job.cancelled) return;
        setProgress(52, 'Encoding GIF\u2026');

        gif.on('progress', (p) => {
          if (job.cancelled) return;
          setProgress(52 + p * 48, 'Encoding GIF\u2026 ' + Math.round(p * 100) + '%');
        });
        gif.on('finished', (blob) => {
          if (job.cancelled) return;
          finishGif(blob, { w, h, count });
        });
        const prevWorker = window.Worker;
        if (inline) {
          window.Worker = function () { return createInlineWorker(gifWorkerSource() || ''); };
        }
        try {
          gif.render();
        } finally {
          if (inline) window.Worker = prevWorker;
        }
      } catch (err) {
        console.error(err);
        if (!job.cancelled) {
          toast('GIF export failed: ' + (err && err.message ? err.message : 'unknown error'));
          abortGifExport(false);
        }
      }
    })();
  }

  function finishGif(blob, info) {
    state.exportJob = null;
    if (state.lastGifUrl) URL.revokeObjectURL(state.lastGifUrl);
    state.lastGifUrl = URL.createObjectURL(blob);
    const filename = 'motiongif-' + timestamp() + '.gif';

    const preview = $('#exportPreview');
    if (preview) preview.src = state.lastGifUrl;
    const download = $('#downloadGif');
    if (download) {
      download.href = state.lastGifUrl;
      download.download = filename;
    }
    const resultInfo = $('#exportResultInfo');
    if (resultInfo) {
      resultInfo.textContent = Math.max(1, Math.round(blob.size / 1024)) + ' KB \u00b7 ' +
        info.w + ' \u00d7 ' + info.h + ' px \u00b7 ' + info.count + ' frames \u00b7 ' +
        'preview loops in the browser';
    }
    const form = $('#exportForm');
    const progress = $('#exportProgress');
    const done = $('#exportDone');
    if (form) form.hidden = true;
    if (progress) progress.hidden = true;
    if (done) done.hidden = false;

    triggerDownload(state.lastGifUrl, filename);
    toast('GIF exported');
  }

  /* ---------------------------------------------------------------- *
   * Event wiring
   * ---------------------------------------------------------------- */

  function bindEvents() {
    $('#tplBtn').addEventListener('click', openTemplateModal);
    $('#newBtn').addEventListener('click', openNewModal);
    $('#openBtn').addEventListener('click', () => $('#fileInput').click());
    $('#saveBtn').addEventListener('click', exportProjectJson);
    $('#pngBtn').addEventListener('click', exportPng);
    $('#gifBtn').addEventListener('click', openExportModal);

    $('#fileInput').addEventListener('change', (e) => {
      const file = e.target.files && e.target.files[0];
      openProjectFile(file);
      e.target.value = '';
    });
    $('#imageInput').addEventListener('change', (e) => {
      const file = e.target.files && e.target.files[0];
      importImageFile(file);
      e.target.value = '';
    });

    $('#addTextBtn').addEventListener('click', addTextLayer);
    $('#addShapeBtn').addEventListener('click', openShapeModal);
    $('#addImageBtn').addEventListener('click', addLayerImageFromPicker);
    $('#addIconBtn').addEventListener('click', openIconModal);

    $('#addSlideshowBtn').addEventListener('click', openSlideshowModal);
    $('#closeSlideshow').addEventListener('click', closeSlideshowModal);
    $('#cancelSlideshow').addEventListener('click', closeSlideshowModal);
    $('#createSlideshow').addEventListener('click', createSlideshowProject);
    $('#slidePick').addEventListener('click', () => $('#slideFiles').click());
    $('#slideFiles').addEventListener('change', (e) => {
      addSlideFiles(e.target.files);
      e.target.value = '';
    });
    $('#slideClear').addEventListener('click', () => { slideItems = []; renderSlideThumbs(); });
    $('#slideDelay').addEventListener('input', updateSlideSummary);
    ['#slideTrans', '#slideTransition', '#slideEffect', '#slideFit'].forEach((sel) => {
      const el = $(sel);
      if (el) el.addEventListener(el.tagName === 'SELECT' ? 'change' : 'input', updateSlideSummary);
    });
    $('#slideBg').addEventListener('input', (e) => {
      const code = $('#slideBgCode');
      if (code) code.textContent = String(e.target.value).toLowerCase();
    });
    $('#slideThumbs').addEventListener('click', (e) => {
      const btn = e.target.closest('button[data-act]');
      const thumb = e.target.closest('.slide-thumb');
      if (!btn || !thumb) return;
      const index = Number(thumb.dataset.index);
      if (!Number.isFinite(index)) return;
      const act = btn.dataset.act;
      if (act === 'remove') {
        slideItems.splice(index, 1);
        renderSlideThumbs();
      } else if (act === 'left') {
        moveSlide(index, -1);
      } else if (act === 'right') {
        moveSlide(index, 1);
      }
    });

    const slideDrop = $('#slideDrop');
    if (slideDrop) {
      ['dragenter', 'dragover'].forEach((ev) => slideDrop.addEventListener(ev, (e) => {
        e.preventDefault();
        e.stopPropagation();
        slideDrop.classList.add('dragover');
      }));
      ['dragleave', 'dragend'].forEach((ev) => slideDrop.addEventListener(ev, () => {
        slideDrop.classList.remove('dragover');
      }));
      slideDrop.addEventListener('drop', (e) => {
        e.preventDefault();
        e.stopPropagation();
        slideDrop.classList.remove('dragover');
        if (e.dataTransfer && e.dataTransfer.files && e.dataTransfer.files.length) {
          addSlideFiles(e.dataTransfer.files);
        }
      });
    }

    // Auto-animate a design
    $('#addDesignBtn').addEventListener('click', openDesignModal);
    $('#closeDesign').addEventListener('click', closeDesignModal);
    $('#cancelDesign').addEventListener('click', closeDesignModal);
    $('#createDesign').addEventListener('click', createDesignProject);
    $('#designPick').addEventListener('click', () => $('#designFiles').click());
    $('#designFiles').addEventListener('change', (e) => {
      addDesignFile(e.target.files && e.target.files[0]);
      e.target.value = '';
    });
    ['#designStagger', '#designDur', '#designTol', '#designMin', '#designMerge'].forEach((sel) => {
      const el = $(sel);
      if (el) el.addEventListener('input', () => {
        updateDesignLabels();
        updateDesignSummary();
        if (sel === '#designTol' || sel === '#designMin' || sel === '#designMerge') scheduleDesignCompute();
      });
    });
    $('#designBg').addEventListener('change', () => { scheduleDesignCompute(); updateDesignSummary(); });
    $('#designAnim').addEventListener('change', updateDesignSummary);
    $('#designAuto').addEventListener('click', () => computeDesignSegments(true));
    $('#designUndo').addEventListener('click', undoDesign);
    $('#designRedo').addEventListener('click', redoDesign);
    $('#designDeselect').addEventListener('click', deselectDesign);
    $('#designToggle').addEventListener('click', toggleDesignSelected);
    $('#designIncludeAll').addEventListener('click', includeAllDesign);
    $('#designSplit').addEventListener('click', splitDesignSelected);
    $('#designDelete').addEventListener('click', deleteDesignSelected);
    $('#designClearAll').addEventListener('click', () => {
      if (!designSegments.length) return;
      pushDesignHistory(false);
      designSegments = [];
      designSelected = -1;
      designDrag = null;
      renderDesignPreview();
      updateDesignToolbar();
      updateDesignSummary();
    });
    bindDesignPreviewInteraction();

    const designDrop = $('#designDrop');
    if (designDrop) {
      ['dragenter', 'dragover'].forEach((ev) => designDrop.addEventListener(ev, (e) => {
        e.preventDefault();
        e.stopPropagation();
        designDrop.classList.add('dragover');
      }));
      ['dragleave', 'dragend'].forEach((ev) => designDrop.addEventListener(ev, () => {
        designDrop.classList.remove('dragover');
      }));
      designDrop.addEventListener('drop', (e) => {
        e.preventDefault();
        e.stopPropagation();
        designDrop.classList.remove('dragover');
        if (e.dataTransfer && e.dataTransfer.files && e.dataTransfer.files.length) {
          addDesignFile(e.dataTransfer.files[0]);
        }
      });
    }

    // Dropping photos anywhere on the app opens the slideshow dialog.
    window.addEventListener('dragover', (e) => {
      if (e.dataTransfer && Array.prototype.indexOf.call(e.dataTransfer.types || [], 'Files') >= 0) {
        e.preventDefault();
      }
    });
    window.addEventListener('drop', (e) => {
      const slideModal = $('#slideshowModal');
      if (slideModal && !slideModal.hidden) return;
      const designModal = $('#designModal');
      if (designModal && !designModal.hidden) return;
      if (!e.dataTransfer || !e.dataTransfer.files || !e.dataTransfer.files.length) return;
      const files = Array.prototype.slice.call(e.dataTransfer.files)
        .filter((f) => /^image\//i.test(f.type || ''));
      if (!files.length) return;
      e.preventDefault();
      openSlideshowModal();
      addSlideFiles(files);
    });

    $('#layerList').addEventListener('click', (e) => {
      const row = e.target.closest('.layer-row');
      if (!row) return;
      const id = row.dataset.id;
      const actionEl = e.target.closest('[data-action]');
      if (actionEl) {
        const action = actionEl.dataset.action;
        if (action === 'toggle-eye') toggleLayerVisibility(id);
        else if (action === 'raise') reorderLayer(id, 1);
        else if (action === 'lower') reorderLayer(id, -1);
        else if (action === 'delete') deleteLayer(id);
        return;
      }
      selectLayer(id);
    });

    $('#layerList').addEventListener('dblclick', (e) => {
      const row = e.target.closest('.layer-row');
      if (!row) return;
      selectLayer(row.dataset.id);
      const nameInput = $('#inspector [data-prop="name"]');
      if (nameInput) {
        nameInput.focus();
        nameInput.select();
      }
    });

    $('#frameStrip').addEventListener('click', (e) => {
      const card = e.target.closest('.frame-card');
      if (!card) return;
      const id = card.dataset.id;
      const actionEl = e.target.closest('[data-action]');
      if (actionEl) {
        const action = actionEl.dataset.action;
        if (action === 'dup-frame') {
          seek(frameStart(id));
          addFrame(true);
        } else if (action === 'del-frame') {
          seek(frameStart(id));
          deleteFrame();
        }
        return;
      }
      if (e.target.closest('input')) return;
      seek(frameStart(id));
    });

    $('#frameStrip').addEventListener('change', (e) => {
      const input = e.target.closest('.dur-input');
      if (!input) return;
      const card = e.target.closest('.frame-card');
      if (!card) return;
      setFrameDuration(card.dataset.id, input.value);
    });

    $('#addFrameBtn').addEventListener('click', () => addFrame(false));
    $('#dupFrameBtn').addEventListener('click', () => addFrame(true));
    $('#delFrameBtn').addEventListener('click', deleteFrame);

    $('#frameZoom').addEventListener('input', (e) => applyFrameSize(e.target.value));
    $('#zoomOutBtn').addEventListener('click', () => applyFrameSize(state.frameSize - 10));
    $('#zoomInBtn').addEventListener('click', () => applyFrameSize(state.frameSize + 10));

    $('#playBtn').addEventListener('click', togglePlayback);
    $('#scrub').addEventListener('input', (e) => {
      pausePlayback();
      seek(Number(e.target.value), { pause: false });
    });
    $('#loopBtn').addEventListener('click', () => {
      pushHistory();
      state.project.project.loop = state.project.project.loop === 0 ? 1 : 0;
      syncProjectSettings();
      syncTransport();
      saveSoon();
      toast(state.project.project.loop === 0 ? 'Preview loops forever' : 'Preview plays once');
    });

    $('#inspector').addEventListener('input', (e) => {
      const el = e.target.closest('[data-prop]');
      if (el) handleInspectorInput(el);
    });
    $('#inspector').addEventListener('click', (e) => {
      const btn = e.target.closest('[data-action]');
      if (!btn) return;
      const layer = getSelectedLayer();
      if (!layer) return;
      const action = btn.dataset.action;
      if (action === 'duplicate-layer') duplicateLayer(layer.id);
      else if (action === 'raise-layer') reorderLayer(layer.id, 1);
      else if (action === 'lower-layer') reorderLayer(layer.id, -1);
      else if (action === 'delete-layer') deleteLayer(layer.id);
      else if (action === 'replace-image') $('#imageInput').click();
      else if (action === 'fit-layer') fitLayerToCanvas(layer);
      else if (action === 'clear-anim') clearAnimation(layer);
    });
    $('#inspector').addEventListener('change', (e) => {
      const sel = e.target.closest('#animPreset');
      if (!sel) return;
      const layer = getSelectedLayer();
      if (layer && sel.value) applyAnimationPreset(layer, sel.value);
    });

    $('#addKeyframeBtn').addEventListener('click', addKeyframeAtPlayhead);
    $('#keyframeList').addEventListener('click', (e) => {
      const del = e.target.closest('[data-action="delete-kf"]');
      const layer = getSelectedLayer();
      if (del) {
        deleteKeyframe(layer, Number(del.dataset.i));
        return;
      }
      const row = e.target.closest('.kf-row');
      if (row && layer) {
        seek(Number(row.dataset.t));
        renderKeyframes();
      }
    });

    $('#projWidth').addEventListener('change', (e) => {
      const v = clamp(Math.round(num(e.target.value, state.project.project.width)), 16, 4096);
      if (v === state.project.project.width) { syncProjectSettings(); return; }
      pushHistory();
      state.project.project.width = v;
      syncProjectSettings();
      refreshMeta();
      resizeCanvas();
      fitCanvas();
      drawCanvas();
      scheduleThumbRefresh();
      saveSoon();
    });
    $('#projHeight').addEventListener('change', (e) => {
      const v = clamp(Math.round(num(e.target.value, state.project.project.height)), 16, 4096);
      if (v === state.project.project.height) { syncProjectSettings(); return; }
      pushHistory();
      state.project.project.height = v;
      syncProjectSettings();
      refreshMeta();
      resizeCanvas();
      fitCanvas();
      drawCanvas();
      scheduleThumbRefresh();
      saveSoon();
    });
    $('#projFps').addEventListener('change', (e) => {
      const v = clamp(Math.round(num(e.target.value, 24)), 1, 50);
      if (v === state.project.project.fps) { syncProjectSettings(); return; }
      pushHistory();
      state.project.project.fps = v;
      syncProjectSettings();
      refreshMeta();
      saveSoon();
    });
    $('#projLoop').addEventListener('change', (e) => {
      pushHistory();
      state.project.project.loop = Number(e.target.value) === 0 ? 0 : 1;
      syncTransport();
      saveSoon();
    });
    $('#projBgColor').addEventListener('input', (e) => {
      const color = validColor(e.target.value);
      if (!color) return;
      pushHistory('bg');
      state.lastBackground = color;
      state.project.project.background = color;
      const box = $('#projTransparent');
      if (box) box.checked = false;
      syncProjectSettings();
      drawCanvas();
      scheduleThumbRefresh();
      saveSoon();
    });
    $('#projTransparent').addEventListener('change', (e) => {
      pushHistory();
      if (e.target.checked) {
        state.project.project.background = 'transparent';
      } else {
        state.project.project.background = validColor($('#projBgColor').value) || state.lastBackground || '#ffffff';
        state.lastBackground = state.project.project.background;
      }
      syncProjectSettings();
      drawCanvas();
      scheduleThumbRefresh();
      saveSoon();
    });

    $('#canvas').addEventListener('pointerdown', onCanvasPointerDown);
    $('#canvas').addEventListener('pointermove', onCanvasPointerMove);
    $('#canvas').addEventListener('pointerup', endCanvasDrag);
    $('#canvas').addEventListener('pointercancel', endCanvasDrag);

    $('#exportModal').addEventListener('click', (e) => {
      if (e.target === $('#exportModal')) closeExportModal();
    });
    $('#closeExport').addEventListener('click', closeExportModal);
    $('#cancelExport').addEventListener('click', closeExportModal);

    $('#templateModal').addEventListener('click', (e) => {
      if (e.target === $('#templateModal')) { closeTemplateModal(); return; }
      const card = e.target.closest('.tpl-card');
      if (card) {
        const tpl = TEMPLATES.find((t) => t.id === card.dataset.tpl);
        if (tpl) useTemplate(tpl);
      }
    });
    $('#closeTemplates').addEventListener('click', closeTemplateModal);

    $('#iconModal').addEventListener('click', (e) => {
      if (e.target === $('#iconModal')) { closeIconModal(); return; }
      const cell = e.target.closest('.icon-cell');
      if (cell && cell.dataset.icon) addIconLayer(cell.dataset.icon);
    });
    $('#closeIcons').addEventListener('click', closeIconModal);
    $('#iconSearch').addEventListener('input', renderIconGallery);
    $('#iconFilter').addEventListener('click', (e) => {
      const btn = e.target.closest('[data-group]');
      if (!btn) return;
      activeIconGroup = btn.dataset.group || 'All';
      renderIconFilter();
      renderIconGallery();
    });

    $('#shapeModal').addEventListener('click', (e) => {
      if (e.target === $('#shapeModal')) { closeShapeModal(); return; }
      const cell = e.target.closest('.shape-cell');
      if (cell && cell.dataset.shape) addShapeLayer(cell.dataset.shape);
    });
    $('#closeShapes').addEventListener('click', closeShapeModal);
    $('#shapeSearch').addEventListener('input', renderShapeGallery);

    $('#customShapeBtn').addEventListener('click', openCustomShapeModal);
    $('#customShapeModal').addEventListener('click', (e) => {
      if (e.target === $('#customShapeModal')) closeCustomShapeModal();
    });
    $('#closeCustomShape').addEventListener('click', closeCustomShapeModal);
    $('#cancelCustomShape').addEventListener('click', closeCustomShapeModal);
    $('#addCustomShape').addEventListener('click', addCustomShapeLayer);
    $('#customTabs').addEventListener('click', (e) => {
      const btn = e.target.closest('.custom-tab');
      if (btn) setCustomTab(btn.dataset.tab);
    });

    const drawPad = $('#drawPad');
    if (drawPad) {
      drawPad.addEventListener('pointerdown', (e) => {
        e.preventDefault();
        drawActive = true;
        drawPoints = [padPoint(e)];
        try { drawPad.setPointerCapture(e.pointerId); } catch (err) { /* ignore */ }
        paintDrawPad();
      });
      drawPad.addEventListener('pointermove', (e) => {
        if (!drawActive) return;
        const pt = padPoint(e);
        const last = drawPoints[drawPoints.length - 1];
        if (!last || Math.hypot(pt.x - last.x, pt.y - last.y) >= 1.5) {
          drawPoints.push(pt);
          paintDrawPad();
        }
      });
      const finishStroke = () => {
        if (!drawActive) return;
        drawActive = false;
        paintDrawPad();
        updateDrawHint();
      };
      drawPad.addEventListener('pointerup', finishStroke);
      drawPad.addEventListener('pointercancel', finishStroke);
    }
    $('#drawClear').addEventListener('click', () => {
      drawPoints = [];
      drawActive = false;
      paintDrawPad();
      updateDrawHint();
    });
    $('#customPath').addEventListener('input', updateSvgPreview);
    $('#customSvgFile').addEventListener('change', (e) => {
      const file = e.target.files && e.target.files[0];
      loadSvgFile(file);
    });
    $('#customColor').addEventListener('input', (e) => {
      const code = $('#customColorCode');
      if (code) code.textContent = String(e.target.value).toLowerCase();
      if (customTab === 'svg') updateSvgPreview();
    });

    $('#newModal').addEventListener('click', (e) => {
      if (e.target === $('#newModal')) { closeNewModal(); return; }
      const preset = e.target.closest('.new-preset');
      if (preset && preset.dataset.index != null) {
        const p = NEW_PRESETS[Number(preset.dataset.index)];
        if (!p) return;
        $('#newWidth').value = p.w;
        $('#newHeight').value = p.h;
        updateNewPreview();
      }
    });
    $('#closeNew').addEventListener('click', closeNewModal);
    $('#cancelNew').addEventListener('click', closeNewModal);
    $('#createNew').addEventListener('click', createNewProject);
    $('#newWidth').addEventListener('input', updateNewPreview);
    $('#newHeight').addEventListener('input', updateNewPreview);
    $('#newWidth').addEventListener('change', updateNewPreview);
    $('#newHeight').addEventListener('change', updateNewPreview);
    $('#abortExport').addEventListener('click', () => abortGifExport(false));
    $('#startExport').addEventListener('click', startGifExport);
    $('#exportAgain').addEventListener('click', () => {
      const form = $('#exportForm');
      const done = $('#exportDone');
      if (form) form.hidden = false;
      if (done) done.hidden = true;
      populateExportControls();
    });
    ['expFps', 'expScale', 'expQuality', 'expTransparent', 'expMatte'].forEach((id) => {
      const el = $('#' + id);
      if (el) el.addEventListener('input', updateExportSummary);
      if (el && el.tagName === 'SELECT') el.addEventListener('change', updateExportSummary);
    });
    $('#expMatte').addEventListener('input', () => {
      const code = $('#expMatteCode');
      if (code) code.textContent = $('#expMatte').value.toLowerCase();
    });

    document.addEventListener('keydown', onKeyDown);
    window.addEventListener('resize', () => {
      fitCanvas();
      drawCanvas();
    });
    window.addEventListener('beforeunload', () => {
      try { localStorage.setItem(STORAGE_KEY, JSON.stringify(state.project)); } catch (err) { /* ignore */ }
    });
  }

  /* ---------------------------------------------------------------- *
   * Boot
   * ---------------------------------------------------------------- */

  /* ---------------------------------------------------------------- *
   * Webfont preloading
   * ---------------------------------------------------------------- */

  /* The Bengali fonts are vendored (@font-face in css/fonts.css) but load
     lazily. Force-decode every family/weight up front so text is measured and
     painted on the canvas with the real glyphs, not a fallback. */
  function preloadFonts() {
    if (state.fontsPromise) return state.fontsPromise;
    if (!document.fonts || typeof document.fonts.load !== 'function') {
      state.fontsReady = true;
      state.fontsPromise = Promise.resolve();
      return state.fontsPromise;
    }
    const sample = '\u0985\u0986\u0995\u0987\u09A4\u09BE Bengali Abc 123';
    const jobs = [];
    FONTS.forEach((f) => {
      if (!f.family) return;
      (f.weights && f.weights.length ? f.weights : [400, 700]).forEach((weight) => {
        try { jobs.push(document.fonts.load(weight + " 32px '" + f.family + "'", sample)); }
        catch (err) { /* unsupported weight - ignore */ }
      });
    });
    const iconSample = ICON_LIBRARY.slice(0, 10).map((i) => i.glyph).join('');
    ICON_FONTS.forEach((f) => {
      try { jobs.push(document.fonts.load(f.weight + " 32px '" + f.family + "'", iconSample)); }
      catch (err) { /* ignore */ }
    });
    state.fontsPromise = Promise.all(jobs)
      .catch(() => undefined)
      .then(() => { state.fontsReady = true; });
    return state.fontsPromise;
  }

  function init() {
    const stored = loadStoredProject();
    state.project = normalizeProject(stored || deepClone(DEFAULT_PROJECT));
    state.selectedLayerId = state.project.layers.length
      ? state.project.layers[state.project.layers.length - 1].id
      : null;
    state.lastBackground = state.project.project.background === 'transparent'
      ? '#ffffff'
      : state.project.project.background;
    state.playhead = 0;

    state.frameSize = loadFrameSize();
    applyFrameSize(state.frameSize, { save: false });

    bindEvents();
    renderAll();
    requestAnimationFrame(() => {
      fitCanvas();
      drawCanvas();
    });
    // Re-measure and repaint once the Bengali webfonts have decoded.
    preloadFonts().then(() => {
      textCache.clear();
      scheduleThumbRefresh();
      drawCanvas();
    });
    saveSoon();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();

