/* Lưu hai file dự án sau khi người dùng chọn thư mục bằng trình duyệt. */
(function () {
  "use strict";
  async function write(handle, contents) {
    const stream = await handle.createWritable();
    try { await stream.write(contents); await stream.close(); }
    catch (error) { try { await stream.abort(); } catch (_) {} throw error; }
  }
  async function save(directory, configSource, transformHtml) {
    const jsDirectory = await directory.getDirectoryHandle("js");
    const configHandle = await jsDirectory.getFileHandle("config.js"), htmlHandle = await directory.getFileHandle("index.html");
    const oldConfig = await (await configHandle.getFile()).text(), oldHtml = await (await htmlHandle.getFile()).text();
    if (!oldConfig.includes("window.WEDDING_CONFIG")) throw new Error("File config.js không phải cấu hình thiệp. Chưa thay đổi file nào.");
    // Phải kiểm tra HTML trước khi bắt đầu ghi cấu hình.
    const nextHtml = transformHtml(oldHtml);
    await write(configHandle, configSource);
    try { await write(htmlHandle, nextHtml); }
    catch (error) {
      try { await write(configHandle, oldConfig); }
      catch (_) { throw new Error("Đã ghi config.js nhưng chưa cập nhật được index.html. Kiểm tra lại hai file trước khi xuất bản; bạn vẫn có thể tải cấu hình từ biểu mẫu."); }
      throw new Error("Chưa lưu được đầy đủ hai file. Đã khôi phục config.js cũ; bạn có thể thử lại hoặc dùng nút Tải config.js.");
    }
  }
  window.WeddingProjectFiles = { save };
})();
