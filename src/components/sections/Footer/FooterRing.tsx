"use client";

import Image from "next/image";
import { useEffect, useRef, type CSSProperties } from "react";
import { gsap } from "@/lib/gsap";
import {
	footerNoiseFragments,
	type FooterNoiseTone,
} from "@/lib/footer";

const LENS_RADIUS = 230;

const NOISE_TONE_CLASS: Record<FooterNoiseTone, string> = {
	light: "text-[rgb(232_244_240/0.42)]",
	green: "text-[rgb(176_224_207/0.38)]",
	cyan: "text-[rgb(146_228_255/0.42)]",
};

const STAGE_VARS = {
	"--footer-mask-x": "50%",
	"--footer-mask-y": "50%",
	"--footer-ring-x": "-999px",
	"--footer-ring-y": "-999px",
	"--footer-lens-r": "0px",
	"--footer-ring-scale": "0",
	"--footer-ring-opacity": "0",
} as CSSProperties;

/** A jagged circular survey of the noise, ringing the earcup at rest. */
function buildWaveformPath() {
	const points: string[] = [];
	const count = 240;
	for (let i = 0; i < count; i++) {
		const angle = (i / count) * Math.PI * 2 - Math.PI / 2;
		const noise =
			Math.sin(angle * 9 + 0.4) * 8 +
			Math.sin(angle * 17 + 1.7) * 5 +
			Math.sin(angle * 29 + 2.6) * 3.2 +
			Math.sin(angle * 41 + 0.9) * 1.8;
		const radius = 304 + noise;
		points.push(
			`${(400 + Math.cos(angle) * radius).toFixed(2)} ${(
				400 +
				Math.sin(angle) * radius
			).toFixed(2)}`
		);
	}
	return `M ${points.join(" L ")} Z`;
}

const WAVEFORM_PATH = buildWaveformPath();

export function FooterRing() {
	const stageRef = useRef<HTMLDivElement>(null);
	const ringRef = useRef<HTMLDivElement>(null);
	const noiseRef = useRef<HTMLDivElement>(null);
	const noiseMaskRef = useRef<HTMLDivElement>(null);
	const waveMaskRef = useRef<HTMLDivElement>(null);
	const overlayRef = useRef<HTMLDivElement>(null);

	// Ring entrance, slow orbital motion and noise drift (motion-safe only).
	useEffect(() => {
		const stage = stageRef.current;
		const ring = ringRef.current;
		if (!stage || !ring) return;
		const mm = gsap.matchMedia();

		mm.add("(prefers-reduced-motion: no-preference)", () => {
			const footer = stage.closest("footer") ?? stage;
			const timeline = gsap.timeline({
				scrollTrigger: {
					trigger: footer,
					start: "top bottom",
					end: "bottom bottom",
					scrub: 0.6,
					invalidateOnRefresh: true,
				},
			});
			timeline.fromTo(
				ring,
				{ scale: 0.86, y: 28, opacity: 0.5 },
				{ scale: 1, y: 0, opacity: 1, ease: "power2.out", duration: 1 }
			);

			const ticks = ring.querySelector<SVGElement>("[data-footer-ticks]");
			const arc = ring.querySelector<SVGElement>("[data-footer-arc]");
			const orbitTweens: gsap.core.Tween[] = [];
			if (ticks) {
				orbitTweens.push(
					gsap.to(ticks, {
						rotation: 360,
						svgOrigin: "400 400",
						duration: 120,
						ease: "none",
						repeat: -1,
					})
				);
			}
			if (arc) {
				orbitTweens.push(
					gsap.to(arc, {
						rotation: -360,
						svgOrigin: "400 400",
						duration: 160,
						ease: "none",
						repeat: -1,
					})
				);
			}

			const fragments = Array.from(
				stage.querySelectorAll<HTMLElement>("[data-footer-noise]")
			);
			const driftTweens = fragments.map((fragment, index) => {
				const data = footerNoiseFragments[index];
				const base = data?.rotate ?? 0;
				gsap.set(fragment, { rotation: base });
				const dx = (index % 2 === 0 ? -1 : 1) * (10 + (index % 3) * 5);
				const dy = (index % 3 === 0 ? 1 : -1) * (8 + (index % 2) * 4);
				const dr = base + (index % 2 === 0 ? -1 : 1) * (2 + (index % 3));
				return gsap.to(fragment, {
					x: dx,
					y: dy,
					rotation: dr,
					duration: 6 + (index % 4) * 1.2,
					ease: "sine.inOut",
					repeat: -1,
					yoyo: true,
					delay: index * 0.18,
				});
			});

			return () => {
				timeline.scrollTrigger?.kill();
				timeline.kill();
				orbitTweens.forEach((tween) => tween.kill());
				driftTweens.forEach((tween) => tween.kill());
			};
		});

		return () => mm.revert();
	}, []);

	// Cursor-driven silence lens: cleans the waveform into a smooth halo ring
	// and clears the noise around the pointer. Fine pointers + motion only.
	useEffect(() => {
		const stage = stageRef.current;
		const ring = ringRef.current;
		const noise = noiseRef.current;
		const noiseMask = noiseMaskRef.current;
		const waveMask = waveMaskRef.current;
		const overlay = overlayRef.current;
		if (!stage || !ring) return;
		const query = window.matchMedia(
			"(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)"
		);

		const state = {
			maskX: 50,
			maskY: 50,
			ringX: -999,
			ringY: -999,
			r: 0,
			o: 0,
		};

		let lastApplied = "";
		const apply = () => {
			const key = `${state.maskX.toFixed(2)}|${state.maskY.toFixed(2)}|${state.ringX.toFixed(2)}|${state.ringY.toFixed(2)}|${state.r.toFixed(2)}|${state.o.toFixed(3)}`;
			if (key === lastApplied) return;
			lastApplied = key;
			ring.style.setProperty("--footer-mask-x", `${state.maskX}%`);
			ring.style.setProperty("--footer-mask-y", `${state.maskY}%`);
			stage.style.setProperty("--footer-ring-x", `${state.ringX}%`);
			stage.style.setProperty("--footer-ring-y", `${state.ringY}%`);
			stage.style.setProperty("--footer-lens-r", `${state.r}px`);
			stage.style.setProperty(
				"--footer-ring-scale",
				`${state.r / LENS_RADIUS}`
			);
			stage.style.setProperty("--footer-ring-opacity", `${state.o}`);
		};

		let cleanup: (() => void) | null = null;

		const attach = () => {
			if (cleanup) return;

			const maskImageOverlay =
				"radial-gradient(circle var(--footer-lens-r) at var(--footer-mask-x) var(--footer-mask-y), #000 0%, #000 58%, transparent 100%)";
			const maskImageInverse =
				"radial-gradient(circle var(--footer-lens-r) at var(--footer-mask-x) var(--footer-mask-y), transparent 0%, transparent 58%, #000 100%)";
			const maskImageStage =
				"radial-gradient(circle var(--footer-lens-r) at var(--footer-ring-x) var(--footer-ring-y), transparent 0%, transparent 58%, #000 100%)";

			waveMask?.style.setProperty("mask-image", maskImageInverse);
			waveMask?.style.setProperty("-webkit-mask-image", maskImageInverse);
			noiseMask?.style.setProperty("mask-image", maskImageStage);
			noiseMask?.style.setProperty("-webkit-mask-image", maskImageStage);
			overlay?.style.setProperty("mask-image", maskImageOverlay);
			overlay?.style.setProperty("-webkit-mask-image", maskImageOverlay);

			const fast = () => ({ duration: 0.45, ease: "power3.out" });
			const maskXTo = gsap.quickTo(state, "maskX", fast());
			const maskYTo = gsap.quickTo(state, "maskY", fast());
			const ringXTo = gsap.quickTo(state, "ringX", fast());
			const ringYTo = gsap.quickTo(state, "ringY", fast());
			const radiusTo = gsap.quickTo(state, "r", {
				duration: 0.4,
				ease: "power3.out",
			});
			const opacityTo = gsap.quickTo(state, "o", {
				duration: 0.3,
				ease: "power2.out",
			});
			const noiseXTo = noise
				? gsap.quickTo(noise, "x", { duration: 0.7, ease: "power3.out" })
				: null;
			const noiseYTo = noise
				? gsap.quickTo(noise, "y", { duration: 0.7, ease: "power3.out" })
				: null;

			const updateCoords = (event: PointerEvent, immediate: boolean) => {
				const ringRect = ring.getBoundingClientRect();
				const stageRect = stage.getBoundingClientRect();
				const maskX =
					((event.clientX - ringRect.left) / Math.max(1, ringRect.width)) * 100;
				const maskY =
					((event.clientY - ringRect.top) / Math.max(1, ringRect.height)) * 100;
				const ringX =
					((event.clientX - stageRect.left) / Math.max(1, stageRect.width)) * 100;
				const ringY =
					((event.clientY - stageRect.top) / Math.max(1, stageRect.height)) * 100;

				if (immediate) {
					state.maskX = maskX;
					state.maskY = maskY;
					state.ringX = ringX;
					state.ringY = ringY;
					apply();
				} else {
					maskXTo(maskX);
					maskYTo(maskY);
					ringXTo(ringX);
					ringYTo(ringY);
				}

				noiseXTo?.((event.clientX / Math.max(1, window.innerWidth) - 0.5) * -18);
				noiseYTo?.((event.clientY / Math.max(1, window.innerHeight) - 0.5) * -10);
			};

			const onEnter = (event: PointerEvent) => {
				if (event.pointerType === "touch") return;
				updateCoords(event, state.r < 1);
				radiusTo(LENS_RADIUS);
				opacityTo(1);
			};
			const onMove = (event: PointerEvent) => {
				if (event.pointerType === "touch") return;
				if (state.o < 0.01) {
					updateCoords(event, state.r < 1);
					radiusTo(LENS_RADIUS);
					opacityTo(1);
					return;
				}
				updateCoords(event, false);
			};
			const onLeave = () => {
				radiusTo(0);
				opacityTo(0);
				noiseXTo?.(0);
				noiseYTo?.(0);
			};

			stage.addEventListener("pointerenter", onEnter);
			stage.addEventListener("pointermove", onMove);
			stage.addEventListener("pointerleave", onLeave);
			gsap.ticker.add(apply);
			apply();

			cleanup = () => {
				stage.removeEventListener("pointerenter", onEnter);
				stage.removeEventListener("pointermove", onMove);
				stage.removeEventListener("pointerleave", onLeave);
				gsap.ticker.remove(apply);
				gsap.killTweensOf(state);
				if (noise) {
					gsap.killTweensOf(noise);
					gsap.set(noise, { clearProps: "transform" });
				}
				waveMask?.style.removeProperty("mask-image");
				waveMask?.style.removeProperty("-webkit-mask-image");
				noiseMask?.style.removeProperty("mask-image");
				noiseMask?.style.removeProperty("-webkit-mask-image");
				overlay?.style.removeProperty("mask-image");
				overlay?.style.removeProperty("-webkit-mask-image");
				ring.style.removeProperty("--footer-mask-x");
				ring.style.removeProperty("--footer-mask-y");
				stage.style.setProperty("--footer-ring-x", "-999px");
				stage.style.setProperty("--footer-ring-y", "-999px");
				stage.style.setProperty("--footer-lens-r", "0px");
				stage.style.setProperty("--footer-ring-scale", "0");
				stage.style.setProperty("--footer-ring-opacity", "0");
			};
		};

		const update = () => {
			if (query.matches) {
				attach();
			} else if (cleanup) {
				cleanup();
				cleanup = null;
			}
		};

		update();
		query.addEventListener("change", update);

		return () => {
			query.removeEventListener("change", update);
			cleanup?.();
		};
	}, []);

	return (
		<div
			ref={stageRef}
			aria-hidden='true'
			className='relative mt-6 w-full select-none sm:mt-12 lg:mt-14'
			style={STAGE_VARS}>
			<div className='relative mx-auto aspect-square w-[min(74vw,32rem)]'>
				<div ref={ringRef} className='absolute inset-0 will-change-transform'>
					<svg
						viewBox='0 0 800 800'
						aria-hidden='true'
						className='block h-full w-full overflow-visible'>
						<defs>
							<linearGradient
								id='footer-ring-gradient'
								x1='0'
								y1='0'
								x2='1'
								y2='1'>
								<stop offset='0' stopColor='#7fe6ff' stopOpacity='0.92' />
								<stop offset='0.5' stopColor='#3d7dff' stopOpacity='0.52' />
								<stop offset='1' stopColor='#8b7bff' stopOpacity='0.72' />
							</linearGradient>
						</defs>
						<circle
							cx='400'
							cy='400'
							r='386'
							fill='none'
							stroke='rgb(255 255 255 / 0.05)'
							strokeWidth='1'
						/>
						<circle
							cx='400'
							cy='400'
							r='368'
							fill='none'
							stroke='url(#footer-ring-gradient)'
							strokeWidth='1.5'
						/>
						<g data-footer-ticks>
							<circle
								cx='400'
								cy='400'
								r='332'
								fill='none'
								stroke='rgb(127 230 255 / 0.38)'
								strokeWidth='1.2'
								strokeDasharray='2 27'
								strokeLinecap='round'
							/>
						</g>
						<circle
							cx='400'
							cy='400'
							r='282'
							fill='none'
							stroke='rgb(127 230 255 / 0.22)'
							strokeWidth='1'
							strokeDasharray='3 10'
						/>
						<g data-footer-arc>
							<circle
								cx='400'
								cy='400'
								r='236'
								fill='none'
								stroke='url(#footer-ring-gradient)'
								strokeWidth='1.6'
								strokeDasharray='300 1180'
								strokeLinecap='round'
								transform='rotate(-40 400 400)'
							/>
							<circle
								cx='400'
								cy='400'
								r='212'
								fill='none'
								stroke='rgb(132 255 232 / 0.18)'
								strokeWidth='1'
								strokeDasharray='120 1210'
								strokeLinecap='round'
								transform='rotate(110 400 400)'
							/>
						</g>
					</svg>

					<div ref={waveMaskRef} className='pointer-events-none absolute inset-0'>
						<svg
							viewBox='0 0 800 800'
							aria-hidden='true'
							className='block h-full w-full overflow-visible'>
							<path
								d={WAVEFORM_PATH}
								fill='none'
								stroke='rgb(127 230 255 / 0.55)'
								strokeWidth='1.2'
								strokeLinejoin='round'
							/>
						</svg>
					</div>

					<div
						ref={overlayRef}
						className='pointer-events-none absolute inset-0 opacity-(--footer-ring-opacity) drop-shadow-[0_0_34px_rgb(0_191_255/0.32)]'>
						<svg
							viewBox='0 0 800 800'
							aria-hidden='true'
							className='block h-full w-full overflow-visible'>
							<defs>
								<linearGradient
									id='footer-ring-bright'
									x1='0'
									y1='0'
									x2='1'
									y2='1'>
									<stop offset='0' stopColor='#f2fdff' />
									<stop offset='0.42' stopColor='#9fe9ff' />
									<stop offset='0.78' stopColor='#6aa9ff' />
									<stop offset='1' stopColor='#84ffe8' />
								</linearGradient>
								<radialGradient id='footer-ring-core' cx='50%' cy='50%' r='50%'>
									<stop offset='0' stopColor='#7fe6ff' stopOpacity='0.12' />
									<stop offset='0.55' stopColor='#7fe6ff' stopOpacity='0.04' />
									<stop offset='1' stopColor='#7fe6ff' stopOpacity='0' />
								</radialGradient>
							</defs>
							<circle
								cx='400'
								cy='400'
								r='380'
								fill='url(#footer-ring-core)'
							/>
							<circle
								cx='400'
								cy='400'
								r='368'
								fill='none'
								stroke='url(#footer-ring-bright)'
								strokeWidth='2'
							/>
							<circle
								cx='400'
								cy='400'
								r='332'
								fill='none'
								stroke='rgb(223 248 255 / 0.7)'
								strokeWidth='1.4'
								strokeDasharray='2 27'
								strokeLinecap='round'
							/>
							<circle
								cx='400'
								cy='400'
								r='304'
								fill='none'
								stroke='url(#footer-ring-bright)'
								strokeWidth='2.4'
							/>
							<circle
								cx='400'
								cy='400'
								r='282'
								fill='none'
								stroke='rgb(223 248 255 / 0.45)'
								strokeWidth='1'
								strokeDasharray='3 10'
							/>
							<circle
								cx='400'
								cy='400'
								r='236'
								fill='none'
								stroke='url(#footer-ring-bright)'
								strokeWidth='2.4'
								strokeDasharray='300 1180'
								strokeLinecap='round'
								transform='rotate(-40 400 400)'
							/>
							<circle
								cx='400'
								cy='400'
								r='212'
								fill='none'
								stroke='rgb(223 248 255 / 0.65)'
								strokeWidth='1.6'
								strokeDasharray='120 1210'
								strokeLinecap='round'
								transform='rotate(110 400 400)'
							/>
						</svg>
					</div>

					<div className='pointer-events-none absolute inset-0 z-2 flex flex-col items-center justify-center gap-2'>
						<Image
							src='/logo.png'
							alt=''
							width={44}
							height={44}
							className='size-11 rounded-full opacity-90 shadow-[0_0_28px_rgb(127_230_255/0.22)]'
						/>
						<span className='font-dm-sans text-[10px] font-semibold tracking-[0.36em] text-white/55 uppercase'>
							Halo
						</span>
					</div>
				</div>
			</div>

			<div
				ref={noiseMaskRef}
				className='pointer-events-none absolute inset-0 z-2 hidden overflow-hidden lg:block'>
				<div ref={noiseRef} className='absolute inset-0 will-change-transform'>
					{footerNoiseFragments.map((fragment, index) => (
						<span
							key={`${fragment.text}-${index}`}
							className={`absolute font-dm-sans leading-none font-medium tracking-[-0.01em] whitespace-nowrap -translate-x-1/2 -translate-y-1/2 ${
								NOISE_TONE_CLASS[fragment.tone]
							}`}
							style={{
								left: `${fragment.x}%`,
								top: `${fragment.y}%`,
								fontSize: `${fragment.size}rem`,
							}}>
							<span
								data-footer-noise
								className='inline-block will-change-transform'
								style={{ transform: `rotate(${fragment.rotate}deg)` }}>
								{fragment.text}
							</span>
						</span>
					))}
				</div>
			</div>

			<div
				className='pointer-events-none absolute z-3 size-0 opacity-(--footer-ring-opacity)'
				style={{
					left: "var(--footer-ring-x)",
					top: "var(--footer-ring-y)",
				}}>
				<div
					className='absolute -top-36 -left-36 grid size-72 place-items-center'
					style={{ transform: "scale(var(--footer-ring-scale))" }}>
					<span className='absolute -inset-2 rounded-full border border-[rgb(127_230_255/0.1)]' />
					<span className='absolute inset-0 rounded-full border border-[rgb(127_230_255/0.36)] shadow-[0_0_44px_rgb(84_200_255/0.14),inset_0_0_30px_rgb(84_200_255/0.05)]' />
					<span className='absolute inset-3 rounded-full border border-dashed border-[rgb(127_230_255/0.3)]' />
				</div>
			</div>
		</div>
	);
}
