"use client";

/* eslint-disable @next/next/no-img-element */

import React, { useCallback, useEffect, useRef, useState } from "react";
import { Element } from "react-scroll";
import { gsap, ScrollTrigger } from "@/lib/gsap";
import { testimonials, type Testimonial } from "@/lib/testimonials";

const preloadPortrait = (src: string) =>
	new Promise<void>((resolve) => {
		const img = new window.Image();
		img.decoding = "async";
		img.src = src;
		const done = () => {
			if (typeof img.decode === "function") {
				img.decode().then(
					() => resolve(),
					() => resolve()
				);
			} else {
				resolve();
			}
		};
		img.onload = done;
		img.onerror = () => resolve();
	});

function QuoteText({
	quote,
	highlight,
}: {
	quote: string;
	highlight: string;
}) {
	const at = quote.indexOf(highlight);
	if (at < 0) return <>{quote}</>;
	return (
		<>
			{quote.slice(0, at)}
			<span className='text-[#a9e8ff] [text-shadow:0_0_26px_rgb(127_230_255/0.18)]'>
				{highlight}
			</span>
			{quote.slice(at + highlight.length)}
		</>
	);
}

const Testimonials = () => {
	const sectionRef = useRef<HTMLElement>(null);
	const preloadCacheRef = useRef(new Map<string, Promise<void>>());
	const [activeId, setActiveId] = useState(testimonials[0].id);

	const activeIndex = Math.max(
		0,
		testimonials.findIndex((item) => item.id === activeId)
	);
	const active = testimonials[activeIndex];

	const loadPortrait = useCallback((src: string) => {
		let promise = preloadCacheRef.current.get(src);
		if (!promise) {
			promise = preloadPortrait(src);
			preloadCacheRef.current.set(src, promise);
		}
		return promise;
	}, []);

	// Warm the four portraits shortly before the section approaches.
	useEffect(() => {
		const section = sectionRef.current;
		if (!section) return;

		let started = false;
		const startPreload = () => {
			if (started) return;
			started = true;
			testimonials.forEach((item) => void loadPortrait(item.image));
		};

		const trigger = ScrollTrigger.create({
			trigger: section,
			start: "top 250%",
			onEnter: startPreload,
			onRefresh: (self) => {
				if (self.isActive) startPreload();
			},
		});
		if (trigger.isActive) startPreload();

		return () => trigger.kill();
	}, [loadPortrait]);

	// Soft chapter reveal for the header, index and stage.
	useEffect(() => {
		const section = sectionRef.current;
		if (!section) return;
		const mm = gsap.matchMedia();

		mm.add("(prefers-reduced-motion: no-preference)", () => {
			const targets = Array.from(
				section.querySelectorAll<HTMLElement>("[data-testimonial-reveal]")
			);
			if (!targets.length) return;

			const timeline = gsap.timeline({
				paused: true,
				defaults: { ease: "power3.out" },
			});
			timeline.fromTo(
				targets,
				{ opacity: 0, y: 22 },
				{ opacity: 1, y: 0, duration: 0.8, stagger: 0.08 }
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

	const handleTabKeyDown = (
		event: React.KeyboardEvent<HTMLButtonElement>,
		index: number
	) => {
		let next = index;
		switch (event.key) {
			case "ArrowDown":
			case "ArrowRight":
				next = (index + 1) % testimonials.length;
				break;
			case "ArrowUp":
			case "ArrowLeft":
				next = (index - 1 + testimonials.length) % testimonials.length;
				break;
			case "Home":
				next = 0;
				break;
			case "End":
				next = testimonials.length - 1;
				break;
			default:
				return;
		}
		event.preventDefault();
		const nextId = testimonials[next].id;
		setActiveId(nextId);
		window.requestAnimationFrame(() => {
			document.getElementById(`testimonial-tab-${nextId}`)?.focus();
		});
	};

	const selectVoice = (item: Testimonial) => {
		setActiveId(item.id);
	};

	return (
		<Element name='testimonials' id='testimonials'>
			<section
				ref={sectionRef}
				className='relative isolate w-full overflow-hidden bg-[#02000f] pt-22 pb-24 text-white lg:pt-28 lg:pb-30'>
				<div
					aria-hidden='true'
					className='pointer-events-none absolute top-[16%] -right-32 -z-1 size-128 rounded-full bg-[radial-gradient(circle,rgb(58_103_255/0.22)_0%,rgb(122_92_255/0.08)_42%,transparent_70%)] blur-[70px]'
				/>
				<div className='relative z-1 mx-auto w-full max-w-300 px-5 sm:px-8 lg:px-10'>
					<header className='mb-10 lg:mb-13'>
						<p
							data-testimonial-reveal
							className='m-0 font-dm-sans text-[11px] font-medium tracking-[0.28em] text-white/55 uppercase'>
							Testimonials
						</p>
						<h2 className='mt-3.5 mb-0 font-plus-jakarta-sans text-[clamp(2.5rem,5.2vw,4.25rem)] leading-[0.93] font-extrabold tracking-[-0.04em]'>
							<span
								data-testimonial-reveal
								className='block text-white'>
								In their
							</span>{" "}
							<span
								data-testimonial-reveal
								className='block text-transparent [-webkit-text-stroke:1px_#00bfff] drop-shadow-[0_0_18px_rgba(0,191,255,0.22)]'>
								words.
							</span>
						</h2>
						<p
							data-testimonial-reveal
							className='mt-4 mb-0 max-w-120 font-manrope text-base leading-[1.65] text-white/66'>
							Four people, four ways of listening.
						</p>
					</header>

					<div className='grid gap-9 lg:grid-cols-[14.5rem_minmax(0,1fr)] lg:items-start lg:gap-x-16 lg:gap-y-14 xl:grid-cols-[16rem_minmax(0,1fr)] xl:gap-x-20 xl:gap-y-16'>
						<div
							data-testimonial-reveal
							role='tablist'
							aria-label='Choose a voice'
							className='grid grid-cols-2 gap-x-5 border-t border-white/12 lg:grid-cols-1 lg:gap-x-0'>
							{testimonials.map((item, index) => {
								const isActive = item.id === active.id;
								return (
									<button
										key={item.id}
										id={`testimonial-tab-${item.id}`}
										type='button'
										role='tab'
										aria-selected={isActive}
										aria-controls='testimonial-panel'
										tabIndex={isActive ? 0 : -1}
										onClick={() => selectVoice(item)}
										onKeyDown={(event) => handleTabKeyDown(event, index)}
										className='group relative flex w-full cursor-pointer items-center gap-3 border-0 border-b border-white/12 bg-transparent px-0 py-3.5 text-left text-inherit [-webkit-tap-highlight-color:transparent] focus-visible:rounded-[0.35rem] focus-visible:outline-offset-4 focus-visible:[outline:1px_solid_rgb(127_230_255/0.7)] lg:items-start lg:py-[1.05rem]'>
										<span
											className={`min-w-6 flex-none font-dm-sans text-[10px] font-medium tracking-[0.2em] transition-colors duration-350 lg:pt-[0.2rem] ${
												isActive ? "text-[#7fd4ff]" : "text-white/32"
											}`}>
											{item.index}
										</span>
										<span className='flex min-w-0 flex-col gap-[0.2rem]'>
											<span
												className={`font-plus-jakarta-sans text-[0.95rem] font-semibold tracking-[-0.01em] transition-colors duration-350 group-hover:text-white ${
													isActive ? "text-white" : "text-white/58"
												}`}>
												{item.name}
											</span>
											<span
												className={`hidden font-manrope text-[0.72rem] leading-[1.4] transition-colors duration-350 lg:block ${
													isActive ? "text-white/55" : "text-white/36"
												}`}>
												{item.role} · {item.city}
											</span>
										</span>
										<span
											aria-hidden='true'
											className={`ml-auto h-px flex-none transition-[width,background-color,box-shadow] duration-350 ease-[cubic-bezier(0.22,1,0.36,1)] lg:mt-[0.55rem] ${
												isActive
													? "w-[1.35rem] bg-[#7fd4ff] shadow-[0_0_10px_rgb(127_230_255/0.55)]"
													: "w-[0.55rem] bg-white/22 group-hover:bg-white/50"
											}`}
										/>
									</button>
								);
							})}
						</div>

						<div
							id='testimonial-panel'
							role='tabpanel'
							aria-labelledby={`testimonial-tab-${active.id}`}
							data-testimonial-reveal
							className='grid min-w-0 items-center gap-9 lg:grid-cols-[minmax(0,1.15fr)_minmax(14rem,0.85fr)] lg:gap-[clamp(2rem,4vw,4rem)]'>
							<div
								key={active.id}
								className='min-w-0 animate-[testimonial-quote-in_0.55s_cubic-bezier(0.22,1,0.36,1)_both]'>
								<div className='mb-[1.4rem] flex items-center justify-between gap-4'>
									<p className="m-0 flex items-center gap-3 font-dm-sans text-[10px] font-medium tracking-[0.24em] text-[#7fd4ff] uppercase before:h-px before:w-7 before:bg-current before:opacity-65 before:content-['']">
										{active.tag}
									</p>
									<span
										aria-hidden='true'
										className='font-dm-sans text-[10px] font-medium tracking-[0.2em] whitespace-nowrap text-white/35 uppercase'>
										{active.index} / 0{testimonials.length}
									</span>
								</div>
								<figure className='m-0'>
									<blockquote className='m-0 font-plus-jakarta-sans text-[clamp(1.7rem,7.7vw,2.45rem)] leading-[1.08] font-bold tracking-[-0.04em] text-white text-balance lg:text-[clamp(1.85rem,3.05vw,3rem)]'>
										<p className='m-0'>
											“
											<QuoteText
												quote={active.quote}
												highlight={active.highlight}
											/>
											”
										</p>
									</blockquote>
									<figcaption className='mt-6 flex max-w-104 flex-wrap items-baseline gap-x-3 gap-y-[0.35rem] border-t border-white/12 pt-[1.05rem]'>
										<span className='font-plus-jakarta-sans text-[0.93rem] font-semibold tracking-[-0.01em] text-white'>
											{active.name}
										</span>
										<span className='font-manrope text-[0.8rem] text-white/48'>
											{active.role} · {active.city}
										</span>
									</figcaption>
								</figure>
							</div>

							<div className="relative ml-auto w-full max-w-66 before:pointer-events-none before:absolute before:inset-[0.85rem_-0.85rem_-0.85rem_0.85rem] before:rounded-[1.65rem] before:border before:border-[rgb(160_190_255/0.14)] before:content-[''] lg:max-w-82">
								<div className='relative aspect-4/5 w-full overflow-hidden rounded-3xl border border-white/14 bg-[#04051d] shadow-[0_30px_80px_rgb(0_0_0/0.55)]'>
									{testimonials.map((item) => {
										const isActive = item.id === active.id;
										return (
											<img
												key={item.id}
												src={item.image}
												alt={isActive ? item.imageAlt : ""}
												aria-hidden={!isActive}
												width={1200}
												height={1500}
												loading='lazy'
												decoding='async'
												draggable={false}
												className={`absolute inset-0 h-full w-full object-cover object-center select-none pointer-events-none transition-[opacity,transform] duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] will-change-[opacity,transform] ${
													isActive
														? "z-1 scale-100 opacity-100"
														: "scale-[1.025] opacity-0"
												}`}
											/>
										);
									})}
									<div
										aria-hidden='true'
										className='pointer-events-none absolute inset-0 z-2 bg-[linear-gradient(to_top,rgb(2_3_14/0.52)_0%,rgb(2_3_14/0)_36%)]'
									/>
									<span
										aria-hidden='true'
										className='absolute bottom-4 left-4 z-3 inline-flex min-w-[2.1rem] items-center justify-center rounded-full border border-white/22 bg-[rgb(2_3_20/0.42)] px-[0.55rem] py-[0.4rem] font-dm-sans text-[10px] font-medium tracking-[0.16em] text-white/85 backdrop-blur-[10px]'>
										{active.index}
									</span>
								</div>
							</div>
						</div>
					</div>
				</div>
			</section>
		</Element>
	);
};

export default Testimonials;
