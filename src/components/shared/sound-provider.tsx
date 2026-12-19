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
const AMBIENT_VOLUME = 0.28;

type SoundContextValue = {
	isPlaying: boolean;
	toggleAmbient: () => void;
	stopAmbient: () => void;
	playTick: () => void;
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
 * Single audio owner for the interface: one ambient loop, one synthesized
 * interface tick, created lazily on a user gesture and released on unmount.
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

	const stopAmbient = useCallback(() => {
		if (!playingRef.current) return;
		playingRef.current = false;
		setIsPlaying(false);
		const audio = ambientRef.current;
		if (!audio) return;
		gsap.killTweensOf(audio);
		gsap.to(audio, {
			volume: 0,
			duration: 0.45,
			ease: "sine.in",
			onComplete: () => audio.pause(),
		});
	}, []);

	const toggleAmbient = useCallback(() => {
		if (playingRef.current) {
			stopAmbient();
			return;
		}
		const audio = getAmbient();
		playingRef.current = true;
		setIsPlaying(true);
		gsap.killTweensOf(audio);
		const played = audio.play();
		if (played) {
			played.catch(() => {
				// Browser refused playback (no gesture / blocked audio) — reset state.
				playingRef.current = false;
				setIsPlaying(false);
			});
		}
		gsap.fromTo(
			audio,
			{ volume: 0 },
			{ volume: AMBIENT_VOLUME, duration: 1.1, ease: "sine.out" }
		);
	}, [getAmbient, stopAmbient]);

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
			oscillator.type = "sine";
			oscillator.frequency.setValueAtTime(720, now);
			oscillator.frequency.exponentialRampToValueAtTime(360, now + 0.06);
			gain.gain.setValueAtTime(0.0001, now);
			gain.gain.exponentialRampToValueAtTime(0.055, now + 0.008);
			gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.075);
			oscillator.connect(gain).connect(context.destination);
			oscillator.start(now);
			oscillator.stop(now + 0.09);
		} catch {
			// Interface tick is an enhancement only.
		}
	}, []);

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
		() => ({ isPlaying, toggleAmbient, stopAmbient, playTick }),
		[isPlaying, toggleAmbient, stopAmbient, playTick]
	);

	return (
		<SoundContext.Provider value={value}>{children}</SoundContext.Provider>
	);
}
