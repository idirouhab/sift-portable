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
    await loc("#provider").selectOption("openai");
    assert.equal(
      await loc("#keyEntry a").getAttribute("href"),
      "https://platform.openai.com/api-keys",
    );
    await capture("review");
    await click(".extraChecks summary");
    await fill("#questions", "Is it an official letter?");
    await fill("#batchKey", "test-only");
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
