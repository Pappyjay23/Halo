"use client";

import { useSoundState } from "@/components/shared/sound-provider";
import { showToast } from "@/utils/toast";
import { gsap, ScrollSmoother, useGSAP } from "@/lib/gsap";
import { navLinks } from "@/lib/nav";
import { scrollToSection } from "@/lib/scroll";
import Image from "next/image";
import {
	useCallback,
	useEffect,
	useRef,
	useState,
	type CSSProperties,
} from "react";
import { IoVolumeMute } from "react-icons/io5";
import { MdOutlineShoppingCart } from "react-icons/md";
import { Link } from "react-scroll";

const Navbar = () => {
	const { isPlaying, toggleAmbient } = useSoundState();
	const [isMenuOpen, setIsMenuOpen] = useState(false);
	const menuButtonRef = useRef<HTMLButtonElement>(null);
	const overlayRef = useRef<HTMLDivElement>(null);

	const toggleMenu = () => setIsMenuOpen((prev) => !prev);

	useGSAP(() => {
		if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
			gsap.set(
				["#volume-btn", "#logo", "#nav-links a, #nav-links button, #menu-btn"],
				{ opacity: 1, y: 0 }
			);
			return;
		}
		gsap
			.timeline()
			.fromTo(
				"#volume-btn",
				{
					opacity: 0,
					y: 100,
				},
				{
					opacity: 1,
					y: 0,
					duration: 1,
					ease: "power4.out",
				}
			)
			.fromTo(
				"#logo",
				{
					opacity: 0,
					y: 100,
				},
				{
					opacity: 1,
					y: 0,
					duration: 1.2,
					ease: "power4.out",
				},
				"<"
			)
			.fromTo(
				"#nav-links a, #nav-links button, #menu-btn",
				{
					opacity: 0,
					y: 100,
				},
				{
					opacity: 1,
					y: 0,
					duration: 1.5,
					ease: "power4.out",
					stagger: 0.075,
				},
				"<"
			)
			.fromTo(
				".volume-btn",
				{ scale: 0.9, filter: "drop-shadow(0 0 2px #00bfff)" },
				{
					scale: 1.2,
					filter: "drop-shadow(0 0 12px #00ffc6) drop-shadow(0 0 20px #7a5cff)",
					duration: 2,
					delay: 1,
					repeat: -1,
					yoyo: true,
					ease: "sine.inOut",
					transformOrigin: "center",
				}
			);
	});

	// Focus management + scroll lock while the mobile menu is open.
	// The real navbar stays above the curtain, so its controls remain usable.
	useEffect(() => {
		if (!isMenuOpen) return;
		const menuButton = menuButtonRef.current;
		const wrapper = document.getElementById("smooth-wrapper");
		const root = document.documentElement;
		const body = document.body;
		const previousRootOverflow = root.style.overflow;
		const previousRootPadding = root.style.paddingRight;
		const previousBodyOverflow = body.style.overflow;
		const scrollbar = window.innerWidth - root.clientWidth;
		const smoother = ScrollSmoother.get();

		wrapper?.setAttribute("inert", "");
		smoother?.paused(true);
		root.style.overflow = "hidden";
		body.style.overflow = "hidden";
		if (scrollbar > 0) root.style.paddingRight = `${scrollbar}px`;

		const focusTimer = window.setTimeout(() => menuButton?.focus(), 60);

		const onKeyDown = (event: KeyboardEvent) => {
			if (event.key === "Escape") {
				setIsMenuOpen(false);
				return;
			}
			if (event.key !== "Tab") return;
			const focusables = Array.from(
				document.querySelectorAll<HTMLElement>(
					"#navbar a, #navbar button, #site-menu a, #site-menu button"
				)
			).filter(
				(el) => el.offsetParent !== null && !el.closest("[inert]")
			);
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
			smoother?.paused(false);
			root.style.overflow = previousRootOverflow;
			root.style.paddingRight = previousRootPadding;
			body.style.overflow = previousBodyOverflow;
			menuButton?.focus();
		};
	}, [isMenuOpen]);

	// Close the menu if the viewport grows past the desktop breakpoint.
	useEffect(() => {
		const query = window.matchMedia("(min-width: 1024px)");
		const onChange = (event: MediaQueryListEvent) => {
			if (event.matches) setIsMenuOpen(false);
		};
		query.addEventListener("change", onChange);
		return () => query.removeEventListener("change", onChange);
	}, []);

	const handleMenuNavigate = useCallback(
		(event: React.MouseEvent<HTMLAnchorElement>, path: string) => {
			event.preventDefault();
			setIsMenuOpen(false);
			window.setTimeout(() => scrollToSection(path), 110);
		},
		[]
	);

	return (
		<>
			<nav id='navbar' className='fixed top-0 left-0 z-50 w-full bg-transparent'>
				<div className='relative flex justify-between items-center py-4 responsive-container overflow-hidden'>
					{/* Volume Button */}
					<button
						id='volume-btn'
						onClick={toggleAmbient}
						aria-pressed={isPlaying}
						aria-label={isPlaying ? "Turn sound off" : "Turn sound on"}
						className='relative bg-accent/5 p-2 rounded-full h-7 w-7 md:w-10 md:h-10 flex items-center justify-center hover:bg-accent/20 transition-all duration-500 ease-in-out cursor-pointer border border-accent opacity-0'>
						<span className='volume-btn'>
							{!isPlaying ? (
								<IoVolumeMute className='text-accent' />
							) : (
								<div className='flex items-center'>
									<div className='flex items-center justify-center gap-0.5 h-px md:h-4 ml-1'>
										{[0, 1, 2, 3, 4].map((i) => (
											<span
												key={i}
												className={`w-0.5 bg-accent rounded-sm animate-bar${i}`}
											/>
										))}
									</div>
								</div>
							)}
						</span>
					</button>

					{/* Logo */}
					<Link
						id='logo'
						to='hero'
						smooth={true}
						duration={500}
						offset={-50}
						spy={true}
						className='flex items-center absolute left-1/2 -translate-x-1/2 cursor-pointer'>
						<div className='rounded-full relative overflow-hidden flex items-center justify-center backdrop-blur-md w-7.5 h-7.5 md:w-12.5 md:h-12.5'>
							<Image src='/logo.png' alt='Logo' fill className='object-cover' />
						</div>
						<p className='text-lg md:text-2xl font-extrabold font-plus-jakarta-sans'>
							Halo
						</p>
					</Link>

					{/* Desktop Nav */}
					<div className='flex space-x-4 items-center text-xs font-medium text-white'>
						<div id='nav-links' className='space-x-4 items-center hidden lg:flex'>
							{navLinks.map((link, index) => (
								<Link
									key={index}
									to={link.path}
									smooth={true}
									duration={500}
									offset={-50}
									spy={true}
									className='opacity-0 cursor-pointer hover:text-accent transition-all duration-500 ease-in-out'>
									{link.name}
								</Link>
							))}
							<button
								onClick={() => {
									showToast(
										"🚧 Halo isn’t available for purchase yet. Stay tuned for updates!"
									);
								}}
								className='opacity-0 cursor-pointer hover:text-accent transition-all duration-500 ease-in-out'>
								<MdOutlineShoppingCart className='text-[1.2rem]' />
							</button>
						</div>

						{/* Mobile Menu Toggle */}
						<button
							ref={menuButtonRef}
							id='menu-btn'
							onClick={toggleMenu}
							aria-label={isMenuOpen ? "Close menu" : "Open menu"}
							aria-expanded={isMenuOpen}
							aria-controls='site-menu'
							className='relative z-60 w-6 h-6 flex items-center justify-center cursor-pointer lg:hidden'
							style={{
								filter:
									"drop-shadow(0 0 12px #00ffc6) drop-shadow(0 0 20px #7a5cff)",
							}}>
							<div className='relative w-6 flex flex-col items-center justify-center'>
								<span
									className={`absolute h-px w-full bg-accent rounded transition-transform duration-500 ${
										isMenuOpen ? "rotate-45" : "-translate-y-1.5"
									}`}
								/>
								<span
									className={`absolute h-px w-full bg-accent rounded transition-transform duration-500 ${
										isMenuOpen ? "-rotate-45" : "translate-y-1.5"
									}`}
								/>
							</div>
						</button>
					</div>
				</div>
			</nav>

			{/* Mobile curtain menu */}
			<div
				id='site-menu'
				ref={overlayRef}
				role='dialog'
				aria-modal='true'
				aria-label='Site menu'
				inert={!isMenuOpen}
				data-open={isMenuOpen ? "true" : "false"}
				className='site-menu fixed inset-0 z-40 flex flex-col overflow-y-auto overscroll-contain lg:hidden'>
				<div
					aria-hidden='true'
					className='pointer-events-none absolute inset-0 overflow-hidden'>
					<div className='absolute left-1/2 top-1/2 aspect-square w-[140%] -translate-x-1/2 -translate-y-1/2 rounded-full border border-[rgb(160_190_255/0.07)]' />
					<div className='absolute left-1/2 top-1/2 aspect-square w-[104%] -translate-x-1/2 -translate-y-1/2 rounded-full border border-dashed border-[rgb(160_190_255/0.09)]' />
					<div className='absolute -bottom-44 left-1/2 h-105 w-105 -translate-x-1/2 rounded-full bg-[radial-gradient(circle,rgba(122,92,255,0.3)_0%,transparent_66%)] blur-2xl' />
					<div className='absolute -right-28 -top-24 h-85 w-85 rounded-full bg-[radial-gradient(circle,rgba(59,110,255,0.26)_0%,transparent_66%)] blur-2xl' />
				</div>

				<nav
					aria-label='Mobile'
					className='relative z-10 flex flex-1 flex-col justify-center gap-1 px-5 pb-10 pt-24 sm:px-8'>
					{navLinks.map((link, index) => (
						<a
							key={link.path}
							href={`#${link.path}`}
							onClick={(event) => handleMenuNavigate(event, link.path)}
							style={{ "--menu-index": index } as CSSProperties}
							className='site-menu-item group flex items-baseline gap-4 border-b border-white/9 py-4'>
							<span className='font-manrope text-[11px] font-medium tracking-[0.18em] text-white/40 transition-colors duration-300 group-hover:text-[#7fd4ff]'>
								0{index + 1}
							</span>
							<span className='font-plus-jakarta-sans text-4xl font-bold tracking-[-0.03em] text-white transition-colors duration-300 group-hover:text-[#7fd4ff]'>
								{link.name}
							</span>
						</a>
					))}
				</nav>

				<div className='site-menu-foot relative z-10 flex shrink-0 flex-col gap-3 border-t border-white/9 px-5 py-6 font-manrope text-xs text-white/50 sm:flex-row sm:items-center sm:justify-between sm:px-8'>
					<span>Halo — Premium headphones</span>
					<div className='flex items-center gap-5'>
						<a
							href='https://github.com/Pappyjay23/Halo'
							target='_blank'
							rel='noreferrer'
							className='transition-colors hover:text-white'>
							Source
						</a>
					</div>
				</div>
			</div>
		</>
	);
};

export default Navbar;
