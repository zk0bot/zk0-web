import { expect, test } from "@playwright/test";

test("homepage featured article, theme, newsletter, and get-zk0bot.sh", async ({
  page,
  request,
  isMobile,
}) => {
  const pageErrors: Error[] = [];
  page.on("pageerror", (err) => pageErrors.push(err));
  await page.goto("/");
  await expect(page.locator("#featured-article")).toBeVisible();
  await expect(page.getByRole("link", { name: /Read the article/i })).toBeVisible();
  await expect(
    page.getByRole("navigation", { name: "Primary" }).getByRole("link", {
      name: "Insights",
    }),
  ).toBeVisible({
    visible: !isMobile,
  });

  await page.locator("#z-theme-toggle").click();
  const theme = await page.evaluate(() =>
    document.documentElement.getAttribute("data-theme"),
  );
  expect(theme === "dark" || theme === "light").toBeTruthy();

  await page.locator("#z-newsletter-email").fill(`e2e-${isMobile ? "m" : "d"}-${Date.now()}@zk0.bot`);
  await page.locator("#z-newsletter-form").evaluate((form) => {
    (form as HTMLFormElement).requestSubmit();
  });
  await expect(page.locator("#z-newsletter-status")).toContainText(
    /Check your email/i,
    { timeout: 10_000 },
  );

  const script = await request.get("/get-zk0bot.sh");
  expect(script.status()).toBe(200);
  expect(script.headers()["content-type"]).toContain("text/plain");
  expect(await script.text()).toContain("#!/bin/bash");

  const bodyStyle = await page.evaluate(() => {
    const s = getComputedStyle(document.body);
    return { font: s.fontFamily, margin: s.margin };
  });
  expect(bodyStyle.font.startsWith("-apple-system")).toBeTruthy();
  expect(bodyStyle.margin).toBe("0px");

  const jsonLd = await page
    .locator('script[type="application/ld+json"]')
    .first()
    .textContent();
  expect(jsonLd).toContain('"@type":"Organization"');
  expect(jsonLd).toContain('"legalName":"CocoonHive LLC dba zk0"');
  expect(jsonLd).toContain('"@type":"WebSite"');
  expect(jsonLd).toContain('"@type":"SoftwareSourceCode"');
  expect(pageErrors, pageErrors.map((e) => e.message).join("\n")).toHaveLength(0);
});

test("pre-launch polish: hardware youtube, status, insights, privacy, og", async ({
  page,
}) => {
  const pageErrors: Error[] = [];
  const consoleErrors: string[] = [];
  page.on("pageerror", (err) => pageErrors.push(err));
  page.on("console", (msg) => {
    if (msg.type() === "error") consoleErrors.push(msg.text());
  });

  await page.goto("/");
  await expect(page.locator("#status")).toContainText("Where things stand today");
  await expect(page.locator("#status")).toContainText("Sim-only");
  await expect(page.locator("#status")).toContainText(
    "TX-101 and our 0/20 baseline were tested in simulation.",
  );
  await expect(page.locator("#status")).toContainText("Internal real-bench");
  await expect(page.locator("#status")).toContainText("External real-validated");
  await expect(page.locator("#status")).toContainText("0 external nodes.");

  await expect(page.locator("#hardware")).toContainText("Not physically built yet");
  await expect(page.locator("#hardware")).toContainText("G2–G15 open");
  await expect(page.locator("#hardware")).not.toContainText("L1 = 116.0 mm");
  await expect(page.locator("#tx101-viewer-card")).toHaveCount(0);
  await expect(page.locator("#z-yt-play")).toBeVisible();
  await expect(page.locator("#z-yt-duration, .z-yt-duration")).toContainText("10:49");
  await expect(
    page.getByRole("link", { name: "Browse TX-101 on GitHub" }),
  ).toHaveAttribute("href", "https://github.com/zk0bot/tx-101");
  await expect(
    page.getByRole("link", { name: "Watch on YouTube" }),
  ).toHaveAttribute("href", "https://youtu.be/Wjdth5Ee42A");

  await page.locator("#z-yt-play").click();
  await expect(page.locator("#z-yt-frame iframe")).toHaveAttribute(
    "src",
    "https://www.youtube-nocookie.com/embed/Wjdth5Ee42A?autoplay=1&rel=0",
  );

  await expect(page.locator("#featured-article .z-section-lead")).toHaveText(
    "An agent drove our SO-101 follower arm through a pick and place using two fixed cameras, without the leader arm.",
  );
  await expect(page.locator("#featured-article img")).toHaveAttribute(
    "alt",
    "The SO-101 follower arm on the bench.",
  );
  await expect(page.locator("#insights")).toContainText(
    "Insights: Engineering write-ups from the bench and repo, starting with SO-101 pick and place without the leader arm.",
  );

  await expect(page.locator("#evidence")).toContainText(
    "Each result below says where it was tested.",
  );
  await expect(page.locator("#evidence")).toContainText("Internal software test");
  await expect(page.locator("#evidence")).toContainText(
    "Published files, not a benchmark",
  );
  await expect(page.locator("#evidence")).toContainText("No outside lab runs a zk0 node yet.");

  await expect(
    page.getByRole("link", { name: "Or follow @ivelini on X" }),
  ).toHaveAttribute("href", "https://x.com/ivelini");
  await expect(page.locator("#z-node-hw-title")).toHaveText(
    "Operate a node or build hardware",
  );
  await expect(
    page.getByRole("link", { name: "Node operators guide" }),
  ).toHaveAttribute("href", "/docs/node-operators/");

  await expect(page.locator(".z-footer")).toContainText(
    "© 2026 CocoonHive LLC dba zk0. Built with Flower, LeRobot, and SmolVLA.",
  );
  await expect(page.locator(".z-footer a[href='/privacy/']").first()).toBeVisible();

  const homeHtml = await page.content();
  expect(homeHtml).not.toMatch(/gtag\/js/);

  await page.goto("/insights/");
  await expect(page.getByRole("heading", { name: "Insights" })).toBeVisible();
  await expect(page.getByRole("link", { name: "Throw the Leader Arm Away" })).toBeVisible();
  await expect(
    page.getByRole("link", { name: "Frontier Models Became Robot Teachers" }),
  ).toBeVisible();
  await expect(
    page.getByRole("link", { name: "The Week Our Training Box Died Three Times" }),
  ).toBeVisible();
  await expect(
    page.getByRole("link", {
      name: "Open-Source Robotics Simulators, Physics Engines, and Object Libraries",
    }),
  ).toBeVisible();
  await expect(page.locator(".zk0-inner-nav a[href='/insights/']")).toBeVisible();

  await page.goto("/field-notes/");
  await expect(page.getByRole("heading", { name: /Engineering Notes/i })).toBeVisible();

  await page.goto("/privacy/");
  await expect(page.getByRole("heading", { name: "Privacy" })).toBeVisible();
  await expect(page.locator("body")).toContainText("CocoonHive LLC dba zk0");
  await expect(page.locator("body")).toContainText("double opt-in");
  await expect(page.locator("body")).toContainText("Google Analytics (GA4)");
  await expect(page.locator("body")).toContainText(
    "Your camera video stays on your computer",
  );
  await expect(page.locator("body")).toContainText(
    "does not describe website analytics or newsletter signup",
  );
  await expect(page.locator(".site-footer")).toContainText(
    "© 2026 CocoonHive LLC dba zk0. Built with Flower, LeRobot, and SmolVLA.",
  );

  const ogHome = await page.goto("/assets/og/home-og.png");
  expect(ogHome?.status()).toBe(200);

  expect(pageErrors, pageErrors.map((e) => e.message).join("\n")).toHaveLength(0);
  expect(consoleErrors, consoleErrors.join("\n")).toHaveLength(0);
});

test("architecture mermaid, full roadmap, and 375px overflow", async ({
  page,
}) => {
  const pageErrors: Error[] = [];
  page.on("pageerror", (err) => pageErrors.push(err));
  await page.goto("/docs/architecture/");
  await expect(page.locator(".mermaid svg")).toHaveCount(2, { timeout: 20_000 });
  const mermaidBlocks = page.locator(".mermaid");
  await expect(mermaidBlocks).toHaveCount(2);
  for (let i = 0; i < 2; i++) {
    const block = mermaidBlocks.nth(i);
    await expect(block.locator("svg")).toBeVisible();
    await expect(block.locator("svg .node").first()).toBeVisible();
    await expect(block).not.toContainText("Syntax error");
  }
  expect(pageErrors, pageErrors.map((e) => e.message).join("\n")).toHaveLength(0);
  await expect(page.locator("body")).not.toContainText("flowchart TD");

  await page.goto("/docs/roadmap/");
  await expect(page.locator("h1")).toContainText("Start slow");
  await expect(page.locator("h1")).toContainText("Compound");
  expect(await page.title()).toMatch(/Roadmap/i);
  expect(await page.content()).not.toContain("source: docs/ROADMAP.html");

  for (const path of ["/docs/installation/", "/docs/running/", "/archive/fl-era/"]) {
    await page.setViewportSize({ width: 375, height: 800 });
    await page.goto(path);
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth <= window.innerWidth,
    );
    expect(overflow, `${path} overflows at 375px`).toBeTruthy();
  }
});

test("confirm and unsubscribe pages expose POST forms only", async ({ page }) => {
  await page.goto("/newsletter/confirm/?token=abc");
  await expect(page.locator('form[method="POST"]')).toBeVisible();
  await expect(page.locator('input[name="token"]')).toHaveValue("abc");
  await page.goto("/newsletter/unsubscribe/?token=xyz");
  await expect(page.locator('form[method="POST"]')).toBeVisible();
  await expect(page.locator('input[name="token"]')).toHaveValue("xyz");
});
