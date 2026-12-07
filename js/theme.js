// ─────────────────────────────────────────────
// TempMail v5.1.0 — Theme Controller
// Author: Abdul Mueed
// Last Updated: 7 December 2026
// Multi-theme picker (AI-Catalog style). Applies data-theme + data-scheme
// on <html>, persists the choice, and follows the OS when set to "System".
// ─────────────────────────────────────────────

const root = document.documentElement;
const prefersDark = window.matchMedia('(prefers-color-scheme: dark)');

// id, label, swatch gradient (a → b), browser chrome colour
const THEMES = [
    { id: 'system',   label: 'System',   a: '#d4ff3f', b: '#07080a', meta: null },
    { id: 'light',    label: 'Light',    a: '#c6f432', b: '#f1f0ea', meta: '#F1F0EA' },
    { id: 'dark',     label: 'Dark',     a: '#d4ff3f', b: '#0c0d10', meta: '#07080A' },
    { id: 'midnight', label: 'Midnight', a: '#9aa8ff', b: '#0d1024', meta: '#070818' },
    { id: 'ocean',    label: 'Ocean',    a: '#2dd4bf', b: '#062127', meta: '#03151A' },
    { id: 'sunset',   label: 'Sunset',   a: '#ff9d6b', b: '#23120b', meta: '#180C07' },
    { id: 'forest',   label: 'Forest',   a: '#4ade80', b: '#0a1e13', meta: '#07130C' },
    { id: 'rose',     label: 'Rose',     a: '#fb7185', b: '#230f1c', meta: '#170810' },
    { id: 'mono',     label: 'Mono',     a: '#ededed', b: '#141414', meta: '#0A0A0A' },
    { id: 'paper',    label: 'Paper',    a: '#b45309', b: '#fffefb', meta: '#F6F4EE' },
    { id: 'mint',     label: 'Mint',     a: '#0e9f6e', b: '#ffffff', meta: '#EEF5F1' },
];

const LIGHT_THEMES = new Set(['light', 'paper', 'mint']);
const savedId = () => { try { return localStorage.getItem('theme'); } catch { return null; } };

// Resolve "system" (or nothing) to a concrete theme id — TempMail is dark-first.
function resolvedId(id) {
    if (id && id !== 'system') return id;
    return prefersDark.matches ? 'dark' : 'light';
}

// The id the picker should highlight: a valid saved theme, else "system".
function currentId() {
    const s = savedId();
    return s && THEMES.some(t => t.id === s) ? s : 'system';
}

// Apply a theme id to <html> (sets both the palette and the light/dark scheme).
function applyTheme(id) {
    const concrete = resolvedId(id);
    root.setAttribute('data-theme', concrete);
    root.setAttribute('data-scheme', LIGHT_THEMES.has(concrete) ? 'light' : 'dark');

    const theme = THEMES.find(t => t.id === concrete);
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.content = (theme && theme.meta) || (LIGHT_THEMES.has(concrete) ? '#F1F0EA' : '#07080A');
}

const themeBtn = document.getElementById('theme-btn');
const themePop = document.getElementById('theme-pop');
const tpGrid = document.getElementById('tp-grid');

function syncTheme() {
    if (!tpGrid) return;
    const cur = currentId();
    tpGrid.querySelectorAll('.tp-item').forEach(b => {
        const on = b.dataset.themeId === cur;
        b.classList.toggle('on', on);
        b.setAttribute('aria-pressed', String(on));
    });
}

function openThemePop() {
    if (!themePop || !themeBtn) return;
    if (window.innerWidth <= 480) {
        for (const p of ['top', 'left', 'right', 'width']) themePop.style.removeProperty(p);
    } else {
        const r = themeBtn.getBoundingClientRect();
        const w = Math.min(272, window.innerWidth - 32);
        themePop.style.width = w + 'px';
        themePop.style.top = Math.round(r.bottom + 10) + 'px';
        themePop.style.left = Math.round(Math.max(16, Math.min(r.right - w, window.innerWidth - w - 16))) + 'px';
        themePop.style.right = 'auto';
    }
    themePop.classList.add('open');
    themePop.setAttribute('aria-hidden', 'false');
    themeBtn.setAttribute('aria-expanded', 'true');
}

function closeThemePop() {
    if (!themePop || !themeBtn) return;
    themePop.classList.remove('open');
    themePop.setAttribute('aria-hidden', 'true');
    themeBtn.setAttribute('aria-expanded', 'false');
}

// Build the grid + wire events (the picker only exists on the app page).
if (tpGrid && themeBtn && themePop) {
    tpGrid.innerHTML = THEMES.map(t =>
        `<button class="tp-item" data-theme-id="${t.id}" aria-pressed="false">` +
        `<span class="tp-sw" style="--a:${t.a};--b:${t.b}"></span>` +
        `<span class="tp-name">${t.label}</span></button>`
    ).join('');

    tpGrid.querySelectorAll('.tp-item').forEach(b => {
        b.addEventListener('click', () => {
            const id = b.dataset.themeId;
            applyTheme(id);
            try {
                if (id === 'system') localStorage.removeItem('theme');
                else localStorage.setItem('theme', id);
            } catch {}
            syncTheme();
            closeThemePop();
        });
    });

    themeBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        themePop.classList.contains('open') ? closeThemePop() : openThemePop();
    });
    document.addEventListener('click', (e) => {
        if (themePop.classList.contains('open') && !themePop.contains(e.target)) closeThemePop();
    });
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') closeThemePop();
    });
}

// Re-apply when the OS scheme changes — but only while on "System".
prefersDark.addEventListener('change', () => {
    if (currentId() === 'system') applyTheme('system');
});

// Sync state with whatever the pre-paint inline script already applied.
applyTheme(currentId());
syncTheme();
