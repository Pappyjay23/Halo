"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { IoVolumeHigh, IoVolumeMute } from "react-icons/io5";
import { navLinks } from "@/lib/nav";
import { scrollToSection as scrollTo } from "@/lib/scroll";
import { useSoundState } from "./sound-provider";

function HaloMark({ className }: { className?: string }) {
	return (
		<svg
			viewBox='0 0 24 24'
			fill='none'
			aria-hidden='true'
			className={className}>
			<circle cx='12' cy='12' r='9.25' stroke='currentColor' strokeOpacity='0.3' />
			<path
				d='M3.5 14.5a8.5 8.5 0 0 1 17 0'
				stroke='currentColor'
				strokeWidth='1.6'
				strokeLinecap='round'
			/>
			<circle cx='12' cy='13.2' r='2.9' fill='currentColor' />
		</svg>
	);
}

function SoundToggle({
	isPlaying,
	onToggle,
	className = "",
}: {
	isPlaying: boolean;
	onToggle: () => void;
	className?: string;
}) {
	return (
		<button
			type='button'
			onClick={onToggle}
			aria-pressed={isPlaying}
			aria-label={isPlaying ? "Turn ambient sound off" : "Turn ambient sound on"}
			className={`inline-flex h-9 cursor-pointer items-center gap-2 rounded-full border border-white/12 bg-white/[0.03] px-3 font-mono text-[10px] uppercase tracking-[0.18em] text-muted transition-colors duration-300 hover:border-halo/50 hover:text-ink ${className}`}>
			{isPlaying ? (
				<IoVolumeHigh className='text-sm text-halo' aria-hidden='true' />
			) : (
				<IoVolumeMute className='text-sm' aria-hidden='true' />
			)}
			<span className='hidden sm:inline'>
				{isPlaying ? "Sound on" : "Sound off"}
			</span>
		</button>
	);
}

export function SiteHeader() {
	const { isPlaying, toggleAmbient, playTick } = useSoundState();
	const [scrolled, setScrolled] = useState(false);
	const [menuOpen, setMenuOpen] = useState(false);
	const menuButtonRef = useRef<HTMLButtonElement>(null);
	const closeButtonRef = useRef<HTMLButtonElement>(null);
	const overlayRef = useRef<HTMLDivElement>(null);

	useEffect(() => {
		const onScroll = () => setScrolled(window.scrollY > 24);
		onScroll();
		window.addEventListener("scroll", onScroll, { passive: true });
		return () => window.removeEventListener("scroll", onScroll);
	}, []);

	const handleSoundToggle = useCallback(() => {
		playTick();
		toggleAmbient();
	}, [playTick, toggleAmbient]);

	const scrollToSection = useCallback(
		(path: string) => {
			playTick();
			scrollTo(path);
		},
		[playTick]
	);

	// Focus management + scroll lock while the mobile menu is open.
	useEffect(() => {
		if (!menuOpen) return;
		const overlay = overlayRef.current;
		const menuButton = menuButtonRef.current;
		const wrapper = document.getElementById("smooth-wrapper");
		const previousOverflow = document.documentElement.style.overflow;
		wrapper?.setAttribute("inert", "");
		document.documentElement.style.overflow = "hidden";

		const focusTimer = window.setTimeout(
			() => closeButtonRef.current?.focus(),
			60
		);

		const onKeyDown = (event: KeyboardEvent) => {
			if (event.key === "Escape") {
				setMenuOpen(false);
				return;
			}
			if (event.key !== "Tab" || !overlay) return;
			const focusables = Array.from(
				overlay.querySelectorAll<HTMLElement>(
					'a[href], button:not([disabled])'
				)
			).filter((el) => el.offsetParent !== null);
			if (focusables.length === 0) return;
			const first = focusables[0];
			const last = focusables[focusables.length - 1];
			if (event.shiftKey && document.activeElement === first) {
				event.preventDefault();
				last.focus();
			} else if (!event.shiftKey && document.activeElement === last) {
				event.preventDefault();
				first.focus();
			}
		};

		document.addEventListener("keydown", onKeyDown);
		return () => {
			window.clearTimeout(focusTimer);
			document.removeEventListener("keydown", onKeyDown);
			wrapper?.removeAttribute("inert");
			document.documentElement.style.overflow = previousOverflow;
			menuButton?.focus();
		};
	}, [menuOpen]);

	// Close the menu if the viewport grows past the desktop breakpoint.
	useEffect(() => {
		const query = window.matchMedia("(min-width: 1024px)");
		const onChange = (event: MediaQueryListEvent) => {
			if (event.matches) setMenuOpen(false);
		};
		query.addEventListener("change", onChange);
		return () => query.removeEventListener("change", onChange);
	}, []);

	const handleMenuNavigate = (
		event: React.MouseEvent<HTMLAnchorElement>,
		path: string
	) => {
		event.preventDefault();
		setMenuOpen(false);
		window.setTimeout(() => scrollToSection(path), 90);
	};

	return (
		<>
			<header
				className={`fixed inset-x-0 top-0 z-[70] border-b transition-[background-color,border-color,backdrop-filter] duration-500 ${
					scrolled && !menuOpen
						? "border-white/[0.08] bg-obsidian/80 backdrop-blur-xl"
						: "border-transparent bg-transparent"
				}`}>
				<div className='mx-auto flex h-16 w-full max-w-[1500px] items-center justify-between px-5 sm:px-8 md:h-20 lg:px-12'>
					<a
						href='#hero'
						onClick={(event) => {
							event.preventDefault();
							scrollToSection("hero");
						}}
						className='group flex items-center gap-2.5'
						aria-label='Halo — back to top'>
						<HaloMark className='h-6 w-6 text-ink transition-colors duration-300 group-hover:text-halo' />
						<span className='font-plus-jakarta-sans text-[15px] font-extrabold uppercase tracking-[0.34em] text-ink'>
							Halo
						</span>
						<span className='ml-1 hidden font-mono text-[9px] uppercase tracking-[0.24em] text-faint sm:inline'>
							Concept 01
						</span>
					</a>

					<nav
						aria-label='Primary'
						className='hidden items-center gap-8 lg:flex'>
						{navLinks.map((link) => (
							<a
								key={link.path}
								href={`#${link.path}`}
								onClick={(event) => {
									event.preventDefault();
									scrollToSection(link.path);
								}}
								className='font-mono text-[10px] uppercase tracking-[0.22em] text-muted transition-colors duration-300 hover:text-ink'>
								{link.name}
							</a>
						))}
					</nav>

					<div className='flex items-center gap-2 sm:gap-3'>
						<SoundToggle
							isPlaying={isPlaying}
							onToggle={handleSoundToggle}
						/>
						<button
							ref={menuButtonRef}
							type='button'
							className='inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-white/12 bg-white/[0.03] text-ink transition-colors hover:border-halo/50 lg:hidden'
							aria-label='Open menu'
							aria-expanded={menuOpen}
							aria-controls='site-menu'
							onClick={() => {
								playTick();
								setMenuOpen(true);
							}}>
							<span className='relative flex h-3 w-4 flex-col justify-between'>
								<span className='h-px w-full bg-current' />
								<span className='h-px w-full bg-current' />
							</span>
						</button>
					</div>
				</div>
			</header>

			<div
				id='site-menu'
				ref={overlayRef}
				role='dialog'
				aria-modal='true'
				aria-label='Site menu'
				inert={!menuOpen}
				className={`fixed inset-0 z-[80] flex flex-col overflow-y-auto bg-obsidian/97 backdrop-blur-2xl transition-[opacity,transform,visibility] duration-500 ease-out lg:hidden ${
					menuOpen
						? "visible translate-y-0 opacity-100"
						: "invisible pointer-events-none -translate-y-3 opacity-0"
				}`}>
				<div className='flex h-16 w-full items-center justify-between px-5 sm:px-8'>
					<span className='flex items-center gap-2.5'>
						<HaloMark className='h-6 w-6 text-ink' />
						<span className='font-plus-jakarta-sans text-[15px] font-extrabold uppercase tracking-[0.34em] text-ink'>
							Halo
						</span>
					</span>
					<div className='flex items-center gap-2'>
						<SoundToggle
							isPlaying={isPlaying}
							onToggle={handleSoundToggle}
						/>
						<button
							ref={closeButtonRef}
							type='button'
							className='inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-white/12 bg-white/[0.03] text-ink transition-colors hover:border-halo/50'
							aria-label='Close menu'
							onClick={() => {
								playTick();
								setMenuOpen(false);
							}}>
							<svg
								viewBox='0 0 16 16'
								className='h-3.5 w-3.5'
								fill='none'
								stroke='currentColor'
								strokeWidth='1.4'
								aria-hidden='true'>
								<path d='M2.5 2.5l11 11M13.5 2.5l-11 11' />
							</svg>
						</button>
					</div>
				</div>

				<nav
					aria-label='Mobile'
					className='flex flex-1 flex-col justify-center gap-1 px-5 py-8 sm:px-8'>
					{navLinks.map((link, index) => (
						<a
							key={link.path}
							href={`#${link.path}`}
							onClick={(event) => handleMenuNavigate(event, link.path)}
							className='group flex items-baseline gap-4 border-b border-white/[0.07] py-4'>
							<span className='font-mono text-[10px] tracking-[0.22em] text-faint'>
								0{index + 1}
							</span>
							<span className='font-plus-jakarta-sans text-4xl font-bold tracking-[-0.03em] text-ink transition-colors duration-300 group-hover:text-halo'>
								{link.name}
							</span>
						</a>
					))}
				</nav>

				<div className='flex flex-col gap-3 border-t border-white/[0.07] px-5 py-6 font-mono text-[10px] uppercase tracking-[0.2em] text-faint sm:flex-row sm:items-center sm:justify-between sm:px-8'>
					<span>Concept study — not for sale</span>
					<div className='flex items-center gap-5'>
						<a
							href='https://github.com/Pappyjay23/Halo'
							target='_blank'
							rel='noreferrer'
							className='transition-colors hover:text-ink'>
							Source
						</a>
						<a
							href='https://vespera-vp.vercel.app'
							target='_blank'
							rel='noreferrer'
							className='transition-colors hover:text-ink'>
							Vespera
						</a>
					</div>
				</div>
			</div>
		</>
	);
}
