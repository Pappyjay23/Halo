"use client";

import {
	createContext,
	useCallback,
	useContext,
	useEffect,
	useMemo,
	useRef,
	useState,
	type ReactNode,
} from "react";
import { gsap } from "@/lib/gsap";

const AMBIENT_SRC = "/sounds/ambient.mp3";
const CLICK_SRC = "/sounds/click.wav";
const AMBIENT_VOLUME = 0.26;
const CLICK_VOLUME = 0.5;
const CLICK_VOICES = 3;
const INTERACTIVE_SELECTOR =
	'a, button:not([disabled]), [role="button"]:not([aria-disabled="true"]), [role="radio"], [role="tab"], [role="switch"]';

type SoundContextValue = {
	isPlaying: boolean;
	toggleAmbient: () => void;
};

const SoundContext = createContext<SoundContextValue | null>(null);

export function useSoundState() {
	const context = useContext(SoundContext);
	if (!context) {
		throw new Error("useSoundState must be used within a SoundProvider");
	}
	return context;
}

/**
 * Single audio owner for the whole interface.
 * Sound off = complete silence. Sound on = ambient bed plus a soft tick on
 * every interactive element through one delegated click listener, so nothing
 * is ever missed or doubled. Ambient and tick are created lazily on the first
 * user gesture and released on unmount.
 */
export function SoundProvider({ children }: { children: ReactNode }) {
	const [isPlaying, setIsPlaying] = useState(false);
	const playingRef = useRef(false);
	const ambientRef = useRef<HTMLAudioElement | null>(null);
	const clickPoolRef = useRef<HTMLAudioElement[]>([]);
	const clickVoiceRef = useRef(0);

	const getAmbient = useCallback(() => {
		if (ambientRef.current) return ambientRef.current;
		const audio = new Audio(AMBIENT_SRC);
		audio.loop = true;
		audio.preload = "auto";
		audio.volume = 0;
		ambientRef.current = audio;
		return audio;
	}, []);

	const playTick = useCallback(() => {
		const pool = clickPoolRef.current;
		if (!pool.length) return;
		const voice = pool[clickVoiceRef.current % pool.length];
		clickVoiceRef.current += 1;
		try {
			voice.pause();
			voice.currentTime = 0;
			voice.volume = CLICK_VOLUME;
			const played = voice.play();
			if (played) played.catch(() => {});
		} catch {
			// Interface tick is an enhancement only.
		}
	}, []);

	const toggleAmbient = useCallback(() => {
		const audio = getAmbient();
		if (playingRef.current) {
			playingRef.current = false;
			setIsPlaying(false);
			gsap.killTweensOf(audio);
			gsap.to(audio, {
				volume: 0,
				duration: 0.35,
				ease: "sine.in",
				onComplete: () => {
					if (!playingRef.current) audio.pause();
				},
			});
			return;
		}
		playingRef.current = true;
		setIsPlaying(true);
		gsap.killTweensOf(audio);
		const played = audio.play();
		if (played) {
			played.catch(() => {
				playingRef.current = false;
				setIsPlaying(false);
			});
		}
		gsap.to(audio, {
			volume: AMBIENT_VOLUME,
			duration: 0.9,
			ease: "sine.out",
		});
	}, [getAmbient]);

	// One delegated handler ticks every interactive control while sound is on.
	// The control is resolved during capture because React may swap the
	// clicked child (e.g. the volume icon) before the event bubbles to document.
	useEffect(() => {
		let pressedControl: Element | null = null;
		const onCapture = (event: MouseEvent) => {
			const target = event.target as Element | null;
			pressedControl = target?.closest?.(INTERACTIVE_SELECTOR) ?? null;
		};
		const onClick = (event: MouseEvent) => {
			const control = pressedControl;
			pressedControl = null;
			if (event.button !== 0 || !playingRef.current) return;
			if (!control) return;
			if (control.closest('[data-sound="off"]')) return;
			playTick();
		};
		document.addEventListener("click", onCapture, true);
		document.addEventListener("click", onClick);
		return () => {
			document.removeEventListener("click", onCapture, true);
			document.removeEventListener("click", onClick);
		};
	}, [playTick]);

	useEffect(() => {
		const pool = Array.from({ length: CLICK_VOICES }, () => {
			const audio = new Audio(CLICK_SRC);
			audio.preload = "auto";
			audio.volume = CLICK_VOLUME;
			return audio;
		});
		clickPoolRef.current = pool;
		return () => {
			pool.forEach((audio) => {
				audio.pause();
				audio.src = "";
			});
			clickPoolRef.current = [];
		};
	}, []);

	useEffect(() => {
		return () => {
			const audio = ambientRef.current;
			if (audio) {
				gsap.killTweensOf(audio);
				audio.pause();
				audio.src = "";
			}
			ambientRef.current = null;
		};
	}, []);

	const value = useMemo<SoundContextValue>(
		() => ({ isPlaying, toggleAmbient }),
		[isPlaying, toggleAmbient]
	);

	return (
		<SoundContext.Provider value={value}>{children}</SoundContext.Provider>
	);
}
