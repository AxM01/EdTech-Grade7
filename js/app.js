/**
 * RHHS EdTech Grade 6 – JSON-driven, multi-language site
 * - Edit /data/en.json, /data/fr.json, /data/ar.json only
 * - Teacher mode: simple passcode prompt (not secure, but practical for school website)
 */

const LANGS = ["en", "fr", "ar"];
const DEFAULT_LANG = "en";

/** Change this passcode anytime (or move it into JSON if you prefer). */
const TEACHER_PASSCODE = "rhhs";

/** UI */
const langButtons = document.querySelectorAll("[data-lang]");
const teacherToggle = document.getElementById("teacher-toggle");
const teacherToggleLabel = document.getElementById("teacher-toggle-label");

const modal = document.getElementById("modal");
const modalClose = document.getElementById("modal-close");
const modalIframe = document.getElementById("modal-iframe");
const modalTitle = document.getElementById("modal-title");
const modalSubtitle = document.getElementById("modal-subtitle");
const modalOpenNew = document.getElementById("modal-open-new");

let currentLang = DEFAULT_LANG;
let teacherOn = false;

/** Helpers */
function setActiveLangButton(lang){
  langButtons.forEach(b => {
    const isActive = b.dataset.lang === lang;
    b.classList.toggle("active", isActive);
    b.setAttribute("aria-pressed", isActive ? "true" : "false");
  });
}

function makeCodeEmbedUrl(url){
  // Accept full MakeCode share URLs like https://makecode.microbit.org/_xxxx
  // We'll convert to embed mode: https://makecode.microbit.org/_xxxx?embed=1&nofooter=1
  try{
    const u = new URL(url);
    // Keep path like /_ABC
    const base = `${u.origin}${u.pathname}`;
    return `${base}?embed=1&nofooter=1&nosandbox=1`;
  }catch(e){
    // If it's not a URL, return as-is (still might work)
    return url;
  }
}

function openModal(project){
  modalTitle.textContent = project.name;
  modalSubtitle.textContent = project.concept ?? "";
  const embed = makeCodeEmbedUrl(project.link);
  modalIframe.src = embed;
  modalOpenNew.href = project.link;
  modal.classList.add("open");
  modal.setAttribute("aria-hidden", "false");
}

function closeModal(){
  modal.classList.remove("open");
  modal.setAttribute("aria-hidden", "true");
  // stop project audio / CPU
  modalIframe.src = "";
}

function renderCards(containerId, items){
  const container = document.getElementById(containerId);
  container.innerHTML = "";
  items.forEach(item => {
    const el = document.createElement("div");
    el.className = "card reveal";
    el.innerHTML = `
      <h4>${item.title}</h4>
      <p>${item.text}</p>
      ${teacherOn && item.teacherNote ? `<div class="teacher-notes" style="display:block;margin-top:10px">
          <div class="tn-head">
            <span class="tn-badge">Teacher Notes</span>
            <h4>${item.teacherTitle ?? ""}</h4>
          </div>
          <p>${item.teacherNote}</p>
        </div>` : ""}
    `;
    container.appendChild(el);
  });
}

function renderVariablesExamples(listId, examples){
  const ul = document.getElementById(listId);
  ul.innerHTML = "";
  examples.forEach(t => {
    const li = document.createElement("li");
    li.textContent = t;
    ul.appendChild(li);
  });
}

function renderProjects(items){
  const container = document.getElementById("projects-list");
  container.innerHTML = "";
  items.forEach(project => {
    const card = document.createElement("div");
    card.className = "project reveal";

    const tagsHtml = (project.tags ?? []).map(t => `<span class="tag">${t}</span>`).join("");

    card.innerHTML = `
      <div class="row">
        <div>
          <h4>${project.name}</h4>
          <p>${project.concept ?? ""}</p>
        </div>
      </div>

      <div class="tags">${tagsHtml}</div>

      <div class="actions">
        <button class="btn primary open" type="button">${project.openLabel ?? "Open Project"}</button>
        <a class="btn" href="${project.link}" target="_blank" rel="noopener">${project.newTabLabel ?? "New Tab"}</a>
      </div>

      ${teacherOn && project.teacherNote ? `
        <div class="teacher-notes" style="display:block">
          <div class="tn-head">
            <span class="tn-badge">Teacher Notes</span>
            <h4>${project.teacherTitle ?? ""}</h4>
          </div>
          <p>${project.teacherNote}</p>
        </div>
      ` : ""}
    `;

    card.querySelector("button.open").addEventListener("click", () => openModal(project));
    container.appendChild(card);
  });
}

/** Data binding */
async function loadLanguage(lang){
  const res = await fetch(`data/${lang}.json`, { cache: "no-store" });
  const data = await res.json();

  // Update html lang + dir
  document.documentElement.lang = data.meta.lang;
  document.documentElement.dir = data.meta.dir;

  // Top
  document.getElementById("school-name").textContent = data.school;
  document.getElementById("course-name").textContent = data.course;

  // Hero
  document.getElementById("hero-kicker").textContent = data.hero.kicker;
  document.getElementById("hero-title").textContent = data.hero.title;
  document.getElementById("hero-subtitle").textContent = data.hero.subtitle;
  document.getElementById("cta-projects").textContent = data.hero.ctaProjects;
  document.getElementById("cta-basics").textContent = data.hero.ctaBasics;

  document.getElementById("stat-1-num").textContent = data.hero.stats[0].num;
  document.getElementById("stat-1-label").textContent = data.hero.stats[0].label;
  document.getElementById("stat-2-num").textContent = data.hero.stats[1].num;
  document.getElementById("stat-2-label").textContent = data.hero.stats[1].label;
  document.getElementById("stat-3-num").textContent = data.hero.stats[2].num;
  document.getElementById("stat-3-label").textContent = data.hero.stats[2].label;

  document.getElementById("hero-side-title").textContent = data.hero.side.title;
  document.getElementById("hero-side-heading").textContent = data.hero.side.heading;
  document.getElementById("hero-side-text").textContent = data.hero.side.text;

  // Replace hero badges
  const badges = document.getElementById("hero-badges");
  badges.innerHTML = "";
  data.hero.side.badges.forEach(b => {
    const s = document.createElement("span");
    s.className = "badge";
    s.textContent = b;
    badges.appendChild(s);
  });

  // IPO
  document.getElementById("ipo-title").textContent = data.ipo.title;
  document.getElementById("ipo-subtitle").textContent = data.ipo.subtitle;
  renderCards("ipo-cards", data.ipo.items);

  // Teacher notes blocks (section-level)
  document.getElementById("ipo-teacher-title").textContent = data.ipo.teacher.title;
  document.getElementById("ipo-teacher-text").textContent = data.ipo.teacher.text;

  // Blocks
  document.getElementById("blocks-title").textContent = data.blocks.title;
  document.getElementById("blocks-subtitle").textContent = data.blocks.subtitle;
  renderCards("blocks-cards", data.blocks.items);

  // Variables
  document.getElementById("variables-title").textContent = data.variables.title;
  document.getElementById("variables-description").textContent = data.variables.description;
  document.getElementById("variables-analogy-title").textContent = data.variables.analogyTitle;
  document.getElementById("variables-analogy-text").textContent = data.variables.analogyText;
  document.getElementById("variables-examples-title").textContent = data.variables.examplesTitle;
  renderVariablesExamples("variables-examples-list", data.variables.examples);

  document.getElementById("variables-teacher-title").textContent = data.variables.teacher.title;
  document.getElementById("variables-teacher-text").textContent = data.variables.teacher.text;

  // Projects
  document.getElementById("projects-title").textContent = data.projects.title;
  document.getElementById("projects-subtitle").textContent = data.projects.subtitle;
  renderProjects(data.projects.items);

  document.getElementById("projects-teacher-title").textContent = data.projects.teacher.title;
  document.getElementById("projects-teacher-text").textContent = data.projects.teacher.text;

  // Footer
  document.getElementById("footer-title").textContent = data.footer.title;
  document.getElementById("footer-text").textContent = data.footer.text;
  document.getElementById("footer-back").textContent = data.footer.backToTop;

  // Teacher toggle label
  teacherToggleLabel.textContent = teacherOn ? data.teacher.modeOn : data.teacher.modeOff;

  // Re-run reveal observer after re-render
  setupReveal();
}

/** Teacher mode (simple) */
async function toggleTeacher(){
  if(!teacherOn){
    const entered = prompt("Teacher passcode:");
    if(entered !== TEACHER_PASSCODE){
      alert("Incorrect passcode.");
      return;
    }
    teacherOn = true;
    document.body.classList.add("teacher-on");
  }else{
    teacherOn = false;
    document.body.classList.remove("teacher-on");
  }
  // Reload current language to inject teacher notes inside cards/projects
  await loadLanguage(currentLang);
}

teacherToggle.addEventListener("click", toggleTeacher);

/** Language switching */
langButtons.forEach(btn => {
  btn.addEventListener("click", async () => {
    const lang = btn.dataset.lang;
    if(!LANGS.includes(lang)) return;
    currentLang = lang;
    setActiveLangButton(lang);
    await loadLanguage(lang);
  });
});

/** Modal */
modalClose.addEventListener("click", closeModal);
modal.addEventListener("click", (e) => {
  const t = e.target;
  if(t && t.dataset && t.dataset.close === "true") closeModal();
});
document.addEventListener("keydown", (e) => {
  if(e.key === "Escape" && modal.classList.contains("open")) closeModal();
});

/** Subtle reveal animation on scroll */
let revealObserver = null;

function setupReveal(){
  if(revealObserver){
    revealObserver.disconnect();
  }
  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  const items = document.querySelectorAll(".reveal");
  if(prefersReducedMotion){
    items.forEach(el => el.classList.add("visible"));
    return;
  }

  revealObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if(entry.isIntersecting){
        entry.target.classList.add("visible");
        revealObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.08 });

  items.forEach(el => revealObserver.observe(el));
}

/** Boot */
(async function init(){
  setActiveLangButton(DEFAULT_LANG);
  await loadLanguage(DEFAULT_LANG);
})();


/* ---------- Theme Toggle ---------- */
const themeToggle = document.getElementById("theme-toggle");
let isLight = false;

themeToggle.addEventListener("click", () => {
  isLight = !isLight;
  document.body.classList.toggle("light", isLight);
});
