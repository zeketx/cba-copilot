import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import { test } from "node:test";
import { fileURLToPath } from "node:url";
import {
  REQUEST_ACCESS_HREF,
  SIGN_IN_HREF,
  gateViewFromHash,
} from "./src/components/landing/access.ts";
import { CBA_THREAD_EXAMPLES } from "./src/components/landing/cba-examples.ts";

const root = path.dirname(fileURLToPath(import.meta.url));
const src = path.join(root, "src");
const assets = path.join(src, "assets/landing");
const fonts = path.join(root, "public/fonts");

test("logged-out visitors get the redesigned landing page", () => {
  const app = readFileSync(path.join(src, "App.tsx"), "utf8");
  assert.match(app, /sessionToken === null \? \(/);
  assert.match(app, /<LandingPage onRequestAccess=\{openRequestAccess\} onSignIn=\{openSignIn\} \/>/);

  const page = readFileSync(path.join(src, "components/landing/LandingPage.tsx"), "utf8");
  assert.match(page, /2023 NBA CBA research for/);
  assert.match(page, /Citation checks/);
  assert.match(page, /cba-manifesto/);
  assert.match(page, /refuses instead of/);
  assert.doesNotMatch(page, /data-moment="letters-assemble"/);
  assert.doesNotMatch(page, /cba-hero-emblem|cba-court-lines/);
  assert.doesNotMatch(page, /cba-hero-bust-peek|cba-cutout-hand|hand-cutout/);
  assert.doesNotMatch(
    page,
    /Approved emails sign in with a magic link\. No passwords, and no shared team accounts\./,
  );
  assert.match(page, /nav__wordmark/);
  assert.match(page, /Sign in with a magic link/);
  assert.match(page, /hero--athlete/);
  assert.match(page, /athlete-ball-wide/);
  assert.match(page, /athlete-ball-tall/);
  assert.match(page, /className="hero-athlete__court"[\s\S]*?aria-hidden="true"/);
});

test("Request access opens the request view and Sign in opens login", () => {
  assert.equal(REQUEST_ACCESS_HREF, "#request-access");
  assert.equal(SIGN_IN_HREF, "#sign-in");
  assert.equal(gateViewFromHash("#request-access"), "request");
  assert.equal(gateViewFromHash("#sign-in"), "login");
  assert.equal(gateViewFromHash(""), null);

  const page = readFileSync(path.join(src, "components/landing/LandingPage.tsx"), "utf8");
  assert.match(page, /href=\{REQUEST_ACCESS_HREF\}/);
  assert.match(page, /Request access/);
  assert.match(page, /href=\{SIGN_IN_HREF\}/);
  assert.match(page, /onRequestAccess\(\)/);
  assert.match(page, /onSignIn\(\)/);

  const app = readFileSync(path.join(src, "App.tsx"), "utf8");
  assert.match(app, /function openRequestAccess\(\) \{/);
  assert.match(app, /function openSignIn\(\) \{/);
  assert.match(app, /openGate\("request"\)/);
  assert.match(app, /openGate\("login"\)/);
});

test("sign-in copy is neutral and recovery states are reachable without a live link", () => {
  const session = readFileSync(path.join(src, "lib/session.ts"), "utf8");
  const app = readFileSync(path.join(src, "App.tsx"), "utf8");
  const html = readFileSync(path.join(root, "index.html"), "utf8");
  assert.match(session, /create_user: false/);
  assert.doesNotMatch(session, /create_user: true/);
  assert.match(session, /AUTH_PREVIEW_PARAM/);
  assert.match(app, /SIGN_IN_COPY\.linkSent/);
  assert.match(app, /SIGN_IN_COPY\.sendNewLink/);
  assert.match(app, /SIGN_IN_COPY\.requestSent/);
  assert.match(app, /signOut\("not_allowed"\)/);
  assert.match(app, /btn btn--primary/);
  assert.match(app, /role=\{error \? "alert" : "status"\}/);
  assert.match(app, /bg-red-tint/);
  assert.match(app, /bg-green-tint/);
  assert.doesNotMatch(app, /This address cannot sign in/);
  assert.doesNotMatch(app, /This email is signed in and is not on the allow-list/);
  assert.doesNotMatch(app, /signInNotice \? <p className="mt-3 text-\[13px\] text-ink-3">/);
  assert.doesNotMatch(html, /<script>\s*document\.documentElement/);
  assert.match(html, /src="\/motion-enter\.js"/);
  assert.match(html, /button\.btn--primary \{ color: var\(--p-action-ink/);
});

test("workspace examples include verified 2023 CBA citations with PDF page offsets", () => {
  assert.ok(CBA_THREAD_EXAMPLES.length >= 3);
  for (const example of CBA_THREAD_EXAMPLES) {
    assert.ok(example.question.length > 10);
    assert.ok(example.claims.length >= 2);
    assert.ok(example.citations.length >= 1);
    for (const citation of example.citations) {
      assert.ok(citation.pdfPage > 24);
      assert.ok(citation.passage.length > 80);
    }
  }
});

test("fonts are self-hosted for strict CSP and cutouts are optimized WebP with SOURCES.md", () => {
  const html = readFileSync(path.join(root, "index.html"), "utf8");
  assert.doesNotMatch(html, /fonts\.googleapis\.com/);
  assert.doesNotMatch(html, /fonts\.gstatic\.com/);

  for (const fontFile of [
    "instrument-serif-latin-normal.woff2",
    "instrument-serif-latin-italic.woff2",
    "instrument-sans-latin-wght.woff2",
    "jetbrains-mono-latin-wght.woff2",
  ]) {
    assert.equal(existsSync(path.join(fonts, fontFile)), true, fontFile);
  }

  assert.equal(existsSync(path.join(assets, "bust-cutout.webp")), true);
  assert.equal(existsSync(path.join(assets, "athlete-ball-wide.webp")), true);
  assert.equal(existsSync(path.join(assets, "athlete-ball-tall.webp")), true);
  assert.equal(existsSync(path.join(assets, "hand-cutout.webp")), false);
  assert.equal(existsSync(path.join(assets, "sandal-cutout.webp")), false);

  for (const retired of ["court.webp", "stands.webp", "hoop-back.webp", "hoop-front.webp", "ball-sheet.webp"]) {
    assert.equal(existsSync(path.join(assets, retired)), false, retired);
  }

  const sources = readFileSync(path.join(assets, "SOURCES.md"), "utf8");
  assert.match(sources, /AI-generated/);
  assert.match(sources, /bust-thinking-cutout/);

  const css = readFileSync(path.join(src, "components/landing/landing.css"), "utf8");
  assert.match(css, /hero-athlete__court/);
  assert.doesNotMatch(css, /#c44d2d/i);
  assert.doesNotMatch(css, /cba-hero-emblem|cba-court-lines|cba-hero-bust-peek|cba-cutout-hand/);
});

test("invite-only robots.txt disallows crawlers", () => {
  const robots = readFileSync(path.join(root, "public/robots.txt"), "utf8");
  assert.match(robots, /^User-agent: \*$/m);
  assert.match(robots, /^Disallow: \/$/m);
});

test("unknown routes have a static 404 page matching landing tokens", () => {
  const page = readFileSync(path.join(root, "public/404.html"), "utf8");
  assert.match(page, /--p-bg/);
  assert.match(page, /--p-ink/);
  assert.match(page, /--p-action/);
  assert.match(page, /Instrument Serif/);
  assert.match(page, /not found/i);
  assert.match(page, /href="\/"/);
  assert.doesNotMatch(page, /<main[^>]*>\s*<section\b/i);
  assert.doesNotMatch(page, /<script\b/i);
  assert.doesNotMatch(page, /nba\.com|lakers|player likeness/i);
});

test("ThinkingState Search defaults are not live vendor URLs", () => {
  const source = readFileSync(path.join(src, "components/beautifui/ThinkingState.tsx"), "utf8");
  assert.doesNotMatch(source, /https:\/\/joycone\.com/);
  assert.doesNotMatch(source, /https:\/\/www\.webstaurantstore\.com/);
  assert.doesNotMatch(source, /https:\/\/www\.thekonery\.com/);
  assert.match(source, /variant === "Search"/);
});
