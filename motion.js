// All the movement on the page. Everything still works with animations turned off.
{
  const $ = (id) => document.getElementById(id);
  const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const hero = $("hero"), top = document.querySelector(".top"), make = $("make");
  const clamp = (n) => Math.min(1, Math.max(0, n)), part = (p, a, b) => clamp((p - a) / (b - a));

  // Things that rise into view
  const seen = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("in"); seen.unobserve(e.target); } }), { threshold: 0.15 });
  const watch = () => document.querySelectorAll(".rise,.item,.word").forEach((el) => {
    if (el.classList.contains("item")) el.style.setProperty("--n", [...el.parentNode.children].indexOf(el) % 3);
    seen.observe(el);
  });
  document.addEventListener("listed", watch); watch();

  const steps = [...document.querySelectorAll("#steps li")]; let step = -1;
  // Loose cards move into three groups, then the groups get their names
  const cards = [...document.querySelectorAll(".cd")], cols = [...document.querySelectorAll(".col")], paint = ["#ff5a4f", "#ffb400", "#12b886"], used = [0, 0, 0];
  const spots = cards.map((c, i) => { const k = +c.dataset.c; return { k, x: 103 + k * 197, y: 170 + used[k]++ * 80, fx: 105 + ((i * 4) % 3) * 195 + ((i * 31) % 40) - 20, fy: 95 + Math.floor(((i * 4) % 9) / 3) * 135 + ((i * 47) % 60) - 30, r: ((i * 53) % 50) - 25 }; });
  function scene(p) {
    cards.forEach((c, i) => {
      const s = spots[i], t = part(p, 0.18 + i * 0.055, 0.3 + i * 0.055), e = t * t * (3 - 2 * t);
      c.setAttribute("transform", `translate(${s.fx + (s.x - s.fx) * e} ${s.fy + (s.y - s.fy) * e - Math.sin(e * Math.PI) * 40}) rotate(${s.r * (1 - e)}) scale(${1 + Math.sin(e * Math.PI) * 0.12})`);
      c.firstChild.style.fill = e > 0.6 ? paint[s.k] : "#1c2147"; c.lastChild.style.fill = e > 0.6 ? "#1c2147" : "#fff";
    });
    cols.forEach((c, i) => { c.firstChild.style.opacity = part(p, 0.1, 0.24); c.lastChild.style.opacity = part(p, 0.78 + i * 0.03, 0.84 + i * 0.03); });
  }
  const AT = [0, 0.25, 0.55, 0.8]; // where each step starts, from 0 to 1
  function play(p) {
    scene(p);
    const n = AT.filter((a) => p >= a).length - 1;
    if (n !== step) { step = n; steps.forEach((s, i) => s.classList.toggle("on", i === n)); make.dataset.step = n; }
  }
  function scrolled() {
    if (!still) hero.style.setProperty("--p", clamp(scrollY / (hero.offsetHeight - innerHeight > 9 ? hero.offsetHeight - innerHeight : innerHeight)).toFixed(3));
    top.classList.toggle("solid", scrollY > hero.offsetHeight - 80);
    const r = make.getBoundingClientRect(); play(clamp(-r.top / (r.height - innerHeight)));
  }
  addEventListener("scroll", scrolled, { passive: true }); addEventListener("resize", scrolled); scrolled();

  // Small things follow the pointer a little
  if (!still) hero.addEventListener("pointermove", (e) => {
    hero.style.setProperty("--mx", (e.clientX / innerWidth - 0.5).toFixed(3));
    hero.style.setProperty("--my", (e.clientY / innerHeight - 0.5).toFixed(3));
  });

  // The product flies to the order
  document.addEventListener("added", ({ detail: img }) => {
    const open = $("open");
    open.classList.remove("bump"); void open.offsetWidth; open.classList.add("bump");
    if (still || !img) return;
    const a = img.getBoundingClientRect(), b = open.getBoundingClientRect(), f = img.cloneNode();
    f.className = "fly"; f.removeAttribute("loading");
    f.style.cssText = `left:${a.left}px;top:${a.top}px;width:${a.width}px;height:${a.height}px`;
    document.body.append(f);
    const dx = b.left + b.width / 2 - a.left - a.width / 2, dy = b.top + b.height / 2 - a.top - a.height / 2;
    f.animate([{ transform: "none" }, { transform: `translate(${dx * 0.5}px,${dy * 0.5 - 120}px) rotate(180deg) scale(.7)`, offset: 0.5 }, { transform: `translate(${dx}px,${dy}px) rotate(360deg) scale(.1)`, opacity: 0.4 }], { duration: 750, easing: "ease-in-out" }).onfinish = () => f.remove();
  });
}
