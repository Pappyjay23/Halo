"use client";

import { useEffect, type CSSProperties } from "react";
import { HeroModelStage } from "@/components/models/HeroModelStage";
import { useSoundState } from "@/components/shared/sound-provider";
import { gsap, ScrollTrigger, useGSAP } from "@/lib/gsap";
import { showToast } from "@/utils/toast";
import { FaFacebookF } from "react-icons/fa";
import { FaXTwitter } from "react-icons/fa6";
import { IoLogoInstagram, IoLogoYoutube } from "react-icons/io5";
import {
	MdArrowOutward,
	MdKeyboardDoubleArrowDown,
	MdKeyboardDoubleArrowUp,
} from "react-icons/md";
import { Element, Link } from "react-scroll";

function enterDelay(delay: string) {
	return { "--enter-delay": delay } as CSSProperties;
}

const heroStats = [
	{ label: "Driver", value: "40 mm" },
	{ label: "Quiet", value: "−42 dB" },
	{ label: "Endurance", value: "60 h" },
	{ label: "Finishes", value: "05" },
];

const Hero = () => {
	const { isPlaying, toggleAmbient } = useSoundState();

	useGSAP(() => {
		if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

		gsap.to(".hero-text", {
			textShadow: `
							  0 0 15px rgba(0, 200, 255, 0.8),
							  0 0 30px rgba(150, 0, 255, 0.6),
							  0 0 45px rgba(0, 200, 255, 0.5)
							`,
			duration: 2,
			repeat: -1,
			yoyo: true,
			ease: "power1.inOut",
		});

		gsap.timeline({
			scrollTrigger: {
				trigger: "#hero",
				start: "10px top",
				onEnter: () => {
					gsap.to("#navbar", {
						backdropFilter: "blur(10px)",
						background:
							"linear-gradient(to right, rgba(59, 130, 246, 0.1), rgba(168, 85, 247, 0.1))",
						boxShadow: "inset 3px 3px 10px rgba(0,0,0,0.2)",
					});
				},
				onLeaveBack: () => {
					gsap.to("#navbar", {
						backdropFilter: "blur(0px)",
						background: "transparent",
					});
				},
			},
		});
	}, []);

	// Replay the shared entrance wave whenever the hero returns to view (and
	// on reload). The initial run is driven by the boot state in <html>.
	useEffect(() => {
		const hero = document.getElementById("hero");
		if (!hero) return;
		const lines = Array.from(hero.querySelectorAll<HTMLElement>(".enter-line"));
		const root = document.documentElement;

		// The line-rise masks clip the large text-shadow glow while the lines
		// travel; release the clip as soon as both lines settle so "Pure" keeps
		// its soft halo at rest.
		const syncMasks = () => {
			const running = lines.some((line) =>
				line
					.getAnimations()
					.some((animation) => animation.playState === "running")
			);
			if (!running) hero.dataset.linesSettled = "true";
		};
		const onAnimationEnd = (event: AnimationEvent) => {
			const target = event.target as HTMLElement | null;
			if (!target?.classList?.contains("enter-line")) return;
			syncMasks();
		};
		hero.addEventListener("animationend", onAnimationEnd);
		// Covers late hydration after the boot wave already finished and
		// static/skip modes where no animation ever runs.
		syncMasks();

		if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
			return () => {
				hero.removeEventListener("animationend", onAnimationEnd);
				delete hero.dataset.linesSettled;
			};
		}
		let armed = false;

		const replay = () => {
			// Remove the animations, flush styles, then re-arm so every element
			// restarts from zero with its own delay.
			delete hero.dataset.linesSettled;
			root.dataset.heroReplay = "off";
			void hero.offsetWidth;
			root.dataset.heroReplay = "play";
		};
		const maybeReplay = () => {
			if (armed) replay();
		};

		const trigger = ScrollTrigger.create({
			trigger: hero,
			start: "top 70%",
			end: "bottom 50%",
			onEnter: maybeReplay,
			onEnterBack: maybeReplay,
		});
		// Ignore the initial active-state callbacks on page load; only re-entry
		// after leaving the hero should restart the wave.
		const armTimer = window.setTimeout(() => {
			armed = true;
		}, 600);

		return () => {
			window.clearTimeout(armTimer);
			trigger.kill();
			hero.removeEventListener("animationend", onAnimationEnd);
			delete root.dataset.heroReplay;
			delete hero.dataset.linesSettled;
		};
	}, []);

	return (
		<Element name='hero' id='hero'>
			<link rel='preload' as='image' href='/hero-bg.jpg' fetchPriority='high' />
			<section
				style={{
					backgroundImage: "url(/hero-bg.jpg)",
					backgroundSize: "cover",
					backgroundPosition: "center",
				}}
				className='relative z-10 flex w-full min-h-svh flex-col items-center overflow-hidden lg:block lg:h-svh lg:min-h-140'>
				<div className='absolute top-0 left-0 w-full h-full bg-black opacity-50 z-2' />

				{/* Centre stage: the headphones own the halo */}
				<div className='relative z-10 flex w-full justify-center pt-16 lg:absolute lg:left-1/2 lg:top-1/2 lg:h-full lg:w-auto lg:-translate-x-1/2 lg:-translate-y-1/2 lg:items-center lg:pt-0'>
					<HeroModelStage />
				</div>

				{/* Original side rails (enable sound + follow us) */}
				<div className='responsive-container pointer-events-none absolute inset-0 z-11 flex h-full w-full justify-center items-center'>
					<button
						type='button'
						id='enable-sound'
						onClick={toggleAmbient}
						aria-label='Enable ambient sound'
						aria-pressed={isPlaying}
						className={`enter-rise pointer-events-auto absolute top-15 md:top-17 left-1 lg:left-0 z-10 font-dm-sans text-[8px] md:text-[10px] lg:text-xs flex flex-col items-center bg-transparent border-0 p-0 cursor-pointer transition-all duration-500 ease-in-out ${
							isPlaying
								? "opacity-0 pointer-events-none"
								: "opacity-100"
						}`}
						style={enterDelay("0.44s")}>
						<MdKeyboardDoubleArrowUp className='animate-bounce' />
						<p>Enable sound</p>
					</button>
					{/* Social links */}
					<div
						id='social-links'
						style={{ transformOrigin: "left top", ...enterDelay("0.48s") }}
						className='enter-fade pointer-events-auto flex items-center gap-2 absolute top-37.5 left-15 md:left-18 lg:left-20 text-xs md:text-sm z-10 text-white rotate-90'>
						<p className=' mb-0 drop-shadow-2xl'>Follow us</p>
						<div className='h-[0.7px] w-8 bg-white' />
						<div className='flex flex-col items-center gap-3 -rotate-90 ml-12 drop-shadow-2xl'>
							<FaXTwitter
								onClick={() => {
									showToast(
										"🚧 Our social links aren’t live yet — stay tuned!"
									);
								}}
								className='hover:text-accent transition-all duration-300 ease-in-out cursor-pointer'
							/>
							<IoLogoInstagram
								onClick={() => {
									showToast(
										"🚧 Our social links aren’t live yet — stay tuned!"
									);
								}}
								className='hover:text-accent transition-all duration-300 ease-in-out cursor-pointer'
							/>
							<FaFacebookF
								onClick={() => {
									showToast(
										"🚧 Our social links aren’t live yet — stay tuned!"
									);
								}}
								className='hover:text-accent transition-all duration-300 ease-in-out cursor-pointer'
							/>
							<IoLogoYoutube
								onClick={() => {
									showToast(
										"🚧 Our social links aren’t live yet — stay tuned!"
									);
								}}
								className='hover:text-accent transition-all duration-300 ease-in-out cursor-pointer'
							/>
						</div>
					</div>
				</div>

				{/* Right-hand editorial column (stacks below the stage on mobile) */}
				<div className='relative z-20 mx-auto flex w-full max-w-136 flex-col items-center px-6 pb-24 pt-3 text-center sm:px-8 lg:absolute lg:right-8 [@media(min-width:2000px)]:right-100 lg:top-1/2 lg:mx-0 lg:w-[clamp(280px,26vw,360px)] lg:max-w-none lg:-translate-y-1/2 lg:items-end lg:px-0 lg:pb-0 lg:pt-0 lg:text-right xl:right-12'>
					<p
						className='enter-rise font-dm-sans text-[11px] font-medium uppercase tracking-[0.28em] text-white/65'
						style={enterDelay("0.12s")}>
						Halo — Over-ear audio
					</p>

					<h1 className='mt-4 flex flex-col items-center font-extrabold lg:items-end'>
						<span className='hero-line-mask block px-1 -mx-1 pb-2 -mb-2'>
							<span
								className='hero-text enter-line block text-[clamp(3.4rem,min(5.2vw,9.5svh),5.25rem)] font-extrabold leading-[0.95] tracking-tight font-dm-sans text-transparent bg-clip-text [-webkit-text-stroke:1px_#ffffff7a]'
								style={{
									backgroundImage: "url('/hero-texture.jpg')",
									backgroundSize: "cover",
									backgroundPosition: "center",
									filter: "drop-shadow(4px 4px 8px rgba(0, 0, 0, 0.5))",
									...enterDelay("0.16s"),
								}}>
								Pure
							</span>
						</span>
						<span className='hero-line-mask mt-2 block px-1 -mx-1 py-1 -my-1'>
							<span
								className='hero-text-outline enter-line block text-[clamp(1.5rem,min(2.4vw,4.6svh),2.35rem)] font-extrabold text-transparent [-webkit-text-stroke:1px_#00BFFF] leading-tight font-plus-jakarta-sans'
								style={{
									filter: "drop-shadow(4px 4px 8px rgba(0, 0, 0, 0.5))",
									...enterDelay("0.26s"),
								}}>
								Immersive Sound
							</span>
						</span>
					</h1>

					<p
						className='enter-rise mt-5 max-w-104 text-[15px] leading-relaxed text-white/90'
						style={enterDelay("0.38s")}>
						An over-ear headphone built around silence, warm metal and a
						single ring of light. Engineered to disappear, so all that
						remains is the music.
					</p>

					<div
						className='hero-cta enter-cta mt-7 flex flex-wrap items-center justify-center gap-3 lg:justify-end'
						style={enterDelay("0.48s")}>
						<Link
							to='products'
							className='cursor-pointer relative group overflow-hidden text-sm bg-white/5 backdrop-blur-md border border-white/30 px-8 py-4 rounded-[4rem] transition-all duration-500 shadow-[inset_3px_3px_10px_rgba(255,255,255,0.5)] active:scale-[0.90]'>
							<div className='relative z-3 flex items-center gap-2'>
								<span className=' font-bold font-plus-jakarta-sans'>
									Explore Features
								</span>
								<MdArrowOutward />
							</div>

							{/* Hover overlay */}
							<div className='absolute inset-0 z-2 bg-linear-to-r from-blue-500/20 to-purple-500/20 opacity-0 group-hover:opacity-100 transition-opacity duration-500' />

							{/* Shine sweep (LOOPING) */}
							<div className='absolute inset-0 z-2 bg-linear-to-r from-transparent via-white/30 to-transparent animate-shine' />

							{/* Outer glow (on hover) */}
							<div className='absolute -inset-2 z-1 rounded-[4rem] opacity-0 group-hover:opacity-100 transition-opacity duration-500 bg-linear-to-r from-blue-500/60 to-purple-500/60 blur-2xl' />
						</Link>
						<Link
							to='specs'
							smooth={true}
							duration={500}
							offset={-50}
							className='cursor-pointer inline-flex items-center justify-center rounded-[4rem] border border-white/25 bg-white/5 px-7 py-4 text-sm font-bold font-plus-jakarta-sans text-white backdrop-blur-md transition-all duration-500 hover:border-accent/60 hover:text-accent active:scale-[0.90]'>
							View specifications
						</Link>
					</div>

					<dl className='mt-8 grid w-full max-w-88 grid-cols-4 gap-3 border-t border-white/15 pt-4 lg:ml-auto'>
						{heroStats.map((stat, index) => (
							<div
								key={stat.label}
								style={enterDelay(`${0.58 + index * 0.05}s`)}
								className='enter-rise flex flex-col items-center gap-0.5 lg:items-end'>
								<dt className='font-dm-sans text-[9px] uppercase tracking-[0.18em] text-white/50'>
									{stat.label}
								</dt>
								<dd className='font-plus-jakarta-sans text-sm font-bold text-white'>
									{stat.value}
								</dd>
							</div>
						))}
					</dl>
				</div>

				{/* Scroll Indicator */}
				<div
					className={`scroll-indicator absolute bottom-3 md:bottom-10 left-[50%] translate-x-[-50%] z-10 font-dm-sans text-xs flex flex-col items-center animate-pulse`}>
					<div
						className='enter-fade flex flex-col items-center'
						style={enterDelay("0.7s")}>
						<p>Scroll to see more</p>
						<MdKeyboardDoubleArrowDown />
					</div>
				</div>
			</section>
		</Element>
	);
};

export default Hero;
