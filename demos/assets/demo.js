// Shared by every demo page: prints the page's own CSS in the code column,
// turns the key line on and off, slows every animation down, and refreshes
// the live readout. Each page then adds its own script that uses `demo`.
//
// Page contract:
//   <style id="demo-css">  the trick (printed)
//   <style id="key-on">    the key line(s); the switch disables this block
//   <style id="key-off">   optional: what replaces the key line when it is off
//   <button id="key-btn" role="switch" aria-checked="true">
//   <pre id="code">, <pre id="readout">, <div class="speed"> (all optional)
//   <body data-key-first>  prints the key block before the rest
window.demo = (() => {
  const $ = (s) => document.querySelector(s);
  const on = $("#key-on");
  const off = $("#key-off");
  const code = $("#code");
  const btn = $("#key-btn");
  const keyFirst = document.body.hasAttribute("data-key-first");
  const listeners = [];
  const readers = [];
  let keyOn = true;
  let rate = 1;

  const esc = (s) =>
    s.replace(/[&<>]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;" })[c]);
  const span = (cls, s) => (s ? `<span class="${cls}">${esc(s)}</span>` : "");

  const dedent = (s) => {
    const lines = s.replace(/^\s*\n/, "").replace(/\s+$/, "").split("\n");
    const ind = Math.min(
      ...lines.filter((l) => l.trim()).map((l) => l.match(/^\s*/)[0].length),
    );
    return lines.map((l) => l.slice(ind));
  };

  // Values: variables and at-words in black, punctuation light, the rest grey.
  const value = (s) =>
    s
      .split(/(--[\w-]+|[(),;{}]|\s+)/)
      .map((t) =>
        !t
          ? ""
          : /^--/.test(t)
            ? span("t-s", t)
            : /^[(),;{}]$/.test(t)
              ? span("t-u", t)
              : /^\s+$/.test(t)
                ? t
                : span("t-v", t),
      )
      .join("");

  // Declarations: `name: value;` with the name in black.
  const body = (s) => {
    let out = "";
    let rest = s;
    const re = /(^|[\s{;])([\w-]+)(\s*:(?!:)\s*)([^;{}]*)(;?)/;
    let m;
    while ((m = re.exec(rest))) {
      out += value(rest.slice(0, m.index) + m[1]);
      out += span("t-s", m[2]) + span("t-u", m[3].replace(/\s+$/, "")) +
        (m[3].match(/\s+$/)?.[0] ?? "") + value(m[4]) + span("t-u", m[5]);
      rest = rest.slice(m.index + m[0].length);
    }
    return out + value(rest);
  };

  // A selector or at-rule prelude, up to `{`.
  const prelude = (s) => {
    const at = s.match(/^(\s*)(@[\w-]+)(.*)$/);
    if (at) {
      const params = at[3].replace(/\(([^()]*)\)/g, "\u0000$1\u0001");
      return at[1] + span("t-s", at[2]) +
        params
          .split(/(\u0000[^\u0001]*\u0001)/)
          .map((p) =>
            p.startsWith("\u0000")
              ? span("t-u", "(") + body(p.slice(1, -1)) + span("t-u", ")")
              : value(p),
          )
          .join("");
    }
    return s.split(/([,>+~])/).map((p) => (/^[,>+~]$/.test(p) ? span("t-u", p) : span("t-s", p))).join("");
  };

  const line = (l) =>
    l
      .split(/(\/\*.*?\*\/)/)
      .map((part, i) => {
        if (i % 2) return span("t-c", part);
        const brace = part.indexOf("{");
        const looksLikeDecl = /^\s*[\w-]+\s*:(?!:)/.test(part);
        if (brace >= 0 && !looksLikeDecl)
          return prelude(part.slice(0, brace)) + span("t-u", "{") + body(part.slice(brace + 1));
        if (!looksLikeDecl && /^\s*[.#:\[\w*][^:;]*,\s*$/.test(part) && !/\d/.test(part))
          return prelude(part);
        return body(part);
      })
      .join("");

  const block = (lines, cls) =>
    `<span class="${cls}" style="display:block">` +
    lines.map((l) => `<span class="ln">${l.trim() ? line(l) : " "}</span>`).join("") +
    "</span>";

  function render() {
    if (!code) return;
    const base = dedent($("#demo-css").textContent);
    const onL = on && dedent(on.textContent);
    const offL = off && dedent(off.textContent);
    let key = "";
    if (onL) {
      if (keyOn) key = block(onL, "key");
      else if (offL) key = block(offL, "key swap");
      else key = block(onL.map((l) => (l.trim() ? l.replace(/^(\s*)(.*)$/, "$1/* $2 */") : l)), "key off");
    }
    const gap = '<span class="gap"></span>';
    code.innerHTML = keyFirst
      ? key + gap + block(base, "base")
      : block(base, "base") + gap + key;
  }

  function setKey(v) {
    keyOn = v;
    if (on) on.disabled = !v;
    if (off) off.disabled = v;
    btn?.setAttribute("aria-checked", String(v));
    render();
    listeners.forEach((f) => f(v));
  }
  btn?.addEventListener("click", () => setKey(!keyOn));

  document.querySelectorAll(".speed button").forEach((b) =>
    b.addEventListener("click", () => {
      rate = +b.dataset.rate;
      document
        .querySelectorAll(".speed button")
        .forEach((x) => x.setAttribute("aria-pressed", String(x === b)));
    }),
  );

  // Slow motion: playbackRate on every time-based animation (CSS animations,
  // transitions, view transitions). Scroll-driven ones are left alone.
  function applyRate() {
    for (const a of document.getAnimations()) {
      if (a.timeline !== document.timeline) continue;
      if (a.playbackRate !== rate) a.playbackRate = rate;
    }
  }
  (function frame() {
    applyRate();
    requestAnimationFrame(frame);
  })();
  for (const type of ["animationstart", "transitionrun"])
    document.addEventListener(type, applyRate, true);
  setInterval(() => {
    applyRate();
    const out = $("#readout");
    if (out && readers.length)
      out.textContent = readers
        .map((f) => {
          try {
            return f();
          } catch (e) {
            return "readout error: " + e.message;
          }
        })
        .join("\n");
  }, 80);
  render();

  return {
    get keyOn() { return keyOn; },
    get rate() { return rate; },
    setKey,
    render,
    applyRate,
    onToggle: (f) => listeners.push(f),
    readout: (f) => readers.push(f),
    restart(el, cls) {
      el.classList.remove(cls);
      void el.offsetWidth;
      el.classList.add(cls);
    },
    wait: (ms) => new Promise((r) => setTimeout(r, ms / rate)),
    tx: (el) => new DOMMatrixReadOnly(getComputedStyle(el).transform).m41,
    ty: (el) => new DOMMatrixReadOnly(getComputedStyle(el).transform).m42,
    fmt: (n, d = 1) => (Math.abs(n) < 1e-9 ? 0 : n).toFixed(d),
  };
})();
