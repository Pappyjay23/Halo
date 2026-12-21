"use client";

import { useEffect, useRef } from "react";
import { MdArrowForward, MdArrowOutward } from "react-icons/md";
import { gsap, ScrollTrigger } from "@/lib/gsap";
import { clearLocationHash } from "@/lib/scroll";
import { showToast } from "@/utils/toast";

const CTA = () => {
	const sectionRef = useRef<HTMLElement>(null);

	useEffect(() => {
		const section = sectionRef.current;
		if (!section) return;
		const mm = gsap.matchMedia();

		mm.add("(prefers-reduced-motion: no-preference)", () => {
			const targets = Array.from(
				section.querySelectorAll<HTMLElement>("[data-cta-reveal]")
			);
			if (!targets.length) return;

			const timeline = gsap.timeline({
				paused: true,
				defaults: { ease: "power3.out" },
			});
			timeline.fromTo(
				targets,
				{ opacity: 0, y: 28 },
				{ opacity: 1, y: 0, duration: 0.85, stagger: 0.09 }
			);

			const trigger = ScrollTrigger.create({
				trigger: section,
				start: "top 72%",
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
		<section
			id='cta'
			ref={sectionRef}
			className='relative isolate flex min-h-svh w-full overflow-hidden bg-[#02000f] text-white'>
			<picture className='pointer-events-none absolute inset-0 select-none'>
				<source
					media='(max-width: 1023px)'
					srcSet='/images/cta/cta-earcup-mobile.webp'
					type='image/webp'
				/>
				<img
					src='/images/cta/cta-earcup.webp'
					alt='Halo headphones resting on a rain-damp stone ledge beside a station window at blue hour, city lights blurred behind'
					width={2400}
					height={1340}
					loading='lazy'
					decoding='async'
					draggable={false}
					className='h-full w-full object-cover object-[62%_center] lg:object-center'
				/>
			</picture>
			<div
				aria-hidden='true'
				className='pointer-events-none absolute inset-0 bg-linear-to-t from-[#02000f] via-[#02000f]/65 to-[#02000f]/15 lg:hidden'
			/>
			<div
				aria-hidden='true'
				className='pointer-events-none absolute inset-0 hidden bg-linear-to-r from-[#02000f]/95 via-[#02000f]/65 to-transparent lg:block'
			/>
			<div
				aria-hidden='true'
				className='pointer-events-none absolute inset-x-0 bottom-0 h-32 bg-linear-to-t from-[#02000f] via-[#02000f]/70 to-transparent'
			/>

			<div className='relative z-2 mx-auto flex w-full max-w-300 flex-col justify-end px-5 pt-36 pb-16 sm:px-8 sm:pb-20 lg:justify-center lg:px-10 lg:py-28'>
				<div className='max-w-150'>
					<p
						data-cta-reveal
						className='m-0 flex flex-wrap items-center gap-3 font-dm-sans text-[11px] font-medium tracking-[0.26em] text-white/60 uppercase'>
						<span className='flex items-center gap-3'>
							<span>Halo</span>
							<span
								aria-hidden='true'
								className='block h-px w-7 bg-white/30'
							/>
						</span>
						<span className='rounded-full border border-white/15 bg-white/6 px-3 py-1.5 tracking-[0.18em] text-white/85'>
							Starting at $199
						</span>
					</p>

					<h2 className='mt-5 mb-0 font-plus-jakarta-sans text-[clamp(2.6rem,6.4vw,5.6rem)] leading-[0.93] font-extrabold tracking-[-0.045em]'>
						<span data-cta-reveal className='block text-white'>
							Redefine how
						</span>{" "}
						<span
							data-cta-reveal
							className='block text-transparent [-webkit-text-stroke:1px_#00bfff] drop-shadow-[0_0_22px_rgba(0,191,255,0.25)]'>
							you listen.
						</span>
					</h2>

					<p
						data-cta-reveal
						className='mt-6 mb-0 max-w-110 font-manrope text-base leading-[1.65] text-white/66'>
						The 9:12, the open-plan office, the long flight — your world
						starts where the noise ends.
					</p>

					<div
						data-cta-reveal
						className='mt-9 flex flex-wrap items-center gap-3'>
						<button
							type='button'
							onClick={() =>
								showToast(
									"Halo isn’t available to purchase yet — we’ll let you know when it is."
								)
							}
							className='group inline-flex cursor-pointer items-center gap-2.5 rounded-full bg-white px-6 py-3.5 font-plus-jakarta-sans text-sm font-bold text-[#02000f] shadow-[0_12px_40px_rgb(127_230_255/0.16)] transition-[background-color,transform] duration-300 ease-out hover:bg-[#dff8ff] active:scale-[0.97]'>
							<span>Shop now</span>
							<MdArrowOutward
								aria-hidden='true'
								className='text-base transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5'
							/>
						</button>
						<a
							href='#products'
							onClick={clearLocationHash}
							className='group inline-flex items-center gap-2.5 rounded-full border border-white/22 bg-white/6 px-6 py-3.5 font-plus-jakarta-sans text-sm font-semibold text-white transition-[border-color,background-color,transform] duration-300 hover:border-white/45 hover:bg-white/10 active:scale-[0.97]'>
							<span>Explore colorways</span>
							<MdArrowForward
								aria-hidden='true'
								className='text-base transition-transform duration-300 group-hover:translate-x-0.5'
							/>
						</a>
					</div>
				</div>
			</div>
		</section>
	);
};

export default CTA;
