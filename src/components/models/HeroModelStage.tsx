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

const HeadphoneModel3d = dynamic(() => import("./HeadphoneModel"), {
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
 * Original hero model stage (same 600×50vh / 300×50vh box as main), with a
 * pre-rendered poster frame shown immediately and the 3D chunk loaded after
 * first paint, then crossfaded in over the poster when the first frame is
 * ready. Reduced motion / save-data / WebGL failure keep the poster.
 */
export function HeroModelStage() {
	const [mountScene, setMountScene] = useState(false);
	const [ready, setReady] = useState(false);
	const [sceneFailed, setSceneFailed] = useState(false);
	const [active, setActive] = useState(true);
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
			idleHandle = w.requestIdleCallback(start, { timeout: 1600 });
		} else {
			timeoutHandle = window.setTimeout(start, 650);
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
			className='hero-model-stage relative my-auto h-[min(58svh,520px)] w-[min(94vw,560px)] lg:h-[min(80svh,760px)] lg:w-[min(58vw,820px)] [@media(min-width:2000px)]:h-300'>
			{/* Poster frame — preloaded, always rendered in SSR */}
			<Image
				src='/images/hero/halo-poster.webp'
				alt='Halo over-ear headphones floating above the stage'
				width={1367}
				height={1200}
				preload
				fetchPriority='high'
				sizes='(max-width: 1023px) 94vw, 58vw'
				draggable={false}
				className={`pointer-events-none absolute left-1/2 top-0 h-full w-auto max-w-none -translate-x-1/2 select-none object-contain transition-opacity duration-700 ease-out ${
					ready ? "opacity-0" : "opacity-100"
				}`}
			/>

			{/* Original live scene — loaded after first paint */}
			{mountScene && !sceneFailed && (
				<SceneBoundary onFail={handleFail}>
					<div
						data-hero-canvas=''
						className={`absolute inset-0 transition-opacity duration-700 ease-out ${
							ready ? "opacity-100" : "pointer-events-none opacity-0"
						}`}>
						<HeadphoneModel3d active={active} onReady={handleReady} />
					</div>
				</SceneBoundary>
			)}
		</div>
	);
}
