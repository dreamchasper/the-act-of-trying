/* The Act of Trying: opening sequence (typed narration, flashing title, TV slides away),
   then the home page: the diorama photo with glowing points and an explanation sheet for each detail. */
(() => {
  /* ---------- opening sequence ---------- */
  const scenes = [
    { text: "I have so much to do, but..", mode: "type" },
    { text: "Why can’t I do anything?", mode: "type" },
    { text: "The Act\nOf Trying.", mode: "flash" }
  ];
  const tv = document.getElementById("tv"), screen = document.getElementById("screen");
  const box = document.getElementById("txt"), t = document.getElementById("t"), hint = document.getElementById("hint");
  const cv = document.getElementById("noise"), cx = cv.getContext("2d");
  let idx = -1, busy = false, timers = [], hintTimer = 0, left = false, raf = 0;

  /* static grain, redrawn ~15 times a second */
  const img = cx.createImageData(cv.width, cv.height);
  let last = 0;
  const grain = now => {
    raf = requestAnimationFrame(grain);
    if (now - last < 66) return; last = now;
    const d = img.data;
    for (let i = 0; i < d.length; i += 4) { const v = Math.random() * 255 | 0; d[i] = d[i+1] = d[i+2] = v; d[i+3] = 255; }
    cx.putImageData(img, 0, 0);
  };

  const later = (fn, ms) => timers.push(setTimeout(fn, ms));
  const clear = () => { timers.forEach(clearTimeout); timers = []; };
  const setText = s => { t.textContent = s; };
  const showHint = () => { clearTimeout(hintTimer); hint.classList.remove("on"); hintTimer = setTimeout(() => hint.classList.add("on"), 2600); };

  function finish() {
    clear();
    box.classList.remove("typing");
    screen.classList.remove("static", "off");
    setText(scenes[idx].text);
    busy = false;
    showHint();
  }

  function type(s) {
    box.classList.add("typing");
    let i = 0;
    const step = () => {
      i++; setText(s.slice(0, i));
      if (i >= s.length) return later(finish, 250);
      const ch = s[i - 1];
      const pause = ch === "." ? 260 : ch === "," || ch === "?" ? 320 : ch === " " ? 70 : 0;
      later(step, 55 + Math.random() * 65 + pause);
    };
    later(step, 380);
  }

  /* a few quick flashes of static, the title blinking in and out, then it holds */
  function flash(s) {
    const seq = [[0,1,1],[90,0,0],[160,1,1],[230,0,0],[380,1,1],[440,0,1],[520,1,0]];
    seq.forEach(([ms, show, stat]) => later(() => {
      setText(show ? s : "");
      screen.classList.toggle("static", !!stat);
    }, 300 + ms));
    later(finish, 1000);
  }

  function play(n) {
    clear(); idx = n; busy = true;
    hint.classList.remove("on"); clearTimeout(hintTimer);
    screen.classList.remove("off");
    const s = scenes[n];
    box.classList.toggle("title", s.mode === "flash");
    setText("");
    s.mode === "flash" ? flash(s.text) : type(s.text);
  }

  function toHome(instant) {
    if (left) return; left = true;
    clear(); clearTimeout(hintTimer);
    try { sessionStorage.setItem("aot-seen", "1"); } catch (e) {}
    const intro = document.getElementById("intro");
    document.body.classList.add("home-ready");
    if (instant) {
      cancelAnimationFrame(raf); intro.remove();
      requestAnimationFrame(() => document.body.classList.add("home-on"));
      return;
    }
    hint.classList.remove("on");
    tv.classList.add("leave");
    setTimeout(() => requestAnimationFrame(() => document.body.classList.add("home-on")), 700);
    setTimeout(() => { cancelAnimationFrame(raf); intro.remove(); }, 1300);
  }

  function advance() {
    if (left) return;
    if (busy) return finish();
    if (idx < scenes.length - 1) play(idx + 1); else toHome(false);
  }

  tv.addEventListener("click", advance);
  tv.addEventListener("keydown", e => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); advance(); } });
  document.getElementById("skip").addEventListener("click", () => toHome(false));


  /* ---------- home: the diorama and its details ---------- */
  /* x / y are percentages of the photo, so the points stay put at any screen size.
     A detail without x / y is not marked on the current draft photo: it appears in the list only.
     Order follows the viewing order: figure, light, vines, wall objects, then the rest of the room. */
  const details = [
    { name: "The figure", short: "trying to rise", x: 43.1, y: 56.2,
      body: ["The faceless figure is someone living with internal struggles. It lifts its upper body and reaches towards the light: the wish to move forward, even while feeling held back.",
             "It has no face so that anyone can bring their own experiences to it."] },
    { name: "The light", short: "something to reach", x: 87.2, y: 40,
      body: ["The light is what the figure wants to reach: a goal, a sense of hope, a better state of being, or simply the wish to move forward.",
             "What it means is left open on purpose."] },
    { name: "The lightbox", short: "distant yet present", x: 87.2, y: 76,
      body: ["The lightbox holds the light source in its own separate, illuminated space. It links the dark bedroom to the figure\u2019s reaching hand, so the light feels distant and present at the same time."],
      note: "The lightbox is still being built in this draft." },
    { name: "The vines", short: "growing from within", x: 52.8, y: 35.5,
      body: ["The black, thorn-like vines are internal obstacles: negative thoughts and emotional struggles. They grow out of the figure\u2019s chest, wrap around its body and spread through the room.",
             "As they grow, they show how inner struggles affect not only how someone feels, but their ability to take part in everyday life."] },
    { name: "Family photographs", short: "relationships & memories", x: 38.3, y: 36.0,
      body: ["The photographs are personal relationships, memories and emotional connections.",
             "The vines growing around them suggest how internal struggles can change the way someone engages with the people and memories that matter to them."] },
    { name: "Certificate and medals", short: "achievement & expectation", x: 30.3, y: 33.1,
      body: ["The certificate and medals stand for achievements, accomplishments and personal expectations: things once worked towards or reached.",
             "The vines show how hard it can become to acknowledge, or even look at, those accomplishments during periods of struggle."] },
    { name: "The clock", short: "time passing", x: 55.3, y: 24.1,
      body: ["The clock is time passing: watching it move forward while feeling unable to make the same progress yourself."] },
    { name: "The bed", short: "comfort that holds on", x: 29.4, y: 59.5,
      body: ["The bed is familiarity, comfort and a personal safe space. It is somewhere to rest, but it can also become a place that is hard to leave when someone is struggling.",
             "The bed itself is passive. The vines, not the bed, are what hold the figure back."] },
    { name: "Books", short: "unfinished learning", x: 11.6, y: 39.5,
      body: ["The books are learning, responsibilities and unfinished activities. Where they sit around the room suggests tasks that were started, postponed or left unattended."] },
    { name: "Opened laptop", short: "work still waiting", x: 17.4, y: 60.5,
      body: ["The laptop is work, study and responsibilities still waiting to be done. Leaving it open suggests an intention to begin or continue something, even if it hasn\u2019t been finished."] },
    { name: "Opened journal", short: "thoughts left unfinished",
      body: ["The journal is personal thoughts, reflection and emotional expression. Its unfinished pages suggest thoughts that have been hard to organise or put fully into words."] },
    { name: "Undone laundry", short: "small routines slipping",
      body: ["The laundry is the small, everyday routines that get neglected. It shows how even simple tasks can feel overwhelming or hard to manage during periods of depression."] },
    { name: "Shelves and belongings", short: "an ordinary room",
      body: ["The shelves and everyday belongings make the space an ordinary, personal bedroom. That ordinariness is what makes the figure\u2019s internal struggle stand out."] }
  ];

  /* Bahasa Melayu versions of each detail (AI-assisted translation), in the same order as above */
  const detailsMs = [
    { name: "Figura", short: "cuba untuk bangkit",
      body: ["Figura tanpa wajah ini ialah seseorang yang sedang bergelut dengan perjuangan dalaman. Ia mengangkat bahagian atas badannya dan menggapai ke arah cahaya: keinginan untuk melangkah ke hadapan, walaupun berasa terhalang.",
             "Ia tidak berwajah supaya sesiapa sahaja dapat mengaitkan pengalaman mereka sendiri dengannya."] },
    { name: "Cahaya", short: "sesuatu untuk digapai",
      body: ["Cahaya ialah apa yang ingin dicapai oleh figura: satu matlamat, satu harapan, keadaan diri yang lebih baik, atau sekadar keinginan untuk melangkah ke hadapan.",
             "Maknanya sengaja dibiarkan terbuka."] },
    { name: "Kotak lampu", short: "jauh tetapi tetap ada",
      body: ["Kotak lampu menempatkan sumber cahaya dalam ruangnya sendiri yang berasingan dan bercahaya. Ia menghubungkan bilik tidur yang gelap dengan tangan figura yang menggapai, supaya cahaya terasa jauh dan dekat pada masa yang sama."],
      note: "Kotak lampu masih dalam pembinaan dalam draf ini." },
    { name: "Sulur", short: "tumbuh dari dalam",
      body: ["Sulur hitam seperti duri ialah rintangan dalaman: fikiran negatif dan pergelutan emosi. Ia tumbuh dari dada figura, membelit badannya dan merebak ke seluruh bilik.",
             "Apabila ia tumbuh, ia menunjukkan bagaimana perjuangan dalaman bukan sahaja menjejaskan perasaan seseorang, tetapi juga keupayaannya untuk menjalani kehidupan seharian."] },
    { name: "Gambar keluarga", short: "hubungan & kenangan",
      body: ["Gambar-gambar ini ialah hubungan peribadi, kenangan dan ikatan emosi.",
             "Sulur yang tumbuh di sekelilingnya membayangkan bagaimana perjuangan dalaman boleh mengubah cara seseorang berhubung dengan orang dan kenangan yang penting baginya."] },
    { name: "Sijil dan pingat", short: "pencapaian & harapan",
      body: ["Sijil dan pingat melambangkan pencapaian, kejayaan dan harapan peribadi: perkara yang pernah diusahakan atau dicapai.",
             "Sulur itu menunjukkan betapa sukarnya untuk mengakui, atau sekadar melihat, pencapaian tersebut ketika sedang bergelut."] },
    { name: "Jam", short: "masa yang berlalu",
      body: ["Jam ialah masa yang berlalu: melihatnya terus bergerak ke hadapan sambil berasa tidak mampu membuat kemajuan yang sama."] },
    { name: "Katil", short: "selesa tetapi sukar ditinggalkan",
      body: ["Katil ialah kebiasaan, keselesaan dan ruang selamat peribadi. Ia tempat untuk berehat, tetapi ia juga boleh menjadi tempat yang sukar ditinggalkan apabila seseorang sedang bergelut.",
             "Katil itu sendiri pasif. Sulur, bukan katil, yang menghalang figura itu."] },
    { name: "Buku", short: "pembelajaran yang belum selesai",
      body: ["Buku-buku ini ialah pembelajaran, tanggungjawab dan aktiviti yang belum selesai. Kedudukannya di sekitar bilik membayangkan tugasan yang telah dimulakan, ditangguhkan atau dibiarkan."] },
    { name: "Komputer riba yang terbuka", short: "kerja yang masih menunggu",
      body: ["Komputer riba ialah kerja, pelajaran dan tanggungjawab yang masih menunggu untuk disiapkan. Keadaannya yang terbuka membayangkan niat untuk memulakan atau meneruskan sesuatu, walaupun ia belum selesai."] },
    { name: "Jurnal yang terbuka", short: "fikiran yang belum selesai",
      body: ["Jurnal ialah fikiran peribadi, renungan dan luahan emosi. Halamannya yang belum selesai membayangkan fikiran yang sukar disusun atau diluahkan sepenuhnya."] },
    { name: "Pakaian yang belum diuruskan", short: "rutin kecil yang terabai",
      body: ["Pakaian ini ialah rutin harian kecil yang terabai. Ia menunjukkan bagaimana tugasan yang mudah pun boleh terasa membebankan atau sukar diuruskan ketika kemurungan."] },
    { name: "Rak dan barang peribadi", short: "bilik yang biasa",
      body: ["Rak dan barang harian menjadikan ruang ini sebuah bilik tidur yang biasa dan peribadi. Kebiasaan itulah yang menjadikan perjuangan dalaman figura lebih ketara."] }
  ];
  details.forEach((d, i) => { d.ms = detailsMs[i]; });

  /* interface words that are built in script */
  const UI = {
    en: { of: "of", unmarked: "Not marked on this draft photo.", close: "Close", toggle: "BM", toggleLabel: "Baca dalam Bahasa Melayu",
          titles: { home: "The Act of Trying", concept: "The Concept — The Act of Trying", "behind-the-scenes": "Behind The Scenes — The Act of Trying" },
          photo: "Work-in-progress photo of the miniature bedroom diorama: a white faceless figure on a bed reaching forward, wire vines climbing the wall to photographs, a certificate and a clock, shelves of books, a bedside table with a laptop, and an empty lightbox compartment on the right." },
    ms: { of: "daripada", unmarked: "Belum ditandakan pada gambar draf ini.", close: "Tutup", toggle: "EN", toggleLabel: "Read in English",
          titles: { home: "The Act of Trying", concept: "Konsep — The Act of Trying", "behind-the-scenes": "Di Sebalik Tabir — The Act of Trying" },
          photo: "Gambar draf diorama bilik tidur miniatur: figura putih tanpa wajah di atas katil sedang menggapai ke hadapan, sulur wayar memanjat dinding ke arah gambar, sijil dan jam, rak buku, meja sisi katil dengan komputer riba, dan ruang kotak lampu yang masih kosong di sebelah kanan." }
  };
  let lang = "en";
  try { if (localStorage.getItem("aot-lang") === "ms") lang = "ms"; } catch (e) {}
  const T = d => (lang === "ms" && d.ms) ? d.ms : d;

  const frame = document.getElementById("frame"), pan = document.getElementById("pan");
  const pts = document.getElementById("pts"), list = document.getElementById("list");
  const sheet = document.getElementById("sheet"), shBody = document.getElementById("sh-body");
  const shTitle = document.getElementById("sh-title"), shCount = document.getElementById("sh-count");
  let cur = -1, lastFocus = null;
  sheet.inert = true;

  /* build points and list from the data (text set with textContent, never as markup) */
  details.forEach((d, i) => {
    if (d.x !== undefined) {
      const b = document.createElement("button");
      b.className = "pt"; b.style.left = d.x + "%"; b.style.top = d.y + "%";
      b.addEventListener("click", () => open(i));
      pts.appendChild(b);
      d.el = b;
    }

    const li = document.createElement("li"), lb = document.createElement("button");
    const n = document.createElement("b"), s = document.createElement("span");
    lb.append(n, s);
    d.nameEl = n; d.shortEl = s;
    lb.addEventListener("click", () => { open(i); if (d.x !== undefined) frame.scrollIntoView({ behavior: "smooth", block: "start" }); });
    li.appendChild(lb); list.appendChild(li);
  });
  const listEls = [...list.querySelectorAll("button")];

  /* zoom the photo towards the chosen point; more on narrow screens where the photo is small */
  function zoomTo(d) {
    const W = frame.clientWidth, H = frame.clientHeight;
    const s = d ? (W < 600 ? 2.1 : W < 900 ? 1.7 : 1.35) : 1;
    let tx = 0, ty = 0;
    if (d) {
      tx = Math.min(0, Math.max(W - W * s, W / 2 - d.x / 100 * W * s));
      ty = Math.min(0, Math.max(H - H * s, H / 2 - d.y / 100 * H * s));
    }
    pan.style.transform = `translate(${tx}px,${ty}px) scale(${s})`;
    pan.style.setProperty("--s", s);
  }

  function open(i) {
    const firstOpen = cur === -1;
    if (firstOpen) lastFocus = document.activeElement;
    cur = (i + details.length) % details.length;
    const d = details[cur], tx = T(d);
    shTitle.textContent = tx.name;
    shCount.textContent = `${cur + 1} ${UI[lang].of} ${details.length}`;
    shBody.replaceChildren(...tx.body.map(p => { const el = document.createElement("p"); el.textContent = p; return el; }));
    const note = tx.note || (d.x === undefined ? UI[lang].unmarked : "");
    if (note) { const el = document.createElement("p"); el.className = "note"; el.textContent = note; shBody.appendChild(el); }
    shBody.scrollTop = 0;
    const marked = d.x !== undefined;
    if (marked) { frame.style.setProperty("--x", d.x + "%"); frame.style.setProperty("--y", d.y + "%"); }
    frame.classList.toggle("focus", marked);
    details.forEach((x, k) => x.el && x.el.classList.toggle("on", k === cur));
    listEls.forEach((p, k) => p.setAttribute("aria-current", k === cur));
    zoomTo(marked ? d : null);
    sheet.style.removeProperty("--drag");
    sheet.classList.add("open"); sheet.setAttribute("aria-hidden", "false"); sheet.inert = false;
    if (firstOpen) document.getElementById("sh-close").focus({ preventScroll: true });
  }

  function close() {
    if (cur === -1) return;
    cur = -1;
    sheet.classList.remove("open"); sheet.setAttribute("aria-hidden", "true"); sheet.inert = true;
    sheet.style.removeProperty("--drag");
    frame.classList.remove("focus");
    details.forEach(x => x.el && x.el.classList.remove("on"));
    listEls.forEach(p => p.setAttribute("aria-current", false));
    zoomTo(null);
    if (lastFocus && document.contains(lastFocus)) lastFocus.focus({ preventScroll: true });
  }

  document.getElementById("sh-close").addEventListener("click", close);
  document.getElementById("sh-prev").addEventListener("click", () => open(cur - 1));
  document.getElementById("sh-next").addEventListener("click", () => open(cur + 1));
  document.addEventListener("keydown", e => {
    if (cur === -1) return;
    if (e.key === "Escape") close();
    else if (e.key === "ArrowRight") open(cur + 1);
    else if (e.key === "ArrowLeft") open(cur - 1);
  });
  /* tapping the photo outside a point closes the sheet */
  frame.addEventListener("click", e => { if (!e.target.closest(".pt")) close(); });
  window.addEventListener("resize", () => { const d = details[cur]; zoomTo(d && d.x !== undefined ? d : null); });

  /* swipe the sheet down to close it (phones) */
  const grab = document.getElementById("grab");
  let y0 = null;
  grab.addEventListener("pointerdown", e => { y0 = e.clientY; sheet.classList.add("dragging"); grab.setPointerCapture(e.pointerId); });
  grab.addEventListener("pointermove", e => { if (y0 !== null) sheet.style.setProperty("--drag", Math.max(0, e.clientY - y0) + "px"); });
  const end = e => {
    if (y0 === null) return;
    const dy = e.clientY - y0; y0 = null;
    sheet.classList.remove("dragging");
    if (dy > 70) close(); else sheet.style.removeProperty("--drag");
  };
  grab.addEventListener("pointerup", end);
  grab.addEventListener("pointercancel", end);

  /* ---------- pages: #concept and #behind-the-scenes, everything else is home ---------- */
  const views = ["home", "concept", "behind-the-scenes"];
  const navLinks = [...document.querySelectorAll("#nav a")];
  const current = () => { const h = location.hash.slice(1); return views.includes(h) ? h : "home"; };
  let shown = null;
  function route() {
    const v = current();
    if (v === shown) return;
    const first = shown === null;
    shown = v;
    close();
    views.forEach(name => {
      const el = document.getElementById("v-" + name);
      el.hidden = name !== v;
      el.classList.remove("enter");
      if (name === v && !first) { void el.offsetWidth; el.classList.add("enter"); }
    });
    navLinks.forEach(a => a.dataset.v === v ? a.setAttribute("aria-current", "page") : a.removeAttribute("aria-current"));
    document.body.classList.toggle("on-home", v === "home");
    document.title = UI[lang].titles[v];
    if (!first) window.scrollTo(0, 0);
  }
  window.addEventListener("hashchange", () => { if (!left) toHome(true); route(); });

  /* Behind The Scenes video: set data-youtube="VIDEO_ID" on #video in index.html */
  const video = document.getElementById("video");
  const yt = (video.dataset.youtube || "").trim();
  if (/^[\w-]{6,20}$/.test(yt)) {
    const f = document.createElement("iframe");
    f.src = "https://www.youtube-nocookie.com/embed/" + yt;
    f.title = "Behind the scenes video";
    f.allow = "accelerometer; encrypted-media; gyroscope; picture-in-picture; fullscreen";
    f.allowFullscreen = true;
    document.querySelectorAll("[data-video]").forEach(box => box.replaceChildren(f.cloneNode()));
  }

  /* ---------- language switch ---------- */
  const langBtn = document.getElementById("lang");
  function applyLang() {
    document.documentElement.lang = lang;
    const u = UI[lang];
    langBtn.textContent = u.toggle;
    langBtn.setAttribute("aria-label", u.toggleLabel);
    document.getElementById("sh-close").setAttribute("aria-label", u.close);
    document.getElementById("photo").setAttribute("aria-label", u.photo);
    details.forEach(d => {
      const tx = T(d);
      d.nameEl.textContent = tx.name; d.shortEl.textContent = tx.short;
      if (d.el) d.el.setAttribute("aria-label", tx.name);
    });
    if (shown) document.title = u.titles[shown];
    if (cur !== -1) open(cur);
  }
  langBtn.addEventListener("click", () => {
    lang = lang === "en" ? "ms" : "en";
    try { localStorage.setItem("aot-lang", lang); } catch (e) {}
    applyLang();
  });

  /* ---------- start ---------- */
  applyLang();
  route();
  /* a direct link to a page, or a visitor who already watched the intro this session, skips straight in */
  let seen = false;
  try { seen = sessionStorage.getItem("aot-seen") === "1"; } catch (e) {}
  if (seen || current() !== "home") toHome(true);
  else {
    raf = requestAnimationFrame(grain);
    setTimeout(() => { if (idx === -1) play(0); }, 500);
    tv.focus({ preventScroll: true });
  }

  /* ---------- keep the artwork assets from being saved casually ---------- */
  document.addEventListener("contextmenu", e => e.preventDefault());
  document.addEventListener("dragstart", e => e.preventDefault());
  document.addEventListener("keydown", e => {
    if ((e.ctrlKey || e.metaKey) && ["s", "u", "p"].includes(e.key.toLowerCase())) e.preventDefault();
  });
})();
