# ChatGPT Markdown Exporter

![ChatGPT Markdown Exporter icon](icons/icon128.png)

Export the current ChatGPT conversation to a local Markdown file with one click.

This is a lightweight Chrome extension for people who want to keep ChatGPT conversations as readable `.md` documents. It runs locally in the browser, extracts the visible conversation from ChatGPT, preserves common Markdown structures, and uses Chrome's download dialog to save the file on your computer.

## Features

- Export the current ChatGPT conversation as a Markdown file.
- Preserve user and assistant message order.
- Preserve common rich content, including headings, lists, links, blockquotes, code blocks, standard tables, and ARIA-style tables.
- Use the conversation title and timestamp in the downloaded filename.
- Work without any backend server, cloud sync, analytics, or account setup.
- Support both `chatgpt.com` and the legacy `chat.openai.com` domain.

## Installation

### Load From Source

1. Download or clone this repository.
2. Open Chrome and go to `chrome://extensions/`.
3. Turn on **Developer mode**.
4. Click **Load unpacked**.
5. Select the project folder: `chatgpt-md-exporter`.

### Update After Local Changes

After editing extension files:

1. Go to `chrome://extensions/`.
2. Click the refresh button on this extension card.
3. Refresh the ChatGPT tab before exporting again.

## Usage

1. Open a ChatGPT conversation page.
2. Click the extension icon in the Chrome toolbar.
3. Click **导出 Markdown**.
4. Choose where to save the `.md` file.

## Supported Pages

- `https://chatgpt.com/*`
- `https://chat.openai.com/*`

## Project Structure

```text
chatgpt-md-exporter/
├── content.js
├── icons/
│   ├── icon.svg
│   ├── icon16.png
│   ├── icon32.png
│   ├── icon48.png
│   └── icon128.png
├── manifest.json
├── popup.css
├── popup.html
└── popup.js
```

## Development

No build step is required. The extension is plain HTML, CSS, and JavaScript using Chrome Manifest V3.

Run quick local checks:

```bash
node --check content.js
node --check popup.js
node -e "JSON.parse(require('fs').readFileSync('manifest.json', 'utf8')); console.log('manifest ok')"
```

## Packaging

From the parent directory:

```bash
zip -r chatgpt-md-exporter.zip chatgpt-md-exporter \
  -x "*.DS_Store" \
  -x "chatgpt-md-exporter/.git/*"
```

## Privacy

This extension does not send your conversation content to any server. It reads the current ChatGPT page in your browser and asks Chrome to download a Markdown file locally.

See [PRIVACY.md](PRIVACY.md) for details.

## Limitations

ChatGPT's page structure can change over time. If exports become incomplete after a ChatGPT UI update, the selectors and DOM conversion logic in `content.js` may need to be updated.

The extension exports content that is currently available in the page DOM. Very old messages that are not loaded in the page may need to be scrolled into view first.

## Contributing

Issues and pull requests are welcome. See [CONTRIBUTING.md](CONTRIBUTING.md).

## License

MIT License. See [LICENSE](LICENSE).
