const exportButton = document.querySelector("#exportButton");
const statusEl = document.querySelector("#status");

function setStatus(message, type = "") {
  statusEl.textContent = message;
  statusEl.className = type;
}

function sanitizeFilenamePart(value) {
  return value
    .replace(/[\\/:*?"<>|]+/g, "-")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, 80) || "chatgpt-conversation";
}

function timestampForFilename(date = new Date()) {
  const pad = (number) => String(number).padStart(2, "0");
  return [
    date.getFullYear(),
    pad(date.getMonth() + 1),
    pad(date.getDate())
  ].join("-") + "_" + [
    pad(date.getHours()),
    pad(date.getMinutes()),
    pad(date.getSeconds())
  ].join("-");
}

async function getActiveTab() {
  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
  return tab;
}

async function sendExportMessage(tabId) {
  try {
    return await chrome.tabs.sendMessage(tabId, { type: "EXPORT_CHATGPT_MARKDOWN" });
  } catch (error) {
    await chrome.scripting.executeScript({
      target: { tabId },
      files: ["content.js"]
    });
    return chrome.tabs.sendMessage(tabId, { type: "EXPORT_CHATGPT_MARKDOWN" });
  }
}

async function downloadMarkdown(markdown, title) {
  const blob = new Blob([markdown], { type: "text/markdown;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const filename = `${sanitizeFilenamePart(title)}-${timestampForFilename()}.md`;

  try {
    await chrome.downloads.download({
      url,
      filename,
      saveAs: true,
      conflictAction: "uniquify"
    });
  } finally {
    setTimeout(() => URL.revokeObjectURL(url), 30000);
  }
}

exportButton.addEventListener("click", async () => {
  exportButton.disabled = true;
  setStatus("正在读取当前页面...");

  try {
    const tab = await getActiveTab();
    const url = tab?.url || "";

    if (!/^https:\/\/(chatgpt\.com|chat\.openai\.com)\//.test(url)) {
      throw new Error("请先打开一个 ChatGPT 对话页面。");
    }

    const response = await sendExportMessage(tab.id);

    if (!response?.ok) {
      throw new Error(response?.error || "没有读取到可导出的对话内容。");
    }

    await downloadMarkdown(response.markdown, response.title);
    setStatus(`已准备下载：${response.messageCount} 条消息`, "success");
  } catch (error) {
    setStatus(error.message || "导出失败，请刷新页面后重试。", "error");
  } finally {
    exportButton.disabled = false;
  }
});
