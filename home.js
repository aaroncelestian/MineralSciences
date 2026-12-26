{
const $ = (s) => document.querySelector(s);
const $$ = (s) => [...document.querySelectorAll(s)];
const top_ = $("#top");
const menu = $(".menu");

if (top_) {
  const stick = () => top_.classList.toggle("stuck", scrollY > 30);
  addEventListener("scroll", stick, { passive: true });
  stick();
}

if (top_ && menu) {
  const setMenu = (open) => {
    top_.classList.toggle("open", open);
    menu.setAttribute("aria-expanded", open);
  };
  menu.onclick = () => setMenu(!top_.classList.contains("open"));
  $$("#nav a").forEach((a) => a.addEventListener("click", () => setMenu(false)));
  addEventListener("keydown", (e) => e.key === "Escape" && setMenu(false));
}

const press = (btns, b) => btns.forEach((x) => x.setAttribute("aria-pressed", x === b));

const zb = $$(".zoom button");
const zi = $$(".zoom img");
zb.forEach((b, n) => {
  b.onclick = () => {
    press(zb, b);
    zi.forEach((im, i) => {
      im.loading = "eager";
      im.className = i === n ? "on" : i < n ? "past" : "";
    });
  };
});

const notes = {
  lokelma: "Sodium zirconium cyclosilicate, sold as Lokelma, swapping hydrogen for potassium. Drag to turn it.",
  halite: "Brine pockets in a growing salt crystal, with microbes inside. This model is illustrative.",
  shell15: "DNA in a calcium oxalate solution, where life meets the mineral in most kidney stones. Drag to turn it.",
  quartz: "Quartz as an X-ray diffractometer sees it: each point is a reflection. Drag to turn it.",
};
const frame = $("#model");
const mb = $$("[data-m]");
if (frame) {
  new IntersectionObserver(
    (entries, observer) => {
      if (entries.some((entry) => entry.isIntersecting)) {
        if (!frame.src) frame.src = frame.dataset.src;
        observer.disconnect();
      }
    },
    { rootMargin: "500px" }
  ).observe(frame);
}
mb.forEach((b) => {
  b.onclick = () => {
    press(mb, b);
    const note = $("#mnote");
    if (note) note.textContent = notes[b.dataset.m];
    const current = $("#model");
    if (!current) return;
    const next = current.cloneNode();
    next.src = "model.html#" + b.dataset.m;
    current.replaceWith(next);
  };
});

const videos = {
  eldorado: {
    src: "https://www.youtube-nocookie.com/embed/cZNgRjP-93U",
    title: "Gold: exploring and mining in Montana",
    note: 'El Dorado Bar on the Missouri River: black sand, placer gold, and the record a river leaves behind. <a href="https://www.youtube.com/watch?v=cZNgRjP-93U">Watch on YouTube</a>.',
  },
  countyology: {
    src: "https://www.youtube-nocookie.com/embed/44BXfaC_6R8",
    title: "LA Countyology: Mineralogy with Dr. Aaron Celestian",
    note: 'A walk through the mineral lab: kidney stones, lithium, and life sealed in salt. <a href="https://www.youtube.com/watch?v=44BXfaC_6R8">Watch on YouTube</a>.',
  },
  unearthed: {
    src: "https://www.youtube-nocookie.com/embed/8IzHo9JlY5E",
    title: "Marvel At Some Of The Rarest And Most Spectacular Mineral Specimens Ever Discovered",
    note: 'A walk through Unearthed: Raw Beauty with favorite specimens from the exhibition. <a href="https://www.youtube.com/watch?v=8IzHo9JlY5E">Watch on YouTube</a>.',
  },
};
const video = $("#video");
const vb = $$("[data-v]").filter((el) => el.tagName === "BUTTON");
const showVideo = (id) => {
  const item = videos[id];
  if (!video || !item) return;
  const button = vb.find((b) => b.dataset.v === id);
  if (button) press(vb, button);
  video.title = item.title;
  video.dataset.src = item.src;
  if (video.src !== item.src) video.src = item.src;
  const note = $("#vnote");
  if (note) note.innerHTML = item.note;
};
if (video) {
  new IntersectionObserver(
    (entries, observer) => {
      if (entries.some((entry) => entry.isIntersecting)) {
        if (!video.src) video.src = video.dataset.src;
        observer.disconnect();
      }
    },
    { rootMargin: "500px" }
  ).observe(video);
}
vb.forEach((b) => {
  b.onclick = () => showVideo(b.dataset.v);
});
$$("a[data-video]").forEach((a) =>
  a.addEventListener("click", () => showVideo(a.dataset.video))
);

const swipe = $(".swipe");
if (swipe) {
  const input = swipe.querySelector("input");
  if (input) input.oninput = (e) => swipe.style.setProperty("--x", e.target.value + "%");
}

const hints = {
  "Research Collaboration": "What are you working on, and where might minerals come in?",
  "Speaking Engagement": "Tell me about the event, the audience, the date and the place.",
  Media: "What’s the story, and when is your deadline?",
  Student: "What are you studying, and what would you like to work on?",
  "Supporting the collection": "What would you like to support or donate?",
  Other: "What’s on your mind?",
};
const form = $("#form");
if (form) {
  const msg = $("#f-msg");
  const status = $("#status");
  const send = form.querySelector("button");
  const hint = () => {
    if (msg) msg.placeholder = hints[new FormData(form).get("subject")] || "";
  };
  form.addEventListener("change", hint);
  hint();
  $$("[data-topic]").forEach((a) =>
    a.addEventListener("click", () => {
      const topic = form.querySelector(`[value="${a.dataset.topic}"]`);
      if (topic) topic.checked = true;
      hint();
    })
  );
  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    if (send) send.disabled = true;
    if (status) status.textContent = "Sending…";
    try {
      const r = await fetch(form.action, {
        method: "POST",
        body: new FormData(form),
        headers: { Accept: "application/json" },
      });
      if (!r.ok) throw 0;
      form.reset();
      hint();
      if (status) status.textContent = "Message sent. Thank you.";
    } catch {
      if (status) {
        status.textContent =
          "Your message wasn’t sent. It’s still here, so please try again, or email acelestian@nhm.org.";
      }
    }
    if (send) send.disabled = false;
  });
}
}
