/**
 * Captures the seven pre-rendered still views for the Specifications stage
 * (plus review screenshots) from a capture-only instance of the real scene,
 * so every still shares the hero's exact lighting, model and framing.
 *
 * Usage:
 *   pnpm dev
 *   pnpm capture:specs
 *   CAPTURE_IDS=amplifier pnpm capture:specs   (single pose)
 */
import { chromium } from "@playwright/test";
import sharp from "sharp";
import { mkdir, rm } from "node:fs/promises";
import path from "node:path";

const baseUrl = process.env.CAPTURE_URL ?? "http://localhost:3000";
const root = process.cwd();
const viewsDir = path.join(root, "public", "images", "specs", "views");
const shotsDir = path.join(root, "docs", "screenshots");

const allIds = [
	"general-features",
	"battery",
	"bluetooth",
	"noise-cancelling",
	"amplifier",
	"processor",
	"whats-in-box",
];
const onlyIds = (process.env.CAPTURE_IDS ?? "")
	.split(",")
	.map((value) => value.trim())
	.filter(Boolean);
const ids = onlyIds.length
	? allIds.filter((id) => onlyIds.includes(id))
	: allIds;

await mkdir(viewsDir, { recursive: true });
await mkdir(shotsDir, { recursive: true });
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
		if (message.type() !== "error") return;
		const text = message.text();
		if (!text.includes("Failed to load resource")) {
			console.log(`[${label}] console error: ${text.slice(0, 300)}`);
		}
	});
}

async function prepareSpecsPage(page) {
	await page.goto(baseUrl, { waitUntil: "load", timeout: 90000 });
	await page.addStyleTag({
		content: "nextjs-portal{display:none!important}",
	});
	await page.waitForFunction(
		() =>
			document.documentElement.scrollHeight > window.innerHeight * 2 &&
			document.body.style.height !== "",
		null,
		{ timeout: 30000 }
	);
	const targetY = await page.evaluate(() => {
		const el = document.getElementById("specs");
		if (!el) return 0;
		return Math.max(0, el.getBoundingClientRect().top + window.scrollY);
	});
	await page.evaluate((y) => window.scrollTo(0, y), targetY);
	await page.waitForFunction(
		(target) => {
			const content = document.getElementById("smooth-content");
			const transform = content ? getComputedStyle(content).transform : "none";
			const match = transform.match(/matrix(?:3d)?\(([^)]+)\)/);
			if (!match) return Math.abs(window.scrollY - target) < 2;
			const parts = match[1].split(",").map(Number);
			const ty = parts.length === 16 ? parts[13] : parts[5];
			return Math.abs(ty + target) < 2;
		},
		targetY,
		{ timeout: 15000 }
	);
	// Let the chapter wave finish before taking review screenshots.
	await page
		.waitForFunction(
			() => {
				const section = document.querySelector("#specs section");
				const stage = document.querySelector("[data-spec-stage]");
				const eyebrow = document.querySelector("[data-spec-eyebrow]");
				return (
					section &&
					!section.dataset.specMask &&
					stage &&
					eyebrow &&
					parseFloat(getComputedStyle(stage).opacity) > 0.99 &&
					parseFloat(getComputedStyle(eyebrow).opacity) > 0.99
				);
			},
			null,
			{ timeout: 15000 }
		)
		.catch(() => console.log("warning: specs wave did not settle in time"));
	await page.waitForTimeout(500);
}

async function waitForChapter(page, specId) {
	await page
		.waitForFunction(
			(id) => {
				const trigger = document.getElementById(`spec-trigger-${id}`);
				const plate = document.querySelector("[data-spec-plate]");
				const img = plate?.querySelector("img");
				return (
					trigger?.getAttribute("aria-expanded") === "true" &&
					Boolean(plate?.style.transform) &&
					Boolean(img?.complete && img.naturalWidth > 0)
				);
			},
			specId,
			{ timeout: 20000 }
		)
		.catch(() => console.log(`warning: chapter "${specId}" not confirmed`));
}

try {
	// ── 1. Capture the seven stills from the capture-only scene ────────
	const captureContext = await browser.newContext({
		viewport: { width: 1440, height: 900 },
		deviceScaleFactor: 1,
		colorScheme: "dark",
	});
	const capturePage = await captureContext.newPage();
	wireLogs(capturePage, "views");
	await capturePage.addInitScript(() => {
		try {
			sessionStorage.setItem("halo.entry.seen", "1");
		} catch {}
		window.__HALO_SPEC_CAPTURE__ = true;
	});
	await capturePage.goto(baseUrl, { waitUntil: "load", timeout: 90000 });
	await capturePage.waitForSelector(
		'[data-spec-capture][data-capture-ready="true"] canvas',
		{ state: "attached", timeout: 90000 }
	);
	await capturePage.waitForTimeout(300);

	const captures = [];
	let openSpecId = "general-features";
	for (const id of ids) {
		if (id !== openSpecId) {
			await capturePage.evaluate((specId) => {
				document.getElementById(`spec-trigger-${specId}`)?.click();
			}, id);
			openSpecId = id;
			await capturePage.waitForTimeout(320);
		}
		const pngDataUrl = await capturePage.evaluate(() => {
			const canvas = document.querySelector("[data-spec-capture] canvas");
			if (!canvas) return null;
			const out = document.createElement("canvas");
			out.width = 1000;
			out.height = 1000;
			const ctx = out.getContext("2d");
			if (!ctx) return null;
			ctx.drawImage(canvas, 0, 0, canvas.width, canvas.height, 0, 0, 1000, 1000);
			return out.toDataURL("image/png");
		});
		if (!pngDataUrl || pngDataUrl.length < 100) {
			throw new Error(`No capture output for ${id}`);
		}
		const png = Buffer.from(pngDataUrl.split(",")[1], "base64");
		const stats = await sharp(png).stats();
		const webp = await sharp(png)
			.webp({ quality: 86, alphaQuality: 100, effort: 6 })
			.toBuffer();
		await sharp(webp).toFile(path.join(viewsDir, `${id}.webp`));
		captures.push({ id, png, size: webp.length });
		console.log(
			`${id}: 1000x1000 (mean alpha ${stats.channels[3]?.mean.toFixed(1)}) -> ${(webp.length / 1024).toFixed(1)} KB`
		);
	}
	await captureContext.close();

	// Contact sheet for quick review (temp, outside public).
	if (captures.length) {
		const cell = 420;
		const sheet = sharp({
			create: {
				width: cell * 4,
				height: cell * 2,
				channels: 3,
				background: { r: 6, g: 7, b: 31 },
			},
		});
		const composites = [];
		for (let i = 0; i < captures.length; i++) {
			const img = await sharp(captures[i].png)
				.resize(cell, cell, {
					fit: "contain",
					background: { r: 6, g: 7, b: 31, alpha: 1 },
				})
				.flatten({ background: { r: 6, g: 7, b: 31 } })
				.jpeg()
				.toBuffer();
			composites.push({
				input: img,
				left: (i % 4) * cell,
				top: Math.floor(i / 4) * cell,
			});
		}
		await sheet
			.composite(composites)
			.jpeg({ quality: 88 })
			.toFile(path.join(root, ".tmp-spec-sheet.jpg"));
		console.log("wrote .tmp-spec-sheet.jpg");
	}

	// ── 2. Review screenshots (normal runtime, no capture harness) ─────
	{
		const context = await browser.newContext({
			viewport: { width: 1440, height: 900 },
			deviceScaleFactor: 1,
			colorScheme: "dark",
		});
		const page = await context.newPage();
		wireLogs(page, "specs-desktop");
		await page.addInitScript(() => {
			try {
				sessionStorage.setItem("halo.entry.seen", "1");
			} catch {}
		});
		await prepareSpecsPage(page);
		await waitForChapter(page, "general-features");
		await page.waitForTimeout(700);
		await page.screenshot({
			path: path.join(shotsDir, "specs-desktop.jpg"),
			type: "jpeg",
			quality: 86,
		});
		await page.evaluate(() =>
			document.getElementById("spec-trigger-battery")?.click()
		);
		await waitForChapter(page, "battery");
		await page.waitForTimeout(1150);
		await page.screenshot({
			path: path.join(shotsDir, "specs-desktop-open.jpg"),
			type: "jpeg",
			quality: 86,
		});
		console.log("wrote docs/screenshots/specs-desktop*.jpg");
		await context.close();
	}
	{
		const context = await browser.newContext({
			viewport: { width: 390, height: 1200 },
			deviceScaleFactor: 2,
			isMobile: true,
			hasTouch: true,
			colorScheme: "dark",
		});
		const page = await context.newPage();
		wireLogs(page, "specs-mobile");
		await page.addInitScript(() => {
			try {
				sessionStorage.setItem("halo.entry.seen", "1");
			} catch {}
		});
		await prepareSpecsPage(page);
		await page.waitForTimeout(700);
		await page.screenshot({
			path: path.join(shotsDir, "specs-mobile.jpg"),
			type: "jpeg",
			quality: 86,
		});
		await page.evaluate(() =>
			document.getElementById("spec-trigger-battery")?.click()
		);
		await waitForChapter(page, "battery");
		await page.waitForTimeout(1700);
		await page.screenshot({
			path: path.join(shotsDir, "specs-mobile-open.jpg"),
			type: "jpeg",
			quality: 86,
		});
		console.log("wrote docs/screenshots/specs-mobile*.jpg");
		await context.close();
	}
} finally {
	await browser.close();
}
