/**
 * Captures the hero poster frame and review screenshots from the local app.
 *
 * Usage:
 *   pnpm dev                         (in another terminal)
 *   node scripts/capture-hero.mjs
 *
 * Set CAPTURE_URL to target a different origin.
 */
import { chromium } from "@playwright/test";
import sharp from "sharp";
import { mkdir, rm } from "node:fs/promises";
import path from "node:path";

const baseUrl = process.env.CAPTURE_URL ?? "http://localhost:3000";
const root = process.cwd();
const posterDir = path.join(root, "public", "images", "hero");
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
		if (message.type() === "error") {
			console.log(`[${label}] console error: ${message.text()}`);
		}
	});
}

async function markSeen(page) {
	await page.addInitScript(() => {
		try {
			sessionStorage.setItem("halo.entry.seen", "1");
		} catch {}
	});
}

async function waitForScene(page, label) {
	await page.goto(baseUrl, { waitUntil: "domcontentloaded", timeout: 60000 });
	try {
		await page.waitForSelector(
			'[data-hero-stage][data-scene-ready="true"]',
			{
				state: "attached",
				timeout: 90000,
			}
		);
		console.log(`[${label}] live scene ready`);
		return true;
	} catch {
		console.log(`[${label}] live scene did not become ready`);
		return false;
	}
}

try {
	await mkdir(posterDir, { recursive: true });
	await mkdir(shotsDir, { recursive: true });

	// 1. Desktop: capture the pre-rendered poster frame from the live canvas.
	const desktop = await browser.newContext({
		viewport: { width: 1440, height: 900 },
		deviceScaleFactor: 2,
		colorScheme: "dark",
	});
	const page = await desktop.newPage();
	await markSeen(page);
	await page.addInitScript(() => {
		window.__HALO_CAPTURE__ = true;
	});
	wireLogs(page, "desktop");
	const ready = await waitForScene(page, "desktop");

	if (ready) {
		await page.waitForTimeout(300);
		const raw = await page.evaluate(() => {
			const canvas = document.querySelector("[data-hero-stage] canvas");
			if (!canvas) return null;
			const outW = 1367;
			const outH = 1200;
			const out = document.createElement("canvas");
			out.width = outW;
			out.height = outH;
			const ctx = out.getContext("2d");
			if (!ctx) return null;
			ctx.drawImage(
				canvas,
				0,
				0,
				canvas.width,
				canvas.height,
				0,
				0,
				outW,
				outH
			);
			return out.toDataURL("image/png");
		});
		if (!raw || raw.length < 100) {
			throw new Error("Canvas not found while capturing poster.");
		}
		const rawPng = Buffer.from(raw.split(",")[1], "base64");
		const meta = await sharp(rawPng).metadata();
		console.log(`poster capture: ${meta.width}x${meta.height}`);
		const webp = await sharp(rawPng)
			.webp({ quality: 86, alphaQuality: 100, effort: 6 })
			.toBuffer();
		const outMeta = await sharp(webp).metadata();
		console.log(`poster output: ${outMeta.width}x${outMeta.height}`);
		await sharp(webp).toFile(path.join(posterDir, "halo-poster.webp"));
		console.log(`poster written: ${(webp.length / 1024).toFixed(1)} KB`);
	}

	// Allow the entrance wave to settle before review screenshots.
	await page.addStyleTag({
		content: "nextjs-portal{display:none!important}",
	});
	await page.waitForTimeout(2300);
	await page.screenshot({
		path: path.join(shotsDir, "hero-desktop.jpg"),
		type: "jpeg",
		quality: 86,
	});
	console.log("wrote docs/screenshots/hero-desktop.jpg");

	await page.setViewportSize({ width: 1366, height: 768 });
	await page.waitForTimeout(900);
	await page.screenshot({
		path: path.join(shotsDir, "hero-laptop.jpg"),
		type: "jpeg",
		quality: 86,
	});
	console.log("wrote docs/screenshots/hero-laptop.jpg");

	await page.setViewportSize({ width: 1920, height: 1080 });
	await page.waitForTimeout(900);
	await page.screenshot({
		path: path.join(shotsDir, "hero-wide.jpg"),
		type: "jpeg",
		quality: 86,
	});
	console.log("wrote docs/screenshots/hero-wide.jpg");

	// 2. Mobile review screenshot (fresh page, returning session → no veil).
	const mobile = await browser.newContext({
		viewport: { width: 390, height: 1200 },
		deviceScaleFactor: 2,
		isMobile: true,
		hasTouch: true,
		colorScheme: "dark",
	});
	const mobilePage = await mobile.newPage();
	await markSeen(mobilePage);
	wireLogs(mobilePage, "mobile");
	await mobilePage.goto(baseUrl, {
		waitUntil: "domcontentloaded",
		timeout: 60000,
	});
	await mobilePage.waitForFunction(
		() => {
			const el = document.getElementById("menu-btn");
			if (!el) return false;
			return parseFloat(getComputedStyle(el).opacity) > 0.99;
		},
		null,
		{ timeout: 30000 }
	);
	try {
		await mobilePage.waitForSelector(
			'[data-hero-stage][data-scene-ready="true"]',
			{ state: "attached", timeout: 20000 }
		);
	} catch {
		console.log("[mobile] live scene not ready in time; poster frame stays");
	}
	await mobilePage.addStyleTag({
		content: "nextjs-portal{display:none!important}",
	});
	await mobilePage.waitForTimeout(2000);
	await mobilePage.screenshot({
		path: path.join(shotsDir, "hero-mobile.jpg"),
		type: "jpeg",
		quality: 86,
	});
	console.log("wrote docs/screenshots/hero-mobile.jpg");

	// Menu open screenshot
	await mobilePage.getByRole("button", { name: "Open menu" }).click();
	await mobilePage.waitForTimeout(900);
	await mobilePage.screenshot({
		path: path.join(shotsDir, "menu-open.jpg"),
		type: "jpeg",
		quality: 86,
	});
	console.log("wrote docs/screenshots/menu-open.jpg");
	await mobile.close();

	// 3. First-visit entrance veil (fresh session, no "seen" flag).
	const intro = await browser.newContext({
		viewport: { width: 1440, height: 900 },
		deviceScaleFactor: 1,
		colorScheme: "dark",
	});
	const introPage = await intro.newPage();
	wireLogs(introPage, "intro");
	await introPage.goto(baseUrl, {
		waitUntil: "domcontentloaded",
		timeout: 60000,
	});
	await introPage.addStyleTag({
		content: "nextjs-portal{display:none!important}",
	});
	await introPage.waitForTimeout(1400);
	await introPage.screenshot({
		path: path.join(shotsDir, "intro.jpg"),
		type: "jpeg",
		quality: 86,
	});
	console.log("wrote docs/screenshots/intro.jpg");
	await intro.close();
	await desktop.close();
} finally {
	await browser.close();
}
