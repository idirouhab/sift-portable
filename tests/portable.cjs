const { chromium } = require("playwright"),
  assert = require("node:assert/strict"),
  fs = require("fs");
(async () => {
  const b = await chromium.launch({ headless: true });
  const path = require("node:path");
  const root = path.resolve(__dirname, "..");
  const capture = async (name) => {
    if (process.env.SIFT_SCREENSHOTS)
      await page.screenshot({
        path: path.join(process.env.SIFT_SCREENSHOTS, name + ".jpg"),
        quality: 90,
      });
  };
  const page = await b.newPage({ viewport: { width: 1440, height: 940 } });
  page.setDefaultTimeout(11000);
  const sheet = await b.newPage();
  await sheet.setContent("<h1>Wohnung</h1><p>Example document.</p>");
  const pdf = await sheet.pdf();
  await sheet.close();
  const errors = [],
    calls = [];
  page.on("pageerror", (e) => {
    errors.push(e.message);
    console.log("Error", e.message);
  });
  page.on("console", (m) => {
    if (m.type() === "error") console.log(m.text().slice(0, 200));
  });
  await page.route("**/*", async (r) => {
    const u = new URL(r.request().url());
    if (
      u.protocol === "file:" ||
      u.protocol === "blob:" ||
      u.protocol === "data:"
    )
      return r.continue();
    if (u.hostname === "api.openai.com" && u.pathname === "/v1/decisions") {
      assert.equal(r.request().headers().authorization, "Bearer test-only");
      const data = r.request().postDataJSON();
      calls.push(data);
      return r.fulfill({
        status: 200,
        json: {
          answers: data.questions.map((x) => ({
            name: x.name,
            type: "predicate",
            probability: 0.94,
          })),
        },
      });
    }
    errors.push("Unexpected request " + u.origin);
    return r.abort();
  });
  const loc = (s) => page.locator(s),
    click = (s) => loc(s).first().click(),
    fill = (s, v) => loc(s).fill(v);
  try {
    await page.goto(
      require("url").pathToFileURL(path.join(root, "Sift-Portable.html")).href,
    );
    await loc("#cards .film").first().waitFor();
    assert.equal(await loc("#cards .film").count(), 16);

    assert(!(await loc(".inspector").isVisible()));
    await page.waitForTimeout(300);
    await capture("home");
    await page.setViewportSize({ width: 390, height: 844 });
    await capture("phone");
    assert.equal(
      await page.evaluate(
        () => document.documentElement.scrollWidth > innerWidth,
      ),
      false,
    );
    await page.setViewportSize({ width: 1440, height: 940 });
    // Mock only the OS picker. The actual importer, gallery and network guard run.
    await page.evaluate(() => {
      window.showDirectoryPicker = async (options) => {
        window.pickerMode = options.mode;
        if (window.cancelFolder)
          throw new DOMException("Cancelled", "AbortError");
        if (window.denyFolder)
          throw new DOMException("Denied", "NotAllowedError");
        const file = (name) => ({
          name,
          kind: "file",
          async getFile() {
            return new File(["Example"], name, { type: "text/plain" });
          },
        });
        const folder = (name, children) => ({
          name,
          kind: "directory",
          async *values() {
            yield* children;
          },
        });
        return folder("Sample", [
          file("notes.txt"),
          folder("Nested", [file("notes.txt")]),
          folder(".private", [file("ignored.txt")]),
          folder("vendor", [file("skip.txt")]),
        ]);
      };
    });
    await click(".mast [data-action=add]");
    assert.match(
      await loc(".importPrivacy").innerText(),
      /Nothing is uploaded/,
    );
    assert.match(await loc("#folderHint").innerText(), /read-only/);
    await capture("read-only");
    await page.evaluate(() => (window.cancelFolder = true));
    await click('[data-action="readFolder"]');
    assert.equal(await page.evaluate(() => window.pickerMode), "read");
    assert.equal(await loc("#cards .film").count(), 16);
    assert.equal(await loc("#formError").innerText(), "");
    await page.evaluate(() => {
      window.cancelFolder = false;
      window.denyFolder = true;
    });
    await click('[data-action="readFolder"]');
    await loc("#formError:not(:empty)").waitFor();
    assert.equal(await loc("#cards .film").count(), 16);
    await page.evaluate(() => (window.denyFolder = false));
    await click('[data-action="readFolder"]');
    await loc("#modal").waitFor({ state: "hidden" });
    assert.deepEqual(
      await page.evaluate(async () =>
        (await SiftBrowser.api("library")).files.map((x) => x.path).sort(),
      ),
      ["Sample/Nested/notes.txt", "Sample/notes.txt"],
    );
    assert.equal(calls.length, 0);
    await page.reload();
    await loc("#cards .film").first().waitFor();
    // The standard picker must also be reachable when Chrome exposes
    // showDirectoryPicker but blocks the top-level Downloads folder.
    const tmp = fs.mkdtempSync(
      path.join(require("node:os").tmpdir(), "sift-test-"),
    );
    const downloads = path.join(tmp, "Downloads");
    try {
      fs.mkdirSync(path.join(downloads, "Nested"), { recursive: true });
      fs.writeFileSync(
        path.join(downloads, "Nested", "local.txt"),
        "Local example",
      );
      fs.writeFileSync(path.join(downloads, "receipt.txt"), "Example receipt");
      fs.writeFileSync(path.join(downloads, ".hidden"), "Excluded");
      for (const native of [true, false]) {
        await page.evaluate((native) => {
          window.pickerAttempts = 0;
          window.showDirectoryPicker = native
            ? async () => {
                window.pickerAttempts++;
                throw new DOMException("Sensitive directory", "AbortError");
              }
            : undefined;
        }, native);
        await page.setViewportSize({ width: 390, height: 844 });
        await click(".mast [data-action=add]");
        if (native) {
          await click("#downloadsPicker summary");
          assert.match(
            await loc("#downloadsHint").innerText(),
            /Downloads.*“Upload”/,
          );
          assert(await loc("#downloadsPicker").isVisible());
          await click('[data-action="readFolder"]');
          assert.equal(await loc("#cards .film").count(), 16);
          assert.equal(await loc("#formError").innerText(), "");
          await capture("downloads");
        } else {
          assert.equal(await loc("#downloadsPicker").count(), 0);
          assert.match(await loc("#folderHint").innerText(), /“Upload”/);
          await capture("folder-fallback");
        }
        const chooser = page.waitForEvent("filechooser");
        await click('[data-action="pickFolder"]');
        await (await chooser).setFiles(downloads);
        await loc("#modal").waitFor({ state: "hidden" });
        assert.equal(
          await page.evaluate(() => window.pickerAttempts),
          native ? 1 : 0,
        );
        const paths = await page.evaluate(async () =>
          (await SiftBrowser.api("library")).files.map((f) => f.path).sort(),
        );
        assert.deepEqual(paths, [
          "Downloads/Nested/local.txt",
          "Downloads/receipt.txt",
        ]);
        assert.equal(calls.length, 0);
        await page.reload();
        await loc("#cards .film").first().waitFor();
      }
      // Exercise Chromium's drop event with a real directory, including
      // more than 100 files and a nested directory.
      await page.setViewportSize({ width: 1440, height: 940 });
      for (let i = 0; i < 105; i++)
        fs.writeFileSync(path.join(downloads, `item-${i}.txt`), "Sample " + i);
      const cdp = await page.context().newCDPSession(page);
      let chooserOpened = false;
      page.on("filechooser", () => {
        chooserOpened = true;
      });
      await page.evaluate(() => {
        window.pickerAttempts = 0;
        window.showDirectoryPicker = async () => {
          window.pickerAttempts++;
          throw new DOMException("Blocked", "AbortError");
        };
      });
      await click(".mast [data-action=add]");
      await loc("#fileDrop").waitFor();
      await capture("drop-folder");
      async function drop(files) {
        const bounds = await loc("#fileDrop").boundingBox();
        for (const type of ["dragEnter", "dragOver", "drop"])
          await cdp.send("Input.dispatchDragEvent", {
            type,
            x: bounds.x + bounds.width / 2,
            y: bounds.y + bounds.height / 2,
            data: { items: [], files, dragOperationsMask: 1 },
          });
        await loc("#modal").waitFor({ state: "hidden" });
      }
      // Drag the contents rather than asking for access to the special folder.
      await drop(
        fs
          .readdirSync(downloads)
          .filter((name) => !name.startsWith("."))
          .map((name) => path.join(downloads, name)),
      );
      const paths = await page.evaluate(async () =>
        (await SiftBrowser.api("library")).files.map((f) => f.path),
      );
      assert.equal(paths.length, 107);
      assert(paths.includes("Nested/local.txt"));
      assert(paths.includes("Selected files/receipt.txt"));
      assert(paths.includes("Selected files/item-104.txt"));
      await click(".mast [data-action=add]");
      await drop([
        path.join(downloads, "item-1.txt"),
        path.join(downloads, "item-2.txt"),
      ]);
      assert.equal(
        await page.evaluate(
          async () => (await SiftBrowser.api("library")).files.length,
        ),
        107,
      );
      await click(".mast [data-action=add]");
      await drop([downloads]);
      const all = await page.evaluate(async () =>
        (await SiftBrowser.api("library")).files.map((f) => f.path),
      );
      assert.equal(all.length, 214);
      assert(all.includes("Downloads/Nested/local.txt"));
      assert(!all.includes("Downloads/.hidden"));
      assert.equal(chooserOpened, false);
      assert.equal(await page.evaluate(() => window.pickerAttempts), 0);
      assert.equal(calls.length, 0);
      await cdp.detach();
      await page.reload();
      await loc("#cards .film").first().waitFor();
      console.log(
        "Dropped 107 loose and nested files, refreshed loose files and imported a folder without opening either picker",
      );
    } finally {
      fs.rmSync(tmp, { recursive: true, force: true });
    }
    await page.setViewportSize({ width: 1440, height: 940 });
    console.log(
      "Read-only folder import, cancellation, denial and fallback OK",
    );
    await click(".mast [data-action=settings]");
    await click("[data-key=gemini]");
    assert.equal(
      await loc("#modal a").getAttribute("href"),
      "https://aistudio.google.com/apikey",
    );
    await fill("#key", "demo-key-for-test");
    await click("[data-action=saveKey]");
    assert.equal(
      await page.evaluate(
        async () => (await SiftBrowser.api("status")).keys.gemini,
      ),
      true,
    );
    await click("[data-key=gemini]");
    await click("[data-action=removeKey]");
    assert.equal(
      await page.evaluate(
        async () => (await SiftBrowser.api("status")).keys.gemini,
      ),
      false,
    );
    await page.keyboard.press("Escape");
    await click("[data-scan=play]");
    await page.waitForFunction(() =>
      document.querySelector("#meters").textContent.includes("1 /"),
    );
    assert(await loc(".inspector").isVisible());
    await capture("running");
    await click(".mast [data-action=add]");
    await loc("#filesPicker").setInputFiles([
      { name: "file.pdf", mimeType: "application/pdf", buffer: pdf },
      {
        name: "notes.md",
        mimeType: "text/markdown",
        buffer: Buffer.from("Quarterly notes"),
      },
      {
        name: "notes-copy.md",
        mimeType: "text/markdown",
        buffer: Buffer.from("Quarterly notes"),
      },
      {
        name: "photos.png",
        mimeType: "image/png",
        buffer: fs.readFileSync(path.join(root, "src", "media.png")),
      },
      {
        name: "other.zip",
        mimeType: "application/zip",
        buffer: Buffer.from("other"),
      },
    ]);
    await loc("#briefInput:not(select)").waitFor();
    await page.waitForFunction(
      () => document.querySelectorAll("#cards img[src]").length === 2,
    );
    assert.equal(await loc("#cards .film").count(), 5);
    assert(!(await loc(".inspector").isVisible()));
    await capture("files");
    await fill("#briefInput", "keep only pdf");
    await click("[data-scan=start]");
    await loc("#ruleOverview").waitFor();
    assert.equal(await loc("#cards .film").count(), 1);
    assert.equal(calls.length, 0);
    await fill("#briefInput", "Wohnung");
    await page.waitForFunction(() =>
      document
        .querySelector("#ruleOverview")
        .textContent.includes("fully checked"),
    );
    assert.equal(await loc("#cards .film").count(), 1);
    console.log("PDF content and filter OK");
    await click("[data-scan=reset]");
    await fill("#briefInput", "Find housing records");
    await click("[data-scan=start]");
    assert.equal(calls.length, 0);
    await loc("#provider").selectOption("gemini");
    assert.equal(
      await loc(".scanDestination b").innerText(),
      "generativelanguage.googleapis.com",
    );
    await click("#consent");
    await loc("#provider").selectOption("openai");
    assert.equal(await loc(".scanDestination b").innerText(), "api.openai.com");
    assert.equal(await loc("#consent").isChecked(), false);
    assert.equal(
      await loc("#keyEntry a").getAttribute("href"),
      "https://platform.openai.com/api-keys",
    );
    await capture("review");
    await click(".extraChecks summary");
    await fill("#questions", "Is it an official letter?");
    await fill("#batchKey", "test-only");
    await click("[data-action=startChecks]");
    assert.match(await loc("#formError").innerText(), /tick the box/);
    assert.equal(calls.length, 0);
    await click("#consent");
    await click("[data-action=startChecks]");
    await page.waitForFunction(
      () => document.querySelector("#runState").textContent === "Complete",
    );
    assert.equal(calls.length, 4);
    assert(calls.every((req) => req.questions.length === 2));
    assert.equal(await loc("#cards .film").count(), 4);
    console.log("Scoring, previews, simulated provider OK");
    await capture("matches");
    await click("#cards input[data-pick]");
    await click("#selection [data-action=keep]");
    await click("[data-scan=library]");
    await click("[data-view=copies]");
    assert.equal(await loc("#results [data-file]").count(), 2);
    await click("[data-view=kept]");
    assert.equal(await loc("#results [data-file]").count(), 1);
    await click("[data-view=all]");
    await click('#results input[data-select][aria-label="Select photos.png"]');
    await click("#selection [data-action=deleteSelected]");
    await click("[data-action=trashSelected]");
    assert.equal(await loc("#results [data-file]").count(), 4);
    await page.reload();
    await loc("#sample:not([hidden])").waitFor();
    await page.setViewportSize({ width: 390, height: 844 });
    await click('button[aria-label="Open sidebar"]');
    await click("#nav [data-scan=home]");

    assert.equal(
      await page.evaluate(
        () => document.documentElement.scrollWidth > innerWidth,
      ),
      false,
    );
    assert.deepEqual(
      await page.evaluate(async () => (await SiftBrowser.api("status")).keys),
      { openai: false, gemini: false },
    );
    assert.equal(errors.length, 0);
    console.log("Duplicate/keep/remove, reload, mobile OK");
  } catch (e) {
    await capture("failed");
    throw e;
  } finally {
    await b.close();
  }
})().catch((e) => {
  console.error(e);
  process.exit(1);
});
