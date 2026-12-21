"use client";

import { useEffect, useRef, useState, type RefObject } from "react";
import { noiseFragments } from "@/lib/story";

const TAU = Math.PI * 2;
const clamp01 = (value: number) => Math.min(1, Math.max(0, value));
const smooth = (value: number) => {
	const t = clamp01(value);
	return t * t * (3 - 2 * t);
};

type RGB = [number, number, number];
const COLOR_STOPS: { at: number; color: RGB }[] = [
	{ at: 0, color: [168, 214, 199] },
	{ at: 0.36, color: [150, 219, 214] },
	{ at: 0.53, color: [111, 226, 255] },
	{ at: 0.78, color: [126, 170, 255] },
	{ at: 1, color: [132, 255, 232] },
];

function paletteAt(progress: number): RGB {
	const p = clamp01(progress);
	for (let i = 1; i < COLOR_STOPS.length; i++) {
		const prev = COLOR_STOPS[i - 1];
		const next = COLOR_STOPS[i];
		if (p <= next.at) {
			const t = (p - prev.at) / (next.at - prev.at);
			return [
				prev.color[0] + (next.color[0] - prev.color[0]) * t,
				prev.color[1] + (next.color[1] - prev.color[1]) * t,
				prev.color[2] + (next.color[2] - prev.color[2]) * t,
			];
		}
	}
	return COLOR_STOPS[COLOR_STOPS.length - 1].color;
}

// Frame 03's sealing earcup position in the 16:9 source image (normalized),
// paired with that frame's CSS object-position so the ring tracks the cup at
// any desktop aspect ratio.
const IMAGE_ASPECT = 16 / 9;
const SEAL_POINT = { x: 0.67, y: 0.585, posX: 0.64 };

function coverPoint(boxWidth: number, boxHeight: number) {
	const boxAspect = boxWidth / boxHeight;
	let x = SEAL_POINT.x;
	let y = SEAL_POINT.y;
	if (boxAspect < IMAGE_ASPECT) {
		const visible = boxAspect / IMAGE_ASPECT;
		x = (SEAL_POINT.x - (1 - visible) * SEAL_POINT.posX) / visible;
	} else if (boxAspect > IMAGE_ASPECT) {
		const visible = IMAGE_ASPECT / boxAspect;
		y = (SEAL_POINT.y - (1 - visible) * 0.5) / visible;
	}
	return { x: x * boxWidth, y: y * boxHeight };
}

type Particle = {
	x: number;
	y: number;
	length: number;
	weight: number;
	angle: number;
	alpha: number;
	speed: number;
	phase: number;
	depth: number;
};

const NOISE_TONE_CLASS = {
	light:
		"text-[rgb(232_244_240/0.82)] [text-shadow:0_0_18px_rgb(0_0_0/0.5)]",
	green:
		"text-[rgb(176_224_207/0.8)] [text-shadow:0_0_18px_rgb(0_0_0/0.5)]",
	cyan: "text-[rgb(146_228_255/0.82)] [text-shadow:0_0_20px_rgb(0_0_0/0.55)]",
} as const;

export function StoryEffects({
	progressRef,
	activeRef,
}: {
	progressRef: RefObject<number>;
	activeRef: RefObject<boolean>;
}) {
	const canvasRef = useRef<HTMLCanvasElement>(null);
	const noiseRef = useRef<HTMLDivElement>(null);
	const [enabled, setEnabled] = useState(false);

	useEffect(() => {
		const query = window.matchMedia(
			"(min-width: 1024px) and (prefers-reduced-motion: no-preference)"
		);
		const update = () => setEnabled(query.matches);
		update();
		query.addEventListener("change", update);
		return () => query.removeEventListener("change", update);
	}, []);

	useEffect(() => {
		if (!enabled) return;
		const canvas = canvasRef.current;
		if (!canvas) return;
		const ctx = canvas.getContext("2d");
		if (!ctx) return;

		let width = 1;
		let height = 1;
		const resize = () => {
			const rect = canvas.getBoundingClientRect();
			width = Math.max(1, rect.width);
			height = Math.max(1, rect.height);
			const dpr = Math.min(1.5, window.devicePixelRatio || 1);
			canvas.width = Math.round(width * dpr);
			canvas.height = Math.round(height * dpr);
			ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
		};
		resize();
		const observer = new ResizeObserver(resize);
		observer.observe(canvas);

		let seed = 9127;
		const random = () => {
			seed = (seed * 16807) % 2147483647;
			return (seed - 1) / 2147483646;
		};
		const particles: Particle[] = Array.from({ length: 120 }, () => ({
			x: random(),
			y: random(),
			length: 5 + random() * 20,
			weight: 0.6 + random() * 1.1,
			angle: (random() - 0.5) * 0.9,
			alpha: 0.2 + random() * 0.55,
			speed: 0.5 + random() * 2.1,
			phase: random() * TAU,
			depth: random(),
		}));
		const specks = Array.from({ length: 60 }, () => ({
			x: random(),
			y: random(),
			size: 0.6 + random() * 1.4,
			phase: random() * TAU,
		}));

		const fragmentEls = Array.from(
			noiseRef.current?.querySelectorAll<HTMLElement>("[data-noise-fragment]") ??
				[]
		);

		let frameId = 0;
		const started = performance.now();

		const render = (now: number) => {
			frameId = requestAnimationFrame(render);
			if (!activeRef.current) return;

			const t = (now - started) / 1000;
			const p = clamp01(progressRef.current ?? 0);

			const build = smooth(p / 0.34);
			const seal = smooth((p - 0.37) / 0.15);
			const noise = (0.5 + 0.5 * build) * (1 - seal);
			const calm = smooth((p - 0.47) / 0.17);
			const ring = smooth((p - 0.35) / 0.12);
			const ringFade = 1 - smooth((p - 0.55) / 0.12);

			const [r, g, b] = paletteAt(p).map((value) => Math.round(value));
			ctx.clearRect(0, 0, width, height);

			const { x: cx, y: cy } = coverPoint(width, height);
			const minDim = Math.min(width, height);

			// Noise field — scatters, intensifies, then spirals into the seal ring.
			if (noise > 0.01) {
				ctx.save();
				ctx.lineCap = "round";
				for (const particle of particles) {
					const jitter = 0.35 + 0.65 * build;
					const bx =
						particle.x * width +
						Math.sin(t * particle.speed + particle.phase) * 20 * jitter;
					const by =
						particle.y * height +
						Math.cos(t * particle.speed * 0.82 + particle.phase * 1.6) *
							14 *
							jitter;
					const baseAngle = Math.atan2(by - cy, bx - cx);
					const targetAngle = baseAngle + seal * 1.6 + particle.phase * 0.12;
					const radius = minDim * (0.075 + 0.13 * particle.depth);
					const tx = cx + Math.cos(targetAngle) * radius;
					const ty = cy + Math.sin(targetAngle) * radius;
					const px = bx + (tx - bx) * seal;
					const py = by + (ty - by) * seal;
					const alpha = noise * particle.alpha;
					ctx.strokeStyle = `rgba(${r},${g},${b},${alpha.toFixed(3)})`;
					ctx.lineWidth = particle.weight;
					const len = particle.length * (1 + seal * 1.8);
					const angle =
						particle.angle * (1 - seal) +
						seal * (baseAngle + Math.PI / 2) +
						Math.sin(t * 0.7 + particle.phase) * 0.28 * (1 - seal);
					ctx.beginPath();
					ctx.moveTo(px - Math.cos(angle) * len * 0.5, py - Math.sin(angle) * len * 0.5);
					ctx.lineTo(px + Math.cos(angle) * len * 0.5, py + Math.sin(angle) * len * 0.5);
					ctx.stroke();
				}
				for (const speck of specks) {
					const flicker = 0.35 + 0.65 * Math.abs(Math.sin(t * 1.4 + speck.phase));
					ctx.fillStyle = `rgba(${r},${g},${b},${(noise * 0.32 * flicker).toFixed(3)})`;
					ctx.fillRect(
						speck.x * width + Math.sin(t + speck.phase) * 6,
						speck.y * height,
						speck.size,
						speck.size
					);
				}
				ctx.restore();
			}

			// Ring of light — forms at the seal and keeps breathing.
			if (ring > 0.01) {
				ctx.save();
				ctx.translate(cx, cy);
				const pulse = 1 + Math.sin(t * 1.15) * 0.02;
				const baseRadius = minDim * 0.18 * (0.55 + 0.45 * ring) * pulse;
				ctx.strokeStyle = `rgba(${r},${g},${b},${(0.22 * ring * ringFade).toFixed(3)})`;
				ctx.lineWidth = 1;
				ctx.beginPath();
				ctx.arc(0, 0, baseRadius * 1.26, 0, TAU);
				ctx.stroke();
				ctx.strokeStyle = `rgba(${r},${g},${b},${(0.66 * ring * ringFade).toFixed(3)})`;
				ctx.lineWidth = 1.4;
				ctx.shadowColor = `rgba(${r},${g},${b},0.85)`;
				ctx.shadowBlur = 20;
				ctx.beginPath();
				ctx.arc(
					0,
					0,
					baseRadius,
					-Math.PI * 0.62 + t * 0.16,
					Math.PI * 0.66 + t * 0.16
				);
				ctx.stroke();
				ctx.shadowBlur = 0;
				ctx.strokeStyle = `rgba(${r},${g},${b},${(0.32 * ring * ringFade).toFixed(3)})`;
				ctx.lineWidth = 1;
				ctx.beginPath();
				ctx.arc(0, 0, baseRadius * 0.84, 0.5 + t * 0.1, Math.PI * 1.62 + t * 0.1);
				ctx.stroke();
				ctx.restore();
			}

			// Calm waveform — the quiet ride and reset, kept to the right half so
			// it breathes across the window instead of through the copy column.
			if (calm > 0.01) {
				ctx.save();
				ctx.lineCap = "round";
				const centerY = height * 0.66;
				const waveStart = width * 0.46;
				const waveWidth = width - waveStart;
				for (let wave = 0; wave < 2; wave++) {
					const amplitude =
						(9 + wave * 6) *
						calm *
						(0.75 + 0.25 * Math.sin(t * (0.65 + wave * 0.2) + wave));
					const frequency = 0.0076 - wave * 0.0018;
					const drift = t * (0.55 + wave * 0.16);
					const alpha = (wave === 0 ? 0.5 : 0.22) * calm;
					ctx.strokeStyle = `rgba(${r},${g},${b},${alpha.toFixed(3)})`;
					ctx.lineWidth = wave === 0 ? 1.35 : 1;
					if (wave === 0) {
						ctx.shadowColor = `rgba(${r},${g},${b},0.55)`;
						ctx.shadowBlur = 14;
					} else {
						ctx.shadowBlur = 0;
					}
					ctx.beginPath();
					for (let x = waveStart; x <= width; x += 8) {
						const envelope = Math.sin(((x - waveStart) / waveWidth) * Math.PI);
						const y =
							centerY +
							Math.sin(x * frequency + drift) * amplitude * envelope +
							Math.sin(x * frequency * 2.1 - drift * 0.7) *
								amplitude *
								0.34 *
								envelope;
						if (x === waveStart) ctx.moveTo(x, y);
						else ctx.lineTo(x, y);
					}
					ctx.stroke();
				}
				ctx.restore();
			}

			// DOM noise fragments — jitter, drift and get pulled into the ring.
			for (let i = 0; i < fragmentEls.length; i++) {
				const layout = noiseFragments[i];
				const el = fragmentEls[i];
				if (!layout || !el) continue;
				const jitter = 0.35 + 0.65 * build;
				const bx =
					layout.x * width +
					Math.sin(t * layout.speed + layout.phase) * 20 * jitter;
				const by =
					layout.y * height +
					Math.cos(t * layout.speed * 0.86 + layout.phase * 1.5) *
						14 *
						jitter;
				const dx = cx - bx;
				const dy = cy - by;
				const px = bx + dx * seal;
				const py = by + dy * seal;
				const pullDeg = (Math.atan2(dy, dx) * 180) / Math.PI;
				const rotation =
					layout.rotate * (1 - seal) +
					(pullDeg > 90 ? pullDeg - 180 : pullDeg < -90 ? pullDeg + 180 : pullDeg) *
						seal +
					Math.sin(t * layout.speed * 0.7 + layout.phase) * 1.7 * (1 - seal);
				const stretch = 1 + seal * 2.4;
				el.style.transform = `translate3d(${px.toFixed(1)}px, ${py.toFixed(1)}px, 0) translate(-50%, -50%) rotate(${rotation.toFixed(2)}deg) scaleX(${stretch.toFixed(2)})`;
				el.style.opacity = clamp01(noise * 0.95).toFixed(3);
			}
		};

		frameId = requestAnimationFrame(render);

		return () => {
			cancelAnimationFrame(frameId);
			observer.disconnect();
		};
	}, [enabled, progressRef, activeRef]);

	return (
		<div className='pointer-events-none absolute inset-0 z-3' aria-hidden='true'>
			<canvas ref={canvasRef} className='absolute inset-0 block h-full w-full' />
			<div ref={noiseRef} className='absolute inset-0 overflow-hidden'>
				{noiseFragments.map((fragment, index) => (
					<span
						key={`${fragment.text}-${index}`}
						data-noise-fragment
						className={`absolute top-0 left-0 origin-center font-dm-sans leading-none font-medium tracking-[-0.01em] whitespace-nowrap opacity-0 will-change-[transform,opacity] ${NOISE_TONE_CLASS[fragment.tone]}`}
						style={{
							fontSize: `${(fragment.size * 1.15).toFixed(2)}rem`,
						}}>
						{fragment.text}
					</span>
				))}
			</div>
		</div>
	);
}
