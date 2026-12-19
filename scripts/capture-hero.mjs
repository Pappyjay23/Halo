/**
 * Captures the hero poster frame and review screenshots from the live hero.
 *
 * Usage:
 *   pnpm dev -- -p 3100            (in another terminal)
 *   node scripts/capture-hero.mjs
 *
 * Set CAPTURE_URL to target a different origin (e.g. a preview deployment).
 */
import { chromium } from "@playwright/test";
import sharp from "sharp";
import { mkdir, rm } from "node:fs/promises";
import path from "node:path";

const baseUrl = process.env.CAPTURE_URL ?? "http://localhost:3100";
const root = process.cwd();
const posterDir = path.join(root, "public", "images", "hero");
const ogDir = path.join(root, "public", "og");
const shotsDir = path.join(root, "docs", "screenshots");

// Drop dev image-optimizer caches so a recaptured poster is never served stale.
for (const cacheDir of [
	path.join(root, ".next", "dev", "cache", "images"),
	path.join(root, ".next", "cache", "images"),
]) {
	await rm(cacheDir, { recursive: true, force: true });
}

const browser = await chromium.launch({
	channel: "chrome",
	headless: true,
	args: ["--ignore-gpu-blocklist", "--enable-webgl"],
});

function wireLogs(page, label) {
	page.on("pageerror", (error) =>
		console.log(`[${label}] pageerror: ${error.message}`)
	);
	page.on("console", (message) => {
		if (message.type() === "error" || message.type() === "warning") {
			console.log(`[${label}] ${message.type()}: ${message.text()}`);
		}
	});
}

async function waitForScene(page, label) {
	await page.goto(baseUrl, { waitUntil: "load" });
	try {
		await page.waitForSelector('[data-hero-stage][data-scene-ready="true"]', {
			timeout: 90000,
		});
		console.log(`[${label}] live scene ready`);
		return true;
	} catch {
		console.log(
			`[${label}] live scene did not become ready — using poster fallback only`
		);
		return false;
	}
}

try {
	await mkdir(posterDir, { recursive: true });
	await mkdir(ogDir, { recursive: true });
	await mkdir(shotsDir, { recursive: true });

	// 1. Desktop: capture transparent poster frame from the live canvas.
	const desktop = await browser.newContext({
		viewport: { width: 1440, height: 960 },
		deviceScaleFactor: 2,
		colorScheme: "dark",
	});
	const page = await desktop.newPage();
	await page.addInitScript(() => {
		window.__HALO_CAPTURE__ = true;
	});
	wireLogs(page, "desktop");
	const ready = await waitForScene(page, "desktop");

	if (ready) {
		await page.waitForTimeout(350);
		const dataUrl = await page.evaluate(() => {
			const canvas = document.querySelector("[data-hero-stage] canvas");
			return canvas ? canvas.toDataURL("image/png") : null;
		});
		if (!dataUrl) throw new Error("Canvas not found while capturing poster.");
		const rawPng = Buffer.from(dataUrl.split(",")[1], "base64");
		const meta = await sharp(rawPng).metadata();
		console.log(`poster capture: ${meta.width}x${meta.height}`);

		const square = await sharp(rawPng)
			.resize(1200, 1200, { fit: "contain", background: { r: 0, g: 0, b: 0, alpha: 0 } })
			.webp({ quality: 86, alphaQuality: 100, effort: 6 })
			.toBuffer();
		await sharp(square).toFile(path.join(posterDir, "halo-poster.webp"));
		console.log(`poster written: ${(square.length / 1024).toFixed(1)} KB`);
	} else {
		console.log("Skipping poster capture (scene not ready).");
	}

	// Settle intro animations before review screenshots.
	await page.waitForTimeout(1700);
	await page.screenshot({
		path: path.join(shotsDir, "hero-desktop.jpg"),
		type: "jpeg",
		quality: 86,
	});
	console.log("wrote docs/screenshots/hero-desktop.jpg");

	// 2. OG card: capture the full hero at 1200:630 ratio and scale down.
	const ogContext = await browser.newContext({
		viewport: { width: 1600, height: 840 },
		deviceScaleFactor: 1,
		colorScheme: "dark",
	});
	const ogPage = await ogContext.newPage();
	wireLogs(ogPage, "og");
	await waitForScene(ogPage, "og");
	await ogPage.waitForTimeout(1700);
	const ogPng = await ogPage.screenshot({
		type: "png",
		clip: { x: 0, y: 0, width: 1600, height: 840 },
	});
	await sharp(ogPng)
		.resize(1200, 630)
		.jpeg({ quality: 86, mozjpeg: true })
		.toFile(path.join(ogDir, "halo-og.jpg"));
	console.log("wrote public/og/halo-og.jpg");
	await ogContext.close();

	// 3. Mobile review screenshot (tall viewport so the whole hero is visible).
	const mobile = await browser.newContext({
		viewport: { width: 390, height: 1200 },
		deviceScaleFactor: 2,
		isMobile: true,
		hasTouch: true,
		colorScheme: "dark",
	});
	const mobilePage = await mobile.newPage();
	wireLogs(mobilePage, "mobile");
	await mobilePage.goto(baseUrl, { waitUntil: "load" });
	await mobilePage.waitForFunction(() => {
		const img = document.querySelector("[data-hero-stage] img");
		return Boolean(img && img.complete && img.naturalWidth > 0);
	});
	await mobilePage.waitForTimeout(1600);
	await mobilePage.screenshot({
		path: path.join(shotsDir, "hero-mobile.jpg"),
		type: "jpeg",
		quality: 86,
	});
	console.log("wrote docs/screenshots/hero-mobile.jpg");
	await mobile.close();
	await desktop.close();
} finally {
	await browser.close();
}
