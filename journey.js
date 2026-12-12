(() => {
  "use strict";
  const chapters = [...document.querySelectorAll("main > .chapter")];
  const hero = document.querySelector(".hero");
  const root = document.documentElement;
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  const red = "#e1182b";
  const TAU = Math.PI * 2;
  const clamp = (n, min, max) => Math.max(min, Math.min(max, n));
  const destinations = [
    "К программам", "Об Академии и видео", "К экспертам и команде",
    "К преимуществам", "К формату обучения", "К отзывам",
    "К новостям", "К документам", "К контактам"
  ];

  function make(tag, className, parent) {
    const node = document.createElement(tag);
    node.className = className;
    parent?.append(node);
    return node;
  }

  // Each chapter has its own architectural composition in the same white space.
  const compositions = [
    { type: "gates", offset: .1 }, { type: "orbit", offset: .55 },
    { type: "towers", offset: -.32 }, { type: "arches", offset: .28 },
    { type: "stairs", offset: -.15 }, { type: "ribbons", offset: .68 },
    { type: "screens", offset: .18 }, { type: "archive", offset: -.5 },
    { type: "beacon", offset: .2 }
  ];
  const rail = make("nav", "journey-rail", document.body);
  rail.setAttribute("aria-label", "Разделы Академии");
  const railTitle = make("span", "journey-current", rail);
  railTitle.setAttribute("aria-hidden", "true");
  const stops = make("div", "journey-stops", rail);
  const links = [hero, ...chapters].map((chapter, i) => {
    const link = make("a", "journey-stop", stops);
    link.href = "#" + chapter.id;
    const label = i === 0 ? "Академия ИНФИНИТУМ" : chapter.querySelector("h2").textContent.trim();
    link.setAttribute("aria-label", label);
    link.title = label;
    return { link, label };
  });

  const shots = chapters.map((chapter, i) => {
    const content = chapter.querySelector(".wrap");
    const intro = make("div", "journey-shot");
    const opening = document.createElement("div");
    opening.className = "journey-opening";
    const heading = content.querySelector("h2");
    const eyebrow = content.querySelector(":scope > .eyeline");
    const canvas = make("canvas", "journey-canvas", intro);
    canvas.setAttribute("aria-hidden", "true");
    intro.append(opening);
    if (eyebrow) opening.append(eyebrow);
    opening.append(heading);
    chapter.prepend(intro);
    content.id = chapter.id + "-content";
    content.classList.add("journey-content");
    const read = make("a", "journey-read", opening);
    read.href = "#" + content.id;
    read.textContent = destinations[i];
    const frame = make("div", "journey-frame", intro);
    frame.setAttribute("aria-hidden", "true");
    return { intro, canvas, context: canvas.getContext("2d"), chapter, ...compositions[i] };
  });
  root.classList.add("has-journey");

  function project(point, camera) {
    const [x, y, z] = point;
    const depth = Math.max(1.8, z + camera.z);
    const scale = camera.unit / depth;
    return [
      camera.x + (x - camera.panX * z * .55) * scale,
      camera.y + (y + camera.panY * z * .35) * scale
    ];
  }

  function drawPath(ctx, camera, points, stroke, width, fill) {
    ctx.beginPath();
    points.forEach((point, i) => {
      const [x, y] = project(point, camera);
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    });
    if (fill) {
      ctx.closePath();
      ctx.fillStyle = fill;
      ctx.fill();
    }
    if (stroke) {
      ctx.strokeStyle = stroke;
      ctx.lineWidth = width;
      ctx.stroke();
    }
  }

  function box(ctx, cam, x, y, z, w, h, d, accent = false) {
    const a = [x, y, z], b = [x + w, y, z], c = [x + w, y + h, z], e = [x, y + h, z];
    const A = [x, y, z + d], B = [x + w, y, z + d], C = [x + w, y + h, z + d];
    const border = "#dadcdf";
    const [left, top] = project(a, cam);
    const [right, bottom] = project(c, cam);
    const face = ctx.createLinearGradient(left, top, right, bottom);
    face.addColorStop(0, "#ffffff");
    face.addColorStop(1, "#f0f2f5");
    drawPath(ctx, cam, [a, A, B, b, a], border, 1, "#ffffff");
    drawPath(ctx, cam, [b, B, C, c, b], border, 1, "#e6e8ed");
    drawPath(ctx, cam, [a, b, c, e, a], border, 1, face);
    if (accent) drawPath(ctx, cam, [a, b, c], red, 2.2);
  }

  function ring(ctx, cam, radius, z, aspect, angle, thickness, accent) {
    const points = [];
    for (let i = 0; i <= 72; i++) {
      const t = TAU * i / 72;
      points.push([Math.cos(t) * radius * Math.cos(angle), Math.sin(t) * radius * aspect,
        z + Math.cos(t) * radius * Math.sin(angle)]);
    }
    drawPath(ctx, cam, points, accent ? red : "#d5d8dc", thickness);
  }

  function render(shot, phase, progress) {
    const { canvas, context: ctx, type, chapter } = shot;
    if (!ctx) return;
    const w = canvas.clientWidth, h = canvas.clientHeight;
    if (!w || !h) return;
    const dpr = Math.min(devicePixelRatio || 1, 1.75);
    if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(h * dpr)) {
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
    }
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, w, h);
    const small = w < 680;
    const cam = {
      x: w * (small ? .56 : w >= 1000 && chapter.matches(".about, .news") ? .33 : .71) + pointer.x * 17,
      y: h * (small ? .37 : .49) + pointer.y * 14 + (progress - .5) * h * .16,
      z: 9.45 - progress * 3.15, unit: Math.min(w * 1.45, h * 2.15),
      panX: shot.offset + pointer.x * .27 + Math.sin(phase) * .13,
      panY: pointer.y * .25
    };
    // The floor horizon stays consistent while the camera travels between compositions.
    for (let i = -10; i <= 10; i++) {
      drawPath(ctx, cam, [[i, 2.25, -1.8], [i, 2.25, 36]], "#e7e9ec", 1);
    }
    for (let z = 34; z >= -1; z -= 2.5) {
      drawPath(ctx, cam, [[-14, 2.25, z], [14, 2.25, z]], "#e7e9ec", 1);
    }
    switch (type) {
      case "gates":
      case "arches":
        for (let i = 11; i >= 0; i--) {
          const z = i * 1.42 - .7;
          const x = type === "arches" ? Math.sin(i * .48 + phase) * 1.02 : i * .14;
          const points = [[x - 2.1, 2.22, z], [x - 2.1, -1.25, z], [x - 1.22, -2.04, z],
            [x + 1.18, -2.04, z], [x + 2.1, -1.21, z], [x + 2.1, 2.22, z]];
          drawPath(ctx, cam, points, i % 4 === 0 ? red : "#cfd2d6", i % 4 === 0 ? 2.7 : 1.5);
        }
        break;
      case "orbit":
      case "ribbons":
        for (let i = 12; i >= 0; i--) {
          ring(ctx, cam, 1.45 + i * .11, .1 + i * .45, .82,
            phase * .75 + i * (type === "orbit" ? .2 : .38), i % 5 === 0 ? 2.55 : 1.3, i % 5 === 0);
        }
        break;
      case "towers":
      case "archive":
        for (let row = 4; row >= 0; row--) {
          for (let col = 0; col < 5; col++) {
            const h = type === "archive" ? 2.2 + (4 - row) * .16 : 1.25 + (Math.sin(row * 2 + col * 1.6) + 1) * 1.45;
            box(ctx, cam, col * .95 - 2.3, 2.23 - h, row * 2.35, .64, h, 1.24, (row + col * 2) % 7 === 0);
          }
        }
        break;
      case "stairs":
        for (let i = 11; i >= 0; i--) {
          const h = .24 + i * .31;
          box(ctx, cam, -.9 + i * .23, 2.24 - h, i * .92, 2.15, h, .88, i % 4 === 0);
        }
        break;
      case "screens":
        for (let i = 9; i >= 0; i--) {
          box(ctx, cam, (i % 2 ? .04 : -2.5) + i * .13, -1.7 + .28 * Math.sin(i + phase),
            i * 1.18, 2.3, 1.45, .2, i % 3 === 0);
        }
        break;
      case "beacon":
        for (let i = 13; i >= 0; i--) {
          ring(ctx, cam, 2.24, i * .76, .95, phase * .25, i % 4 === 0 ? 2.9 : 1.2, i % 4 === 0);
        }
        drawPath(ctx, cam, [[0, -2.7, 1.4], [0, 2.24, 1.4]], red, 2.1);
        break;
    }
    for (let i = 0; i < 42; i++) {
      const z = (i * 7.21 + phase * 4.2) % 23;
      const [x, y] = project([Math.sin(i * 6.42) * 5.8, Math.cos(i * 8.73) * 2.55, z], cam);
      ctx.fillStyle = i % 7 === 0 ? "#df2339" : "#cdd0d4";
      const size = Math.max(1, 3.2 - z * .1);
      ctx.fillRect(x, y, size, size);
    }
  }

  const pointer = { x: 0, y: 0, aimX: 0, aimY: 0 };
  for (const { intro } of shots) {
    intro.addEventListener("pointermove", event => {
      if (event.pointerType !== "mouse") return;
      const rect = intro.getBoundingClientRect();
      pointer.aimX = (event.clientX - rect.left) / rect.width * 2 - 1;
      pointer.aimY = (event.clientY - rect.top) / rect.height * 2 - 1;
    });
    intro.addEventListener("pointerleave", () => { pointer.aimX = pointer.aimY = 0; });
  }
  let frame = 0, active = -1, lastTime = -1;
  const moving = () => !reduced.matches && !root.classList.contains("still");
  function update(now) {
    frame = 0;
    const motion = moving();
    pointer.x += (pointer.aimX - pointer.x) * .08;
    pointer.y += (pointer.aimY - pointer.y) * .08;
    let visible = false;
    let next = 0;
    const h = window.innerHeight;
    shots.forEach((shot, i) => {
      const rect = shot.intro.getBoundingClientRect();
      if (rect.top <= h * .55) next = i + 1;
      if (rect.bottom < 0 || rect.top > h) return;
      visible = true;
      const travel = clamp((h - rect.top) / (h + rect.height), 0, 1);
      if (motion) shot.intro.style.setProperty("--travel", travel);
      if (!motion || now - lastTime >= 24) render(shot, motion ? now * .00032 : 0, motion ? travel : .5);
    });
    if (next !== active) {
      if (active >= 0) links[active].link.removeAttribute("aria-current");
      links[next].link.setAttribute("aria-current", "location");
      railTitle.textContent = links[next].label;
      rail.classList.toggle("journey-visible", next !== 0);
      active = next;
    }
    if (!motion || now - lastTime >= 24) lastTime = now;
    if (motion && visible && !document.hidden) request();
  }
  function request() {
    if (!frame) frame = requestAnimationFrame(update);
  }
  function cut(event) {
    const link = event.target.closest("a[href^='#']");
    if (!link || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    const target = document.getElementById(link.hash.slice(1));
    if (!target || !moving() || !document.startViewTransition) return;
    event.preventDefault();
    const transition = document.startViewTransition(() => {
      if (location.hash !== link.hash) history.pushState(null, "", link.hash);
      target.scrollIntoView({ behavior: "instant" });
      target.tabIndex = -1;
      target.focus({ preventScroll: true });
      cancelAnimationFrame(frame);
      update(performance.now() + 24);
    });
    transition.ready.catch(() => {});
  }
  rail.addEventListener("click", cut);
  document.querySelector("#map nav").addEventListener("click", cut);
  addEventListener("scroll", request, { passive: true });
  addEventListener("resize", request);
  reduced.addEventListener("change", request);
  document.addEventListener("visibilitychange", request);
  new MutationObserver(request).observe(root, { attributes: true, attributeFilter: ["class"] });
  request();
})();
