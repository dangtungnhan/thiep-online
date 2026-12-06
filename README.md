# Thiệp cưới online — Tùng Nhân & Thuỳ Vân

Đã điền thông tin từ tài liệu người dùng cung cấp: chú rể **Đặng Tùng Nhân**, cô dâu **Trần Thị Thuỳ Vân**; tiệc ngày **13/03/2027**, khung giờ **18:00–22:00**, tại **Riverside Palace – sảnh Amur**, **360D Bến Vân Đồn, Phường Vĩnh Hội, TP.HCM**. Hộp mừng cưới dùng ảnh QR Vietcombank của người dùng cung cấp.

Tài liệu chưa ghi giờ đón khách/khai tiệc riêng, nên hai trường này được để trống và thiệp giữ nguyên khung giờ chung. Nhà trai: Ông Đặng Văn Tùng, Bà Nguyễn Thị Tuyết Linh; nhà gái: Bà Phạm Thị Lệ; hai gia đình đều tại TP. Hồ Chí Minh (theo thông tin bạn bổ sung). Ngày âm lịch chưa có nên để trống. Ảnh cưới hiện vẫn là ảnh minh họa, có nhãn rõ trên thiệp; sổ lưu bút vẫn ở chế độ thử nghiệm khi chưa kết nối Google Sheets. Các mục này có thể bổ sung tại `chinh-sua.html`.

Bộ mã nguồn HTML/CSS/JavaScript thuần được dựng từ `ARCHITECTURE_BLUEPRINT.md`, tham khảo cách trình bày thiệp dọc, phong bì, album và hộp mừng cưới của [trang mẫu](https://hoangledev.github.io/thiep-online/). Đây là bản triển khai mới với dữ liệu tiếng Việt và ảnh minh họa; không chứa mã nguồn hay ảnh riêng của trang mẫu.

## 1. Mở bản chạy thử

**Chỉnh bằng biểu mẫu:** mở [chinh-sua.html](chinh-sua.html). Bạn có thể đổi tên cô dâu/chú rể, ngày cưới, địa điểm, tên sảnh, giờ tiệc, bản đồ, link quà mừng, ngân hàng, ảnh và nhạc; bản xem trước cập nhật ngay bên cạnh.

- **Lưu trực tiếp tại máy:** dùng nút **Lưu vào thư mục thiệp**, chọn đúng thư mục Wedding. Trình duyệt có hỗ trợ và được bạn cấp quyền sẽ cập nhật `js/config.js` cùng thông tin chia sẻ trong `index.html`. Hãy tải lại trang thiệp sau khi lưu. Nếu trình duyệt không hỗ trợ, dùng nút tải file bên dưới.
- **Tải file để thay:** bấm **Tải config.js**, dùng file vừa tải thay cho file `js/config.js` hiện tại. Trình duyệt có thể thêm số vào tên file; đổi lại tên chính xác `config.js` trước khi thay.
- **Sau khi xuất bản GitHub Pages:** cập nhật `js/config.js` trong kho GitHub; nếu đã lưu trực tiếp bằng nút thư mục, cập nhật cả `index.html` để tên/ngày trong ảnh chia sẻ đồng bộ. Cập nhật bản nháp trên trình duyệt không tự cập nhật website công khai.

Bản nháp chỉ được lưu trên trình duyệt của người chỉnh. Thiệp khách mở luôn đọc file cấu hình của website, không đọc bản nháp. Trang chỉnh sửa không có đăng nhập và không có quyền tự ghi vào GitHub. Tính năng chọn thư mục phụ thuộc trình duyệt, quyền truy cập và môi trường HTTPS/localhost; có thể mở bằng Chrome/Edge và dùng máy chủ xem thử nếu mở trực tiếp file bị hạn chế.

**Cách nhanh:** mở `index.html` bằng Chrome hoặc Edge. Mở `tao-link.html` để tạo lời mời riêng. Ảnh và nhạc đã có sẵn trong thư mục `assets/`; không cần cài thư viện.

**Cách khuyên dùng để kiểm tra đầy đủ:** mở Terminal trong thư mục Wedding rồi chạy:

```powershell
node scripts/serve.cjs
```

Mở [thiệp cưới tại máy](http://127.0.0.1:4173/) hoặc [công cụ tạo link](http://127.0.0.1:4173/tao-link.html). Nhấn `Ctrl+C` trong Terminal để dừng. Nếu máy có Python thay vì Node, dùng `python -m http.server 4173 --bind 127.0.0.1`.

Website không cần Node/Python khi đưa lên GitHub Pages. Không cần `npm install`. Font chữ tải từ Google Fonts; khi mất mạng, trình duyệt dùng font hệ thống. Bản nhạc WAV ngắn được tổng hợp riêng để minh họa; bạn có thể thay bằng MP3 và đổi `music.src`.

## 2. Trạng thái thử nghiệm hiện tại

| Thành phần | Hoạt động hiện tại |
| --- | --- |
| Phong bì, nhạc, lịch, đếm ngược, album, xem ảnh lớn | Hoạt động tại máy |
| Tên cô dâu/chú rể, địa điểm và ngày cưới | Đã điền từ tài liệu của bạn; thông tin hai gia đình chưa có nên để trống |
| Gửi lời chúc / xác nhận tham dự | Lưu thử trong trình duyệt hiện tại; chưa gửi về Google Sheets |
| Lời chúc mẫu | Đã bỏ các lời chúc minh họa khỏi cấu hình |
| Hộp mừng cưới | Đã dùng ảnh QR Vietcombank bạn cung cấp và thông tin chủ tài khoản tương ứng |
| Bản đồ | Mở Google Maps tìm Riverside Palace theo địa chỉ trong tài liệu |
| Tạo link, đánh dấu đã gửi, xuất CSV | Hoạt động; không tự gửi tin nhắn |
| Ảnh xem trước khi chia sẻ lên Zalo/Facebook | Có thẻ mẫu; cần thay URL và nội dung trước khi xuất bản |
| Google Apps Script và GitHub Pages | Có mã/hướng dẫn; chưa triển khai bằng tài khoản của bạn |

**Phân biệt hai cài đặt:** `isDemo: false` chỉ bỏ nhãn thông tin mẫu và cho phép hiển thị QR đã cấu hình. Sổ lưu bút chỉ chuyển sang lưu thật khi `guestbook.gasWebAppUrl` có URL hợp lệ. Nếu chưa có URL, thông báo “Chế độ thử nghiệm” vẫn xuất hiện dù đã tắt `isDemo`.

Dữ liệu `localStorage` không đồng bộ giữa các thiết bị hoặc trình duyệt; có thể mất khi xóa dữ liệu duyệt web. Trình duyệt có thể hạn chế lưu trữ khi mở bằng `file://`, vì vậy nên dùng máy chủ xem thử. Để xóa các lời chúc thử, xóa dữ liệu trang tại `127.0.0.1` trong trình duyệt hoặc đổi `storageKey` trong cấu hình.

## 3. Chỉnh thông tin và ảnh

Mở **`js/config.js`** bằng trình soạn thảo văn bản. Giữ nguyên dấu nháy, ngoặc và dấu phẩy.

| Muốn thay | Trường cần sửa |
| --- | --- |
| Màu giao diện | `theme`: `lily`, `champagne`, `crimson`, `rose` |
| Tiêu đề trang | `pageTitle` |
| Tên, chữ viết tắt ở phong bì | `envelope` và `couple` |
| Thông tin hai gia đình | `families` |
| Ngày giờ cưới | `weddingDate.isoDateTime`, `displayFullDate`, `envelope.dateLabel` |
| Ngày âm lịch | `weddingDate.lunarDate`; để trống để ẩn |
| Địa điểm, giờ đón khách/khai tiệc, bản đồ | Các mục trong `events` |
| Ảnh bìa và album | `couple.heroImage`, `gallery` |
| Nhạc nền | `music.src`, `music.volume`, `music.enabled` |
| Mừng cưới | `giftBox.bankAccount` hoặc `giftBox.enabled: false` để ẩn cả phần |
| Link quà mừng bên ngoài | `giftBox.giftUrl` |
| Lời chúc và xác nhận tham dự | `guestbook` |
| Địa chỉ website đã xuất bản | `siteUrl` |

Ví dụ giờ cưới ở Việt Nam: `2027-12-20T17:30:00+07:00`. Lịch và đếm ngược lấy ngày từ ISO này theo giờ Việt Nam; ba trường `dayOfMonth`, `month`, `year` được giữ tương thích blueprint. Khi sửa ngày, cũng sửa các chuỗi hiển thị ngày ở bảng trên. Ngày âm lịch được điền thủ công sau khi bạn kiểm tra.

Thay ảnh bằng ảnh thật trong `assets/images/web/`, ưu tiên WebP dưới 300 KB/ảnh, rồi cập nhật đường dẫn tương đối trong cấu hình. Có thể thêm hoặc bớt mục trong `gallery`. Ảnh bìa chia sẻ là `assets/images/web/og-cover.jpg`, kích thước 1200 × 630.

Lời mời hỗ trợ `{guest}` và `{couplePronoun}`. Link `?to=Anh+Tuấn&v=anh-chi` sẽ điền tên khách và cách tự xưng “hai em”. Các vai vế có sẵn: `ban`, `anh-chi`, `em`, `co-chu`, `truong-boi`, `mac-dinh`; nội dung từng vai nằm trong `js/shared.js`.

### Cài hộp mừng cưới

Hộp quà hiện dùng bố cục kem/xanh theo ảnh tham khảo: tên hai bạn, QR vuông, ngân hàng và chi nhánh, tên chủ tài khoản, số tài khoản cùng hai nút sao chép/tải QR đặt cạnh nhau. Ảnh ngân hàng gốc được giữ nguyên; `qrDisplayCrop` trong cấu hình chỉ điều chỉnh khung nhìn bằng CSS để hiển thị riêng QR và logo. Khi đổi sang ảnh khác, cấu hình khung nhìn cũ sẽ không áp dụng nếu đường dẫn ảnh thay đổi. File tải xuống vẫn là ảnh gốc bạn cung cấp.

Điền `bankName`, `accountNumber`, `accountHolder`, `transferNote`. Bạn có thể:

- Đặt ảnh QR do ngân hàng cấp vào `assets/images/web/` rồi điền đường dẫn vào `customQrImage`.
- Hoặc điền `bankId` đúng mã VietQR, để trống `customQrImage` để tải QR từ dịch vụ VietQR.

Đặt `isDemo: false` sau khi dùng thông tin thật. Luôn quét thử và đối chiếu ngân hàng, tên, số tài khoản trước khi gửi khách. Với QR từ dịch vụ ngoài, trình duyệt sẽ gửi thông tin tài khoản trong URL đến `img.vietqr.io`; dùng ảnh QR tĩnh nếu muốn tránh phụ thuộc dịch vụ này. Tải QR có cách dự phòng mở ảnh để chạm giữ và lưu trên trình duyệt nhúng.

## 4. Kết nối Google Sheets

### Tạo bảng và triển khai Apps Script

1. Tạo một Google Sheets mới trong tài khoản của bạn, đặt tên tùy ý, ví dụ **Lời chúc đám cưới Nam Anh**.
2. Từ bảng tính chọn **Tiện ích mở rộng → Apps Script**.
3. Mở `google-apps-script/Code.gs` trong bộ mã nguồn, sao chép toàn bộ và thay nội dung file `Code.gs` trên Apps Script. Nhấn lưu.
4. Chọn hàm **`setup`** ở thanh công cụ và bấm **Run / Chạy**. Đọc và cấp quyền cho script của chính bạn. Nếu tài khoản hoặc chính sách tổ chức không cho phép, xử lý quyền với tài khoản phù hợp trước khi tiếp tục.
5. Quay lại Google Sheets. Hàm `setup()` tạo tab **LoiChuc** với đúng sáu cột: thời gian, tên, xác nhận tham dự, số người, lời chúc và checkbox hiển thị. Nếu tab cùng tên đang có cấu trúc khác, script báo lỗi thay vì ghi đè.
6. Trong Apps Script chọn **Deploy → New deployment → Web app**. Chọn **Execute as: Me** và quyền truy cập **Anyone** để khách gửi mà không cần đăng nhập, nếu tài khoản cho phép tùy chọn này.
7. Bấm **Deploy**, sao chép **Web app URL kết thúc bằng `/exec`**. URL `/dev` chỉ dành cho người có quyền chỉnh sửa thử nghiệm. [Hướng dẫn Web app của Google](https://developers.google.com/apps-script/guides/web)
8. Dán URL vào cấu hình:

```javascript
guestbook: {
  gasWebAppUrl: "https://script.google.com/macros/s/MA_TRIEN_KHAI/exec",
  // Giữ các trường khác như cũ.
}
```

Không cần chia sẻ công khai file Google Sheets. Web app chạy bằng quyền người triển khai; khách chỉ truy cập API do script cung cấp. Tùy chọn “Anyone” mở API đọc lời chúc đã duyệt và gửi lời chúc cho người có link.

### Kiểm tra dữ liệu thật

1. Mở URL `/exec?action=list`: kết quả bình thường là `{"ok":true,"wishes":[]}` khi chưa có lời chúc được duyệt.
2. Chạy website qua HTTP/HTTPS, gửi một lời chúc thử và chọn số người tham dự.
3. Kiểm tra dòng mới xuất hiện trong Google Sheets. Thông báo trên thiệp chỉ báo thành công sau khi nhận được JSON xác nhận từ server.
4. Mặc định `AUTO_APPROVE: false`: đánh dấu checkbox **Hiển thị** ở dòng muốn công khai, sau đó bấm **Tải lại lời chúc** trên thiệp. Các xác nhận tham dự vẫn lưu ngay, dù lời chúc chưa được duyệt.
5. Kiểm tra lại bằng trình duyệt khác để xác nhận dữ liệu không còn chỉ nằm trong máy của bạn.

Mã có `LockService` để tuần tự hóa ghi dữ liệu, giới hạn đầu vào, ghi nội dung công thức dưới dạng chữ và dùng `textContent` khi hiển thị. Mã yêu cầu được giữ trong **ghi chú của ô thời gian** để hạn chế ghi trùng khi gửi lại; cơ chế này quét tối đa 2.000 dòng gần nhất. Danh sách công khai lấy tối đa 200 lời chúc đã duyệt trong 2.000 dòng gần nhất. Khóa ghi không thay thế cơ chế chống spam: cooldown phía trình duyệt và trường bẫy chỉ là biện pháp cơ bản.

Nếu muốn lời chúc xuất hiện ngay, đổi `SETTINGS.AUTO_APPROVE` thành `true` rồi triển khai phiên bản mới. Khi sửa `Code.gs`, chọn **Deploy → Manage deployments → Edit → New version → Deploy** để URL hiện tại chạy mã mới.

### Nếu kết nối chưa được

- Kiểm tra đã chạy `setup()` và đã cấp quyền.
- Kiểm tra URL đúng `/exec`, quyền đúng **Anyone**, không phải chỉ người trong tổ chức hoặc chỉ mình bạn.
- Dùng **Executions / Lần thực thi** trong Apps Script để xem lỗi. Không đưa khóa hoặc OAuth token vào `config.js`.
- Frontend gửi `text/plain;charset=utf-8` để tránh preflight không cần thiết. Vẫn cần kiểm tra quyền, chuyển hướng và phản hồi thực tế trên website HTTPS. Không đổi sang `mode: "no-cors"`, vì khi đó không thể xác nhận kết quả ghi từ phản hồi.
- Nếu mạng chập chờn, form giữ nguyên nội dung và dùng lại mã yêu cầu khi thử lại trong cùng trang. Tải lại trang sẽ tạo phiên gửi mới.

Apps Script có hạn mức sử dụng; mô hình miễn phí không có nghĩa là không giới hạn. [Hạn mức hiện hành của Google](https://developers.google.com/apps-script/guides/services/quotas)

## 5. Đưa lên GitHub Pages

Không cần chạy build. Tài liệu sau dùng kho công khai trên GitHub Free; các tệp website trong kho này sẽ có thể được xem công khai.

1. Tạo repository tên **thiep-online** trên GitHub.
2. Tải nội dung bộ mã nguồn lên repository. Đảm bảo `index.html` ở **ngay thư mục gốc**, cùng cấp với `css/`, `js/`, `assets/` và `tao-link.html`. Giữ file `.nojekyll` nếu có. Không tải cả thư mục Wedding làm một cấp bao ngoài.
3. Vào **Settings → Pages → Build and deployment → Source: Deploy from a branch**.
4. Chọn nhánh **main**, thư mục **/(root)**, bấm **Save**. Đợi lần triển khai kết thúc trong **Actions**. [Hướng dẫn cấu hình nguồn GitHub Pages](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site)
5. Mở địa chỉ GitHub cung cấp, thường có dạng `https://dangtungnhan.github.io/thiep-online/`.
6. Sửa `siteUrl` trong `js/config.js` thành địa chỉ này, có dấu `/` cuối.
7. Sửa các thẻ `description`, `og:title`, `og:description`, `og:url`, `og:image` trong **`index.html`** bằng thông tin thật. `og:image` phải là URL HTTPS tuyệt đối, ví dụ `https://dangtungnhan.github.io/thiep-online/assets/images/web/og-cover.jpg`. Bot mạng xã hội thường không chạy JavaScript nên phần này cần sửa trực tiếp trong HTML.
8. Tải các thay đổi lên repository và đợi triển khai lại. Kiểm tra ảnh bìa khi dán link vào Zalo/Facebook; ứng dụng có thể giữ ảnh cũ trong bộ nhớ đệm.
9. Mở `https://dangtungnhan.github.io/thiep-online/tao-link.html`, tạo một link cá nhân và kiểm tra trước khi gửi khách.

Các đường dẫn tài nguyên trong dự án đều tương đối, để website chạy được dưới thư mục `/thiep-online/`. Nếu đổi tên kho, cập nhật `siteUrl` và thẻ `og:*`. Trang `tao-link.html` không có đăng nhập; `noindex` không bảo vệ bằng mật khẩu. Danh sách khách được bạn nhập trên trình duyệt và không có sẵn trong mã nguồn.

## 6. Tạo link và xuất danh sách

Trong `tao-link.html`, nhập địa chỉ thiệp **đã xuất bản**, tên khách, chọn vai vế, bấm **Tạo lời mời**. Mở link để xem tên đã đúng chưa, sau đó sao chép link hoặc cả lời nhắn.

Với danh sách nhiều khách, mỗi dòng nhập một tên; cùng một lần tạo dùng chung vai vế. Chia riêng nhóm bạn bè, nhóm anh chị, nhóm cô chú. Trang bỏ dòng trống/tên trùng, tạo tối đa 300 khách mỗi lần, lưu dấu **Đã gửi** trên trình duyệt và xuất CSV UTF-8 có BOM để Excel đọc tiếng Việt. Dấu này do bạn tự tích; trang không biết tin nhắn đã thực sự gửi đi hay chưa. Trình tạo link có thể tạo lại danh sách từ tên ban đầu để khôi phục các dấu đã lưu.

## 7. Kiểm tra trước khi gửi thiệp thật

- Tên hai người, hai gia đình, ngày giờ và ngày âm lịch đúng; cập nhật cả ngày hiển thị và thẻ chia sẻ.
- Chuyển `isDemo: false`; thay toàn bộ ảnh và địa điểm minh họa.
- Link cá nhân hiển thị tên/cách xưng hô đúng trên phong bì và lời mời.
- Nhạc bật sau thao tác chạm; có thể tắt. Album, vuốt ảnh và nút đóng hoạt động.
- Bản đồ mở đúng địa điểm; QR có đúng thông tin nhận tiền.
- Gửi thử từ một thiết bị, thấy dữ liệu ở Sheets, duyệt lời chúc, xem được từ thiết bị khác.
- Thử trên Safari iPhone, Chrome Android, trình duyệt nhúng Zalo/Messenger và mạng di động. Bản hiện tại đã kiểm tra qua trình duyệt mô phỏng kích thước điện thoại, chưa thay thế kiểm tra thiết bị thật.

## 8. Dành cho người phát triển

```text
index.html                   Trang thiệp
chinh-sua.html                Biểu mẫu chỉnh thông tin, xem trước và xuất/lưu cấu hình
tao-link.html                Công cụ tạo lời mời riêng
css/style.css                Giao diện responsive và chuyển động
js/config.js                 Thông tin có thể tùy chỉnh
js/shared.js                 Vai vế, URL, sao chép, lưu trữ, CSV
js/app.js                    Tương tác thiệp và kết nối API
js/tao-link.js               Tạo link lẻ/hàng loạt
google-apps-script/Code.gs   API Google Sheets
assets/                      Ảnh, SVG trang trí, nhạc mẫu
scripts/                     Xem thử, kiểm tra, tạo lại tài nguyên mẫu
tests/core.test.cjs          Kiểm thử logic và backend bằng dịch vụ mô phỏng
```

Chạy `node scripts/check.cjs` để kiểm tra cú pháp, tài nguyên và ID HTML. Chạy `node tests/core.test.cjs` để kiểm thử link tiếng Việt, CSV, lưu trữ bị chặn, duyệt lời chúc, ghi trùng và kiểm tra đầu vào backend. Chạy `node tests/editor.test.cjs` để kiểm tra đồng bộ tên/ngày, xuất cấu hình, kiểm tra đường dẫn, ghi file và khôi phục khi ghi lỗi. Không cần tải gói npm. Các kiểm thử ghi file dùng file handle mô phỏng; thao tác chọn và cấp quyền thư mục thực tế cần kiểm tra trên trình duyệt của bạn. Kiểm thử backend dùng dịch vụ Google mô phỏng; cần kiểm tra lại trên Apps Script thật sau khi triển khai.

Nhạc dùng WAV để bản mẫu tự chứa và không cần công cụ mã hóa. Khi dùng thật có thể thay bằng MP3 nhỏ hơn. Không có máy chủ ứng dụng cần thuê; phần lưu dữ liệu chạy trên Google Apps Script của bạn.

Nguồn ảnh và tài nguyên được ghi trong [ASSET_CREDITS.md](ASSET_CREDITS.md).
