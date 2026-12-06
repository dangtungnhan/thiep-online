(function () {
  "use strict";
  const C = window.WEDDING_CONFIG, U = window.WeddingUtils, $ = id => document.getElementById(id);
  const create = (tag, cls, text) => { const node = document.createElement(tag); if (cls) node.className = cls; if (text !== undefined) node.textContent = text; return node; };
  document.body.dataset.theme = C.theme;
  const sentKey = C.storageKey + ":sent", storedSent = U.readStorage(sentKey, {});
  const sent = storedSent && typeof storedSent === "object" && !Array.isArray(storedSent) ? storedSent : {};
  let records = [], singleLink = "", singleMessage = "";
  $("base-url").value = C.siteUrl || new URL("index.html", location.href).href;
  ["invite-role", "bulk-role"].forEach(id => Object.entries(U.roles).forEach(([value, role]) => { const option = create("option", "", role.label); option.value = value; $(id).append(option); }));
  function baseUrl() { const value = $("base-url").value.trim(), url = new URL(value); if (!["https:", "http:", "file:"].includes(url.protocol)) throw new Error("Địa chỉ phải bắt đầu bằng https:// hoặc http://."); if (url.username || url.password) throw new Error("Địa chỉ thiệp không được chứa thông tin đăng nhập."); return url; }
  function notice() { try { const url = baseUrl(); const local = url.protocol === "file:" || ["localhost", "127.0.0.1", "[::1]"].includes(url.hostname); $("base-notice").textContent = local ? "Link thử tại máy — khách ở thiết bị khác chưa mở được. Thay bằng địa chỉ đã xuất bản trước khi gửi." : "Link dùng địa chỉ website ở trên. Hãy mở thử một link trước khi gửi hàng loạt."; } catch (_) { $("base-notice").textContent = "Bạn vui lòng nhập địa chỉ website hợp lệ."; } }
  $("base-url").addEventListener("input", notice); notice();
  function message(name, roleKey, link) { return `Thân mời ${name},\n\n${U.roles[roleKey].pronoun.charAt(0).toUpperCase() + U.roles[roleKey].pronoun.slice(1)} rất mong được đón ${name} đến chung vui trong lễ thành hôn của ${C.couple.groomShortName} & ${C.couple.brideShortName}.\n${C.weddingDate.displayFullDate}\n\nThiệp mời dành riêng cho ${name}:\n${link}`; }
  async function copy(value, target) { const ok = await U.copyText(value); $(target).textContent = ok ? "Đã sao chép. Bạn có thể dán vào tin nhắn." : "Trình duyệt chưa cho phép sao chép. Bạn vui lòng chọn nội dung và sao chép thủ công."; }
  $("single-form").addEventListener("submit", e => { e.preventDefault(); try { const name = $("invite-name").value.trim(); if (!name) throw new Error("Bạn vui lòng nhập tên khách."); const roleKey = $("invite-role").value; singleLink = U.buildInviteLink(baseUrl().href, name, roleKey); singleMessage = message(name, roleKey, singleLink); $("single-link").href = singleLink; $("single-link").textContent = singleLink; $("single-message").textContent = singleMessage; $("single-output").hidden = false; $("single-status").textContent = "Đã tạo lời mời. Mở link để kiểm tra tên và cách xưng hô."; } catch (error) { $("single-status").textContent = error.message || "Địa chỉ thiệp chưa hợp lệ."; } });
  $("copy-single-link").addEventListener("click", () => copy(singleLink, "single-status")); $("copy-single-message").addEventListener("click", () => copy(singleMessage, "single-status"));
  function recordKey(record) { return JSON.stringify([record.base, record.name, record.role]); }
  function updateCount() { $("sent-count").textContent = `${records.filter(r => sent[recordKey(r)]).length} / ${records.length} đã đánh dấu gửi`; }
  function render() {
    $("bulk-rows").replaceChildren();
    records.forEach((record, index) => {
      const row = create("article", "bulk-row"), top = create("div", "bulk-row-top"), name = create("strong", "", record.name), label = create("label", "", "Đã gửi"), checkbox = create("input"); checkbox.type = "checkbox"; checkbox.id = "sent-" + index; checkbox.checked = !!sent[recordKey(record)]; label.prepend(checkbox); top.append(name, label);
      checkbox.addEventListener("change", () => { if (checkbox.checked) sent[recordKey(record)] = true; else delete sent[recordKey(record)]; const ok = U.writeStorage(sentKey, sent); $("bulk-status").textContent = ok ? "Đã lưu trạng thái trên trình duyệt này." : "Chưa lưu được trạng thái; dữ liệu sẽ mất khi đóng trang."; updateCount(); });
      const link = create("a", "", record.link); link.href = record.link; link.target = "_blank"; link.rel = "noopener";
      const copyButton = create("button", "text-button", "Sao chép lời mời"); copyButton.type = "button"; copyButton.addEventListener("click", () => copy(message(record.name, record.role, record.link), "bulk-status")); row.append(top, link, copyButton); $("bulk-rows").append(row);
    }); $("bulk-output").hidden = false; updateCount();
  }
  $("bulk-form").addEventListener("submit", e => { e.preventDefault(); try { const base = baseUrl().href, role = $("bulk-role").value; const names = [...new Set($("bulk-names").value.split(/\r?\n/).map(name => name.trim()).filter(Boolean))]; if (!names.length) throw new Error("Bạn vui lòng nhập ít nhất một tên khách."); if (names.length > 300) throw new Error("Mỗi lần chỉ tạo tối đa 300 khách. Bạn vui lòng chia thành các nhóm nhỏ."); if (names.some(name => name.length > 80)) throw new Error("Mỗi tên khách tối đa 80 ký tự."); records = names.map(name => ({ name, base, role, link: U.buildInviteLink(base, name, role) })); render(); $("bulk-status").textContent = `Đã tạo ${records.length} lời mời (đã bỏ dòng trống và tên trùng).`; } catch (error) { $("bulk-status").textContent = error.message || "Địa chỉ thiệp chưa hợp lệ."; } });
  $("export-csv").addEventListener("click", () => { const rows = [["Tên khách", "Vai vế", "Link thiệp", "Lời mời", "Đã gửi"], ...records.map(record => [record.name, U.roles[record.role].label, record.link, message(record.name, record.role, record.link), sent[recordKey(record)] ? "Có" : "Chưa"])]; const csv = "\uFEFF" + rows.map(row => row.map(U.csvCell).join(",")).join("\r\n"); U.saveBlob(new Blob([csv], { type: "text/csv;charset=utf-8" }), "danh-sach-thiep-moi.csv"); });
})();
