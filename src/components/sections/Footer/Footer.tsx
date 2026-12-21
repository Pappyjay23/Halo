"use client";

import { useEffect, useRef } from "react";
import { FaFacebookF } from "react-icons/fa";
import { FaXTwitter } from "react-icons/fa6";
import { IoLogoInstagram, IoLogoYoutube } from "react-icons/io5";
import { MdArrowUpward } from "react-icons/md";
import { FooterRing } from "./FooterRing";
import { gsap, ScrollTrigger } from "@/lib/gsap";
import { navLinks } from "@/lib/nav";
import { clearLocationHash } from "@/lib/scroll";
import { showToast } from "@/utils/toast";

const socials = [
	{ label: "Halo on X", Icon: FaXTwitter },
	{ label: "Halo on Instagram", Icon: IoLogoInstagram },
	{ label: "Halo on Facebook", Icon: FaFacebookF },
	{ label: "Halo on YouTube", Icon: IoLogoYoutube },
];

const Footer = () => {
	const footerRef = useRef<HTMLElement>(null);
	const year = new Date().getFullYear();

	useEffect(() => {
		const footer = footerRef.current;
		if (!footer) return;
		const mm = gsap.matchMedia();

		mm.add("(prefers-reduced-motion: no-preference)", () => {
			const targets = Array.from(
				footer.querySelectorAll<HTMLElement>("[data-footer-reveal]")
			);
			if (!targets.length) return;

			const timeline = gsap.timeline({
				paused: true,
				defaults: { ease: "power3.out" },
			});
			timeline.fromTo(
				targets,
				{ opacity: 0, y: 18 },
				{ opacity: 1, y: 0, duration: 0.75, stagger: 0.07 }
			);

			const trigger = ScrollTrigger.create({
				trigger: footer,
				start: "top 82%",
				end: "bottom top",
				animation: timeline,
				toggleActions: "play reverse play reverse",
				invalidateOnRefresh: true,
			});
			if (trigger.isActive) timeline.play(0);

			return () => {
				trigger.kill();
				timeline.kill();
			};
		});

		return () => mm.revert();
	}, []);

	return (
		<footer
			id='footer'
			ref={footerRef}
			className='relative isolate w-full overflow-hidden bg-[#02000f] text-white'>
			{/* Ambient end-card light */}
			<div
				aria-hidden='true'
				className='pointer-events-none absolute inset-0 -z-1'>
				<div className='absolute -bottom-56 left-1/2 h-160 w-280 -translate-x-1/2 rounded-full bg-[radial-gradient(ellipse_at_center,rgb(63_140_255/0.16)_0%,rgb(80_54_180/0.08)_42%,transparent_72%)]' />
				<div className='absolute right-[-12%] bottom-0 size-120 rounded-full bg-[radial-gradient(circle,rgb(127_230_255/0.1)_0%,transparent_68%)]' />
			</div>

			<div className='relative z-2 mx-auto w-full max-w-300 px-5 pt-16 sm:px-8 sm:pt-20 lg:px-10 lg:pt-20'>
				<div className='flex flex-col gap-8 lg:flex-row lg:items-start lg:justify-between lg:gap-16'>
					<div data-footer-reveal className='max-w-120'>
						<p className='m-0 flex items-center gap-2.5 font-dm-sans text-[11px] font-medium tracking-[0.28em] text-white/50 uppercase'>
							<span
								aria-hidden='true'
								className='inline-block size-1.5 rounded-full bg-[#7fe6ff] shadow-[0_0_12px_#7fe6ff]'
							/>
							Halo
						</p>
						<p className='mt-4 mb-0 font-plus-jakarta-sans text-[clamp(1.75rem,3.2vw,2.6rem)] leading-[1.04] font-extrabold tracking-[-0.035em] text-balance'>
							<span className='block text-white'>Halo is more than sound.</span>{" "}
							<span className='block text-transparent [-webkit-text-stroke:1px_#00bfff] drop-shadow-[0_0_18px_rgba(0,191,255,0.22)]'>
								It’s an experience.
							</span>
						</p>
					</div>

					<div className='flex flex-col gap-7 sm:flex-row sm:items-start sm:gap-12 lg:pt-1'>
						<nav aria-label='Footer' data-footer-reveal>
							<p className='m-0 font-dm-sans text-[10px] font-medium tracking-[0.24em] text-white/38 uppercase'>
								Explore
							</p>
							<ul className='mt-4 mb-0 grid list-none grid-cols-2 gap-x-8 gap-y-2.5 p-0 sm:flex sm:flex-col sm:gap-2.5'>
								{navLinks.map((link) => (
									<li key={link.path}>
										<a
											href={`#${link.path}`}
											onClick={clearLocationHash}
											className='group relative inline-flex items-center font-manrope text-sm text-white/65 transition-colors duration-300 hover:text-white'>
											<span
												aria-hidden='true'
												className='absolute top-1/2 right-full mr-2.5 block h-px w-4 origin-right -translate-y-1/2 scale-x-0 bg-[#7fe6ff] transition-transform duration-300 ease-out group-hover:scale-x-100 group-focus-visible:scale-x-100'
											/>
											{link.name}
										</a>
									</li>
								))}
							</ul>
						</nav>

						<div data-footer-reveal>
							<p className='m-0 font-dm-sans text-[10px] font-medium tracking-[0.24em] text-white/38 uppercase'>
								Follow
							</p>
							<div className='mt-4 flex items-center gap-2.5'>
								{socials.map(({ label, Icon }) => (
									<button
										key={label}
										type='button'
										aria-label={label}
										onClick={() =>
											showToast(
												"Our social channels aren’t live yet — coming soon."
											)
										}
										className='grid size-9 cursor-pointer place-items-center rounded-full border border-white/12 bg-white/4 text-sm text-white/65 transition-[border-color,background-color,color,transform] duration-300 hover:border-[#7fe6ff]/45 hover:bg-[#7fe6ff]/10 hover:text-[#b4efff] active:scale-95'>
										<Icon aria-hidden='true' />
									</button>
								))}
							</div>
							<p className='mt-5 mb-0 max-w-56 font-manrope text-xs leading-[1.65] text-white/38'>
								Quiet updates, no noise. Find us when we go live.
							</p>
						</div>
					</div>
				</div>
			</div>

			<FooterRing />

			<div className='relative z-2 mx-auto flex w-full max-w-300 flex-col gap-3 px-5 pb-6 sm:px-8 sm:pb-7 lg:flex-row lg:items-center lg:justify-between lg:px-10 lg:pb-8'>
				<p
					data-footer-reveal
					className='m-0 font-dm-sans text-[10px] font-medium tracking-[0.18em] text-white/35 uppercase'>
					© {year} Halo. All rights reserved.
				</p>
				<a
					href='#hero'
					onClick={clearLocationHash}
					data-footer-reveal
					className='group inline-flex w-fit items-center gap-3 font-dm-sans text-[10px] font-medium tracking-[0.22em] text-white/55 uppercase transition-colors duration-300 hover:text-white'>
					Back to top
					<span className='grid size-8 place-items-center rounded-full border border-white/15 bg-white/4 transition-[border-color,background-color] duration-300 group-hover:border-[#7fe6ff]/50 group-hover:bg-[#7fe6ff]/10'>
						<MdArrowUpward
							aria-hidden='true'
							className='text-sm text-[#b4efff] transition-transform duration-300 group-hover:-translate-y-0.5'
						/>
					</span>
				</a>
			</div>
		</footer>
	);
};

export default Footer;
