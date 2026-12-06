/* Chuyển dữ liệu biểu mẫu thành cấu hình; không thực thi mã do người dùng nhập. */
(function () {
  "use strict";
  const clone = value => JSON.parse(JSON.stringify(value));
  const clean = value => String(value ?? "").trim();
  const initial = name => [...clean(name).split(/\s+/).at(-1)][0]?.toLocaleUpperCase("vi-VN") || "";
  function dateFields(iso) {
    const parts = new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Ho_Chi_Minh", year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", hourCycle: "h23" }).formatToParts(new Date(iso));
    const p = key => parts.find(item => item.type === key).value;
    return { date: `${p("year")}-${p("month")}-${p("day")}`, time: `${p("hour")}:${p("minute")}` };
  }
  function formValues(config) {
    const c = clone(config), date = dateFields(c.weddingDate.isoDateTime);
    return {
      groom: c.couple.groomShortName, bride: c.couple.brideShortName,
      groomFullName: c.couple.groomFullName || "", brideFullName: c.couple.brideFullName || "", imagesArePlaceholders: !!c.imagesArePlaceholders,
      date: date.date, time: date.time, lunar: c.weddingDate.lunarDate || "", theme: c.theme,
      isDemo: c.isDemo, monogram: c.envelope.monogram === `${initial(c.couple.groomShortName)} & ${initial(c.couple.brideShortName)}` ? "" : c.envelope.monogram, siteUrl: c.siteUrl || "",
      quote: c.couple.loveQuote, invitation: c.couple.invitationMessage,
      groomFather: c.families.groomFamily.father, groomMother: c.families.groomFamily.mother, groomLocation: c.families.groomFamily.location,
      brideFather: c.families.brideFamily.father, brideMother: c.families.brideFamily.mother, brideLocation: c.families.brideFamily.location,
      events: c.events.map(e => ({ ...e, hall: e.hall || "", welcomeTime: e.welcomeTime ?? e.time?.match(/Đón khách\s*(\d{2}:\d{2})/i)?.[1] ?? "", partyTime: e.partyTime ?? e.time?.match(/Khai tiệc\s*(\d{2}:\d{2})/i)?.[1] ?? "" })),
      giftEnabled: c.giftBox.enabled, giftUrl: c.giftBox.giftUrl || "", ...c.giftBox.bankAccount,
      heroImage: c.couple.heroImage, gallery: c.gallery,
      musicEnabled: c.music.enabled, musicSrc: c.music.src, musicVolume: c.music.volume,
      gasUrl: c.guestbook.gasWebAppUrl, enableRsvp: c.guestbook.enableRsvp,
    };
  }
  function httpUrl(value, label) {
    const text = clean(value); if (!text) return "";
    let url; try { url = new URL(text); } catch (_) { throw new Error(label + " cần là đường dẫn đầy đủ, bắt đầu bằng https:// hoặc http://."); }
    if (!["http:", "https:"].includes(url.protocol) || url.username || url.password) throw new Error(label + " chưa hợp lệ.");
    return url.href;
  }
  function assetPath(value, label) {
    const text = clean(value); if (!text) return "";
    if (/^(https?:)/i.test(text)) return httpUrl(text, label);
    if (/^[a-z][a-z\d+.-]*:/i.test(text) || text.startsWith("//") || /[\\\u0000-\u001f]/.test(text)) throw new Error(label + ": dùng đường dẫn trong thư mục assets/ hoặc URL https://.");
    return text;
  }
  function buildConfig(base, values) {
    const c = clone(base), v = values, groom = clean(v.groom), bride = clean(v.bride);
    if (!groom || !bride) throw new Error("Bạn vui lòng nhập tên cô dâu và chú rể.");
    if (groom.length > 80 || bride.length > 80) throw new Error("Mỗi tên tối đa 80 ký tự.");
    if (!/^\d{4}-\d{2}-\d{2}$/.test(v.date) || !/^([01]\d|2[0-3]):[0-5]\d$/.test(v.time)) throw new Error("Bạn vui lòng chọn ngày cưới và giờ đón khách hợp lệ.");
    const iso = `${v.date}T${v.time}:00+07:00`, date = new Date(iso);
    if (Number.isNaN(date.getTime()) || dateFields(iso).date !== v.date) throw new Error("Ngày cưới không tồn tại. Bạn kiểm tra lại nhé.");
    const [year, month, day] = v.date.split("-").map(Number), pad = value => String(value).padStart(2, "0");
    const weekday = new Intl.DateTimeFormat("vi-VN", { timeZone: "Asia/Ho_Chi_Minh", weekday: "long" }).format(date);
    c.isDemo = !!v.isDemo; c.imagesArePlaceholders = !!v.imagesArePlaceholders; c.theme = ["lily", "champagne", "crimson", "rose"].includes(v.theme) ? v.theme : "lily";
    c.couple.groomFullName = clean(v.groomFullName) || groom; c.couple.brideFullName = clean(v.brideFullName) || bride;
    c.pageTitle = `${c.couple.groomFullName} & ${c.couple.brideFullName} — Ngày chung đôi`;
    c.couple.groomShortName = groom; c.couple.brideShortName = bride;
    c.couple.heroImage = assetPath(v.heroImage, "Ảnh bìa"); if (!c.couple.heroImage) throw new Error("Bạn vui lòng nhập đường dẫn ảnh bìa.");
    c.couple.loveQuote = clean(v.quote); c.couple.invitationMessage = clean(v.invitation);
    c.envelope.monogram = clean(v.monogram) || `${initial(groom)} & ${initial(bride)}`;
    c.envelope.coupleLabel = `${groom} ♥ ${bride}`; c.envelope.dateLabel = `${pad(day)} . ${pad(month)} . ${year}`;
    c.weddingDate = { ...c.weddingDate, isoDateTime: iso, displayFullDate: `${weekday.charAt(0).toUpperCase() + weekday.slice(1)} · ${v.time} · ${pad(day)}/${pad(month)}/${year}`, lunarDate: clean(v.lunar), dayOfMonth: day, month, year };
    c.siteUrl = httpUrl(v.siteUrl, "Địa chỉ website");
    if (c.siteUrl) { const u = new URL(c.siteUrl); if (u.search || u.hash) throw new Error("Địa chỉ website không chứa tên khách, dấu ? hoặc dấu #."); if (!u.pathname.endsWith("/") && !/\.html?$/.test(u.pathname)) u.pathname += "/"; c.siteUrl = u.href; }
    for (const side of ["groom", "bride"]) { const f = c.families[side + "Family"]; f.father = clean(v[side + "Father"]); f.mother = clean(v[side + "Mother"]); f.location = clean(v[side + "Location"]); }
    if (!Array.isArray(v.events) || !v.events.length || v.events.length > 10) throw new Error("Thiệp cần từ 1 đến 10 địa điểm tổ chức.");
    c.events = v.events.map(e => {
      if (!clean(e.title)) throw new Error("Bạn vui lòng nhập tên nhà hàng / địa điểm cho mỗi buổi tiệc.");
      const welcome = clean(e.welcomeTime), party = clean(e.partyTime);
      for (const t of [welcome, party]) if (t && !/^([01]\d|2[0-3]):[0-5]\d$/.test(t)) throw new Error("Giờ đón khách hoặc khai tiệc chưa hợp lệ.");
      return { ...e, badge: clean(e.badge), title: clean(e.title), hall: clean(e.hall), welcomeTime: welcome, partyTime: party, time: [welcome && "Đón khách " + welcome, party && "Khai tiệc " + party].filter(Boolean).join(" · ") || clean(e.time), address: clean(e.address), mapUrl: httpUrl(e.mapUrl, "Link bản đồ") };
    });
    c.giftBox.enabled = !!v.giftEnabled; c.giftBox.giftUrl = httpUrl(v.giftUrl, "Link quà mừng");
    for (const key of ["bankName", "bankId", "bankBranch", "accountNumber", "accountHolder", "transferNote"]) c.giftBox.bankAccount[key] = clean(v[key]);
    c.giftBox.bankAccount.customQrImage = assetPath(v.customQrImage, "Ảnh QR");
    c.gallery = (v.gallery || []).filter(p => clean(p.src)).map(p => ({ src: assetPath(p.src, "Ảnh album"), alt: clean(p.alt) || `Ảnh cưới ${groom} và ${bride}`, layout: p.layout === "landscape" ? "landscape" : "normal" }));
    c.music.enabled = !!v.musicEnabled; c.music.src = assetPath(v.musicSrc, "Nhạc nền"); c.music.volume = Math.min(1, Math.max(0, Number(v.musicVolume) || 0));
    c.guestbook.gasWebAppUrl = httpUrl(v.gasUrl, "Link Google Apps Script"); c.guestbook.enableRsvp = !!v.enableRsvp;
    return c;
  }
  function serializeConfig(config) { return "/* Cấu hình được tạo từ trang Chỉnh sửa thiệp. */\nwindow.WEDDING_CONFIG = " + JSON.stringify(config, null, 2) + ";\n"; }
  window.WeddingConfigTools = { clone, dateFields, formValues, buildConfig, serializeConfig };
})();
