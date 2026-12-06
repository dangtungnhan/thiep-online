/* Tiện ích thuần JavaScript, dùng chung cho thiệp và trang tạo link. */
(function () {
  "use strict";
  const roles = {
    "mac-dinh": { label: "Lời mời chung", pronoun: "chúng mình" },
    ban: { label: "Bạn bè", pronoun: "chúng mình" },
    "anh-chi": { label: "Anh / chị", pronoun: "hai em" },
    em: { label: "Em / các em", pronoun: "anh chị" },
    "co-chu": { label: "Cô / chú / bác", pronoun: "hai cháu" },
    "truong-boi": { label: "Ông / bà, bậc trưởng bối", pronoun: "hai cháu" },
  };
  function readStorage(key, fallback) { try { const value = localStorage.getItem(key); return value ? JSON.parse(value) : fallback; } catch (_) { return fallback; } }
  function writeStorage(key, value) { try { localStorage.setItem(key, JSON.stringify(value)); return true; } catch (_) { return false; } }
  async function copyText(value) {
    if (navigator.clipboard && window.isSecureContext) { try { await navigator.clipboard.writeText(value); return true; } catch (_) { /* Trình duyệt nhúng: dùng cách dự phòng. */ } }
    const previousFocus = document.activeElement;
    const input = document.createElement("textarea"); input.value = value; input.style.cssText = "position:fixed;left:-9999px;top:0";
    // Phần tử ngoài dialog đang mở bị trình duyệt vô hiệu hóa; đặt ô sao chép trong dialog.
    (document.querySelector("dialog[open]") || document.body).appendChild(input); input.focus(); input.select();
    let ok = false; try { ok = document.execCommand("copy"); } catch (_) { /* Người dùng có thể chọn thủ công. */ } input.remove(); previousFocus?.focus({ preventScroll: true }); return ok;
  }
  function safeHttpUrl(value) { try { const url = new URL(value); return ["http:", "https:"].includes(url.protocol) ? url.href : ""; } catch (_) { return ""; } }
  function buildInviteLink(base, name, role) {
    const url = new URL(base, location.href); url.hash = ""; url.search = "";
    if (name.trim()) url.searchParams.set("to", name.trim().slice(0, 80));
    url.searchParams.set("v", Object.hasOwn(roles, role) ? role : "mac-dinh"); return url.href;
  }
  function csvCell(value) { let s = String(value ?? ""); if (/^[=+@\-\t\r]/.test(s)) s = "'" + s; return '"' + s.replace(/"/g, '""') + '"'; }
  function saveBlob(blob, filename) { const url = URL.createObjectURL(blob); const a = document.createElement("a"); a.href = url; a.download = filename; a.click(); setTimeout(() => URL.revokeObjectURL(url), 1000); }
  window.WeddingUtils = { roles, readStorage, writeStorage, copyText, safeHttpUrl, buildInviteLink, csvCell, saveBlob };
})();
