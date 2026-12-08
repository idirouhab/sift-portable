# Sift Portable

Search a folder on your laptop from a single HTML file. Preview images, videos and documents, filter by file type, search PDF text, or use your own API key to find files by content.

## Run locally

### Open the app directly

1. [Download Sift-Portable.html](./Sift-Portable.html?raw=1). If GitHub shows a preview, choose **Download raw file**. If you already have the project folder, use the copy at the top level.
2. Open the downloaded file in Chrome or Edge. You can drag it into a browser tab.
3. Choose **Run demo**. You should see 16 sample cards and scores appearing one by one. This works offline without installing anything or entering a key.

![Sift showing the offline sample gallery](docs/preview.jpg)

### Run from source

Use this option to edit the app and see changes as you work. You need Git, Python 3 and access to the repository. If you already have a copy, open a terminal in the folder containing `README.md` and skip the first two commands.

```sh
git clone https://github.com/idirouhab/sift-portable.git
cd sift-portable
python3 -m http.server 8000 --bind 127.0.0.1 --directory src
```

On Windows, use `py -3` in place of `python3` if needed. Open [http://127.0.0.1:8000/](http://127.0.0.1:8000/) in your browser. Leave the terminal open and refresh the page after editing a file in `src/`. Press **Ctrl+C** in the terminal to stop the server.

If port 8000 is busy, change it to 8001 in both the command and the address. If you see a directory listing, check that you ran the command from the project folder with `--directory src`. The [development instructions](#development) cover rebuilding the standalone file and running tests.

## Try it

1. Choose **Run demo** to see a scan with generated images, fictional filenames and simulated scores. It works offline.
2. Choose **Add files** to pick files or a folder from your laptop. Your selection replaces the samples.
3. Type **keep only PDFs** to filter locally. Use the magnifying glass to search filenames and selectable PDF text. Scanned pages need OCR first.
4. For a content question, try **Find travel receipts**. Review the files and what will be sent, add optional supporting questions, then approve the scan.

## Ask Codex

Open this repository in Codex and ask in your own language. [AGENTS.md](AGENTS.md) guides Codex through the app and its source code. Try one of these questions without sharing any personal files or keys.

- “Help me run Sift locally and check that it works without an API key.”
- “Walk me through the offline demo. I’ve never used an API.”
- “Why does ‘keep only PDFs’ run locally while ‘find travel receipts’ asks for a key?”
- “Show me the Decisions API request for a fictional receipt and explain each field.”

## How do I open Downloads?

Choose **Add files**. In Finder on a Mac, press **⇧⌘H** to open your home folder. Drag the **Downloads** folder itself onto **Drop files and folders here**. You can also drag the folder from File Explorer on Windows.

To use the picker, click **Choose Downloads or another folder**, select **Downloads** and confirm **Upload** if prompted. Both methods read files and subfolders locally. Sift skips hidden entries and some folders such as `node_modules` and app bundles.

If you see a separate **Choose folder** button, reopen the latest `Sift-Portable.html`. Older versions can trigger Chrome’s “Choose a different folder” message for Downloads. If your browser still blocks the folder, open it and drag its contents into Sift. Use **⌘A** on Mac or **Ctrl+A** on Windows to select all visible items. You can also use **Choose files**.

## Why does my browser say “Upload”?

**Adding files sends nothing online.** Sift requests read-only access to the folder you choose, including its subfolders. Some browsers use a standard folder picker that says “Upload”. In Sift, confirming it lets the tab read your selection locally. Use **Choose files** to give the tab access to individual files instead.

Previews, file filters and PDF text search run on your device. An AI scan has a separate review step. It shows the files, the data to send and the destination, either OpenAI (`api.openai.com`) or Google (`generativelanguage.googleapis.com`). Only approve a scan if you’re comfortable sharing that information with the selected provider.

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
