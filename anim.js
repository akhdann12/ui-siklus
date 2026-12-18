/* anim.js — animasi ringan Siklus. Pasang di <head> tiap halaman. */
(() => {
  const rm = matchMedia('(prefers-reduced-motion: reduce)');
  const OUT = 'cubic-bezier(.22,1,.36,1)';
  const SPRING = CSS.supports('animation-timing-function', 'linear(0,1)')
    ? 'linear(0,.45,.85,1.08,1.11,1.06,1.01,.98,.99,1)' : OUT;
  const IN = 250, EXIT = 150;
  const CARDS = '.grid>*,.cw-strip>*,.cw-tips>*,.tl-grid>*,.tasks>li,.rows>li,.kc-card,.g-card,.cw-card,.card,.box';
  const LISTS = '.tasks,.rows,.tl-grid,.kc-list,#list,#plants,#cats';
  const NUMS = '.val,.num,.qty,.kc-v,.g-big,.tm-big,.cw-big,.stats b,.tiles b,.cw-t,.cw-3 b';
  const HERO = '.tm-sky,.gd-art';
  const $$ = s => [...document.querySelectorAll(s)];
  const go = (el, frames, o) => el.animate(frames, { duration: IN, easing: OUT, ...o });
  // Mode hemat gerak: semua gerakan diganti fade.
  const enter = (el, delay = 0) => go(el, rm.matches ? [{ opacity: 0 }, { opacity: 1 }]
    : [{ opacity: 0, translate: '0 10px' }, { opacity: 1, translate: '0 0' }], { delay, fill: 'backwards' });

  document.head.insertAdjacentHTML('beforeend', `<style>
  @view-transition{navigation:auto}
  ::view-transition-group(*){animation-duration:${IN}ms;animation-timing-function:${OUT}}
  ::view-transition-old(*){animation-duration:${EXIT}ms;animation-timing-function:ease-out}
  ::view-transition-new(*){animation-duration:${IN}ms;animation-timing-function:ease-out}
  .grid>*,.g-sec{animation:none!important}
  .toast{transition:opacity ${EXIT}ms ease-out,transform ${EXIT}ms ease-out!important}
  .toast.show{transition-duration:${IN}ms!important}
  @media(prefers-reduced-motion:reduce){.toast{transform:translate(-50%,0)!important;transition-property:opacity!important}}
  .rn{display:inline-block;overflow:hidden;vertical-align:bottom}
  .rn>i{display:block;position:relative;font-style:normal}
  .rn>i::before{content:attr(data-o);position:absolute;left:0;bottom:100%}
  </style>`);

  /* Press: 0.96 lalu spring balik */
  let tap, held;
  addEventListener('pointerdown', e => {
    tap = e.target.closest('button,a,summary,label,[role=button]');
    if (!tap) return;
    const el = tap;
    held = [el, go(el, rm.matches ? { opacity: .7 } : { scale: .96 }, { duration: 90, fill: 'forwards' })];
  }, { passive: true });
  const release = () => {
    if (!held) return;
    const [el, a] = held; held = null; a.cancel();
    go(el, rm.matches ? [{ opacity: .7 }, { opacity: 1 }] : [{ scale: .96 }, { scale: 1 }], { duration: 350, easing: SPRING });
  };
  addEventListener('pointerup', release); addEventListener('pointercancel', release);

  /* Dialog: muncul dari tombol, keluar lebih cepat */
  const D = window.HTMLDialogElement && HTMLDialogElement.prototype;
  if (D) {
    const show = D.showModal, close = D.close, closing = new WeakMap();
    const from = d => {
      if (rm.matches) return { opacity: 0 };
      const r = d.getBoundingClientRect(), t = d._from;
      if (t) d.style.transformOrigin = `${t.x + t.width / 2 - r.x}px ${t.y + t.height / 2 - r.y}px`;
      return { opacity: 0, scale: .85 };
    };
    D.showModal = function () {
      const a = closing.get(this);
      if (a) { a.cancel(); closing.delete(this); }
      if (this.open) return;
      this._from = tap && tap.isConnected ? tap.getBoundingClientRect() : null;
      show.call(this);
      go(this, [from(this), { opacity: 1, scale: 1 }]);
    };
    D.close = function (v) {
      if (!this.open || closing.has(this)) return;
      const a = go(this, [{ opacity: 1, scale: 1 }, from(this)], { duration: EXIT, fill: 'forwards' });
      closing.set(this, a);
      a.onfinish = () => { closing.delete(this); v === undefined ? close.call(this) : close.call(this, v); a.cancel(); };
    };
    addEventListener('cancel', e => { if (e.target.matches('dialog')) { e.preventDefault(); e.target.close(); } }, true);
    addEventListener('submit', e => {
      if (!e.defaultPrevented && e.target.method === 'dialog') { e.preventDefault(); e.target.closest('dialog').close(e.submitter?.value); }
    });
  }

  /* Shared element: item yang di-tap tumbuh jadi layar berikutnya */
  const SHARED = [
    [/detailTanamanPage\.html|guidePage\.html\?t=/, '.tl-card,.gt,.fld,li,a', HERO],
    [/cuacaPage\.html/, '.wx', '.cw-hero']
  ];
  addEventListener('pageswap', e => {
    const url = e.activation?.entry?.url || '', m = SHARED.find(x => x[0].test(url));
    if (!e.viewTransition || rm.matches || !m) return;
    const el = tap?.closest(m[1]);
    if (!el) return;
    $$(m[2]).forEach(h => h.style.viewTransitionName = 'none');
    el.style.viewTransitionName = 'hero';
    sessionStorage.setItem('hero', m[2]);
    e.viewTransition.finished.finally(() => el.style.viewTransitionName = '');
  });
  addEventListener('pagereveal', e => {
    const sel = sessionStorage.getItem('hero'); sessionStorage.removeItem('hero');
    const h = sel && e.viewTransition && document.querySelector(sel);
    if (!h) return;
    h.style.viewTransitionName = 'hero';
    e.viewTransition.finished.finally(() => h.style.viewTransitionName = '');
  });

  addEventListener('DOMContentLoaded', () => {
    /* Stagger: jeda 40ms */
    $$(CARDS).filter(el => !el.parentElement.closest(CARDS)).forEach((el, i) => enter(el, Math.min(i, 8) * 40));

    /* Layout + exit animation untuk daftar */
    const items = () => {
      const n = {};
      return $$(LISTS).flatMap(box => [...box.children].filter(c => !c.dataset.ghost).map(el => {
        const k = (box.id || box.className) + '|' + (el.dataset.pilih || el.textContent);
        n[k] = (n[k] || 0) + 1;
        return { el, box, k: k + n[k] };
      }));
    };
    let before = null;
    const snap = () => {
      before = new Map(items().map(x => [x.k, { ...x, r: x.el.getBoundingClientRect() }]));
      setTimeout(() => before = null, 600);
    };
    ['click', 'change', 'input', 'submit'].forEach(t => addEventListener(t, snap, true));
    const flip = () => {
      if (!before) return;
      const now = items();
      if (now.length === before.size && now.every(x => before.get(x.k)?.el === x.el)) return;
      const old = before; before = null;
      let fresh = 0;
      now.forEach(x => {
        const o = old.get(x.k); old.delete(x.k);
        if (!o) return enter(x.el, Math.min(fresh++, 8) * 40);
        const r = x.el.getBoundingClientRect(), dx = o.r.x - r.x, dy = o.r.y - r.y;
        if ((dx || dy) && !rm.matches) go(x.el, [{ translate: `${dx}px ${dy}px` }, { translate: '0 0' }], { duration: 450 });
      });
      if (old.size > 3) return;
      old.forEach(({ el, box, r }) => {
        if (!box.isConnected || !r.width) return;
        const g = el.cloneNode(true);
        g.dataset.ghost = 1; g.inert = true;
        g.style.cssText += `;position:fixed;left:${r.x}px;top:${r.y}px;width:${r.width}px;height:${r.height}px;margin:0;pointer-events:none`;
        box.append(g);
        go(g, rm.matches ? [{ opacity: 1 }, { opacity: 0 }] : [{ opacity: 1, scale: 1 }, { opacity: 0, scale: .96 }],
          { duration: EXIT, fill: 'forwards' }).onfinish = () => g.remove();
      });
    };

    /* Rolling numbers: hanya digit yang berubah */
    const last = new Map();
    const roll = () => {
      const count = {};
      $$(NUMS).forEach(el => {
        if ([...el.children].some(c => c.className !== 'rn')) return;
        const p = el.closest('[id]')?.id || '';
        const k = p + '#' + (count[p] = (count[p] || 0) + 1);
        const now = el.textContent, was = last.get(k);
        last.set(k, now);
        if (was === undefined || was === now || rm.matches) return;
        const olds = was.match(/\d/g) || [];
        let j = olds.length - (now.match(/\d/g) || []).length; // rata kanan
        el.textContent = '';
        for (const ch of now) {
          if (!/\d/.test(ch)) { el.append(ch); continue; }
          const o = olds[j++] ?? '0';
          if (o === ch) { el.append(ch); continue; }
          const s = document.createElement('span'), i = document.createElement('i');
          s.className = 'rn'; i.dataset.o = o; i.textContent = ch; s.append(i); el.append(s);
          go(i, [{ transform: 'translateY(100%)' }, { transform: 'none' }], { duration: 400 });
        }
        setTimeout(() => { if (el.textContent === now) el.textContent = now; }, 420);
      });
    };
    roll();
    new MutationObserver(() => { flip(); roll(); })
      .observe(document.body, { childList: true, subtree: true, characterData: true });
  });
})();
