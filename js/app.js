(function () {
  "use strict";
  const previewMode = new URLSearchParams(location.search).get("preview") === "1" && window.parent !== window;
  function startWedding(previewConfig, previewView) {
  if (previewConfig) window.WEDDING_CONFIG = previewConfig;
  const C = window.WEDDING_CONFIG, U = window.WeddingUtils;
  const $ = id => document.getElementById(id);
  const text = (id, value) => { if ($(id)) $(id).textContent = value ?? ""; };
  const el = (tag, className, value) => { const n = document.createElement(tag); if (className) n.className = className; if (value !== undefined) n.textContent = value; return n; };
  const params = new URLSearchParams(location.search);
  const guest = (params.get("to") || "Bạn và gia đình").trim().slice(0, 80) || "Bạn và gia đình";
  const roleKey = params.get("v") || "mac-dinh";
  const role = Object.hasOwn(U.roles, roleKey) ? U.roles[roleKey] : U.roles["mac-dinh"];
  const apiUrl = U.safeHttpUrl(C.guestbook.gasWebAppUrl);
  const demo = !apiUrl;
  const storageKey = C.storageKey + ":wishes";
  let wishItems = [], galleryIndex = 0, galleryTimer, toastTimer, opening = false, countdownInterval;
  let lastSent = 0, pendingRequest = null;
  document.body.dataset.theme = C.theme;
  document.title = C.pageTitle;
  $("local-edit-link").hidden = previewMode || !(location.protocol === "file:" || ["localhost", "127.0.0.1", "[::1]"].includes(location.hostname));
  text("envelope-top-label", C.envelope.topLabel);
  $("envelope-names").append(el("span", "", C.couple.groomShortName), el("span", "letter-amp", "&"), el("span", "", C.couple.brideShortName));
  text("envelope-date", C.envelope.dateLabel); text("envelope-guest", guest);
  text("envelope-hint", C.envelope.hintText); text("seal-monogram", C.envelope.monogram); text("header-monogram", C.envelope.monogram);
  text("hero-groom", C.couple.groomShortName); text("hero-bride", C.couple.brideShortName);
  $("hero-photo").src = C.couple.heroImage;
  $("hero-photo").alt = C.isDemo || C.imagesArePlaceholders ? "Ảnh cưới minh họa, không phải ảnh của cặp đôi trong thiệp" : "Ảnh cưới " + C.couple.groomShortName + " và " + C.couple.brideShortName;
  text("hero-date", C.envelope.dateLabel); text("header-date", C.envelope.dateLabel.replaceAll(" ", ""));
  text("love-quote", "“" + C.couple.loveQuote + "”"); text("formal-title", guest);
  text("invitation-message", C.couple.invitationMessage.replaceAll("{guest}", guest).replaceAll("{couplePronoun}", role.pronoun));
  const coupleLabel = C.couple.groomShortName + " & " + C.couple.brideShortName;
  const fullCoupleLabel = (C.couple.groomFullName || C.couple.groomShortName) + " & " + (C.couple.brideFullName || C.couple.brideShortName);
  text("formal-couple", fullCoupleLabel); text("footer-names", coupleLabel); text("footer-date", C.envelope.dateLabel);
  for (const side of ["groom", "bride"]) { const f = C.families[side + "Family"]; text(side + "-family-title", f.title); text(side + "-father", f.father); text(side + "-mother", f.mother); text(side + "-location", f.location); }
  document.querySelector(".families").hidden = ![C.families.groomFamily, C.families.brideFamily].some(f => f.father || f.mother || f.location);
  $("envelope-sample-note").hidden = !C.isDemo; $("main-sample-note").hidden = !C.isDemo && !C.imagesArePlaceholders;
  if (!C.isDemo && C.imagesArePlaceholders) text("main-sample-note", "Ảnh minh họa · Ảnh cưới của chúng mình sẽ được cập nhật.");
  text("guestbook-mode", demo ? "Chế độ thử nghiệm · Lời chúc chỉ lưu trong trình duyệt này, chưa gửi đến cô dâu/chú rể. Không dùng để thu thập xác nhận tham dự thật." : "Lời chúc và xác nhận tham dự sẽ được gửi đến cô dâu/chú rể. Lời chúc mới có thể cần duyệt trước khi hiển thị.");

  function toast(message) { clearTimeout(toastTimer); text("toast", message); $("toast").classList.add("show"); toastTimer = setTimeout(() => $("toast").classList.remove("show"), 3500); }
  const audio = $("background-music");
  const configuredVolume = Number(C.music.volume);
  audio.src = C.music.src || ""; audio.volume = Number.isFinite(configuredVolume) ? Math.min(1, Math.max(0, configuredVolume)) : 0.3;
  $("music-toggle").hidden = !C.music.enabled || !C.music.src;
  function musicState() { const playing = !audio.paused; $("music-toggle").setAttribute("aria-pressed", String(playing)); $("music-toggle").setAttribute("aria-label", playing ? "Tắt nhạc nền" : "Bật nhạc nền"); $("music-toggle").title = playing ? "Tắt nhạc nền" : "Bật nhạc nền"; }
  async function startMusic(quiet) { if (!C.music.enabled || !C.music.src) return; try { await audio.play(); } catch (_) { if (!quiet) toast("Chưa phát được nhạc. Bạn thử chạm lại hoặc kiểm tra file nhạc nhé."); } musicState(); }
  audio.addEventListener("play", musicState); audio.addEventListener("pause", musicState);
  $("music-toggle").addEventListener("click", () => { if (audio.paused) startMusic(false); else audio.pause(); });
  function openCard() {
    if (opening) return; opening = true; startMusic(true); $("envelope-stage").classList.add("opening");
    // Chỉ nạp trước hai ảnh kế tiếp sau khi khách đã mở thiệp.
    C.gallery.slice(1, 3).forEach(photo => { const image = new Image(); image.src = photo.src; });
    const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;
    setTimeout(() => { $("envelope-overlay").classList.add("opened"); document.body.classList.remove("envelope-closed"); $("invitation").inert = false; $("envelope-overlay").inert = true; $("envelope-overlay").setAttribute("aria-hidden", "true"); $("header-monogram").focus({ preventScroll: true }); }, reduceMotion ? 50 : 1350);
  }
  $("open-card-btn").addEventListener("click", openCard); $("open-hint").addEventListener("click", openCard);
  document.querySelector(".skip-link").addEventListener("click", openCard);

  // Tất cả ngày giờ lấy từ ISO có múi giờ, tránh lệch ngày khi khách ở nước ngoài.
  const wedding = new Date(C.weddingDate.isoDateTime);
  const dateParts = new Intl.DateTimeFormat("vi-VN", { timeZone: "Asia/Ho_Chi_Minh", year: "numeric", month: "numeric", day: "numeric", weekday: "long" }).formatToParts(wedding);
  const part = key => dateParts.find(x => x.type === key)?.value;
  const day = Number(part("day")), month = Number(part("month")), year = Number(part("year"));
  text("wedding-weekday", part("weekday")); text("wedding-day", String(day).padStart(2, "0")); text("wedding-month-year", "Tháng " + String(month).padStart(2, "0") + " · " + year);
  text("lunar-date", C.weddingDate.lunarDate); $("lunar-date").hidden = !C.weddingDate.lunarDate;
  text("calendar-label", "Tháng " + month + " · " + year);
  const firstWeekday = (new Date(Date.UTC(year, month - 1, 1)).getUTCDay() + 6) % 7;
  for (let i = 0; i < firstWeekday; i++) $("calendar-days").append(el("span", "calendar-empty", ""));
  const totalDays = new Date(Date.UTC(year, month, 0)).getUTCDate();
  for (let d = 1; d <= totalDays; d++) { const cell = el("span", d === day ? "wedding-day" : "", d); if (d === day) cell.setAttribute("aria-label", "Ngày cưới " + d + " tháng " + month); $("calendar-days").append(cell); }
  function updateCountdown() { let remaining = Math.max(0, Math.floor((wedding.getTime() - Date.now()) / 1000)); const values = [Math.floor(remaining / 86400), Math.floor(remaining % 86400 / 3600), Math.floor(remaining % 3600 / 60), remaining % 60]; ["days", "hours", "minutes", "seconds"].forEach((key, i) => text(key, String(values[i]).padStart(2, "0"))); if (remaining === 0) { text("countdown-label", "NGÀY HẠNH PHÚC ĐÃ ĐẾN"); clearInterval(countdownInterval); } }
  updateCountdown(); if (wedding > new Date()) countdownInterval = setInterval(updateCountdown, 1000);

  C.events.forEach(event => {
    const card = el("article", "venue-card"); card.append(el("div", "venue-icon", "♧"), el("p", "eyebrow", event.badge), el("h3", "", event.title)); if (event.hall) card.append(el("p", "event-hall", event.hall)); card.append(el("p", "event-date", C.weddingDate.displayFullDate), el("p", "event-time", event.time), el("p", "event-address", event.address));
    const url = U.safeHttpUrl(event.mapUrl);
    if (url) { const link = el("a", "button button-outline", "Xem bản đồ chỉ đường"); link.href = url; link.target = "_blank"; link.rel = "noopener noreferrer"; card.append(link); }
    else { const button = el("button", "button button-outline", "Bản đồ chưa được thiết lập"); button.disabled = true; card.append(button); }
    $("event-cards").append(card);
  });

  // Album: cuộn tự nhiên, snap từng ảnh, phím mũi tên và vuốt ở lightbox.
  const gallery = C.gallery || [];
  gallery.forEach((photo, index) => {
    const button = el("button", "gallery-item" + (index === 0 ? " active" : "")); button.type = "button"; button.setAttribute("aria-label", "Phóng lớn ảnh " + (index + 1));
    const img = el("img"); img.src = photo.src; img.alt = photo.alt || "Ảnh cưới " + (index + 1); img.loading = "lazy"; img.width = 600; img.height = 800; button.append(img); button.addEventListener("click", () => openLightbox(index)); $("gallery-track").append(button);
    const thumb = el("button"); thumb.type = "button"; thumb.setAttribute("aria-label", "Xem ảnh " + (index + 1)); const thumbImg = img.cloneNode(); thumbImg.width = 44; thumbImg.height = 52; thumb.append(thumbImg); thumb.addEventListener("click", () => renderLightbox(index)); $("lightbox-thumbnails").append(thumb);
  });
  function normalizeIndex(index) { return gallery.length ? (index + gallery.length) % gallery.length : 0; }
  function renderGallery(index) { galleryIndex = normalizeIndex(index); [...$("gallery-track").children].forEach((node, i) => { node.classList.toggle("active", i === galleryIndex); node.style.setProperty("--angle", i === galleryIndex ? "0deg" : i < galleryIndex ? "8deg" : "-8deg"); }); text("gallery-counter", gallery.length ? `${galleryIndex + 1} / ${gallery.length}` : "Chưa có ảnh"); }
  function moveGallery(step) { const next = normalizeIndex(galleryIndex + step), target = $("gallery-track").children[next]; if (!target) return; $("gallery-track").scrollTo({ left: target.offsetLeft - $("gallery-track").offsetLeft - ($("gallery-track").clientWidth - target.clientWidth) / 2, behavior: "smooth" }); renderGallery(next); }
  $("carousel-prev").addEventListener("click", () => moveGallery(-1)); $("carousel-next").addEventListener("click", () => moveGallery(1));
  $("gallery-track").addEventListener("keydown", e => { if (["ArrowLeft", "ArrowRight"].includes(e.key)) { e.preventDefault(); moveGallery(e.key === "ArrowRight" ? 1 : -1); } });
  $("gallery-track").addEventListener("scroll", () => { clearTimeout(galleryTimer); galleryTimer = setTimeout(() => { const track = $("gallery-track"), center = track.getBoundingClientRect().left + track.clientWidth / 2; let nearest = 0, distance = Infinity; [...track.children].forEach((node, i) => { const rect = node.getBoundingClientRect(), d = Math.abs(rect.left + rect.width / 2 - center); if (d < distance) { distance = d; nearest = i; } }); renderGallery(nearest); }, 90); }, { passive: true });
  function openDialog(dialog) { dialog.showModal(); document.body.style.overflow = "hidden"; }
  document.querySelectorAll("dialog").forEach(dialog => { dialog.addEventListener("close", () => { document.body.style.overflow = ""; }); dialog.addEventListener("click", e => { if (e.target === dialog && dialog.classList.contains("gift-dialog")) { const r = dialog.getBoundingClientRect(); if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) dialog.close(); } }); });
  document.querySelectorAll("[data-close-dialog]").forEach(button => button.addEventListener("click", () => button.closest("dialog").close()));
  function renderLightbox(index) { galleryIndex = normalizeIndex(index); const photo = gallery[galleryIndex]; if (!photo) return; $("lightbox-image").src = photo.src; $("lightbox-image").alt = photo.alt || "Ảnh cưới " + (galleryIndex + 1); text("lightbox-counter", `${galleryIndex + 1} / ${gallery.length}`); [...$("lightbox-thumbnails").children].forEach((node, i) => node.classList.toggle("active", i === galleryIndex)); }
  function openLightbox(index) { if (!gallery.length) return; renderLightbox(index); openDialog($("lightbox")); }
  $("lightbox-prev").addEventListener("click", () => renderLightbox(galleryIndex - 1)); $("lightbox-next").addEventListener("click", () => renderLightbox(galleryIndex + 1));
  $("lightbox").addEventListener("keydown", e => { if (["ArrowLeft", "ArrowRight"].includes(e.key)) { e.preventDefault(); renderLightbox(galleryIndex + (e.key === "ArrowRight" ? 1 : -1)); } });
  let touchStartX = 0; $("lightbox-image").addEventListener("touchstart", e => { touchStartX = e.changedTouches[0].clientX; }, { passive: true }); $("lightbox-image").addEventListener("touchend", e => { const dx = e.changedTouches[0].clientX - touchStartX; if (Math.abs(dx) > 45) renderLightbox(galleryIndex + (dx < 0 ? 1 : -1)); }, { passive: true }); renderGallery(0);

  const bank = C.giftBox.bankAccount;
  text("gift-couple", C.couple.groomShortName + " ♥ " + C.couple.brideShortName);
  $("gift-trigger").closest("section").hidden = !C.giftBox.enabled;
  const bankReady = !C.isDemo && bank.accountNumber && bank.accountHolder && (bank.customQrImage || bank.bankId);
  let qrUrl = "";
  if (bankReady) {
    if (bank.customQrImage) qrUrl = bank.customQrImage;
    else { const url = new URL("https://img.vietqr.io/image/" + encodeURIComponent(bank.bankId) + "-" + encodeURIComponent(bank.accountNumber) + "-compact2.png"); url.searchParams.set("accountName", bank.accountHolder); url.searchParams.set("addInfo", bank.transferNote); qrUrl = url.href; }
    $("bank-qr-card").hidden = false; $("bank-qr").hidden = false; $("download-qr").hidden = false; $("download-qr").href = qrUrl;
  }
  // Chỉ thay khung nhìn bằng CSS; ảnh QR gốc và ảnh tải xuống được giữ nguyên.
  const qrCrop = bank.qrDisplayCrop;
  function setQrCrop(viewport, image, rectangle) {
    const values = [qrCrop?.imageWidth, qrCrop?.imageHeight, rectangle?.x, rectangle?.y, rectangle?.width, rectangle?.height];
    if (!values.every(Number.isFinite) || values[0] <= 0 || values[1] <= 0 || rectangle.x < 0 || rectangle.y < 0 || rectangle.width <= 0 || rectangle.height <= 0 || rectangle.x + rectangle.width > values[0] || rectangle.y + rectangle.height > values[1]) return false;
    viewport.classList.add("is-cropped"); viewport.style.aspectRatio = rectangle.width + " / " + rectangle.height;
    image.style.width = (qrCrop.imageWidth / rectangle.width * 100) + "%";
    image.style.left = (-rectangle.x / rectangle.width * 100) + "%";
    image.style.top = (-rectangle.y / rectangle.height * 100) + "%";
    return true;
  }
  const hasQrCrop = !!(bankReady && bank.customQrImage && qrCrop?.source === bank.customQrImage && setQrCrop($("bank-qr-viewport"), $("bank-qr"), qrCrop.code));
  const hasBrandCrop = !!(hasQrCrop && setQrCrop($("qr-brand-viewport"), $("bank-qr-brands"), qrCrop.brands));
  $("qr-brand-row").hidden = !hasBrandCrop;
  $("bank-qr-brands").hidden = !hasBrandCrop;
  $("bank-qr").addEventListener("load", () => {
    if (hasQrCrop && ($("bank-qr").naturalWidth !== qrCrop.imageWidth || $("bank-qr").naturalHeight !== qrCrop.imageHeight)) {
      $("bank-qr-viewport").classList.remove("is-cropped"); $("bank-qr-viewport").style.aspectRatio = ""; $("bank-qr").style.cssText = ""; $("qr-brand-row").hidden = true;
    }
  });
  const qrExtension = qrUrl ? new URL(qrUrl, location.href).pathname.match(/\.(png|jpe?g|webp|svg)$/i)?.[1] || "png" : "png";
  const qrFilename = "ma-qr-mung-cuoi." + qrExtension;
  $("download-qr").download = qrFilename;
  const bankLabel = bank.bankName + (bank.bankId && !bank.bankName.toUpperCase().includes(bank.bankId.toUpperCase()) ? " (" + bank.bankId + ")" : "");
  $("gift-demo-notice").hidden = !!bankReady; text("bank-name", bankReady ? bankLabel : "Chưa thiết lập ngân hàng"); text("bank-branch", bankReady ? bank.bankBranch : ""); $("bank-branch").hidden = !bankReady || !bank.bankBranch; text("bank-holder", bankReady ? bank.accountHolder : ""); text("bank-number", bankReady ? bank.accountNumber : "— — — — — —"); text("bank-note", bankReady ? (bank.transferNote ? "Nội dung: " + bank.transferNote : "") : "Ảnh QR sẽ xuất hiện sau khi bạn điền thông tin thật trong cấu hình."); $("copy-account").disabled = !bankReady;
  const giftUrl = !C.isDemo && U.safeHttpUrl(C.giftBox.giftUrl);
  if (giftUrl) { $("external-gift-link").href = giftUrl; $("external-gift-link").hidden = false; if (!bankReady) { $("gift-demo-notice").hidden = true; text("bank-name", "Bạn có thể gửi quà qua đường dẫn bên dưới."); text("bank-number", ""); text("bank-note", ""); $("copy-account").hidden = true; } }
  $("gift-trigger").addEventListener("click", () => { if (bankReady) { $("bank-qr").src = qrUrl; if (hasBrandCrop) $("bank-qr-brands").src = qrUrl; } openDialog($("gift-dialog")); });
  $("copy-account").addEventListener("click", async () => { const ok = await U.copyText(bank.accountNumber); text("gift-status", ok ? "Đã sao chép số tài khoản." : "Bạn vui lòng chọn và sao chép số tài khoản phía trên."); });
  $("bank-qr").addEventListener("error", () => { $("bank-qr-card").hidden = true; text("gift-status", "Chưa tải được QR. Bạn có thể dùng số tài khoản hoặc thử lại sau."); });
  $("download-qr").addEventListener("click", async e => { e.preventDefault(); try { const response = await fetch(qrUrl); if (!response.ok) throw new Error(); U.saveBlob(await response.blob(), qrFilename); } catch (_) { window.open(qrUrl, "_blank", "noopener,noreferrer"); text("gift-status", "Ảnh QR mở ở tab mới. Chạm giữ ảnh để lưu nếu trình duyệt chưa tải được."); } });

  $("rsvp-fields").hidden = !C.guestbook.enableRsvp;
  C.guestbook.rsvpOptions.forEach(option => { const o = el("option", "", option); o.value = option; $("guest-attendance").append(o); });
  C.guestbook.quickWishes.forEach(message => { const button = el("button", "", message); button.type = "button"; button.addEventListener("click", () => { $("guest-message").value = message; $("guest-message").focus(); }); $("quick-wishes").append(button); });
  if (params.get("to")) $("guest-name").value = guest;
  $("guest-attendance").addEventListener("change", () => { $("guest-count").disabled = $("guest-attendance").selectedIndex === 2; });
  function renderWishes() {
    $("wishes-list").replaceChildren(); text("wish-count", `${wishItems.length} lời chúc${demo ? " thử" : ""}`);
    if (!wishItems.length) { $("wishes-list").append(el("p", "empty-wishes", "Hãy là người đầu tiên gửi lời chúc nhé.")); return; }
    wishItems.forEach(wish => {
      const card = el("article", "wish-card"), header = el("div", "wish-card-header"), meta = el("div");
      header.append(el("span", "wish-avatar", String(wish.name || "♡").trim().slice(0, 1).toUpperCase()));
      const author = el("strong", "", wish.name || "Khách mời"); if (wish.isSample) author.append(el("span", "wish-sample-label", "Lời chúc mẫu")); meta.append(author);
      const date = new Date(wish.time); const time = el("time", "", Number.isNaN(date.getTime()) ? "" : date.toLocaleString("vi-VN", { timeZone: "Asia/Ho_Chi_Minh", day: "2-digit", month: "2-digit", year: "numeric", hour: "2-digit", minute: "2-digit" })); if (!Number.isNaN(date.getTime())) time.dateTime = date.toISOString(); meta.append(time); header.append(meta); card.append(header, el("p", "wish-message", wish.message));
      if (wish.attendance) card.append(el("small", "wish-attendance", wish.attendance + (Number(wish.count) > 0 ? ` · ${wish.count}${Number(wish.count) >= 5 ? "+" : ""} người` : ""))); $("wishes-list").append(card);
    });
  }
  async function fetchWithTimeout(url, options = {}) { const controller = new AbortController(), timeout = setTimeout(() => controller.abort(), 25000); try { const response = await fetch(url, { ...options, signal: controller.signal, redirect: "follow" }); if (!response.ok) throw new Error("http"); const result = await response.json(); if (result.ok !== true) throw new Error(result.error || "api"); return result; } finally { clearTimeout(timeout); } }
  async function loadWishes() {
    $("refresh-wishes").disabled = true;
    try {
      if (demo) { const stored = U.readStorage(storageKey, []); wishItems = [...(Array.isArray(stored) ? stored : []), ...C.guestbook.sampleWishes].slice(0, 200); }
      else { const url = new URL(apiUrl); url.searchParams.set("action", "list"); const result = await fetchWithTimeout(url.href); if (!Array.isArray(result.wishes)) throw new Error("shape"); wishItems = result.wishes.slice(0, 200); }
      renderWishes();
    } catch (_) { if (!wishItems.length) $("wishes-list").replaceChildren(el("p", "empty-wishes", "Chưa tải được lời chúc. Bạn có thể thử tải lại sau.")); }
    finally { $("refresh-wishes").disabled = false; }
  }
  $("refresh-wishes").addEventListener("click", loadWishes); loadWishes();
  $("wish-form").addEventListener("submit", async e => {
    e.preventDefault(); const status = $("form-status"), submit = $("submit-wish"); status.classList.remove("error");
    if (!$("wish-form").reportValidity() || submit.disabled) return;
    const name = $("guest-name").value.trim(), message = $("guest-message").value.trim(); if (!name || !message) { text("form-status", "Bạn vui lòng nhập tên và lời chúc."); return; }
    const cooldown = Math.max(3, Number(C.guestbook.cooldownSeconds) || 8) * 1000;
    if (Date.now() - lastSent < cooldown) { text("form-status", "Bạn chờ một chút trước khi gửi lời chúc tiếp nhé."); return; }
    const payload = { name, message, attendance: C.guestbook.enableRsvp ? $("guest-attendance").value : "", count: C.guestbook.enableRsvp ? ($("guest-attendance").selectedIndex === 2 ? 0 : Number($("guest-count").value)) : 0, website: $("guest-website").value };
    const fingerprint = JSON.stringify(payload);
    if (!pendingRequest || pendingRequest.fingerprint !== fingerprint) pendingRequest = { fingerprint, id: crypto.randomUUID ? crypto.randomUUID() : `${Date.now()}-${Math.random().toString(36).slice(2)}` };
    payload.requestId = pendingRequest.id; submit.disabled = true; submit.textContent = "Đang gửi lời chúc…"; text("form-status", "");
    try {
      if (demo) {
        const stored = U.readStorage(storageKey, []), local = Array.isArray(stored) ? stored : [];
        const wish = { ...payload, time: new Date().toISOString(), id: payload.requestId };
        if (!U.writeStorage(storageKey, [wish, ...local].slice(0, 100))) throw new Error("storage");
        await loadWishes(); text("form-status", "Đã lưu thử trên trình duyệt này. Lời chúc chưa được gửi đến cô dâu/chú rể.");
      } else {
        const result = await fetchWithTimeout(apiUrl, { method: "POST", headers: { "Content-Type": "text/plain;charset=utf-8" }, body: JSON.stringify(payload) });
        text("form-status", result.pending ? "Đã gửi lời chúc và xác nhận tham dự. Lời chúc sẽ hiện sau khi được duyệt. Cảm ơn bạn!" : "Đã gửi lời chúc và xác nhận tham dự. Cảm ơn bạn thật nhiều!"); await loadWishes();
      }
      lastSent = Date.now(); pendingRequest = null; $("guest-message").value = ""; celebrate();
    } catch (error) {
      status.classList.add("error"); text("form-status", demo ? "Trình duyệt chưa cho phép lưu dữ liệu. Bạn thử mở bằng trình duyệt khác nhé." : "Chưa xác nhận được kết quả gửi. Nội dung vẫn được giữ lại; bạn có thể thử lại. Hệ thống dùng cùng mã yêu cầu để hạn chế ghi trùng.");
    } finally { submit.disabled = false; submit.innerHTML = 'Gửi lời chúc phúc <span aria-hidden="true">♡</span>'; }
  });
  function celebrate() { if (matchMedia("(prefers-reduced-motion: reduce)").matches) return; const colors = ["#8fa37c", "#c4b48a", "#d9bcb0", "#e5dfc2"]; for (let i = 0; i < 34; i++) { const piece = el("i", "confetti-piece"); piece.style.cssText = `left:${Math.random() * 100}%;background:${colors[i % colors.length]};--drift:${Math.random() * 180 - 90}px;animation-delay:${Math.random() * .5}s`; $("confetti").append(piece); setTimeout(() => piece.remove(), 3500); } }
  if ("IntersectionObserver" in window) { const observer = new IntersectionObserver(entries => { entries.forEach(entry => { if (entry.isIntersecting) { entry.target.classList.add("visible"); observer.unobserve(entry.target); } }); }, { threshold: 0.08 }); document.querySelectorAll(".reveal").forEach(node => observer.observe(node)); } else document.querySelectorAll(".reveal").forEach(node => node.classList.add("visible"));
  if (previewMode && previewView === "content") { opening = true; $("envelope-overlay").classList.add("opened"); $("envelope-overlay").inert = true; $("envelope-overlay").setAttribute("aria-hidden", "true"); document.body.classList.remove("envelope-closed"); $("invitation").inert = false; }
  }
  if (previewMode) {
    let rendered = false;
    window.addEventListener("message", event => {
      if (rendered || event.source !== window.parent || (location.origin !== "null" && event.origin !== location.origin) || event.data?.type !== "wedding-editor-config") return;
      const config = event.data.config;
      if (!config?.couple || !config?.weddingDate || !config?.guestbook || !Array.isArray(config.events) || !Array.isArray(config.gallery)) return;
      rendered = true; startWedding(config, event.data.view);
    });
    window.parent.postMessage({ type: "wedding-preview-ready" }, location.origin === "null" ? "*" : location.origin);
  } else startWedding();
})();
