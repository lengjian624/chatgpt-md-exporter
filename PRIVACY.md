# Privacy Policy

ChatGPT Markdown Exporter is designed to run locally in your browser.

## Data Collection

The extension does not collect, store, sell, or transmit personal data.

## Conversation Content

When you click the export button, the extension reads the currently open ChatGPT conversation page and converts visible message content into Markdown.

The generated Markdown file is downloaded through Chrome's built-in downloads API. The file is saved only to the location you choose on your computer.

## Network Requests

The extension does not make external network requests.

## Permissions

- `activeTab`: used to read the currently active ChatGPT tab after you click the extension.
- `downloads`: used to save the generated Markdown file.
- `scripting`: used to inject the content script when needed, especially after installing or reloading the extension.
- Host permissions for `chatgpt.com` and `chat.openai.com`: used only on supported ChatGPT pages.

## Contact

Please open a GitHub issue if you have privacy questions or find unexpected behavior.
