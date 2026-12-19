"use client";

import { useCallback, useEffect, useState } from "react";
import Image from "next/image";

const INTRO_DURATION = 2900;

/**
 * First-visit entrance veil ("Halo aperture").
 * The boot script decides before paint whether it plays. It is purely a
 * visual layer: the hero is already rendered underneath, reduced motion and
 * returning sessions skip it, and a click / Escape / Skip dismisses it.
 */
export function IntroVeil() {
	const [visible, setVisible] = useState(true);

	const unlock = useCallback(() => {
		const root = document.documentElement;
		root.style.overflow = "";
		document.getElementById("smooth-wrapper")?.removeAttribute("inert");
		document.getElementById("navbar")?.removeAttribute("inert");
	}, []);

	const skip = useCallback(() => {
		const root = document.documentElement;
		if (root.dataset.entry !== "intro") return;
		root.dataset.entry = "skip";
		setVisible(false);
	}, []);

	useEffect(() => {
		if (!visible) return;
		const root = document.documentElement;
		// CSS keeps the veil display:none for every entry mode except "intro".
		if (root.dataset.entry !== "intro") return;
		const wrapper = document.getElementById("smooth-wrapper");
		const navbar = document.getElementById("navbar");
		root.style.overflow = "hidden";
		wrapper?.setAttribute("inert", "");
		navbar?.setAttribute("inert", "");

		const onKeyDown = (event: KeyboardEvent) => {
			if (event.key === "Escape") {
				event.preventDefault();
				skip();
			}
		};
		document.addEventListener("keydown", onKeyDown);

		// Align the unlock with the CSS timeline even if hydration ran late.
		const remaining = Math.max(60, INTRO_DURATION - performance.now());
		const timer = window.setTimeout(() => {
			setVisible(false);
		}, remaining);

		return () => {
			window.clearTimeout(timer);
			document.removeEventListener("keydown", onKeyDown);
			unlock();
		};
	}, [visible, skip, unlock]);

	if (!visible) return null;

	return (
		<div className='intro-veil' aria-hidden='true' onClick={skip}>
			<div className='intro-burst' />
			<div className='intro-emblem'>
				<div className='intro-ring-wrap'>
					<svg viewBox='0 0 200 200' fill='none' className='intro-ring'>
						<circle
							cx='100'
							cy='100'
							r='92'
							className='intro-ring-track'
							strokeWidth='1'
						/>
						<circle
							cx='100'
							cy='100'
							r='92'
							className='intro-ring-draw'
							strokeWidth='1.5'
							strokeLinecap='round'
						/>
					</svg>
					<div className='intro-mark'>
						<Image
							src='/logo.png'
							alt=''
							fill
							priority
							sizes='72px'
							className='object-cover'
						/>
					</div>
				</div>
				<p className='intro-word'>Halo</p>
				<p className='intro-sub'>Pure immersive sound</p>
			</div>
			<button
				type='button'
				tabIndex={-1}
				className='intro-skip'
				onClick={(event) => {
					event.stopPropagation();
					skip();
				}}>
				Skip <span>Esc</span>
			</button>
		</div>
	);
}
