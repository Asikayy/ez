// Ссылка на архив программы (положи RF4Autopilot_V4.zip в папку рядом с index.html или укажи ссылку на GitHub Releases)
const DOWNLOAD_URL = "./RF4Autopilot_V4.zip";

const PLANS = [
  { hours: 2,  stars: 50,  badge: "" },
  { hours: 4,  stars: 95,  badge: "" },
  { hours: 5,  stars: 115, badge: "" },
  { hours: 8,  stars: 180, badge: "" },
  { hours: 10, stars: 220, badge: "Популярный", featured: true },
  { hours: 12, stars: 255, badge: "Макс. выгода", gold: true }
];

let selectedHours = 10;

function formatHours(h) {
  if (h === 2 || h === 4) return `${h} часа`;
  return `${h} часов`;
}

function getPlan(hours) {
  return PLANS.find(p => p.hours === hours) || PLANS[4];
}

function calcSavings(plan) {
  return plan.hours * 25 - plan.stars;
}

function renderPricing() {
  const grid = document.getElementById("pricingGrid");
  grid.innerHTML = PLANS.map(plan => {
    const rate = (plan.stars / plan.hours).toFixed(1);
    const save = calcSavings(plan);
    const badgeHtml = plan.badge
      ? `<span class="badge ${plan.gold ? 'gold' : ''}">${plan.badge}</span>`
      : "";

    return `
      <div class="price-card reveal ${plan.featured ? 'featured' : ''}">
        ${badgeHtml}
        <div>
          <div class="price-hours">Ключ на ${formatHours(plan.hours)}</div>
          <div class="price-value">
            <span class="price-stars">${plan.stars}</span>
            <span class="star-icon">⭐</span>
          </div>
          <div class="price-meta">
            <span class="mono">${rate} ⭐ / час</span>
            <span class="save-tag">${save > 0 ? `Выгода ${save} ⭐` : 'Базовый тариф'}</span>
          </div>
        </div>
        <button class="btn ${plan.featured ? 'btn-primary' : 'btn-secondary'}" style="width: 100%;" onclick="openOrderModal(${plan.hours})">
          Выбрать ключ
        </button>
      </div>
    `;
  }).join("");
}

function renderModalChips() {
  const container = document.getElementById("modalChips");
  container.innerHTML = PLANS.map(plan => `
    <button type="button" class="chip mono ${plan.hours === selectedHours ? 'active' : ''}" onclick="selectPlan(${plan.hours})">
      ${plan.hours} ч · ${plan.stars} ⭐
    </button>
  `).join("");
}

function updateModalSummary() {
  const plan = getPlan(selectedHours);
  const rate = (plan.stars / plan.hours).toFixed(1);
  const save = calcSavings(plan);

  document.getElementById("summaryHours").textContent = formatHours(plan.hours);
  document.getElementById("summaryRate").textContent = `${rate} ⭐/ч`;
  document.getElementById("summarySave").textContent = save > 0 ? `${save} ⭐` : "0 ⭐ (база)";
  document.getElementById("summaryTotal").textContent = `${plan.stars} ⭐`;
  renderModalChips();
}

function selectPlan(hours) {
  selectedHours = hours;
  updateModalSummary();
}

function openOrderModal(hours) {
  selectedHours = hours;
  updateModalSummary();
  const sellerBtn = document.getElementById("goToSellerBtn");
  if (sellerBtn) sellerBtn.classList.remove("pulse-ready");
  document.getElementById("orderModal").classList.add("open");
}

function openDownloadModal() {
  const link = document.getElementById("downloadAppLink");
  if (link) link.href = DOWNLOAD_URL;
  document.getElementById("downloadModal").classList.add("open");
}

function closeModal(id) {
  document.getElementById(id).classList.remove("open");
}

function closeModalOnBackdrop(event, id) {
  if (event.target.id === id) {
    closeModal(id);
  }
}

function switchToDownload() {
  closeModal("orderModal");
  openDownloadModal();
}

function copyOrderText() {
  const plan = getPlan(selectedHours);
  const user = document.getElementById("tgUsername").value.trim();
  const userLine = user ? `\nTelegram: ${user.startsWith('@') ? user : '@' + user}` : "";
  const text = `Заявка на ключ RF4 Autopilot V4\nТариф: ${formatHours(plan.hours)}\nК оплате: ${plan.stars} ⭐ (Telegram Stars)${userLine}`;

  navigator.clipboard.writeText(text).then(() => {
    const btn = document.getElementById("copyOrderBtn");
    const sellerBtn = document.getElementById("goToSellerBtn");
    const hint = document.getElementById("orderHint");

    btn.textContent = "Заявка скопирована! Теперь жмите кнопку ниже ↓";
    if (sellerBtn) sellerBtn.classList.add("pulse-ready");
    if (hint) {
      hint.textContent = "Текст скопирован в буфер обмена — нажмите «Перейти к продавцу в Telegram» и вставьте заявку в чат.";
      hint.style.color = "#fb923c";
    }

    setTimeout(() => {
      btn.textContent = "1. Скопировать заявку на ключ";
    }, 2600);
  });
}

function handleDownloadClick() {
  const link = document.getElementById("downloadAppLink");
  if (!link) return;
  const originalText = link.textContent;
  link.textContent = "Загрузка началась...";
  setTimeout(() => {
    link.textContent = originalText;
  }, 2200);
}

function setPreviewMode(mode) {
  const activeBox = document.getElementById("previewActive");
  const lockedBox = document.getElementById("previewLocked");
  const btnActive = document.getElementById("btnModeActive");
  const btnLocked = document.getElementById("btnModeLocked");

  if (mode === "active") {
    activeBox.style.display = "block";
    lockedBox.style.display = "none";
    btnActive.classList.add("active");
    btnLocked.classList.remove("active");
  } else {
    activeBox.style.display = "none";
    lockedBox.style.display = "block";
    btnActive.classList.remove("active");
    btnLocked.classList.add("active");
  }
}

function activateDemoKey() {
  const input = document.getElementById("demoKeyInput");
  if (!input.value.trim()) {
    input.value = "RF4-V4-10H-ACTIVE";
  }
  setTimeout(() => setPreviewMode("active"), 250);
}

function initScrollReveal() {
  const elements = document.querySelectorAll(".reveal");
  if (!("IntersectionObserver" in window)) {
    elements.forEach(el => el.classList.add("is-visible"));
    return;
  }

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add("is-visible");
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12 });

  elements.forEach(el => observer.observe(el));
}

renderPricing();
updateModalSummary();
initScrollReveal();

/* === Video Demo Controller === */
const DEMO_VIDEOS = {
  spinning: {
    src: "./assets/demo-spinning.mp4",
    poster: "./assets/poster-spinning.jpg",
    title: "CAPTURE · RF4_SPINNING_DEMO.MP4",
    caption: "Спиннинг: автоматический заброс, проводка, вываживание и продажа садка"
  },
  pilking: {
    src: "./assets/demo-pilking.mp4",
    poster: "./assets/poster-pilking.jpg",
    title: "CAPTURE · RF4_PILKING_DEMO.MP4",
    caption: "Морской пилкинг: работа в отвес, контроль нагрузки и приём рыбы"
  }
};

let currentDemoMode = "spinning";

function safePlayDemo(video) {
  if (!video) return;
  const playPromise = video.play();
  if (playPromise !== undefined) {
    playPromise.catch(() => {});
  }
}

function switchDemoMode(mode) {
  if (!DEMO_VIDEOS[mode] || mode === currentDemoMode) return;
  currentDemoMode = mode;

  const data = DEMO_VIDEOS[mode];
  const video = document.getElementById("demoVideo");
  const source = document.getElementById("demoSourceMp4");
  const titleEl = document.getElementById("demoWindowTitle");
  const captionEl = document.getElementById("demoCaption");

  document.querySelectorAll(".demo-tab").forEach(btn => {
    btn.classList.toggle("active", btn.dataset.demo === mode);
  });

  if (titleEl) titleEl.textContent = data.title;
  if (captionEl) captionEl.textContent = data.caption;

  if (video && source) {
    video.classList.add("is-switching");
    setTimeout(() => {
      video.poster = data.poster;
      source.src = data.src;
      video.load();
      safePlayDemo(video);
      video.classList.remove("is-switching");
    }, 220);
  }
}

function toggleDemoMute() {
  const video = document.getElementById("demoVideo");
  const btn = document.getElementById("demoMuteBtn");
  const iconMuted = document.getElementById("iconMuted");
  const iconUnmuted = document.getElementById("iconUnmuted");
  if (!video) return;

  video.muted = !video.muted;
  if (iconMuted) iconMuted.style.display = video.muted ? "block" : "none";
  if (iconUnmuted) iconUnmuted.style.display = video.muted ? "none" : "block";
  if (btn) btn.title = video.muted ? "Включить звук" : "Выключить звук";
}

function toggleDemoFullscreen() {
  const video = document.getElementById("demoVideo");
  if (!video) return;

  if (document.fullscreenElement) {
    document.exitFullscreen();
  } else if (video.requestFullscreen) {
    video.requestFullscreen();
  } else if (video.webkitEnterFullscreen) {
    video.webkitEnterFullscreen();
  }
}

function initDemoVideoObserver() {
  const video = document.getElementById("demoVideo");
  if (!video) return;

  if (!("IntersectionObserver" in window)) {
    safePlayDemo(video);
    return;
  }

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        safePlayDemo(video);
      } else {
        video.pause();
      }
    });
  }, { threshold: 0.25 });

  observer.observe(video);
}

initDemoVideoObserver();