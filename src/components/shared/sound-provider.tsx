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
const AMBIENT_VOLUME = 0.26;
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
	const audioContextRef = useRef<AudioContext | null>(null);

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
		if (typeof window === "undefined") return;
		try {
			const AudioCtor =
				window.AudioContext ??
				(window as typeof window & { webkitAudioContext?: typeof AudioContext })
					.webkitAudioContext;
			if (!AudioCtor) return;
			const context = audioContextRef.current ?? new AudioCtor();
			audioContextRef.current = context;
			if (context.state === "suspended") void context.resume();

			const now = context.currentTime;
			const oscillator = context.createOscillator();
			const gain = context.createGain();
			oscillator.type = "triangle";
			oscillator.frequency.setValueAtTime(860, now);
			oscillator.frequency.exponentialRampToValueAtTime(520, now + 0.05);
			gain.gain.setValueAtTime(0.0001, now);
			gain.gain.exponentialRampToValueAtTime(0.045, now + 0.006);
			gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.07);
			oscillator.connect(gain).connect(context.destination);
			oscillator.start(now);
			oscillator.stop(now + 0.085);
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
		return () => {
			const audio = ambientRef.current;
			if (audio) {
				gsap.killTweensOf(audio);
				audio.pause();
				audio.src = "";
			}
			const context = audioContextRef.current;
			if (context && context.state !== "closed") void context.close();
			ambientRef.current = null;
			audioContextRef.current = null;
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
