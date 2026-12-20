"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { ScrollSmoother, ScrollTrigger, useGSAP } from "@/lib/gsap";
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

	// Keep pins measured after fonts settle and when returning from bfcache.
	useEffect(() => {
		let cancelled = false;
		const refresh = () => {
			if (!cancelled) ScrollTrigger.refresh();
		};
		document.fonts?.ready.then(refresh).catch(() => {});
		const onPageShow = (event: PageTransitionEvent) => {
			if (event.persisted) refresh();
		};
		window.addEventListener("pageshow", onPageShow);
		return () => {
			cancelled = true;
			window.removeEventListener("pageshow", onPageShow);
		};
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
				// Mobile browser chrome resizing shouldn't re-measure pins mid-scroll.
				ignoreMobileResize: true,
			});
			// Honour deep links (#specs, #highlights, …) once streamed content,
			// smooth scrolling and ScrollTrigger pin spacing are laid out.
			let frame = 0;
			let attempts = 0;
			const hash = window.location.hash;
			if (hash.length > 1) {
				const id = decodeURIComponent(hash.slice(1));
				const jump = () => {
					const target = document.getElementById(id);
					const ready =
						target && document.documentElement.scrollHeight > window.innerHeight * 2;
					if (!ready) {
						if (attempts++ < 900) frame = requestAnimationFrame(jump);
						return;
					}
					ScrollSmoother.refresh();
					smoother.scrollTo(target, false, "top top");
				};
				frame = requestAnimationFrame(jump);
			}
			return () => {
				cancelAnimationFrame(frame);
				smoother.kill();
			};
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
