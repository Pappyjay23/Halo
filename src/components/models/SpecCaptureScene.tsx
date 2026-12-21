"use client";

import { Suspense, useEffect, useMemo, useRef, useState } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { Environment, useGLTF } from "@react-three/drei";
import type { Group, Mesh, PerspectiveCamera } from "three";
import { specs, type SpecCamera } from "@/lib/specs";

const MODEL_URL = "/models/halo.glb";
const ENV_URL = "/env/studio_small_03_1k.hdr";
const MODEL_OFFSET_Y = -1;

type Pose = {
	px: number;
	py: number;
	pz: number;
	tx: number;
	ty: number;
	tz: number;
};

function toPose(camera: SpecCamera): Pose {
	// Same shift as the hero primitive, so stills frame the model identically.
	return {
		px: camera.position[0],
		py: camera.position[1] + MODEL_OFFSET_Y,
		pz: camera.position[2],
		tx: camera.target[0],
		ty: camera.target[1] + MODEL_OFFSET_Y,
		tz: camera.target[2],
	};
}

const POSE_MAP = new Map(specs.map((item) => [item.id, toPose(item.camera)]));
const FIRST_POSE = POSE_MAP.get(specs[0].id) ?? {
	px: 0,
	py: 0,
	pz: 8.6,
	tx: 0,
	ty: -1,
	tz: 0,
};

function CaptureRig({
	specId,
	onReady,
}: {
	specId: string;
	onReady: () => void;
}) {
	const { scene } = useGLTF(MODEL_URL);
	const groupRef = useRef<Group>(null);
	const framesRef = useRef(0);
	const readyRef = useRef(false);
	const onReadyRef = useRef(onReady);

	useEffect(() => {
		onReadyRef.current = onReady;
	});

	useMemo(() => {
		scene.traverse((child) => {
			const mesh = child as unknown as Mesh;
			if (mesh.isMesh) mesh.frustumCulled = false;
		});
	}, [scene]);

	useFrame((state) => {
		const pose = POSE_MAP.get(specId) ?? FIRST_POSE;
		const cam = state.camera as unknown as PerspectiveCamera;
		cam.position.set(pose.px, pose.py, pose.pz);
		cam.up.set(0, 1, 0);
		cam.lookAt(pose.tx, pose.ty, pose.tz);

		framesRef.current += 1;
		if (!readyRef.current && framesRef.current >= 3) {
			readyRef.current = true;
			onReadyRef.current();
		}
	});

	return (
		<group ref={groupRef}>
			<primitive
				object={scene}
				scale={3}
				position={[0, MODEL_OFFSET_Y, 0]}
			/>
		</group>
	);
}

/**
 * Dev-only capture harness used by `pnpm capture:specs`. It is mounted only
 * when the capture script sets `window.__HALO_SPEC_CAPTURE__` before load and
 * renders a 1000×1000 transparent square offscreen in the exact hero rig.
 */
export default function SpecCaptureScene({ specId }: { specId: string }) {
	const [ready, setReady] = useState(false);

	return (
		<div
			data-spec-capture=''
			data-capture-ready={ready ? "true" : "false"}
			aria-hidden='true'
			className='pointer-events-none fixed left-[-2200px] top-0 h-250 w-250'>
			<Canvas
				frameloop='always'
				dpr={2}
				camera={{
					fov: 34,
					position: [0, 0.15, 8.6],
					near: 0.1,
					far: 60,
				}}
				gl={{
					antialias: true,
					alpha: true,
					powerPreference: "high-performance",
					preserveDrawingBuffer: true,
				}}
				style={{ background: "transparent" }}>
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
					<CaptureRig specId={specId} onReady={() => setReady(true)} />
				</Suspense>
			</Canvas>
		</div>
	);
}
