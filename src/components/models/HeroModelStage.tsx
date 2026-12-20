"use client";

import Image from "next/image";
import dynamic from "next/dynamic";
import {
	Component,
	useCallback,
	useEffect,
	useRef,
	useState,
	type CSSProperties,
	type ReactNode,
} from "react";

const HeroSceneCanvas = dynamic(() => import("./HeroSceneCanvas"), {
	ssr: false,
	loading: () => null,
});

class HeroSceneBoundary extends Component<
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
	// The stills capture script renders its own capture-only scene; skip the hero
	// scene there so only one WebGL context runs during capture.
	if (
		(window as Window & { __HALO_SPEC_CAPTURE__?: boolean })
			.__HALO_SPEC_CAPTURE__
	) {
		return false;
	}
	const nav = navigator as Navigator & {
		connection?: { saveData?: boolean };
	};
	if (nav.connection?.saveData) return false;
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
 * Hero stage: the preloaded poster frame is always the first paint. The live
 * scene mounts on idle, renders silently underneath in the exact poster pose,
 * then the poster crossfades out and only afterwards does spin/float/orbit
 * ease in. Slow networks simply keep the finished poster.
 */
export function HeroModelStage() {
	const [mountScene, setMountScene] = useState(false);
	const [ready, setReady] = useState(false);
	const [failed, setFailed] = useState(false);
	const [active, setActive] = useState(true);
	const [motion, setMotion] = useState(false);
	const stageRef = useRef<HTMLDivElement>(null);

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
			idleHandle = w.requestIdleCallback(start, { timeout: 1200 });
		} else {
			timeoutHandle = window.setTimeout(start, 450);
		}

		return () => {
			if (idleHandle !== undefined && w.cancelIdleCallback) {
				w.cancelIdleCallback(idleHandle);
			}
			if (timeoutHandle !== undefined) window.clearTimeout(timeoutHandle);
		};
	}, []);

	useEffect(() => {
		const el = stageRef.current;
		if (!el || typeof IntersectionObserver === "undefined") return;
		const observer = new IntersectionObserver(
			(entries) => {
				const entry = entries[0];
				if (entry) setActive(entry.isIntersecting);
			},
			{ threshold: 0.05 }
		);
		observer.observe(el);
		return () => observer.disconnect();
	}, []);

	const handleReady = useCallback(() => setReady(true), []);
	const handleFail = useCallback(() => {
		setFailed(true);
		setReady(false);
	}, []);

	// Let the poster crossfade finish (700 ms) while the model stays frozen,
	// then ease motion in.
	useEffect(() => {
		if (!ready) return;
		const timer = window.setTimeout(() => setMotion(true), 780);
		return () => window.clearTimeout(timer);
	}, [ready]);

	const showLive = ready && !failed;

	return (
		<div
			ref={stageRef}
			data-hero-stage=''
			data-scene-ready={showLive ? "true" : "false"}
			style={{ "--enter-delay": "0.1s" } as CSSProperties}
			className={`hero-model-stage enter-stage relative my-auto h-[min(58svh,520px)] w-[min(94vw,560px)] select-none lg:h-[min(80svh,760px)] lg:w-[min(58vw,820px)] [@media(min-width:2000px)]:h-300 ${
				showLive ? "cursor-pointer" : ""
			}`}>
			{mountScene && !failed && (
				<HeroSceneBoundary onFail={handleFail}>
					<div
						data-hero-canvas=''
						aria-hidden='true'
						className='hero-scene-layer pointer-events-none absolute inset-0'>
						<HeroSceneCanvas
							active={active}
							motion={motion}
							onReady={handleReady}
						/>
					</div>
				</HeroSceneBoundary>
			)}

			<Image
				src='/images/hero/halo-poster.webp'
				alt='Halo over-ear headphones floating in a studio halo of light'
				width={1367}
				height={1200}
				preload
				fetchPriority='high'
				sizes='(max-width: 1023px) 94vw, 58vw'
				draggable={false}
				className={`pointer-events-none absolute left-1/2 top-0 h-full w-auto max-w-none -translate-x-1/2 select-none object-contain transition-opacity duration-700 ease-out ${
					showLive ? "opacity-0" : "opacity-100"
				}`}
			/>
		</div>
	);
}
