(function () {
  "use strict";
  const T = window.WeddingConfigTools, U = window.WeddingUtils, $ = id => document.getElementById(id);
  const form = $("editor-form"), frame = $("wedding-preview");
  let baseConfig = T.clone(window.WEDDING_CONFIG), currentConfig = T.clone(baseConfig), timer, view = "envelope", previewRevision = 0;
  const draftKey = "wedding-editor-draft:" + new URL("index.html", location.href).href;
  let baseSignature = JSON.stringify(baseConfig);
  const create = (tag, className, value) => { const n = document.createElement(tag); if (className) n.className = className; if (value !== undefined) n.textContent = value; return n; };
  function report(message, error = false) { $("editor-status").textContent = message; $("editor-status").classList.toggle("error", error); }
  function field(parent, key, label, value, type = "text", wide = false) {
    const wrapper = create("div", wide ? "editor-wide" : ""), input = create("input"), caption = create("label", "", label);
    const id = "dynamic-" + (++field.count); input.id = id; input.dataset.field = key; input.type = type; input.value = value || ""; caption.htmlFor = id; wrapper.append(caption, input); parent.append(wrapper); return input;
  }
  field.count = 0;
  function addEvent(data = {}) {
    const card = create("div", "editor-repeat event-editor"), header = create("div", "repeat-header"), title = create("h3", "", "Buổi tiệc"), remove = create("button", "text-button", "Bỏ địa điểm");
    remove.type = "button"; header.append(title, remove); const fields = create("div", "editor-fields");
    field(fields, "badge", "Tên buổi lễ", data.badge || "TIỆC THÀNH HÔN"); field(fields, "hall", "Tên sảnh", data.hall, "text");
    field(fields, "title", "Nhà hàng / địa điểm", data.title, "text", true).required = true;
    field(fields, "address", "Địa chỉ", data.address, "text", true);
    field(fields, "welcomeTime", "Giờ đón khách", data.welcomeTime, "time"); field(fields, "partyTime", "Giờ khai tiệc", data.partyTime, "time");
    field(fields, "time", "Khung giờ chung (dùng khi chưa tách giờ đón khách / khai tiệc)", data.time, "text", true);
    field(fields, "mapUrl", "Link Google Maps", data.mapUrl, "url", true);
    card.append(header, fields); $("event-editors").append(card); remove.addEventListener("click", () => { if ($("event-editors").children.length <= 1) { report("Thiệp cần ít nhất một địa điểm tổ chức.", true); return; } card.remove(); eventTitles(); changed(); }); eventTitles();
  }
  function eventTitles() { [...$("event-editors").children].forEach((card, i) => { card.querySelector("h3").textContent = "Địa điểm " + (i + 1); card.querySelector("button").disabled = $("event-editors").children.length === 1; }); }
  function addPhoto(data = {}) {
    const card = create("div", "editor-repeat photo-editor"), header = create("div", "repeat-header"), title = create("h3", "", "Ảnh album"), remove = create("button", "text-button", "Bỏ ảnh"); remove.type = "button"; header.append(title, remove);
    const fields = create("div", "editor-fields"); field(fields, "src", "Đường dẫn ảnh", data.src, "text", true); field(fields, "alt", "Mô tả ảnh", data.alt, "text", true);
    card.dataset.layout = data.layout || "normal"; card.append(header, fields); $("gallery-editors").append(card); remove.addEventListener("click", () => { card.remove(); changed(); });
  }
  function readRepeat(id) { return [...$(id).children].map(card => { const result = {}; card.querySelectorAll("[data-field]").forEach(input => { result[input.dataset.field] = input.value; }); if (card.dataset.layout) result.layout = card.dataset.layout; return result; }); }
  function readValues() { const values = {}; [...form.elements].forEach(input => { if (input.name) values[input.name] = input.type === "checkbox" ? input.checked : input.value; }); values.events = readRepeat("event-editors"); values.gallery = readRepeat("gallery-editors"); return values; }
  function fill(values) {
    Object.entries(values).forEach(([key, value]) => { const input = form.elements.namedItem(key); if (!input) return; if (input.type === "checkbox") input.checked = !!value; else input.value = value ?? ""; });
    $("event-editors").replaceChildren(); $("gallery-editors").replaceChildren(); (values.events || []).forEach(addEvent); (values.gallery || []).forEach(addPhoto);
  }
  function validConfig(showError = false) { try { if (showError && !form.reportValidity()) return null; const c = T.buildConfig(baseConfig, readValues()); currentConfig = c; return c; } catch (error) { if (showError) report(error.message, true); $("preview-status").textContent = error.message; return null; } }
  function sendPreview() {
    // Tách hoàn toàn bản xem trước khỏi API thật và khỏi dữ liệu lời chúc chính.
    const c = T.clone(currentConfig); c.guestbook.gasWebAppUrl = ""; c.music.enabled = false; c.storageKey += ":editor-preview";
    frame.contentWindow?.postMessage({ type: "wedding-editor-config", config: c, view }, location.origin === "null" ? "*" : location.origin);
  }
  function reloadPreview() { if (!validConfig()) return; $("preview-status").textContent = "Bản nháp, chưa cập nhật website"; const url = new URL("index.html", location.href); url.searchParams.set("preview", "1"); url.searchParams.set("revision", String(++previewRevision)); frame.src = url.href; }
  function changed() {
    const values = readValues(), saved = U.writeStorage(draftKey, { signature: baseSignature, values });
    $("draft-status").textContent = saved ? "Đã giữ bản nháp trên trình duyệt này · Chưa lưu vào website" : "Bản nháp chưa được lưu · Dùng nút tải hoặc lưu thư mục để giữ thay đổi";
    clearTimeout(timer); timer = setTimeout(reloadPreview, 450);
  }
  frame.addEventListener("load", sendPreview);
  window.addEventListener("message", event => { if (event.source === frame.contentWindow && event.data?.type === "wedding-preview-ready") sendPreview(); });
  form.addEventListener("submit", event => event.preventDefault()); form.addEventListener("input", changed); form.addEventListener("change", changed);
  $("add-event").addEventListener("click", () => { if ($("event-editors").children.length >= 10) return report("Tối đa 10 địa điểm trong một thiệp.", true); addEvent(); changed(); });
  $("add-photo").addEventListener("click", () => { addPhoto(); changed(); });
  function changeView(next) { view = next; $("view-envelope").setAttribute("aria-pressed", String(view === "envelope")); $("view-content").setAttribute("aria-pressed", String(view === "content")); reloadPreview(); }
  $("view-envelope").addEventListener("click", () => changeView("envelope")); $("view-content").addEventListener("click", () => changeView("content"));
  $("download-config").addEventListener("click", () => { const c = validConfig(true); if (!c) return; U.saveBlob(new Blob([T.serializeConfig(c)], { type: "text/javascript;charset=utf-8" }), "config.js"); report("Đã tạo file tải về. Thay file js/config.js trong thư mục thiệp bằng file này, rồi tải lại thiệp. Với GitHub Pages, cập nhật file tương ứng trong kho GitHub."); });
  $("restore-config").addEventListener("click", () => { fill(T.formValues(baseConfig)); currentConfig = T.clone(baseConfig); U.writeStorage(draftKey, null); $("draft-status").textContent = "Đã nạp lại thông tin từ cấu hình của trang này"; report("Đã bỏ thay đổi trong biểu mẫu. Nếu file cấu hình trên máy vừa được đổi ở nơi khác, tải lại trang này để đọc file mới."); reloadPreview(); });

  function updateHtmlMetadata(source, config) {
    const doc = new DOMParser().parseFromString(source, "text/html");
    if (!doc.getElementById("invitation") || !doc.querySelector('script[src="js/app.js"]')) throw new Error("Thư mục bạn chọn không chứa trang thiệp đúng cấu trúc. Chọn thư mục Wedding có index.html và js/config.js.");
    doc.title = config.pageTitle;
    const description = `Trân trọng kính mời đến chung vui cùng ${config.couple.groomShortName} & ${config.couple.brideShortName}. ${config.weddingDate.displayFullDate}.`;
    function meta(attribute, key, value) { let node = doc.querySelector(`meta[${attribute}="${key}"]`); if (!value) { node?.remove(); return; } if (!node) { node = doc.createElement("meta"); node.setAttribute(attribute, key); doc.head.append(node); } node.setAttribute("content", value); }
    meta("name", "description", description); meta("property", "og:title", config.pageTitle); meta("property", "og:description", description); meta("property", "og:url", config.siteUrl); meta("property", "og:image", config.siteUrl ? new URL("assets/images/web/og-cover.jpg", config.siteUrl).href : "");
    return "<!doctype html>\n" + doc.documentElement.outerHTML + "\n";
  }
  $("save-folder").addEventListener("click", async () => {
    const c = validConfig(true); if (!c) return;
    if (!window.showDirectoryPicker) { report("Trình duyệt này chưa hỗ trợ lưu trực tiếp vào thư mục. Dùng nút Tải config.js, hoặc mở trang chỉnh sửa bằng Chrome/Edge để thử lưu trực tiếp.", true); return; }
    try {
      const directory = await window.showDirectoryPicker({ id: "wedding-project", mode: "readwrite" });
      await window.WeddingProjectFiles.save(directory, T.serializeConfig(c), html => updateHtmlMetadata(html, c));
      baseConfig = T.clone(c); baseSignature = JSON.stringify(c); U.writeStorage(draftKey, null);
      $("draft-status").textContent = "Đã lưu vào thư mục " + directory.name;
      report("Đã cập nhật js/config.js và thông tin chia sẻ trong index.html. Tải lại trang thiệp để xem. Nếu dùng GitHub Pages, đưa hai file này lên kho GitHub để cập nhật cho khách.");
    } catch (error) {
      if (error.name === "AbortError") report("Bạn chưa chọn thư mục. Bản nháp vẫn được giữ ở đây.");
      else report(error.message || "Chưa lưu được. Chọn đúng thư mục chứa index.html và thư mục js, hoặc dùng nút Tải config.js.", true);
    }
  });
  const draft = U.readStorage(draftKey, null);
  const useDraft = draft && draft.signature === baseSignature && draft.values && Array.isArray(draft.values.events) && Array.isArray(draft.values.gallery);
  fill(useDraft ? draft.values : T.formValues(baseConfig));
  $("draft-status").textContent = useDraft ? "Đã khôi phục bản nháp trên trình duyệt này · Chưa lưu vào website" : "Đang dùng thông tin trong js/config.js";
  reloadPreview();
})();
