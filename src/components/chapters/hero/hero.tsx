import type { CSSProperties } from "react";
import { defaultColorway } from "@/lib/colorways";
import { HeroStage } from "./hero-stage";

const heroStats = [
	{ label: "Driver", value: "40 mm" },
	{ label: "Quiet", value: "−42 dB" },
	{ label: "Endurance", value: "60 h" },
	{ label: "Finishes", value: "05" },
];

/**
 * Hero — server-rendered concept statement with a deferred 3D stage.
 * The headline and poster are present in the first HTML response; the
 * WebGL scene loads afterwards and crossfades in over the poster.
 */
export function Hero() {
	return (
		<section
			id='hero'
			style={
				{
					"--halo-color": defaultColorway.halo,
					"--halo-rgb": defaultColorway.haloRgb,
				} as CSSProperties
			}
			className='relative isolate flex min-h-svh w-full flex-col overflow-hidden bg-obsidian text-ink'>
			{/* Ambient backdrop */}
			<div
				aria-hidden='true'
				className='pointer-events-none absolute inset-0 -z-10'>
				<div className='absolute inset-0 bg-[radial-gradient(ellipse_58%_55%_at_72%_42%,rgb(var(--halo-rgb)/0.15),transparent_66%)]' />
				<div className='absolute inset-0 bg-[radial-gradient(ellipse_45%_40%_at_8%_95%,rgba(255,255,255,0.05),transparent_70%)]' />
				<div className='absolute inset-0 opacity-[0.055] [background-image:linear-gradient(to_right,#ffffff_1px,transparent_1px),linear-gradient(to_bottom,#ffffff_1px,transparent_1px)] [background-size:88px_88px] [mask-image:radial-gradient(ellipse_65%_60%_at_55%_45%,black_10%,transparent_75%)]' />
				<div className='absolute inset-x-0 bottom-0 h-40 bg-gradient-to-t from-obsidian to-transparent' />
			</div>

			<div className='relative mx-auto flex w-full max-w-[1500px] flex-1 flex-col px-5 pb-6 pt-24 sm:px-8 md:pt-28 lg:px-12 lg:pb-8'>
				<div className='grid flex-1 items-center gap-6 lg:grid-cols-[minmax(0,0.92fr)_minmax(0,1.08fr)] lg:gap-0'>
					{/* Copy */}
					<div className='relative z-30 flex flex-col items-start'>
						<p
							className='hero-enter flex items-center gap-3 font-mono text-[10px] uppercase tracking-[0.28em] text-muted'
							style={{ "--enter-delay": "0.05s" } as CSSProperties}>
							<span
								className='hero-line inline-block h-px w-8 bg-halo'
								style={{ "--enter-delay": "0.1s" } as CSSProperties}
							/>
							Concept study 01 — Over-ear audio
						</p>

						<h1 className='mt-6 font-plus-jakarta-sans font-extrabold uppercase'>
							<span className='block text-[clamp(4.6rem,12.5vw,11.5rem)] leading-[0.8] tracking-[-0.06em] text-ink'>
								Pure
							</span>
							<span className='mt-1 block text-[clamp(2.5rem,6.8vw,6rem)] leading-[0.95] tracking-[-0.045em] text-transparent [-webkit-text-stroke:1px_rgba(244,243,239,0.5)]'>
								Immersive
							</span>
							<span className='block text-[clamp(2.5rem,6.8vw,6rem)] leading-[0.95] tracking-[-0.045em] text-ink'>
								Sound<span className='text-halo'>.</span>
							</span>
						</h1>

						<p
							className='hero-enter mt-7 max-w-[29rem] text-[15px] leading-relaxed text-muted md:text-base'
							style={{ "--enter-delay": "0.25s" } as CSSProperties}>
							A fictional over-ear headphone imagined around silence, warm
							metal and one ring of light. Halo is a concept-art study in
							real-time 3D — the object, its materials, and the thinking
							between the lines.
						</p>

						<div
							className='hero-enter mt-8 flex flex-wrap items-center gap-3'
							style={{ "--enter-delay": "0.38s" } as CSSProperties}>
							<a
								href='#specs'
								className='group inline-flex items-center gap-3 rounded-full bg-ink px-6 py-3.5 text-sm font-semibold text-obsidian transition-colors duration-300 hover:bg-halo'>
								Explore the build
								<svg
									viewBox='0 0 16 16'
									fill='none'
									stroke='currentColor'
									strokeWidth='1.5'
									strokeLinecap='round'
									strokeLinejoin='round'
									className='h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-y-0.5'
									aria-hidden='true'>
									<path d='M8 2.5v11M3.5 9 8 13.5 12.5 9' />
								</svg>
							</a>
							<a
								href='#products'
								className='inline-flex items-center rounded-full border border-white/15 px-6 py-3.5 text-sm font-semibold text-ink transition-colors duration-300 hover:border-halo/60 hover:text-halo'>
								View colourways
							</a>
						</div>

						<dl
							className='hero-enter mt-10 hidden w-full max-w-[30rem] grid-cols-4 gap-4 border-t border-white/10 pt-5 sm:grid'
							style={{ "--enter-delay": "0.5s" } as CSSProperties}>
							{heroStats.map((stat) => (
								<div key={stat.label} className='flex flex-col gap-1'>
									<dt className='font-mono text-[9px] uppercase tracking-[0.24em] text-faint'>
										{stat.label}
									</dt>
									<dd className='font-plus-jakarta-sans text-sm font-bold tracking-tight text-ink md:text-base'>
										{stat.value}
									</dd>
								</div>
							))}
						</dl>
					</div>

					{/* Poster + deferred live 3D */}
					<HeroStage />
				</div>

				{/* Bottom rail */}
				<div className='mt-6 flex items-center justify-between gap-4 border-t border-white/10 pt-4 font-mono text-[9px] uppercase tracking-[0.22em] text-faint sm:text-[10px]'>
					<a
						href='#specs'
						className='group inline-flex items-center gap-3 text-muted transition-colors duration-300 hover:text-ink'>
						<span className='relative block h-4 w-px overflow-hidden bg-white/15'>
							<span className='absolute inset-x-0 top-0 h-1.5 animate-[halo-scroll_2.4s_ease-in-out_infinite] bg-halo' />
						</span>
						Scroll to explore
					</a>
					<span className='hidden md:inline'>Concept 01 — Not for sale</span>
					<span className='inline-flex items-center gap-2'>
						<span className='h-1.5 w-1.5 rounded-full bg-halo shadow-[0_0_10px_var(--halo-color)]' />
						{defaultColorway.label} · {defaultColorway.index}
					</span>
				</div>
			</div>
		</section>
	);
}

export default Hero;
