(() => {
  if (window.__chatgptMarkdownExporterLoaded) {
    return;
  }

  window.__chatgptMarkdownExporterLoaded = true;

  const BLOCK_TAGS = new Set([
    "ADDRESS", "ARTICLE", "ASIDE", "BLOCKQUOTE", "DD", "DIV", "DL", "DT",
    "FIELDSET", "FIGCAPTION", "FIGURE", "FOOTER", "FORM", "H1", "H2", "H3",
    "H4", "H5", "H6", "HEADER", "HR", "LI", "MAIN", "NAV", "OL", "P",
    "PRE", "SECTION", "TABLE", "TBODY", "TD", "TFOOT", "TH", "THEAD", "TR",
    "UL"
  ]);

  function escapeMarkdown(value) {
    return value
      .replace(/\\/g, "\\\\")
      .replace(/\*/g, "\\*")
      .replace(/_/g, "\\_")
      .replace(/`/g, "\\`");
  }

  function cleanText(value) {
    return String(value || "")
      .replace(/\u00a0/g, " ")
      .replace(/[ \t]+\n/g, "\n")
      .replace(/\n{3,}/g, "\n\n")
      .trim();
  }

  function readableText(node) {
    return node?.innerText || node?.textContent || "";
  }

  function compactCellText(node) {
    return cleanText(readableText(node)).replace(/\n+/g, "<br>");
  }

  function codeFenceFor(code) {
    const longestFence = Math.max(2, ...Array.from(code.matchAll(/`+/g), (match) => match[0].length));
    return "`".repeat(longestFence + 1);
  }

  function getCodeLanguage(pre) {
    const languageNode = pre.querySelector("[class*='language-'], [data-language]");
    const raw = languageNode?.dataset?.language || languageNode?.className || pre.className || "";
    const match = String(raw).match(/language-([a-z0-9_+-]+)/i);
    return match?.[1] || "";
  }

  function getCodeText(node) {
    const source = node.querySelector("code") || node;
    const clone = source.cloneNode(true);

    clone.querySelectorAll("button, svg, [aria-hidden='true']").forEach((control) => {
      control.remove();
    });

    return (clone.textContent || readableText(source)).replace(/\n+$/g, "");
  }

  function tableToMarkdown(table) {
    const rows = Array.from(table.querySelectorAll("tr")).map((row) =>
      Array.from(row.children)
        .filter((cell) => ["TH", "TD"].includes(cell.tagName))
        .map((cell) => compactCellText(cell))
    ).filter((row) => row.length);

    return rowsToMarkdown(rows);
  }

  function roleTableToMarkdown(table) {
    const rows = Array.from(table.querySelectorAll("[role='row']")).map((row) =>
      Array.from(row.querySelectorAll("[role='cell'], [role='columnheader'], [role='rowheader']"))
        .map((cell) => compactCellText(cell))
    ).filter((row) => row.length);

    return rowsToMarkdown(rows);
  }

  function rowsToMarkdown(rows) {
    if (!rows.length) {
      return "";
    }

    const columnCount = Math.max(...rows.map((row) => row.length));
    const normalize = (row) => Array.from({ length: columnCount }, (_, index) => row[index] || "");
    const header = normalize(rows[0]);
    const separator = Array.from({ length: columnCount }, () => "---");
    const body = rows.slice(1).map(normalize);
    const line = (row) => `| ${row.map((cell) => cell.replace(/\|/g, "\\|")).join(" | ")} |`;

    return [line(header), line(separator), ...body.map(line)].join("\n");
  }

  function nodeToMarkdown(node, context = {}) {
    if (node.nodeType === Node.TEXT_NODE) {
      return context.inCode ? node.textContent : escapeMarkdown(node.textContent || "");
    }

    if (node.nodeType !== Node.ELEMENT_NODE) {
      return "";
    }

    const tag = node.tagName;

    if (tag === "SCRIPT" || tag === "STYLE" || tag === "BUTTON" || tag === "SVG") {
      return "";
    }

    if (tag === "BR") {
      return "\n";
    }

    if (tag === "PRE") {
      const code = getCodeText(node);
      const fence = codeFenceFor(code);
      const language = getCodeLanguage(node);
      return `\n\n${fence}${language}\n${code.replace(/\n+$/g, "")}\n${fence}\n\n`;
    }

    if (tag === "CODE") {
      const text = node.textContent || "";
      if (text.includes("\n")) {
        const fence = codeFenceFor(text);
        const language = getCodeLanguage(node);
        return `\n\n${fence}${language}\n${text.replace(/\n+$/g, "")}\n${fence}\n\n`;
      }

      const ticks = "`".repeat(Math.max(1, ...Array.from(text.matchAll(/`+/g), (match) => match[0].length + 1)));
      return `${ticks}${text}${ticks}`;
    }

    if (tag === "TABLE") {
      return `\n\n${tableToMarkdown(node)}\n\n`;
    }

    if (node.getAttribute("role") === "table") {
      return `\n\n${roleTableToMarkdown(node)}\n\n`;
    }

    if (tag === "A") {
      const text = cleanText(Array.from(node.childNodes).map((child) => nodeToMarkdown(child, context)).join(""));
      const href = node.getAttribute("href");
      return href ? `[${text || href}](${href})` : text;
    }

    if (tag === "STRONG" || tag === "B") {
      const text = Array.from(node.childNodes).map((child) => nodeToMarkdown(child, context)).join("");
      return text.trim() ? `**${text}**` : "";
    }

    if (tag === "EM" || tag === "I") {
      const text = Array.from(node.childNodes).map((child) => nodeToMarkdown(child, context)).join("");
      return text.trim() ? `*${text}*` : "";
    }

    if (/^H[1-6]$/.test(tag)) {
      const level = Number(tag.slice(1));
      const text = cleanText(Array.from(node.childNodes).map((child) => nodeToMarkdown(child, context)).join(""));
      return text ? `\n\n${"#".repeat(level)} ${text}\n\n` : "";
    }

    if (tag === "LI") {
      const text = cleanText(Array.from(node.childNodes).map((child) => nodeToMarkdown(child, context)).join(""));
      const marker = context.ordered ? `${context.index || 1}.` : "-";
      return text ? `${marker} ${text}\n` : "";
    }

    if (tag === "UL" || tag === "OL") {
      const children = Array.from(node.children).filter((child) => child.tagName === "LI");
      const content = children.map((child, index) =>
        nodeToMarkdown(child, { ...context, ordered: tag === "OL", index: index + 1 })
      ).join("");
      return `\n${content}\n`;
    }

    if (tag === "BLOCKQUOTE") {
      const text = cleanText(Array.from(node.childNodes).map((child) => nodeToMarkdown(child, context)).join(""));
      return text ? `\n\n${text.split("\n").map((line) => `> ${line}`).join("\n")}\n\n` : "";
    }

    const childText = Array.from(node.childNodes).map((child) => nodeToMarkdown(child, context)).join("");
    return BLOCK_TAGS.has(tag) ? `\n${childText}\n` : childText;
  }

  function getConversationTitle() {
    const title = document.title
      .replace(/\s*\|\s*ChatGPT\s*$/i, "")
      .replace(/\s*-\s*ChatGPT\s*$/i, "")
      .trim();
    return title && title.toLowerCase() !== "chatgpt" ? title : "ChatGPT Conversation";
  }

  function detectRole(article) {
    const roleNode = article.querySelector("[data-message-author-role]");
    const role = roleNode?.getAttribute("data-message-author-role");

    if (role === "user") {
      return "user";
    }

    if (role === "assistant") {
      return "assistant";
    }

    const testId = article.getAttribute("data-testid") || "";
    if (/user/i.test(testId)) {
      return "user";
    }

    return "assistant";
  }

  function getMessageContentRoot(article) {
    return article.querySelector("[data-message-author-role] .markdown")
      || article.querySelector("[data-message-author-role]")
      || article.querySelector(".markdown")
      || article;
  }

  function extractMessages() {
    const articles = Array.from(document.querySelectorAll("main article"));
    const fallbackNodes = Array.from(document.querySelectorAll("[data-message-author-role]"));
    const messageNodes = articles.length ? articles : fallbackNodes;

    return messageNodes.map((node) => {
      const role = detectRole(node);
      const root = getMessageContentRoot(node);
      const markdown = cleanText(nodeToMarkdown(root));

      return {
        role,
        markdown
      };
    }).filter((message) => message.markdown);
  }

  function buildMarkdown(messages) {
    const title = getConversationTitle();
    const exportedAt = new Date().toLocaleString();
    const sections = messages.map((message, index) => {
      const speaker = message.role === "user" ? "User" : "Assistant";
      return `## ${index + 1}. ${speaker}\n\n${message.markdown}`;
    });

    return {
      title,
      markdown: [
        `# ${title}`,
        "",
        `> Exported from ChatGPT at ${exportedAt}`,
        "",
        ...sections
      ].join("\n\n").replace(/\n{4,}/g, "\n\n\n").trim() + "\n"
    };
  }

  chrome.runtime.onMessage.addListener((message, _sender, sendResponse) => {
    if (message?.type !== "EXPORT_CHATGPT_MARKDOWN") {
      return false;
    }

    try {
      const messages = extractMessages();

      if (!messages.length) {
        sendResponse({
          ok: false,
          error: "没有在当前页面找到 ChatGPT 对话消息。"
        });
        return false;
      }

      const result = buildMarkdown(messages);
      sendResponse({
        ok: true,
        title: result.title,
        markdown: result.markdown,
        messageCount: messages.length
      });
    } catch (error) {
      sendResponse({
        ok: false,
        error: error.message || "导出失败。"
      });
    }

    return false;
  });
})();
