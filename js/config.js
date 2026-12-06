/* CHỈNH THÔNG TIN THIỆP TẠI ĐÂY. Giữ dấu nháy, dấu phẩy và ngoặc.
 * Sau khi thay thông tin thật: đặt isDemo = false.
 * Ảnh bìa chia sẻ mạng xã hội cần sửa thêm thẻ og:* trong index.html.
 */
window.WEDDING_CONFIG = {
  isDemo: false,
  imagesArePlaceholders: true, // Bỏ chọn trong trang chỉnh sửa sau khi thay bằng ảnh cưới thật.
  storageKey: "wedding-nhan-van-20270313-v1", // Đổi khi tạo thiệp cho cặp đôi khác.
  theme: "lily", // lily | champagne | crimson | rose
  pageTitle: "Đặng Tùng Nhân & Trần Thị Thuỳ Vân — Thiệp mời lễ thành hôn",
  siteUrl: "https://dangtungnhan.github.io/thiep-online/", // Địa chỉ GitHub Pages của thiệp.
  envelope: {
    topLabel: "SAVE OUR DATE", monogram: "N & V",
    coupleLabel: "Tùng Nhân ♥ Thuỳ Vân", dateLabel: "13 . 03 . 2027", hintText: "Chạm để mở thiệp",
  },
  music: { enabled: true, src: "assets/audio/bg-music.wav", volume: 0.32 },
  couple: {
    groomShortName: "Tùng Nhân", brideShortName: "Thuỳ Vân",
    groomFullName: "Đặng Tùng Nhân", brideFullName: "Trần Thị Thuỳ Vân",
    heroImage: "assets/images/web/hero.webp",
    loveQuote: "Giữa muôn vàn gặp gỡ, thật may vì chúng mình đã tìm thấy nhau.",
    invitationMessage: "Mời {guest} đến dự bữa tiệc nhỏ, cùng {couplePronoun} lưu giữ những khoảnh khắc thật đẹp trong ngày về chung một nhà.",
  },
  families: {
    groomFamily: { title: "Nhà trai", father: "Ông Đặng Văn Tùng", mother: "Bà Nguyễn Thị Tuyết Linh", location: "TP. Hồ Chí Minh" },
    brideFamily: { title: "Nhà gái", father: "", mother: "Bà Phạm Thị Lệ", location: "TP. Hồ Chí Minh" },
  },
  weddingDate: {
    isoDateTime: "2027-03-13T18:00:00+07:00", displayFullDate: "Thứ Bảy · 18:00 · 13/03/2027",
    lunarDate: "", // Điền ngày âm lịch đã kiểm tra; để trống sẽ ẩn.
    dayOfMonth: 13, month: 3, year: 2027,
  },
  events: [{
    badge: "TIỆC THÀNH HÔN", title: "Riverside Palace", hall: "Sảnh Amur", welcomeTime: "", partyTime: "",
    time: "Thời gian tổ chức: 18:00–22:00", address: "360D Bến Vân Đồn, Phường Vĩnh Hội, Thành phố Hồ Chí Minh",
    mapUrl: "https://www.google.com/maps/search/?api=1&query=Riverside+Palace+360D+B%E1%BA%BFn+V%C3%A2n+%C4%90%E1%BB%93n+TP+H%E1%BB%93+Ch%C3%AD+Minh",
  }],
  gallery: [
    { src: "assets/images/web/hero.webp", alt: "Ảnh mẫu: đôi uyên ương giữa khu vườn", layout: "normal" },
    { src: "assets/images/web/photo-2.webp", alt: "Ảnh mẫu: bó hoa cưới trong nắng dịu", layout: "normal" },
    { src: "assets/images/web/photo-3.webp", alt: "Ảnh mẫu: đôi uyên ương thả bóng trong ngày cưới", layout: "landscape" },
    { src: "assets/images/web/photo-4.webp", alt: "Ảnh mẫu: không gian tiệc cưới", layout: "landscape" },
  ],
  giftBox: {
    enabled: true,
    giftUrl: "", // Link quà mừng bên ngoài, nếu có.
    bankAccount: { bankName: "Vietcombank", bankId: "VCB", bankBranch: "Trụ sở CN Nam Sài Gòn", accountNumber: "0181003601168", accountHolder: "DANG TUNG NHAN", transferNote: "", customQrImage: "assets/images/web/qr-vietcombank-nhan.jpg",
      qrDisplayCrop: {
        source: "assets/images/web/qr-vietcombank-nhan.jpg", imageWidth: 942, imageHeight: 2048,
        code: { x: 265, y: 620, width: 414, height: 414 },
        brands: { x: 260, y: 1040, width: 420, height: 50 },
      },
    },
  },
  guestbook: {
    gasWebAppUrl: "", // Link https://script.google.com/macros/s/.../exec ; để trống = thử nghiệm.
    enableRsvp: true, cooldownSeconds: 8,
    rsvpOptions: ["Mình sẽ đến chung vui", "Mình đang sắp xếp lịch", "Mình xin gửi lời chúc từ xa"],
    quickWishes: ["Chúc hai bạn trăm năm hạnh phúc!", "Một đời bên nhau, thật nhiều an vui nhé!", "Hẹn gặp hai bạn trong ngày hạnh phúc!"],
    sampleWishes: [],
  },
};
