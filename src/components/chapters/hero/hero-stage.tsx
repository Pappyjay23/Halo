"use client";

import Image from "next/image";
import dynamic from "next/dynamic";
import {
	Component,
	useCallback,
	useEffect,
	useRef,
	useState,
	type ReactNode,
} from "react";

const HeroScene = dynamic(() => import("./hero-scene"), {
	ssr: false,
	loading: () => null,
});

class SceneBoundary extends Component<
	{ children: ReactNode; onFail: () => void },
	{ failed: boolean }
> {
	state = { failed: false };

	static getDerivedStateFromError() {
		return { failed: true };
	}

	componentDidCatch(error: unknown) {
		console.warn("Hero 3D scene unavailable — keeping the poster.", error);
		this.props.onFail();
	}

	render() {
		return this.state.failed ? null : this.props.children;
	}
}

function supportsLiveScene() {
	if (typeof window === "undefined") return false;
	if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return false;
	if (!window.matchMedia("(min-width: 1024px) and (pointer: fine)").matches) {
		return false;
	}
	const nav = navigator as Navigator & {
		connection?: { saveData?: boolean };
		deviceMemory?: number;
	};
	if (nav.connection?.saveData) return false;
	if (typeof nav.deviceMemory === "number" && nav.deviceMemory <= 2) {
		return false;
	}
	try {
		const canvas = document.createElement("canvas");
		return Boolean(
			canvas.getContext("webgl2") ?? canvas.getContext("webgl")
		);
	} catch {
		return false;
	}
}

/**
 * Product stage. The poster is always server-rendered and owns LCP; the
 * 3D chunk is only requested after first paint on capable desktop devices,
 * then crossfades in over the poster once the first frame is ready.
 */
export function HeroStage() {
	const [mountScene, setMountScene] = useState(false);
	const [ready, setReady] = useState(false);
	const [sceneFailed, setSceneFailed] = useState(false);
	const [active, setActive] = useState(true);
	const stageRef = useRef<HTMLDivElement>(null);

	// Defer the 3D chunk until after first paint so it never competes with LCP.
	useEffect(() => {
		if (!supportsLiveScene()) return;
		const w = window as Window & {
			requestIdleCallback?: (
				callback: () => void,
				options?: { timeout: number }
			) => number;
			cancelIdleCallback?: (handle: number) => void;
		};
		let idleHandle: number | undefined;
		let timeoutHandle: number | undefined;
		const start = () => setMountScene(true);

		if (typeof w.requestIdleCallback === "function") {
			idleHandle = w.requestIdleCallback(start, { timeout: 1800 });
		} else {
			timeoutHandle = window.setTimeout(start, 700);
		}

		return () => {
			if (idleHandle !== undefined && w.cancelIdleCallback) {
				w.cancelIdleCallback(idleHandle);
			}
			if (timeoutHandle !== undefined) window.clearTimeout(timeoutHandle);
		};
	}, []);

	// Pause the render loop whenever the stage leaves the viewport.
	useEffect(() => {
		const el = stageRef.current;
		if (!el || typeof IntersectionObserver === "undefined") return;
		const observer = new IntersectionObserver(
			([entry]) => setActive(entry.isIntersecting),
			{ threshold: 0.05 }
		);
		observer.observe(el);
		return () => observer.disconnect();
	}, []);

	const handleReady = useCallback(() => setReady(true), []);
	const handleFail = useCallback(() => {
		setSceneFailed(true);
		setReady(false);
	}, []);

	return (
		<div
			ref={stageRef}
			data-hero-stage=''
			data-scene-ready={ready ? "true" : "false"}
			className='relative z-10 mx-auto aspect-square w-full max-w-[min(88vw,34rem)] lg:mx-0 lg:-ml-6 lg:w-[min(56vw,46rem)] lg:max-w-none xl:w-[min(52vw,50rem)]'>
			{/* Halo rings */}
			<div
				aria-hidden='true'
				className='pointer-events-none absolute inset-0 flex items-center justify-center'>
				<div className='absolute aspect-square w-[94%] rounded-full bg-[radial-gradient(circle_at_center,rgb(var(--halo-rgb)/0.20)_0%,rgb(var(--halo-rgb)/0.05)_40%,transparent_66%)]' />
				<svg
					viewBox='0 0 600 600'
					fill='none'
					aria-hidden='true'
					className='absolute inset-0 h-full w-full text-ink motion-safe:animate-[halo-spin_160s_linear_infinite]'>
					<circle
						cx='300'
						cy='300'
						r='272'
						stroke='currentColor'
						strokeOpacity='0.1'
						strokeWidth='1'
					/>
					<circle
						cx='300'
						cy='300'
						r='238'
						stroke='var(--halo-color)'
						strokeOpacity='0.5'
						strokeWidth='1'
						strokeDasharray='1 9'
					/>
					<circle
						cx='300'
						cy='300'
						r='206'
						stroke='var(--halo-color)'
						strokeOpacity='0.65'
						strokeWidth='1.5'
						strokeDasharray='150 1100'
						strokeLinecap='round'
					/>
				</svg>
				<div className='absolute aspect-square w-[74%] rounded-full border border-white/[0.06]' />
			</div>

			{/* Poster — always in SSR, stays as the fallback */}
			<Image
				src='/images/hero/halo-poster.webp'
				alt='Halo One concept headphones in the Cryo finish — ice-blue aluminium cups and knit cushions — floating in front of a ring of light'
				width={1200}
				height={1200}
				preload
				fetchPriority='high'
				sizes='(max-width: 1023px) 88vw, 54vw'
				draggable={false}
				className={`pointer-events-none relative z-10 h-full w-full select-none object-contain motion-safe:animate-[halo-float_9s_ease-in-out_infinite] transition-opacity duration-700 ease-out ${
					ready ? "opacity-0" : "opacity-100"
				}`}
			/>

			{/* Live scene — deferred, desktop enhancement only */}
			{mountScene && !sceneFailed && (
				<SceneBoundary onFail={handleFail}>
					<div
						data-hero-canvas=''
						aria-hidden='true'
						className={`absolute inset-0 z-20 transition-opacity duration-700 ease-out ${
							ready
								? "pointer-events-auto opacity-100"
								: "pointer-events-none opacity-0"
						}`}>
						<HeroScene active={active} onReady={handleReady} />
					</div>
				</SceneBoundary>
			)}

			{/* Editorial annotations (decorative, desktop only) */}
			<div
				aria-hidden='true'
				className='pointer-events-none absolute right-0 top-[8%] z-30 hidden text-right lg:block'>
				<p className='font-mono text-[10px] uppercase tracking-[0.24em] text-halo'>
					01 — 40 mm driver
				</p>
				<p className='mt-1.5 font-mono text-[9px] uppercase tracking-[0.2em] text-faint'>
					Beryllium-coated · 5 Hz – 40 kHz
				</p>
			</div>
			<div
				aria-hidden='true'
				className='pointer-events-none absolute left-0 top-[8%] z-30 hidden lg:block'>
				<p className='font-mono text-[10px] uppercase tracking-[0.24em] text-halo'>
					02 — Titanium yoke
				</p>
				<p className='mt-1.5 font-mono text-[9px] uppercase tracking-[0.2em] text-faint'>
					Machined · 248 g
				</p>
			</div>

			<p
				aria-hidden='true'
				className={`pointer-events-none absolute bottom-0 left-1/2 z-30 -translate-x-1/2 whitespace-nowrap font-mono text-[9px] uppercase tracking-[0.24em] text-faint transition-opacity duration-700 ${
					ready ? "opacity-100 delay-500" : "opacity-0"
				}`}>
				Drag to orbit
			</p>
		</div>
	);
}
