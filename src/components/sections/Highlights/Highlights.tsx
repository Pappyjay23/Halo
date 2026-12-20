"use client";

import Image from "next/image";
import { Element } from "react-scroll";
import { useEffect, useRef, type CSSProperties } from "react";
import { gsap } from "@/lib/gsap";
import { noiseFragments, storyBeats, type StoryBeat } from "@/lib/story";
import { StoryEffects } from "./StoryEffects";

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
			className='story-panel-wave'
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
				<div aria-hidden='true' className='story-panel-ring'>
					<i />
					<span />
				</div>
			)}

			{(beat.id === "ride" || beat.id === "arrive") && (
				<StoryWave beatId={beat.id} idPrefix={idPrefix} />
			)}

			{(beat.id === "noise" || beat.id === "reach") && (
				<div aria-hidden='true' className='story-panel-noise'>
					{noiseFragments
						.slice(0, beat.id === "noise" ? 4 : 2)
						.map((fragment, fragmentIndex) => (
							<span key={`${fragment.text}-${fragmentIndex}`}>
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
	useEffect(() => {
		const section = sectionRef.current;
		if (!section) return;
		const mm = gsap.matchMedia();

		mm.add(
			"(max-width: 1023px) and (prefers-reduced-motion: no-preference)",
			() => {
				const stage = section.querySelector<HTMLElement>(
					"[data-story-mpin-stage]"
				);
				if (!stage) return;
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

				const timeline = gsap.timeline({
					defaults: { ease: "none" },
					scrollTrigger: {
						trigger: stage,
						start: "top top",
						end: () => `+=${Math.round(stage.offsetHeight * 3.4)}`,
						scrub: true,
						pin: stage,
						pinSpacing: true,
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
			}
		);

		return () => mm.revert();
	}, []);

	return (
		<Element name='highlights' id='highlights'>
			<section ref={sectionRef} className='story-section'>
				{/* Desktop — pinned, scroll-scrubbed story */}
				<div data-story-desktop className='story-desktop'>
					<div data-story-stage className='story-stage'>
						<h2 className='sr-only'>One Stop — a Halo story</h2>

						<div className='story-frames'>
							{storyBeats.map((beat, index) => (
								<div
									key={beat.id}
									data-story-frame={beat.id}
									className='story-frame'>
									<Image
										src={beat.frame}
										alt={beat.imageAlt}
										width={1600}
										height={900}
										loading='eager'
										fetchPriority={index === 0 ? "high" : "auto"}
										unoptimized
										draggable={false}
										className='story-frame-img'
										style={{ objectPosition: beat.focus ?? "center" }}
									/>
									<div
										aria-hidden='true'
										className='story-frame-grade'
										style={{ background: beat.grade }}
									/>
								</div>
							))}
						</div>

						<div aria-hidden='true' className='story-vignette' />

						<StoryEffects
							progressRef={progressRef}
							activeRef={activeRef}
						/>

						<div className='story-chrome'>
							<p className='story-kicker'>
								Highlights <span>One Stop</span>
							</p>
						</div>

						<div className='story-beats'>
							{storyBeats.map((beat) => (
								<div
									key={beat.id}
									data-story-copy={beat.id}
									style={{ "--beat-accent": beat.accent } as CSSProperties}
									className={`story-copy${
										beat.closing ? " story-copy-closing" : ""
									}`}>
									<p className='story-time'>
										<span>{beat.time}</span>
										<i className='story-time-line' />
									</p>
									{beat.closing ? (
										<>
											<p className='story-closing-main'>{beat.lines[0]}</p>
											<p className='story-closing-outline'>
												{beat.lines[1]}
											</p>
										</>
									) : (
										<p className='story-caption'>{beat.lines[0]}</p>
									)}
								</div>
							))}
						</div>

						<div
							data-story-cue
							aria-hidden='true'
							className='story-cue'>
							<span>Scroll</span>
							<i />
						</div>

						<div
							data-story-progress-track
							aria-hidden='true'
							className='story-progress'>
							<span data-story-progress />
						</div>
					</div>
				</div>

				{/* Phones + tablets with motion — pinned vertical crossfade stage */}
				<div data-story-mobile-pin className='story-mobile-pin'>
					<div className='story-mobile-head'>
						<p className='story-kicker'>
							Highlights <span>One Stop</span>
						</p>
						<h2 className='story-mobile-title'>One Stop</h2>
					</div>

					<div data-story-mpin-stage className='story-mpin-stage'>
						<div aria-hidden='true' className='story-mpin-bgs'>
							{storyBeats.map((beat, index) => (
								<div
									key={beat.id}
									data-story-mpin-bg={beat.id}
									className='story-mpin-bg'
									style={{
										backgroundImage: `url("${beat.mobileFrame}")`,
										opacity: index === 0 ? 1 : 0,
									}}
								/>
							))}
						</div>
						<div aria-hidden='true' className='story-mpin-shade' />

						<div className='story-mpin-inner'>
							<div className='story-mpin-frames'>
								{storyBeats.map((beat, index) => (
									<div
										key={beat.id}
										data-story-mpin-frame={beat.id}
										className='story-mpin-frame'>
										<Image
											src={beat.mobileFrame}
											alt={beat.imageAlt}
											width={1280}
											height={720}
											loading='eager'
											fetchPriority={index === 0 ? "high" : "auto"}
											unoptimized
											draggable={false}
											className='story-mpin-img'
											style={{ objectPosition: beat.focus ?? "center" }}
										/>
										<div aria-hidden='true' className='story-mpin-grade' />
										<BeatOverlays beat={beat} idPrefix='story-mpin' />
									</div>
								))}
							</div>

							<div className='story-mpin-copies'>
								{storyBeats.map((beat) => (
									<div
										key={beat.id}
										data-story-mpin-copy={beat.id}
										style={
											{ "--beat-accent": beat.accent } as CSSProperties
										}
										className='story-mpin-copy'>
										<p className='story-time'>
											<span>{beat.time}</span>
											<i className='story-time-line' />
										</p>
										{beat.closing ? (
											<>
												<p className='story-closing-main'>{beat.lines[0]}</p>
												<p className='story-closing-outline'>
													{beat.lines[1]}
												</p>
											</>
										) : (
											<p className='story-caption'>{beat.lines[0]}</p>
										)}
									</div>
								))}
							</div>
						</div>

						<div
							data-story-mpin-progress-track
							aria-hidden='true'
							className='story-progress'>
							<span data-story-mpin-progress />
						</div>
					</div>
				</div>

				{/* Static vertical storyboard — reduced motion (all sizes) */}
				<div className='story-mobile'>
					<div className='story-mobile-head'>
						<p className='story-kicker'>
							Highlights <span>One Stop</span>
						</p>
						<h2 className='story-mobile-title'>One Stop</h2>
					</div>

					{storyBeats.map((beat, index) => (
						<article
							key={beat.id}
							data-story-panel={beat.id}
							style={
								{
									"--beat-accent": beat.accent,
									"--beat-image": `url("${beat.mobileFrame}")`,
								} as CSSProperties
							}
							className={`story-panel${
								beat.closing ? " story-panel-closing" : ""
							}`}>
							<div aria-hidden='true' className='story-panel-ambient' />

							<div className='story-panel-inner'>
								<div className='story-panel-frame'>
									<div
										data-story-panel-image
										className='story-panel-media'>
										<Image
											src={beat.mobileFrame}
											alt={beat.imageAlt}
											width={1280}
											height={720}
											loading={index === 0 ? "eager" : "lazy"}
											fetchPriority={index === 0 ? "high" : "auto"}
											unoptimized
											draggable={false}
											className='story-panel-img'
											style={{ objectPosition: beat.focus ?? "center" }}
										/>
										<div
											aria-hidden='true'
											className='story-panel-grade'
										/>
									</div>

									<BeatOverlays beat={beat} idPrefix='story' />
								</div>

								<div data-story-panel-copy className='story-panel-copy'>
									<p className='story-time'>
										<span>{beat.time}</span>
										<i className='story-time-line' />
									</p>
									{beat.closing ? (
										<>
											<p className='story-closing-main'>{beat.lines[0]}</p>
											<p className='story-closing-outline'>{beat.lines[1]}</p>
										</>
									) : (
										<p className='story-caption'>{beat.lines[0]}</p>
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
