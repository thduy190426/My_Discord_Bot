import fs from "fs";
import path from "path";

const writeQueues = new Map();

export function safeReadJSON(filePath, defaultValue = {}) {
  const dir = path.dirname(filePath);
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }

  if (fs.existsSync(filePath)) {
    try {
      const content = fs.readFileSync(filePath, "utf-8");
      if (!content.trim()) return defaultValue;
      return JSON.parse(content);
    } catch (err) {
      console.warn(`[AtomicFile] Cảnh báo: File ${filePath} bị lỗi định dạng JSON. Thử phục hồi từ backup...`);
      const bakPath = `${filePath}.bak`;
      if (fs.existsSync(bakPath)) {
        try {
          const bakContent = fs.readFileSync(bakPath, "utf-8");
          console.log(`[AtomicFile] Phục hồi thành công từ ${bakPath}`);
          return JSON.parse(bakContent);
        } catch (bakErr) {
          console.error(`[AtomicFile] File backup ${bakPath} cũng bị lỗi:`, bakErr.message);
        }
      }
    }
  }

  return defaultValue;
}

export async function safeWriteJSON(filePath, data) {
  const dir = path.dirname(filePath);
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }

  if (!writeQueues.has(filePath)) {
    writeQueues.set(filePath, { isWriting: false, pendingData: null });
  }

  const queue = writeQueues.get(filePath);

  if (queue.isWriting) {
    queue.pendingData = data;
    return;
  }

  queue.isWriting = true;

  try {
    const tmpPath = `${filePath}.tmp`;
    const bakPath = `${filePath}.bak`;
    const jsonString = JSON.stringify(data, null, 2);

    await fs.promises.writeFile(tmpPath, jsonString, "utf-8");

    if (fs.existsSync(filePath)) {
      try {
        await fs.promises.copyFile(filePath, bakPath);
      } catch (cpErr) {
        console.warn(`[AtomicFile] Không thể tạo backup cho ${filePath}:`, cpErr.message);
      }
    }

    try {
      await fs.promises.rename(tmpPath, filePath);
    } catch (renameErr) {
      await fs.promises.copyFile(tmpPath, filePath);
      await fs.promises.unlink(tmpPath).catch(() => {});
    }
  } catch (error) {
    console.error(`[AtomicFile] Lỗi khi ghi file ${filePath}:`, error);
  } finally {
    queue.isWriting = false;
    if (queue.pendingData !== null) {
      const nextData = queue.pendingData;
      queue.pendingData = null;
      await safeWriteJSON(filePath, nextData);
    }
  }
}
