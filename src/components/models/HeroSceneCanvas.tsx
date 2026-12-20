"use client";

import { Suspense, useEffect, useMemo, useRef } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { Environment, useGLTF } from "@react-three/drei";
import {
	MathUtils,
	type Group,
	type Mesh,
	type PerspectiveCamera,
} from "three";

const MODEL_URL = "/models/halo.glb";
const ENV_URL = "/env/studio_small_03_1k.hdr";

const captureMode =
	typeof window !== "undefined" &&
	Boolean(
		(window as Window & { __HALO_CAPTURE__?: boolean }).__HALO_CAPTURE__
	);

const FOV = 45;
const ORBIT_RADIUS = 8;

/**
 * Framing matched to the hero poster composition (vertically centred):
 * scale/offset tuned from the poster's alpha bounds so the frozen live frame
 * and the still line up during the crossfade.
 */
const MODEL_SCALE = 3.1;
const MODEL_OFFSET_Y = 0.05;

function HeroRig({
	motion,
	onReady,
}: {
	motion: boolean;
	onReady: () => void;
}) {
	const { scene } = useGLTF(MODEL_URL);
	const innerRef = useRef<Group>(null);

	const motionEnabledRef = useRef(motion);
	const weightRef = useRef(0);
	const spinRef = useRef(0);
	const azRef = useRef(0);
	const polarRef = useRef(Math.PI / 2);
	const targetAzRef = useRef(0);
	const targetPolarRef = useRef(Math.PI / 2);
	const framesRef = useRef(0);
	const readyRef = useRef(false);
	const onReadyRef = useRef(onReady);

	useEffect(() => {
		motionEnabledRef.current = motion;
	});

	useEffect(() => {
		onReadyRef.current = onReady;
	});

	// Only one scene graph; keep it drawn while orbiting.
	useMemo(() => {
		scene.traverse((child) => {
			const mesh = child as unknown as Mesh;
			if (mesh.isMesh) mesh.frustumCulled = false;
		});
	}, [scene]);

	// Drag-to-orbit as soon as the live scene is ready (same pointer feel as
	// main's OrbitControls, without blocking page buttons or native selection).
	useEffect(() => {
		if (captureMode) return;
		let dragging = false;
		let pointerId = -1;
		let captureEl: Element | null = null;
		let lastX = 0;
		let lastY = 0;

		const interactiveSelector =
			"a, button, input, select, textarea, [role='button'], #navbar, #site-menu";

		function onMove(event: PointerEvent) {
			if (!dragging || event.pointerId !== pointerId) return;
			event.preventDefault();
			const dx = event.clientX - lastX;
			const dy = event.clientY - lastY;
			lastX = event.clientX;
			lastY = event.clientY;
			const height = window.innerHeight || 900;
			targetAzRef.current -= (Math.PI * 2 * dx) / height;
			targetPolarRef.current = MathUtils.clamp(
				targetPolarRef.current - (Math.PI * 2 * dy) / height,
				Math.PI / 3,
				Math.PI / 1.5
			);
		}

		function onUp(event: PointerEvent) {
			if (event.pointerId !== pointerId) return;
			finish();
		}

		function finish() {
			if (!dragging) return;
			dragging = false;
			document.documentElement.classList.remove("hero-dragging");
			if (captureEl && pointerId >= 0) {
				try {
					captureEl.releasePointerCapture(pointerId);
				} catch {}
			}
			captureEl = null;
			pointerId = -1;
			window.removeEventListener("pointermove", onMove);
			window.removeEventListener("pointerup", onUp);
			window.removeEventListener("pointercancel", onUp);
			window.removeEventListener("blur", finish);
		}

		function onDown(event: PointerEvent) {
			if (event.button !== 0 || event.pointerType === "touch") return;
			if (!readyRef.current) return;
			const target = event.target as Element | null;
			if (target?.closest?.(interactiveSelector)) return;
			const heroEl = document.querySelector<HTMLElement>("[data-hero-stage]");
			const rect = heroEl?.getBoundingClientRect();
			if (!rect) return;
			if (
				event.clientX < rect.left ||
				event.clientX > rect.right ||
				event.clientY < rect.top ||
				event.clientY > rect.bottom
			) {
				return;
			}
			// Stop native text selection / drag from turning the cursor into a
			// "disabled" drag state while orbiting.
			event.preventDefault();
			dragging = true;
			pointerId = event.pointerId;
			lastX = event.clientX;
			lastY = event.clientY;
			document.documentElement.classList.add("hero-dragging");
			if (target instanceof Element) {
				captureEl = target;
				try {
					target.setPointerCapture(event.pointerId);
				} catch {}
			}
			window.addEventListener("pointermove", onMove);
			window.addEventListener("pointerup", onUp);
			window.addEventListener("pointercancel", onUp);
			window.addEventListener("blur", finish);
		}

		window.addEventListener("pointerdown", onDown);
		return () => {
			window.removeEventListener("pointerdown", onDown);
			finish();
		};
	}, []);

	useFrame((state, delta) => {
		const dt = Math.min(delta, 0.05);

		// Hold the exact poster pose until the crossfade finishes, then ease
		// spin/float/orbit in. Capture mode stays frozen for a deterministic poster.
		if (captureMode) {
			weightRef.current = 0;
		} else {
			const targetWeight = motionEnabledRef.current ? 1 : 0;
			weightRef.current +=
				(targetWeight - weightRef.current) * (1 - Math.exp(-3.2 * dt));
		}
		const weight = captureMode ? 0 : weightRef.current;

		if (!captureMode) {
			const orbitK = 1 - Math.exp(-10 * dt);
			azRef.current += (targetAzRef.current - azRef.current) * orbitK;
			polarRef.current +=
				(targetPolarRef.current - polarRef.current) * orbitK;
			if (weight > 0.001) spinRef.current += dt * 0.3 * weight;
		}

		const t = state.clock.elapsedTime;
		const bob = captureMode ? 0 : Math.sin(t * 0.9) * 0.08 * weight;
		const tiltX = captureMode ? 0 : Math.sin(t * 0.62) * 0.03 * weight;
		const tiltZ = captureMode ? 0 : Math.cos(t * 0.5) * 0.028 * weight;

		if (innerRef.current) {
			innerRef.current.position.set(0, bob, 0);
			innerRef.current.rotation.set(tiltX, spinRef.current, tiltZ);
		}

		// Orbit camera around the model (default view matches main: [0, 0, 8]).
		const sinPolar = Math.sin(polarRef.current);
		const cosPolar = Math.cos(polarRef.current);
		const cam = state.camera as unknown as PerspectiveCamera;
		cam.position.set(
			ORBIT_RADIUS * sinPolar * Math.sin(azRef.current),
			ORBIT_RADIUS * cosPolar,
			ORBIT_RADIUS * sinPolar * Math.cos(azRef.current)
		);
		cam.up.set(0, 1, 0);
		cam.lookAt(0, 0, 0);

		framesRef.current += 1;
		if (!readyRef.current && framesRef.current >= 3) {
			readyRef.current = true;
			onReadyRef.current();
		}
	});

	return (
		<group ref={innerRef}>
			<primitive
				object={scene}
				scale={MODEL_SCALE}
				position={[0, MODEL_OFFSET_Y, 0]}
			/>
		</group>
	);
}

export default function HeroSceneCanvas({
	active,
	motion,
	onReady,
}: {
	active: boolean;
	motion: boolean;
	onReady: () => void;
}) {
	return (
		<Canvas
			frameloop={active || captureMode ? "always" : "never"}
			dpr={captureMode ? 2 : [1, 1.5]}
			camera={{
				fov: FOV,
				position: [0, 0, ORBIT_RADIUS],
				near: 0.1,
				far: 100,
			}}
			gl={{
				antialias: true,
				alpha: true,
				powerPreference: "high-performance",
				preserveDrawingBuffer: captureMode,
			}}
			style={{ background: "transparent" }}
			className='hero-scene-canvas'>
			{/* Main hero lighting rig, with the studio map served locally */}
			<ambientLight intensity={0.2} color='#FFFFFF' />
			<directionalLight position={[10, 10, 5]} intensity={1.2} color='#00BFFF' />
			<directionalLight position={[-5, 5, -5]} intensity={0.5} color='#FFFFFF' />
			<spotLight
				position={[0, 10, -10]}
				angle={0.3}
				penumbra={0.5}
				intensity={0.8}
				color='#00FFC6'
			/>
			<Environment files={ENV_URL} />
			<Suspense fallback={null}>
				<HeroRig motion={motion} onReady={onReady} />
			</Suspense>
		</Canvas>
	);
}
