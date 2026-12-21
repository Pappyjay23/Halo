"use client";

import Image from "next/image";
import dynamic from "next/dynamic";
import { Element } from "react-scroll";
import {
	useEffect,
	useRef,
	useState,
	useSyncExternalStore,
	type CSSProperties,
} from "react";
import { gsap, ScrollSmoother, ScrollTrigger } from "@/lib/gsap";
import { explodedView, specs, type SpecFocus } from "@/lib/specs";

/** Pan/zoom the exploded plate toward a chapter's part, clamped so the image
 * always covers the square card (no blank edges). */
function plateTransform(focus: SpecFocus) {
	const scale = Math.max(1, focus.scale);
	const limit = (scale - 1) / 2;
	const tx = Math.min(limit, Math.max(-limit, (0.5 - focus.x) * scale));
	const ty = Math.min(limit, Math.max(-limit, (0.5 - focus.y) * scale));
	return {
		scale,
		transform: `translate3d(${(tx * 100).toFixed(3)}%, ${(ty * 100).toFixed(3)}%, 0) scale(${scale.toFixed(4)})`,
	};
}

const SpecCaptureScene = dynamic(
	() => import("@/components/models/SpecCaptureScene"),
	{
		ssr: false,
		loading: () => null,
	}
);

const captureSubscribe = () => () => {};
const captureEnabled = () =>
	typeof window !== "undefined" &&
	Boolean(
		(window as Window & { __HALO_SPEC_CAPTURE__?: boolean })
			.__HALO_SPEC_CAPTURE__
	);

const Specs = () => {
	const [activeId, setActiveId] = useState(specs[0].id);
	const [openId, setOpenId] = useState<string | null>(specs[0].id);
	const sectionRef = useRef<HTMLElement>(null);
	const openItem = specs.find((item) => item.id === activeId) ?? specs[0];
	const plateView = plateTransform(openItem.focus);
	const captureMode = useSyncExternalStore(
		captureSubscribe,
		captureEnabled,
		() => false
	);

	const openPanel = (id: string) => {
		if (id === openId) {
			setOpenId(null);
			return;
		}
		setOpenId(id);
		setActiveId(id);
	};

	// Chapter wave: plays staggered when Specifications enters, reverses as it
	// leaves, and replays on return. Content is server-rendered visible and
	// only hidden once JS + motion preferences allow it.
	useEffect(() => {
		const section = sectionRef.current;
		if (!section) return;
		if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

		const eyebrow = section.querySelector<HTMLElement>("[data-spec-eyebrow]");
		const lines = Array.from(
			section.querySelectorAll<HTMLElement>("[data-spec-line]")
		);
		const intro = section.querySelector<HTMLElement>("[data-spec-intro]");
		const stage = section.querySelector<HTMLElement>("[data-spec-stage]");
		const glow = section.querySelector<HTMLElement>("[data-spec-glow]");
		const accordion = section.querySelector<HTMLElement>(
			"[data-spec-accordion]"
		);
		const rows = Array.from(
			section.querySelectorAll<HTMLElement>("[data-spec-row]")
		);

		// Start every target explicitly: GSAP's staggered `fromTo` tweens in a
		// paused timeline only pre-render their first target, which would pop the
		// remaining lines/rows when their tweens begin.
		if (glow) gsap.set(glow, { opacity: 0, scale: 0.82 });
		if (eyebrow) gsap.set(eyebrow, { opacity: 0, y: 16 });
		if (lines.length) gsap.set(lines, { yPercent: 120 });
		if (intro) gsap.set(intro, { opacity: 0, y: 18 });
		if (stage) {
			gsap.set(stage, {
				opacity: 0,
				y: 24,
				scale: 0.94,
				filter: "blur(10px)",
			});
		}
		if (accordion) gsap.set(accordion, { opacity: 0 });
		if (rows.length) gsap.set(rows, { opacity: 0, y: 20 });

		const timeline = gsap.timeline({
			paused: true,
			defaults: { ease: "power4.out" },
			onComplete: () => {
				delete section.dataset.specMask;
			},
		});

		if (glow) {
			timeline.to(
				glow,
				{ opacity: 1, scale: 1, duration: 1.15, ease: "power2.out" },
				0
			);
		}
		if (eyebrow) {
			timeline.to(eyebrow, { opacity: 1, y: 0, duration: 0.55 }, 0);
		}
		if (lines.length) {
			timeline.to(lines, { yPercent: 0, duration: 0.9, stagger: 0.1 }, 0.08);
		}
		if (intro) {
			timeline.to(intro, { opacity: 1, y: 0, duration: 0.65 }, 0.26);
		}
		if (stage) {
			timeline.to(
				stage,
				{ opacity: 1, y: 0, scale: 1, filter: "blur(0px)", duration: 0.95 },
				0.14
			);
		}
		if (accordion) {
			timeline.to(
				accordion,
				{ opacity: 1, duration: 0.35, ease: "power2.out" },
				0.28
			);
		}
		if (rows.length) {
			timeline.to(
				rows,
				{ opacity: 1, y: 0, duration: 0.55, stagger: 0.055 },
				0.32
			);
		}

		// Keep the heading lines clipped while they travel (forward or reverse);
		// the clip is released on completion so the outline glow stays soft.
		const setMask = () => {
			section.dataset.specMask = "on";
		};

		const trigger = ScrollTrigger.create({
			trigger: section,
			start: "top 68%",
			end: "bottom top",
			animation: timeline,
			toggleActions: "play reverse play reverse",
			invalidateOnRefresh: true,
			onEnter: setMask,
			onEnterBack: setMask,
			onLeave: setMask,
			onLeaveBack: setMask,
		});

		// Deep links / restored scroll positions start inside the active range:
		// play the wave immediately instead of leaving content hidden.
		if (trigger.isActive) {
			setMask();
			timeline.play(0);
		}

		return () => {
			trigger.kill();
			timeline.kill();
			const targets = [
				eyebrow,
				...lines,
				intro,
				stage,
				glow,
				accordion,
				...rows,
			].filter((element): element is HTMLElement => Boolean(element));
			gsap.set(targets, { clearProps: "opacity,transform,filter" });
			delete section.dataset.specMask;
		};
	}, []);

	// Expanding/collapsing an accordion item changes the section height; keep
	// the exit trigger aligned once the row transition settles.
	const lastOpenId = useRef<string | null>(openId);
	useEffect(() => {
		if (lastOpenId.current === openId) return;
		lastOpenId.current = openId;
		const reduced = window.matchMedia(
			"(prefers-reduced-motion: reduce)"
		).matches;
		const delay = reduced ? 30 : 560;
		const timer = window.setTimeout(() => {
			ScrollTrigger.refresh();
			if (!openId) return;
			// On phones the collapsed chapter above can push the tapped row up
			// behind the navbar; bring it back into view once the height settles.
			if (!window.matchMedia("(max-width: 1023px)").matches) return;
			const trigger = document.getElementById(`spec-trigger-${openId}`);
			if (!trigger) return;
			const rect = trigger.getBoundingClientRect();
			const topLimit = 84;
			if (rect.top < topLimit || rect.top > window.innerHeight * 0.55) {
				const smoother = ScrollSmoother.get();
				if (smoother && !reduced) {
					smoother.scrollTo(trigger, true, `top ${topLimit}px`);
				} else {
					trigger.scrollIntoView({
						behavior: reduced ? "auto" : "smooth",
						block: "start",
					});
				}
			}
		}, delay);
		return () => window.clearTimeout(timer);
	}, [openId]);

	return (
		<>
			{captureMode && <SpecCaptureScene specId={openId ?? activeId} />}
			<Element name='specs' id='specs'>
				<section
					ref={sectionRef}
					className='group relative w-full overflow-hidden bg-[linear-gradient(to_bottom,#09002D_0%,#06001E_50%,#02000F_100%)] py-20 lg:py-28 xl:py-32'>
					{/* Ambient glow, carrying the hero's blue-violet light into the chapter */}
					<div
						aria-hidden='true'
						data-spec-glow
						className='pointer-events-none absolute -left-40 top-1/4 h-130 w-130 rounded-full bg-[radial-gradient(circle,rgba(62,102,255,0.18),transparent_68%)] blur-3xl'
					/>

					<div className='relative z-10 mx-auto w-full max-w-300 px-5 sm:px-8 lg:px-10'>
						<div className='grid gap-10 lg:grid-cols-[minmax(0,0.92fr)_minmax(0,1.08fr)] lg:gap-x-14 lg:gap-y-8 xl:gap-x-20'>
							{/* Header */}
							<div className='lg:col-start-2 lg:row-start-1'>
								<p
									data-spec-eyebrow
									className='font-dm-sans text-[11px] font-medium uppercase tracking-[0.28em] text-white/55'>
									Specifications
								</p>
								<h2 className='mt-4 font-plus-jakarta-sans text-4xl font-extrabold leading-[1.02] tracking-tight md:text-5xl xl:text-[3.4rem]'>
									<span className='block overflow-visible pb-1 -mb-1 group-data-[spec-mask=on]:overflow-hidden'>
										<span data-spec-line className='block text-white'>
											Built around
										</span>
									</span>
									<span className='block overflow-visible pb-1 -mb-1 group-data-[spec-mask=on]:overflow-hidden'>
										<span
											data-spec-line
											className='block text-transparent [-webkit-text-stroke:1px_#00BFFF] drop-shadow-[0_0_18px_rgba(0,191,255,0.22)]'>
											silence.
										</span>
									</span>
								</h2>
								<p
									data-spec-intro
									className='mt-5 max-w-120 font-manrope text-base leading-relaxed text-white/70 md:text-lg'>
									The parts you see, and the ones you don&apos;t.
								</p>
							</div>

							{/* Exploded stage: one plate, chapter focus + numbered hotspots */}
							<div className='lg:sticky lg:top-28 lg:col-start-1 lg:row-span-2 lg:row-start-1 lg:self-start'>
								<div
									data-spec-stage
									className='relative mx-auto w-full max-w-105 lg:max-w-135'>
									<div className='relative overflow-hidden rounded-4xl border border-white/10 bg-[#04051d] shadow-[0_30px_80px_rgba(2,2,16,0.55)]'>
										<div
											data-spec-frame
											className='relative aspect-square w-full overflow-hidden'>
											{/* The exploded plate pans/zooms to the active chapter */}
											<div
												data-spec-plate
												className='absolute inset-0 origin-center transition-transform duration-[950ms] ease-[cubic-bezier(0.16,1,0.3,1)] will-change-transform'
												style={
													{
														transform: plateView.transform,
														"--marker-scale": (1 / plateView.scale).toFixed(4),
													} as CSSProperties
												}>
												<Image
													src={explodedView.src}
													alt={explodedView.alt}
													fill
													sizes='(max-width: 1023px) 420px, 540px'
													unoptimized
													draggable={false}
													className='block h-full w-full object-cover select-none pointer-events-none'
												/>
												{openItem.hotspots.map((spot, index) => (
													<span
														key={`${openItem.id}-${index}`}
														data-spec-marker={openItem.id}
														aria-hidden='true'
														className="pointer-events-none absolute grid size-[2.15rem] origin-center place-items-center transform-[translate(-50%,-50%)_scale(var(--marker-scale,1))] before:absolute before:inset-[-0.3rem] before:animate-[spec-marker-ping_2.7s_cubic-bezier(0,0,0.2,1)_0.35s_infinite] before:rounded-full before:border before:border-[rgb(127_230_255/0.42)] before:content-['']"
														style={
															{
																left: `${(spot.x * 100).toFixed(2)}%`,
																top: `${(spot.y * 100).toFixed(2)}%`,
															} as CSSProperties
														}>
														<i className='absolute inset-0 animate-[spec-marker-in_0.55s_cubic-bezier(0.16,1,0.3,1)_both] rounded-full border border-[rgb(127_230_255/0.68)] bg-[rgb(4_8_30/0.76)] shadow-[0_0_0_1px_rgb(0_0_0/0.28),0_8px_22px_rgb(0_0_0/0.5),0_0_24px_rgb(84_200_255/0.28)] backdrop-blur-[6px]' />
														<b className='relative z-1 font-dm-sans text-[0.58rem] leading-none font-semibold tracking-[0.08em] text-[#b4efff]'>
															{openItem.index}
														</b>
													</span>
												))}
											</div>

											{/* Edge tint, HUD grid and corner marks stay put while the plate moves */}
											<div
												aria-hidden='true'
												className='pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_90%_86%_at_50%_48%,rgb(32_22_132/0.08)_0%,transparent_56%,rgb(3_3_22/0.5)_100%),linear-gradient(to_bottom,rgb(4_3_26/0.22)_0%,transparent_16%,transparent_82%,rgb(4_3_22/0.5)_100%)]'
											/>
											<div
												aria-hidden='true'
												className='pointer-events-none absolute inset-0 opacity-30 bg-[linear-gradient(to_right,rgb(160_190_255/0.08)_1px,transparent_1px),linear-gradient(to_bottom,rgb(160_190_255/0.08)_1px,transparent_1px)] bg-size-[48px_48px] mask-[radial-gradient(ellipse_75%_75%_at_50%_50%,black_10%,transparent_76%)]'
											/>
											<span className='pointer-events-none absolute left-4 top-4 h-4 w-4 border-l border-t border-white/25' />
											<span className='pointer-events-none absolute right-4 top-4 h-4 w-4 border-r border-t border-white/25' />
											<span className='pointer-events-none absolute bottom-4 left-4 h-4 w-4 border-b border-l border-white/25' />
											<span className='pointer-events-none absolute bottom-4 right-4 h-4 w-4 border-b border-r border-white/25' />
										</div>

										<div className='relative flex items-center justify-between gap-4 border-t border-white/10 px-5 py-4'>
											<div className='flex min-w-0 items-center gap-4'>
												<div className='relative h-11 w-11 shrink-0 overflow-hidden rounded-xl border border-white/10 bg-[#03051a]'>
													{specs.map((item) => {
														const active = item.id === openItem.id;
														return (
															<Image
																key={item.id}
																src={item.view}
																alt=''
																aria-hidden='true'
																fill
																sizes='44px'
																unoptimized
																className={`object-contain p-1 transition-[opacity,transform] duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] ${
																	active
																		? "scale-100 opacity-100"
																		: "scale-90 opacity-0"
																}`}
															/>
														);
													})}
												</div>
												<p
													aria-live='polite'
													className='font-dm-sans text-sm text-white/65'>
													<span
														key={openItem.id}
														className='inline-block animate-[spec-caption-in_0.45s_cubic-bezier(0.16,1,0.3,1)_both]'>
														{openItem.caption}
													</span>
												</p>
											</div>
											<span
												key={`index-${openItem.id}`}
												className='shrink-0 animate-[spec-caption-in_0.45s_cubic-bezier(0.16,1,0.3,1)_both] font-dm-sans text-[11px] uppercase tracking-[0.2em] text-white/35'>
												{openItem.index} / 0{specs.length}
											</span>
										</div>
									</div>
								</div>
							</div>

							{/* Accordion */}
							<div
								data-spec-accordion
								className='border-t border-white/12 lg:col-start-2 lg:row-start-2'>
								{specs.map((item) => {
									const isOpen = item.id === openId;
									return (
										<div
											key={item.id}
											data-spec-row
											className='border-b border-white/12'>
											<h3>
												<button
													type='button'
													id={`spec-trigger-${item.id}`}
													aria-expanded={isOpen}
													aria-controls={`spec-panel-${item.id}`}
													onClick={() => openPanel(item.id)}
													className='group flex w-full scroll-mt-24 cursor-pointer items-center gap-4 py-4 text-left md:py-5'>
													<span
														className={`w-7 shrink-0 font-dm-sans text-xs tracking-[0.16em] transition-colors duration-300 ${
															isOpen
																? "text-[#7fd4ff]"
																: "text-white/35 group-hover:text-white/60"
														}`}>
														{item.index}
													</span>
													<span
														className={`flex-1 font-plus-jakarta-sans text-base font-semibold transition-colors duration-300 md:text-lg ${
															isOpen
																? "text-white"
																: "text-white/75 group-hover:text-white"
														}`}>
														{item.title}
													</span>
													<svg
														viewBox='0 0 24 24'
														fill='none'
														stroke='currentColor'
														strokeWidth='1.6'
														strokeLinecap='round'
														strokeLinejoin='round'
														aria-hidden='true'
														className={`h-4 w-4 shrink-0 transition-[transform,color] duration-500 ease-out ${
															isOpen
																? "rotate-180 text-[#7fd4ff]"
																: "text-white/45 group-hover:text-white/80"
														}`}>
														<path d='M6 9l6 6 6-6' />
													</svg>
												</button>
											</h3>
											<div
												id={`spec-panel-${item.id}`}
												role='region'
												aria-labelledby={`spec-trigger-${item.id}`}
												aria-hidden={!isOpen}
												inert={!isOpen}
												className={`grid transition-[grid-template-rows,opacity] duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] ${
													isOpen
														? "grid-rows-[1fr] opacity-100"
														: "grid-rows-[0fr] opacity-0"
												}`}>
												<div className='overflow-hidden'>
													<div className='pb-5 pl-11 pr-2'>
														<ul className='grid gap-x-6 gap-y-2 sm:grid-cols-2'>
															{item.features.map((feature, featureIndex) => (
																<li
																	key={feature}
																	style={
																		{
																			transitionDelay: isOpen
																				? `${120 + featureIndex * 45}ms`
																				: "0ms",
																		} as CSSProperties
																	}
																	className={`flex items-start gap-2.5 font-manrope text-sm leading-relaxed text-white/70 transition-[opacity,transform] duration-500 ease-out ${
																		isOpen
																			? "translate-y-0 opacity-100"
																			: "translate-y-1 opacity-0"
																	}`}>
																	<span
																		aria-hidden='true'
																		className='mt-2 h-1 w-1 shrink-0 rounded-full bg-[#7fd4ff]'
																	/>
																	{feature}
																</li>
															))}
														</ul>
													</div>
												</div>
											</div>
										</div>
									);
								})}
							</div>
						</div>
					</div>
				</section>
			</Element>
		</>
	);
};

export default Specs;
