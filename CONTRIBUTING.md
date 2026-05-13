# Contributing

Thanks for helping improve ChatGPT Markdown Exporter.

## Local Setup

1. Fork and clone the repository.
2. Open `chrome://extensions/` in Chrome.
3. Enable **Developer mode**.
4. Click **Load unpacked** and select the repository folder.
5. Make changes, then refresh the extension card and the ChatGPT page.

## Checks

Run these checks before opening a pull request:

```bash
node --check content.js
node --check popup.js
node -e "JSON.parse(require('fs').readFileSync('manifest.json', 'utf8')); console.log('manifest ok')"
```

## Pull Request Guidelines

- Keep changes focused.
- Include a short explanation of what changed and why.
- Mention the ChatGPT page/domain you tested against.
- Avoid adding dependencies unless they clearly improve reliability or maintainability.

## Useful Areas

- More robust ChatGPT DOM parsing after UI changes.
- Better Markdown conversion for complex tables and nested lists.
- Browser compatibility improvements.
- Localization improvements.
