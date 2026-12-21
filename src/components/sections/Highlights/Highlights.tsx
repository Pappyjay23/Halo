"use client";

import Image from "next/image";
import { Element } from "react-scroll";
import { useEffect, useRef, type CSSProperties } from "react";
import { gsap, ScrollTrigger } from "@/lib/gsap";
import { noiseFragments, storyBeats, type StoryBeat } from "@/lib/story";
import { StoryEffects } from "./StoryEffects";

const STORY_KICKER =
	"m-0 flex items-center gap-[0.9rem] font-dm-sans text-[11px] font-medium tracking-[0.26em] text-white/55 uppercase";
const STORY_KICKER_ACCENT =
	"text-white/82 before:mr-[0.9rem] before:inline-block before:h-px before:w-6 before:bg-white/30 before:align-middle before:content-['']";
const STORY_TIME =
	"m-0 flex items-center gap-[0.8rem] font-dm-sans text-xs font-medium tracking-[0.24em] text-(--beat-accent,#7fe6ff) uppercase";
const STORY_TIME_LINE = "block h-px w-10 bg-current opacity-60";
const STORY_CAPTION_DESKTOP =
	"mt-4 font-plus-jakarta-sans text-[clamp(2.15rem,3.45vw,3.6rem)] leading-[1.02] font-extrabold tracking-[-0.035em] text-balance text-white [text-shadow:0_6px_34px_rgb(0_0_0/0.45)]";
const STORY_CAPTION_MOBILE =
	"mt-4 font-plus-jakarta-sans text-[clamp(1.9rem,8.1vw,2.75rem)] leading-[1.02] font-extrabold tracking-[-0.035em] text-balance text-white [text-shadow:0_6px_34px_rgb(0_0_0/0.45)]";
const STORY_CLOSING_DESKTOP =
	"mt-4 font-plus-jakarta-sans text-[clamp(2.7rem,5.1vw,5.3rem)] leading-[1.02] font-extrabold tracking-[-0.035em] text-balance text-white [text-shadow:0_8px_40px_rgb(0_0_0/0.5)]";
const STORY_CLOSING_MOBILE =
	"mt-4 font-plus-jakarta-sans text-[clamp(2.15rem,9.4vw,3.35rem)] leading-[1.02] font-extrabold tracking-[-0.035em] text-balance text-white [text-shadow:0_8px_40px_rgb(0_0_0/0.5)]";
const STORY_OUTLINE =
	"font-plus-jakarta-sans leading-[1.02] font-extrabold tracking-[-0.035em] text-balance text-transparent [-webkit-text-stroke:1px_#00bfff] drop-shadow-[0_0_22px_rgba(0,191,255,0.25)]";
const STORY_OUTLINE_DESKTOP = `mt-[0.15em] text-[clamp(2.7rem,5.1vw,5.3rem)] ${STORY_OUTLINE}`;
const STORY_OUTLINE_MOBILE = `mt-[0.15em] text-[clamp(2.15rem,9.4vw,3.35rem)] ${STORY_OUTLINE}`;
const STORY_PROGRESS_TRACK =
	"absolute right-0 bottom-0 left-0 z-7 h-0.5 bg-white/8";
const STORY_PROGRESS_BAR =
	"block h-full w-full origin-left bg-[linear-gradient(90deg,#7fe6ff_0%,#6aa9ff_52%,#84ffe8_100%)] shadow-[0_0_14px_rgb(127_230_255/0.55)]";
const STORY_MOBILE_HEAD =
	"mx-auto max-w-xl px-5 pt-22 pb-10 lg:pt-26";
const STORY_MOBILE_TITLE =
	"mt-[0.9rem] mb-0 font-plus-jakarta-sans text-[clamp(2.5rem,11vw,4rem)] leading-[0.98] font-extrabold tracking-[-0.035em]";
const STORY_MPIN_SHADE =
	"pointer-events-none absolute inset-0 z-1 bg-[radial-gradient(ellipse_120%_72%_at_50%_38%,rgb(2_0_15/0)_0%,rgb(2_0_15/0.2)_60%,rgb(2_0_15/0.84)_100%),linear-gradient(to_bottom,rgb(2_0_15/0.54)_0%,rgb(2_0_15/0.04)_20%,rgb(2_0_15/0.2)_66%,rgb(2_0_15/0.95)_100%)]";
const STORY_PANEL_SHADE =
	"pointer-events-none absolute inset-0 z-1 bg-[radial-gradient(ellipse_120%_72%_at_50%_38%,rgb(2_0_15/0)_0%,rgb(2_0_15/0.2)_60%,rgb(2_0_15/0.84)_100%),linear-gradient(to_bottom,rgb(2_0_15/0.54)_0%,rgb(2_0_15/0.04)_20%,rgb(2_0_15/0.2)_66%,rgb(2_0_15/0.95)_100%)]";
const STORY_MPIN_FRAME =
	"absolute inset-0 origin-center overflow-hidden rounded-2xl border border-white/14 bg-[#05081a] opacity-0 shadow-[0_28px_70px_rgb(0_0_0/0.55),0_0_0_1px_rgb(0_0_0/0.35)] will-change-[transform,opacity] first:opacity-100";
const STORY_PANEL_FRAME =
	"relative aspect-video w-full overflow-hidden rounded-2xl border border-white/14 bg-[#05081a] shadow-[0_28px_70px_rgb(0_0_0/0.55),0_0_0_1px_rgb(0_0_0/0.35)]";
const STORY_IMG =
	"block h-full w-full object-cover select-none pointer-events-none";
const STORY_PANEL_NOISE =
	"pointer-events-none absolute inset-0 z-2 overflow-hidden font-dm-sans text-[0.78rem] font-medium tracking-[-0.01em] text-[rgb(232_244_240/0.72)] [text-shadow:0_1px_14px_rgb(0_0_0/0.65)]";

const STORY_PANEL_NOISE_SPANS = [
	"top-[10%] left-[7%] -rotate-4 text-[0.92rem]",
	"top-[16%] right-[6%] rotate-3 text-[rgb(176_224_207/0.78)]",
	"top-[48%] left-[8%] -rotate-2 text-[0.82rem] text-[rgb(146_228_255/0.78)]",
	"right-[8%] bottom-[10%] rotate-4 text-[0.8rem]",
];

function StoryWave({
	beatId,
	idPrefix,
}: {
	beatId: string;
	idPrefix: string;
}) {
	const gradientId = `${idPrefix}-wave-${beatId}`;
	return (
		<svg
			aria-hidden='true'
			className='pointer-events-none absolute top-[55%] left-[46%] z-2 h-[22%] w-[54%] overflow-visible'
			viewBox='0 0 100 32'
			preserveAspectRatio='none'>
			<defs>
				<linearGradient id={gradientId} x1='0' y1='0' x2='1' y2='0'>
					<stop offset='0' stopColor='#7fe6ff' stopOpacity='0' />
					<stop offset='0.22' stopColor='#8fe6ff' stopOpacity='0.5' />
					<stop offset='0.55' stopColor='#9fd4ff' stopOpacity='0.85' />
					<stop offset='1' stopColor='#84ffe8' stopOpacity='0' />
				</linearGradient>
			</defs>
			<path
				d='M0 16 C 7 16 10 11 17 16 S 27 21 34 16 S 44 11 51 16 S 61 21 68 16 S 78 12 85 16 S 94 20 100 16'
				fill='none'
				stroke={`url(#${gradientId})`}
				strokeWidth='1.1'
				vectorEffect='non-scaling-stroke'
			/>
			<path
				d='M0 18 C 10 18 14 15 24 18 S 38 22 48 18 S 62 14 72 18 S 86 22 100 18'
				fill='none'
				stroke={`url(#${gradientId})`}
				strokeWidth='0.8'
				opacity='0.5'
				vectorEffect='non-scaling-stroke'
			/>
		</svg>
	);
}

function BeatOverlays({
	beat,
	idPrefix,
}: {
	beat: StoryBeat;
	idPrefix: string;
}) {
	return (
		<>
			{beat.id === "seal" && (
				<div
					aria-hidden='true'
					style={{ transform: "translate(-50%, -50%)" }}
					className='pointer-events-none absolute top-[58.5%] left-[67.3%] z-2 aspect-square w-[25.4%] animate-[story-ring-breathe_5.5s_ease-in-out_infinite_alternate] rounded-full border border-[rgb(127_230_255/0.28)] shadow-[0_0_22px_rgb(84_200_255/0.12)]'>
					<i className='absolute inset-[12%] rounded-full border-[1.5px] border-[rgb(127_230_255/0.74)] border-b-[rgb(127_230_255/0.22)] border-l-transparent shadow-[0_0_18px_rgb(111_226_255/0.4)]' />
					<span className='absolute inset-[28%] rounded-full border border-[rgb(127_230_255/0.32)] border-r-transparent' />
				</div>
			)}

			{(beat.id === "ride" || beat.id === "arrive") && (
				<StoryWave beatId={beat.id} idPrefix={idPrefix} />
			)}

			{(beat.id === "noise" || beat.id === "reach") && (
				<div aria-hidden='true' className={STORY_PANEL_NOISE}>
					{noiseFragments
						.slice(0, beat.id === "noise" ? 4 : 2)
						.map((fragment, fragmentIndex) => (
							<span
								key={`${fragment.text}-${fragmentIndex}`}
								className={`absolute whitespace-nowrap ${STORY_PANEL_NOISE_SPANS[fragmentIndex]}`}>
								{fragment.text}
							</span>
						))}
				</div>
			)}
		</>
	);
}

const Highlights = () => {
	const sectionRef = useRef<HTMLElement>(null);
	const progressRef = useRef(0);
	const activeRef = useRef(false);

	// Desktop: pin the stage and scrub the whole story with the scroll position.
	useEffect(() => {
		const section = sectionRef.current;
		if (!section) return;
		const mm = gsap.matchMedia();

		mm.add(
			"(min-width: 1024px) and (prefers-reduced-motion: no-preference)",
			() => {
				const triggerEl = section.querySelector<HTMLElement>(
					"[data-story-desktop]"
				);
				const stage = section.querySelector<HTMLElement>("[data-story-stage]");
				if (!triggerEl || !stage) return;

				const frames = Array.from(
					section.querySelectorAll<HTMLElement>("[data-story-frame]")
				);
				const copies = Array.from(
					section.querySelectorAll<HTMLElement>("[data-story-copy]")
				);
				const progressBar = section.querySelector<HTMLElement>(
					"[data-story-progress]"
				);
				const progressTrack = section.querySelector<HTMLElement>(
					"[data-story-progress-track]"
				);
				const cue = section.querySelector<HTMLElement>("[data-story-cue]");

				frames.forEach((frame, index) => {
					gsap.set(frame, {
						opacity: index === 0 ? 1 : 0,
						scale: 1.045,
					});
				});
				copies.forEach((copy, index) => {
					gsap.set(copy, {
						autoAlpha: index === 0 ? 1 : 0,
						y: index === 0 ? 0 : 26,
					});
				});
				if (progressBar) {
					gsap.set(progressBar, { scaleX: 0, transformOrigin: "left center" });
				}
				if (progressTrack) gsap.set(progressTrack, { opacity: 1 });
				if (cue) gsap.set(cue, { autoAlpha: 1 });

				const timeline = gsap.timeline({
					defaults: { ease: "none" },
					scrollTrigger: {
						trigger: triggerEl,
						start: "top top",
						end: () => `+=${Math.round(stage.offsetHeight * 4.2)}`,
						scrub: true,
						pin: stage,
						pinSpacing: true,
						invalidateOnRefresh: true,
						onUpdate: (self) => {
							progressRef.current = self.progress;
							activeRef.current = self.isActive;
						},
						onToggle: (self) => {
							activeRef.current = self.isActive;
						},
						onRefresh: (self) => {
							progressRef.current = self.progress;
							activeRef.current = self.isActive;
						},
					},
				});

				// Five beats, one scroll-unit each (timeline total = 5).
				frames.forEach((frame, index) => {
					if (index > 0) {
						timeline.to(
							frame,
							{ opacity: 1, duration: 0.28, ease: "power1.inOut" },
							index - 0.14
						);
						if (frames[index - 1]) {
							// Retire the covered frame so only the visible one layers.
							timeline.to(
								frames[index - 1],
								{ opacity: 0, duration: 0.01, ease: "none" },
								index + 0.14
							);
						}
					}
					timeline.fromTo(
						frame,
						{ scale: 1.045 },
						{
							scale: 1.115,
							duration: 1.16,
							ease: "none",
							immediateRender: false,
						},
						Math.max(0, index - 0.16)
					);
				});

				copies.forEach((copy, index) => {
					if (index === 0) return;
					const boundary = index;
					if (copies[index - 1]) {
						timeline.to(
							copies[index - 1],
							{ autoAlpha: 0, y: -22, duration: 0.26, ease: "power1.in" },
							boundary - 0.3
						);
					}
					timeline.fromTo(
						copy,
						{ autoAlpha: 0, y: 26 },
						{
							autoAlpha: 1,
							y: 0,
							duration: 0.34,
							ease: "power3.out",
							immediateRender: false,
						},
						boundary - 0.04
					);
				});

				if (cue) {
					timeline.to(
						cue,
						{ autoAlpha: 0, duration: 0.3, ease: "power1.out" },
						4.1
					);
				}

				if (progressBar) {
					timeline.to(
						progressBar,
						{ scaleX: 1, duration: 5, ease: "none" },
						0
					);
				} else {
					timeline.to({}, { duration: 5 }, 0);
				}
				if (progressTrack) {
					timeline.to(
						progressTrack,
						{ opacity: 0, duration: 0.2, ease: "none" },
						4.8
					);
				}

				const trigger = timeline.scrollTrigger;
				if (trigger) {
					progressRef.current = trigger.progress;
					activeRef.current = trigger.isActive;
				}
			}
		);

		return () => mm.revert();
	}, []);

	// Phones + small tablets: pin a portrait film stage and scrub the same five
	// beats vertically, crossfading backdrop, frame, copy and overlays in place.
	// Touch devices use a CSS sticky track so native scrolling stays on the
	// compositor; pointer-fine viewports keep ScrollTrigger's pin.
	useEffect(() => {
		const section = sectionRef.current;
		if (!section) return;
		const stage = section.querySelector<HTMLElement>("[data-story-mpin-stage]");
		const track = section.querySelector<HTMLElement>("[data-story-mpin-track]");
		if (!stage || !track) return;

		const frames = Array.from(
			section.querySelectorAll<HTMLElement>("[data-story-mpin-frame]")
		);
		const backgrounds = Array.from(
			section.querySelectorAll<HTMLElement>("[data-story-mpin-bg]")
		);
		const copies = Array.from(
			section.querySelectorAll<HTMLElement>("[data-story-mpin-copy]")
		);
		const progressBar = section.querySelector<HTMLElement>(
			"[data-story-mpin-progress]"
		);
		const progressTrack = section.querySelector<HTMLElement>(
			"[data-story-mpin-progress-track]"
		);

		const buildTimeline = (sticky: boolean) => {
			frames.forEach((frame, index) => {
				gsap.set(frame, {
					opacity: index === 0 ? 1 : 0,
					scale: 1.03,
				});
			});
			backgrounds.forEach((background, index) => {
				gsap.set(background, { opacity: index === 0 ? 1 : 0 });
			});
			copies.forEach((copy, index) => {
				gsap.set(copy, {
					autoAlpha: index === 0 ? 1 : 0,
					y: index === 0 ? 0 : 22,
				});
			});
			if (progressBar) {
				gsap.set(progressBar, { scaleX: 0, transformOrigin: "left center" });
			}
			if (progressTrack) gsap.set(progressTrack, { opacity: 1 });

			let syncTrackHeight: (() => void) | null = null;
			if (sticky) {
				stage.style.position = "sticky";
				stage.style.top = "0px";
				const maxViewportHeight = () => {
					const probe = document.createElement("div");
					probe.style.cssText =
						"position:absolute;top:0;left:0;width:1px;height:100lvh;visibility:hidden;pointer-events:none;";
					document.body.appendChild(probe);
					const measured = probe.offsetHeight;
					probe.remove();
					return Math.max(measured || window.innerHeight, stage.offsetHeight);
				};
				syncTrackHeight = () => {
					const stageHeight = stage.offsetHeight;
					// Extra room for the collapsed browser toolbar keeps the full
					// 3.4x timeline on the sticky range when dvh grows.
					const toolbar = Math.max(0, maxViewportHeight() - stageHeight);
					track.style.height = `${Math.round(stageHeight * 4.4 + toolbar)}px`;
				};
				syncTrackHeight();
				ScrollTrigger.addEventListener("refreshInit", syncTrackHeight);
			}

			const timeline = gsap.timeline({
				defaults: { ease: "none" },
				scrollTrigger: {
					trigger: sticky ? track : stage,
					start: "top top",
					end: () => `+=${Math.round(stage.offsetHeight * 3.4)}`,
					scrub: true,
					...(sticky ? {} : { pin: stage, pinSpacing: true }),
					invalidateOnRefresh: true,
				},
			});

			// Five beats, one scroll-unit each (timeline total = 5).
			frames.forEach((frame, index) => {
				if (index > 0) {
					timeline.to(
						frame,
						{ opacity: 1, duration: 0.3, ease: "power1.inOut" },
						index - 0.16
					);
					if (backgrounds[index]) {
						timeline.to(
							backgrounds[index],
							{ opacity: 1, duration: 0.34, ease: "power1.inOut" },
							index - 0.16
						);
					}
					if (frames[index - 1]) {
						timeline.to(
							frames[index - 1],
							{ opacity: 0, duration: 0.01, ease: "none" },
							index + 0.14
						);
					}
					if (backgrounds[index - 1]) {
						timeline.to(
							backgrounds[index - 1],
							{ opacity: 0, duration: 0.01, ease: "none" },
							index + 0.18
						);
					}
				}
				timeline.fromTo(
					frame,
					{ scale: 1.03 },
					{
						scale: 1.07,
						duration: 1.16,
						ease: "none",
						immediateRender: false,
					},
					Math.max(0, index - 0.16)
				);
			});

			copies.forEach((copy, index) => {
				if (index === 0) return;
				const boundary = index;
				if (copies[index - 1]) {
					timeline.to(
						copies[index - 1],
						{ autoAlpha: 0, y: -18, duration: 0.26, ease: "power1.in" },
						boundary - 0.3
					);
				}
				timeline.fromTo(
					copy,
					{ autoAlpha: 0, y: 22 },
					{
						autoAlpha: 1,
						y: 0,
						duration: 0.34,
						ease: "power3.out",
						immediateRender: false,
					},
					boundary - 0.04
				);
			});

			if (progressBar) {
				timeline.to(
					progressBar,
					{ scaleX: 1, duration: 5, ease: "none" },
					0
				);
			} else {
				timeline.to({}, { duration: 5 }, 0);
			}
			if (progressTrack) {
				timeline.to(
					progressTrack,
					{ opacity: 0, duration: 0.2, ease: "none" },
					4.8
				);
			}

			return () => {
				timeline.scrollTrigger?.kill();
				timeline.kill();
				if (syncTrackHeight) {
					ScrollTrigger.removeEventListener("refreshInit", syncTrackHeight);
				}
				if (sticky) {
					stage.style.removeProperty("position");
					stage.style.removeProperty("top");
					track.style.removeProperty("height");
				}
			};
		};

		const mm = gsap.matchMedia();
		mm.add(
			"(max-width: 1023px) and (pointer: coarse) and (prefers-reduced-motion: no-preference)",
			() => buildTimeline(true)
		);
		mm.add(
			"(max-width: 1023px) and (pointer: fine) and (prefers-reduced-motion: no-preference)",
			() => buildTimeline(false)
		);
		return () => mm.revert();
	}, []);

	return (
		<Element name='highlights' id='highlights'>
			<section ref={sectionRef} className='relative w-full bg-[#02000f]'>
				{/* Desktop — pinned, scroll-scrubbed story */}
				<div data-story-desktop className='hidden motion-safe:lg:block'>
					<div
						data-story-stage
						className='relative h-svh w-full overflow-hidden bg-[#03040f] text-white'>
						<h2 className='sr-only'>One Stop — a Halo story</h2>

						<div className='absolute inset-0'>
							{storyBeats.map((beat, index) => (
								<div
									key={beat.id}
									data-story-frame={beat.id}
									className='absolute inset-0 origin-center will-change-[transform,opacity]'>
									<Image
										src={beat.frame}
										alt={beat.imageAlt}
										width={1600}
										height={900}
										loading='eager'
										fetchPriority={index === 0 ? "high" : "auto"}
										unoptimized
										draggable={false}
										className={STORY_IMG}
										style={{ objectPosition: beat.focus ?? "center" }}
									/>
									<div
										aria-hidden='true'
										className='pointer-events-none absolute inset-0'
										style={{ background: beat.grade }}
									/>
								</div>
							))}
						</div>

						<div
							aria-hidden='true'
							className='pointer-events-none absolute inset-0 z-2 bg-[linear-gradient(to_top,rgb(2_3_14/0.72)_0%,rgb(2_3_14/0)_34%),radial-gradient(ellipse_92%_88%_at_50%_48%,transparent_48%,rgb(2_2_12/0.55)_100%)]'
						/>

						<StoryEffects progressRef={progressRef} activeRef={activeRef} />

						<div className='pointer-events-none absolute top-0 right-0 left-0 z-6 px-[clamp(1.5rem,5vw,5rem)] pt-25'>
							<p className={STORY_KICKER}>
								Highlights <span className={STORY_KICKER_ACCENT}>One Stop</span>
							</p>
						</div>

						<div className='pointer-events-none absolute inset-0 z-6'>
							{storyBeats.map((beat) => (
								<div
									key={beat.id}
									data-story-copy={beat.id}
									style={{ "--beat-accent": beat.accent } as CSSProperties}
									className={`absolute bottom-[clamp(4.5rem,11vh,7.5rem)] left-[clamp(1.5rem,5vw,5rem)] will-change-[transform,opacity] ${
										beat.closing
											? "w-[min(52rem,68vw)]"
											: "w-[min(46rem,62vw)]"
									}`}>
									<p className={STORY_TIME}>
										<span>{beat.time}</span>
										<i className={STORY_TIME_LINE} />
									</p>
									{beat.closing ? (
										<>
											<p className={STORY_CLOSING_DESKTOP}>{beat.lines[0]}</p>
											<p className={STORY_OUTLINE_DESKTOP}>{beat.lines[1]}</p>
										</>
									) : (
										<p className={STORY_CAPTION_DESKTOP}>{beat.lines[0]}</p>
									)}
								</div>
							))}
						</div>

						<div
							data-story-cue
							aria-hidden='true'
							className='absolute right-[clamp(1.5rem,5vw,5rem)] bottom-[clamp(2.5rem,6vh,4rem)] z-7 flex items-center gap-[0.7rem] font-dm-sans text-[10px] font-medium tracking-[0.24em] text-white/55 uppercase'>
							<span>Scroll</span>
							<i className='block h-px w-9 animate-[story-cue-slide_2.2s_ease-in-out_infinite] bg-white/40' />
						</div>

						<div
							data-story-progress-track
							aria-hidden='true'
							className={STORY_PROGRESS_TRACK}>
							<span data-story-progress className={STORY_PROGRESS_BAR} />
						</div>
					</div>
				</div>

				{/* Phones + tablets with motion — pinned vertical crossfade stage */}
				<div
					data-story-mobile-pin
					className='hidden w-full bg-[#02000f] text-white motion-safe:max-lg:block'>
					<div className={STORY_MOBILE_HEAD}>
						<p className={STORY_KICKER}>
							Highlights <span className={STORY_KICKER_ACCENT}>One Stop</span>
						</p>
						<h2 className={STORY_MOBILE_TITLE}>One Stop</h2>
					</div>

					<div data-story-mpin-track className='relative w-full'>
						<div
							data-story-mpin-stage
							className='relative h-dvh w-full overflow-hidden bg-[#02000f] text-white'>
							<div aria-hidden='true' className='absolute inset-0'>
								{storyBeats.map((beat, index) => (
									<div
										key={beat.id}
										data-story-mpin-bg={beat.id}
										className='pointer-events-none absolute inset-0 bg-cover bg-center opacity-0 will-change-[opacity]'
										style={{
											backgroundImage: `url("${beat.mobileBackdrop}")`,
											opacity: index === 0 ? 1 : 0,
										}}
									/>
								))}
							</div>
						<div aria-hidden='true' className={STORY_MPIN_SHADE} />

						<div className='relative z-2 mx-auto flex h-svh w-full max-w-xl flex-col justify-center px-5 pt-23 pb-12 [@media(max-height:620px)]:px-5 [@media(max-height:620px)]:pt-18 [@media(max-height:620px)]:pb-8'>
							<div className='relative aspect-video w-full shrink-0 [@media(max-height:620px)]:mx-auto [@media(max-height:620px)]:w-[min(100%,calc((100svh_-_17rem)*16/9))]'>
								{storyBeats.map((beat, index) => (
									<div
										key={beat.id}
										data-story-mpin-frame={beat.id}
										className={STORY_MPIN_FRAME}>
										<Image
											src={beat.mobileFrame}
											alt={beat.imageAlt}
											width={1280}
											height={720}
											loading='eager'
											fetchPriority={index === 0 ? "high" : "auto"}
											unoptimized
											draggable={false}
											className={STORY_IMG}
											style={{ objectPosition: beat.focus ?? "center" }}
										/>
										<div
											aria-hidden='true'
											className='pointer-events-none absolute inset-0 bg-[linear-gradient(to_top,rgb(2_3_14/0.38)_0%,rgb(2_3_14/0)_40%)]'
										/>
										<BeatOverlays beat={beat} idPrefix='story-mpin' />
									</div>
								))}
							</div>

							<div className='mt-[1.85rem] grid w-full [@media(max-height:620px)]:mt-[1.1rem]'>
								{storyBeats.map((beat) => (
									<div
										key={beat.id}
										data-story-mpin-copy={beat.id}
										style={
											{ "--beat-accent": beat.accent } as CSSProperties
										}
										className='invisible col-start-1 row-start-1 w-full opacity-0 will-change-[transform,opacity] first:visible first:opacity-100'>
										<p className={STORY_TIME}>
											<span>{beat.time}</span>
											<i className={STORY_TIME_LINE} />
										</p>
										{beat.closing ? (
											<>
												<p className={STORY_CLOSING_MOBILE}>{beat.lines[0]}</p>
												<p className={STORY_OUTLINE_MOBILE}>{beat.lines[1]}</p>
											</>
										) : (
											<p className={STORY_CAPTION_MOBILE}>{beat.lines[0]}</p>
										)}
									</div>
								))}
							</div>
						</div>

						<div
							data-story-mpin-progress-track
							aria-hidden='true'
							className={STORY_PROGRESS_TRACK}>
							<span data-story-mpin-progress className={STORY_PROGRESS_BAR} />
						</div>
					</div>
					</div>
				</div>

				{/* Static vertical storyboard — reduced motion (all sizes) */}
				<div className='block w-full bg-[#02000f] text-white motion-safe:max-lg:hidden lg:mx-auto lg:max-w-3xl lg:shadow-[0_0_90px_rgb(0_0_0/0.5)] lg:motion-safe:hidden'>
					<div className={STORY_MOBILE_HEAD}>
						<p className={STORY_KICKER}>
							Highlights <span className={STORY_KICKER_ACCENT}>One Stop</span>
						</p>
						<h2 className={STORY_MOBILE_TITLE}>One Stop</h2>
					</div>

					{storyBeats.map((beat, index) => (
						<article
							key={beat.id}
							data-story-panel={beat.id}
							style={{ "--beat-accent": beat.accent } as CSSProperties}
							className={`relative flex w-full items-center overflow-hidden bg-[#02000f] px-5 py-10 lg:min-h-[min(92svh,54rem)] lg:px-8 lg:py-16 ${
								beat.closing ? "min-h-[92svh]" : "min-h-[84svh]"
							}`}>
							<div
								aria-hidden='true'
								className='pointer-events-none absolute inset-0 bg-cover bg-center opacity-[0.92]'
								style={{
									backgroundImage: `url("${beat.mobileBackdrop}")`,
								}}
							/>
							<div aria-hidden='true' className={STORY_PANEL_SHADE} />

							<div className='relative z-2 mx-auto flex w-full max-w-xl flex-col gap-7'>
								<div className={STORY_PANEL_FRAME}>
									<div
										data-story-panel-image
										className='absolute inset-0 will-change-transform'>
										<Image
											src={beat.mobileFrame}
											alt={beat.imageAlt}
											width={1280}
											height={720}
											loading={index === 0 ? "eager" : "lazy"}
											fetchPriority={index === 0 ? "high" : "auto"}
											unoptimized
											draggable={false}
											className={STORY_IMG}
											style={{ objectPosition: beat.focus ?? "center" }}
										/>
										<div
											aria-hidden='true'
											className='absolute inset-0 bg-[linear-gradient(to_top,rgb(2_3_14/0.42)_0%,rgb(2_3_14/0)_42%)]'
										/>
									</div>

									<BeatOverlays beat={beat} idPrefix='story' />
								</div>

								<div
									data-story-panel-copy
									className='relative z-3 mx-auto w-full px-1 will-change-[transform,opacity]'>
									<p className={STORY_TIME}>
										<span>{beat.time}</span>
										<i className={STORY_TIME_LINE} />
									</p>
									{beat.closing ? (
										<>
											<p className={STORY_CLOSING_MOBILE}>{beat.lines[0]}</p>
											<p className={STORY_OUTLINE_MOBILE}>{beat.lines[1]}</p>
										</>
									) : (
										<p className={STORY_CAPTION_MOBILE}>{beat.lines[0]}</p>
									)}
								</div>
							</div>
						</article>
					))}
				</div>
			</section>
		</Element>
	);
};

export default Highlights;
