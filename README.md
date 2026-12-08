# Sift Portable

Search a folder on your laptop from a single HTML file. Preview images, videos and documents, filter by file type, search PDF text, or use your own API key to find files by content.

**[Download Sift-Portable.html](./Sift-Portable.html?raw=1)** and open it in a recent version of Chrome or Edge. If GitHub shows a file preview, choose **Download raw file**. No installation or server is needed.

![Sift showing the offline sample gallery](docs/preview.jpg)

## Try it

1. Choose **Run demo** to see a scan with generated images, fictional filenames and simulated scores. It works offline.
2. Choose **Add files** to pick files or a folder from your laptop. Your selection replaces the samples.
3. Type **keep only PDFs** to filter locally. Use the magnifying glass to search filenames and selectable PDF text. Scanned pages need OCR first.
4. For a content question, try **Find travel receipts**. Review the files and what will be sent, add optional supporting questions, then approve the scan.

## Ask Codex

Open this repository in Codex and ask in your own language. [AGENTS.md](AGENTS.md) guides Codex through the app and its source code. Try one of these questions without sharing any personal files or keys.

- “Walk me through the offline demo. I’ve never used an API.”
- “Why does ‘keep only PDFs’ run locally while ‘find travel receipts’ asks for a key?”
- “Show me the Decisions API request for a fictional receipt and explain each field.”

## Files and keys

- Sift reads a snapshot of the selection. Add the folder again to see changes. Removing files from the app leaves originals on disk.
- Reloading clears files, scores and keys from the app. Each user supplies their own key in **Settings → Set key** or during scan review. Never commit or share an API key.
- Local filters, previews, duplicate detection and PDF search work without a key. The **Library** checks identical files up to 64 MB each.
- Optional AI scans send your questions, filenames, file types and sizes directly to the chosen provider. Preview mode can also send resized images, the first PDF page, a video frame or a text excerpt. Review the selection before approving. File contents can include private information.
- Provider charges may apply. AI scans require access to the selected Decisions API and a browser that allows requests from local files. The browser handles the key in memory. Only use a trusted copy on a trusted device.

## Development

Edit the files in `src/`. Run `python3 build.py` from the repository root to regenerate the self-contained HTML. The build uses only the Python standard library. The generated page includes the sample artwork, parsers, fonts and third-party notices.

Run the rule tests with `node --test tests/rules.test.cjs`. For the browser tests, install Playwright in a local development environment and run the following commands.

```sh
npm install --no-save --package-lock=false playwright@1.62.1
npx playwright install chromium
node tests/portable.cjs
```

The browser tests use generated files and intercept API requests. They need no credentials.

PDF.js, fflate and the sample fonts have their own [license notices](src/vendor/).
