"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { ScrollSmoother, useGSAP } from "@/lib/gsap";
import Navbar from "@/components/ui/Navbar";
import { scrollToSection } from "@/lib/scroll";
import { SoundProvider } from "./sound-provider";

/**
 * Client shell: owns the interface audio state and single smooth-scroll
 * instance. Visual chrome (Navbar, Hero) is restored verbatim from main.
 */
export function SiteFrame({ children }: { children: ReactNode }) {
	const wrapperRef = useRef<HTMLDivElement>(null);
	const contentRef = useRef<HTMLDivElement>(null);

	// Smooth anchor navigation for plain <a href="#…"> links (curtain menu).
	useEffect(() => {
		const onClick = (event: MouseEvent) => {
			if (
				event.defaultPrevented ||
				event.button !== 0 ||
				event.metaKey ||
				event.ctrlKey ||
				event.shiftKey ||
				event.altKey
			) {
				return;
			}
			const anchor = (event.target as Element | null)?.closest?.(
				'a[href^="#"]'
			) as HTMLAnchorElement | null;
			if (!anchor) return;
			const hash = anchor.getAttribute("href");
			if (!hash || hash === "#") return;
			const target = document.getElementById(hash.slice(1));
			if (!target) return;
			event.preventDefault();
			scrollToSection(hash.slice(1));
		};
		document.addEventListener("click", onClick);
		return () => document.removeEventListener("click", onClick);
	}, []);

	useGSAP(() => {
		const wrapper = wrapperRef.current;
		const content = contentRef.current;
		if (!wrapper || !content) return;
		if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
		try {
			const smoother = ScrollSmoother.create({
				wrapper,
				content,
				smooth: 1.15,
				effects: true,
			});
			return () => smoother.kill();
		} catch (error) {
			console.warn("Smooth scrolling disabled:", error);
		}
	}, []);

	return (
		<SoundProvider>
			<a
				href='#main'
				className='sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-100 focus:rounded-full focus:bg-white focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-black'>
				Skip to content
			</a>
			<Navbar />
			<div id='smooth-wrapper' ref={wrapperRef}>
				<div id='smooth-content' ref={contentRef}>
					<main
						id='main'
						className='relative overflow-x-clip bg-background text-white'>
						{children}
					</main>
				</div>
			</div>
		</SoundProvider>
	);
}
