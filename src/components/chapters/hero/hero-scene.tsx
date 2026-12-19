"use client";

import { Suspense, useEffect, useMemo, useRef, type RefObject } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import {
	Environment,
	Lightformer,
	OrbitControls,
	useGLTF,
} from "@react-three/drei";
import type { Group, Mesh, MeshStandardMaterial } from "three";

const MODEL_URL = "/models/halo-one.glb";

const MODEL_SCALE = 3.05;
const MODEL_Y = -0.04;
const MODEL_ROTATION_Y = -0.42;

function Headphones({
	onReady,
	draggingRef,
}: {
	onReady: () => void;
	draggingRef: RefObject<boolean>;
}) {
	const { scene } = useGLTF(MODEL_URL);
	const groupRef = useRef<Group>(null);
	const onReadyRef = useRef(onReady);

	useEffect(() => {
		onReadyRef.current = onReady;
	});

	const model = useMemo(() => {
		const clone = scene.clone(true);
		clone.traverse((child) => {
			const mesh = child as unknown as Mesh;
			if (!mesh.isMesh) return;
			mesh.frustumCulled = false;
			const materials = Array.isArray(mesh.material)
				? mesh.material
				: [mesh.material];
			for (const material of materials) {
				const standard = material as MeshStandardMaterial;
				if (standard && "envMapIntensity" in standard) {
					standard.envMapIntensity = 1.15;
				}
			}
		});
		return clone;
	}, [scene]);

	// Signal the crossfade only after the first frame with the model has painted.
	useEffect(() => {
		let second = 0;
		const first = requestAnimationFrame(() => {
			second = requestAnimationFrame(() => onReadyRef.current());
		});
		return () => {
			cancelAnimationFrame(first);
			cancelAnimationFrame(second);
		};
	}, []);

	useFrame((state) => {
		const group = groupRef.current;
		if (!group) return;
		const t = state.clock.getElapsedTime();
		group.position.y = MODEL_Y + Math.sin(t * 0.55) * 0.055;
		if (!draggingRef.current) {
			group.rotation.y = MODEL_ROTATION_Y + Math.sin(t * 0.22) * 0.16;
			group.rotation.x = Math.sin(t * 0.3 + 0.7) * 0.02;
		}
	});

	return (
		<primitive
			ref={groupRef}
			object={model}
			position={[0, MODEL_Y, 0]}
			scale={MODEL_SCALE}
			rotation={[0, MODEL_ROTATION_Y, 0]}
		/>
	);
}

function SceneContents({ onReady }: { onReady: () => void }) {
	const draggingRef = useRef(false);

	return (
		<>
			<ambientLight intensity={0.3} />
			<directionalLight position={[4, 6, 6]} intensity={2.4} color='#f7f9ff' />
			<directionalLight position={[-5, 1.5, -3]} intensity={3} color='#a9d6f5' />
			<directionalLight position={[2, -5, 3]} intensity={0.5} color='#ffffff' />

			{/* Local studio environment — no runtime HDR fetch */}
			<Environment resolution={256} frames={1}>
				<Lightformer
					form='rect'
					intensity={5}
					color='#ffffff'
					position={[0, 6, 1]}
					rotation={[Math.PI / 2, 0, 0]}
					scale={[12, 6, 1]}
				/>
				<Lightformer
					form='rect'
					intensity={2.4}
					color='#cfe6fb'
					position={[-7, 1, 0]}
					rotation={[0, Math.PI / 2, 0]}
					scale={[10, 7, 1]}
				/>
				<Lightformer
					form='rect'
					intensity={2.2}
					color='#ffffff'
					position={[7, 0, 2]}
					rotation={[0, -Math.PI / 2, 0]}
					scale={[8, 5, 1]}
				/>
				<Lightformer
					form='ring'
					intensity={2}
					color='#a9d6f5'
					position={[0, 0, -7]}
					scale={6}
				/>
			</Environment>

			<Suspense fallback={null}>
				<Headphones onReady={onReady} draggingRef={draggingRef} />
			</Suspense>

			<OrbitControls
				enablePan={false}
				enableZoom={false}
				enableDamping
				dampingFactor={0.06}
				rotateSpeed={0.55}
				minPolarAngle={Math.PI / 2.6}
				maxPolarAngle={Math.PI / 1.7}
				minAzimuthAngle={-Math.PI / 2.6}
				maxAzimuthAngle={Math.PI / 2.6}
				onStart={() => {
					draggingRef.current = true;
				}}
				onEnd={() => {
					draggingRef.current = false;
				}}
			/>
		</>
	);
}

export default function HeroScene({
	active,
	onReady,
}: {
	active: boolean;
	onReady: () => void;
}) {
	const preserveDrawingBuffer =
		typeof window !== "undefined" &&
		Boolean((window as Window & { __HALO_CAPTURE__?: boolean }).__HALO_CAPTURE__);

	return (
		<Canvas
			frameloop={active ? "always" : "never"}
			dpr={[1, 1.75]}
			camera={{ position: [0, 0.05, 7.6], fov: 34, near: 0.1, far: 60 }}
			gl={{
				antialias: true,
				alpha: true,
				powerPreference: "high-performance",
				preserveDrawingBuffer,
			}}
			style={{ background: "transparent" }}>
			<SceneContents onReady={onReady} />
		</Canvas>
	);
}
