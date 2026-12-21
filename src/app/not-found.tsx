import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { SectionLink } from "@/components/ui/section-link";

export const metadata: Metadata = {
	title: "404 — Off the line | Halo",
	description:
		"This stop isn't on the line. The page you're looking for has already departed — the rest of the journey is still here.",
};

const quickLinks = [
	{ label: "Specs", sectionId: "specs" },
	{ label: "Highlights", sectionId: "highlights" },
	{ label: "Products", sectionId: "products" },
	{ label: "Testimonials", sectionId: "testimonials" },
];

const ArrowForward = () => (
	<svg
		aria-hidden='true'
		viewBox='0 0 16 16'
		fill='none'
		className='size-4'>
		<path
			d='M3.5 8h9M8.5 4l4 4-4 4'
			stroke='currentColor'
			strokeWidth='1.6'
			strokeLinecap='round'
			strokeLinejoin='round'
		/>
	</svg>
);

const NotFound = () => {
	const year = new Date().getFullYear();

	return (
		<div className='relative isolate flex min-h-svh w-full flex-col overflow-hidden bg-[#02000f] text-white'>
			{/* Ambient end-card light */}
			<div
				aria-hidden='true'
				className='pointer-events-none absolute inset-0 -z-1'>
				<div className='absolute top-[-24%] left-1/2 h-150 w-220 -translate-x-1/2 rounded-full bg-[radial-gradient(ellipse_at_center,rgb(63_140_255/0.17)_0%,rgb(80_54_180/0.08)_42%,transparent_72%)]' />
				<div className='absolute right-[-12%] bottom-[-18%] size-130 rounded-full bg-[radial-gradient(circle,rgb(127_230_255/0.1)_0%,transparent_68%)]' />
				<svg
					viewBox='0 0 800 800'
					className='absolute top-1/2 left-1/2 h-[min(130vw,58rem)] w-[min(130vw,58rem)] -translate-x-1/2 -translate-y-1/2 opacity-55'>
					<circle
						cx='400'
						cy='400'
						r='368'
						fill='none'
						stroke='rgb(127 230 255 / 0.11)'
						strokeWidth='1'
					/>
					<circle
						cx='400'
						cy='400'
						r='330'
						fill='none'
						stroke='rgb(127 230 255 / 0.12)'
						strokeWidth='1.2'
						strokeDasharray='2 27'
						strokeLinecap='round'
					/>
					<circle
						cx='400'
						cy='400'
						r='276'
						fill='none'
						stroke='rgb(127 230 255 / 0.08)'
						strokeWidth='1'
						strokeDasharray='3 10'
					/>
				</svg>
				<div className='absolute right-5 bottom-24 -z-1 font-plus-jakarta-sans text-[clamp(6.5rem,20vw,16rem)] leading-none font-extrabold tracking-[-0.085em] text-transparent select-none [-webkit-text-stroke:1px_rgb(127_230_255/0.16)] sm:right-8 lg:right-10'>
					404
				</div>
			</div>

			<header className='relative z-2 mx-auto flex w-full max-w-300 items-center justify-between px-5 py-6 sm:px-8 lg:px-10'>
				<Link
					href='/'
					aria-label='Halo home'
					className='flex items-center gap-3'>
					<span className='relative size-10 overflow-hidden rounded-full shadow-[0_0_22px_rgb(127_230_255/0.2)]'>
						<Image
							src='/logo.png'
							alt=''
							fill
							sizes='40px'
							className='object-cover'
						/>
					</span>
					<span className='font-plus-jakarta-sans text-xl font-extrabold tracking-[-0.03em]'>
						Halo
					</span>
				</Link>
				<span className='font-dm-sans text-[10px] font-medium tracking-[0.24em] text-white/40 uppercase'>
					One Stop / 404
				</span>
			</header>

			<main className='relative z-2 mx-auto flex w-full max-w-300 flex-1 flex-col justify-center px-5 py-14 sm:px-8 sm:py-16 lg:px-10'>
				<div className='max-w-165'>
					<p className='m-0 flex items-center gap-3 font-dm-sans text-[11px] font-medium tracking-[0.26em] text-white/58 uppercase'>
						<span className='inline-block size-1.5 rounded-full bg-[#7fe6ff] shadow-[0_0_12px_#7fe6ff]' />
						Error 404
						<span
							aria-hidden='true'
							className='block h-px w-7 bg-white/30'
						/>
						<span className='text-white/82'>Off the line</span>
					</p>

					<h1 className='mt-6 mb-0 font-plus-jakarta-sans text-[clamp(2.75rem,7.2vw,6rem)] leading-[0.93] font-extrabold tracking-[-0.045em]'>
						<span className='block text-white'>This stop isn’t</span>{" "}
						<span className='block text-transparent [-webkit-text-stroke:1px_#00bfff] drop-shadow-[0_0_22px_rgba(0,191,255,0.25)]'>
							on the line.
						</span>
					</h1>

					<p className='mt-6 mb-0 max-w-110 font-manrope text-base leading-[1.65] text-white/65'>
						The page you’re looking for has already departed. The rest of
						the journey is still here.
					</p>

					<div className='mt-9 flex flex-wrap items-center gap-3'>
						<Link
							href='/'
							className='group inline-flex items-center gap-2.5 rounded-full bg-white px-6 py-3.5 font-plus-jakarta-sans text-sm font-bold text-[#02000f] shadow-[0_12px_40px_rgb(127_230_255/0.14)] transition-[background-color,transform] duration-300 ease-out hover:bg-[#dff8ff] active:scale-[0.97]'>
							<span>Back to the beginning</span>
							<ArrowForward />
						</Link>
						<SectionLink
							href='/'
							sectionId='highlights'
							className='group inline-flex items-center gap-2.5 rounded-full border border-white/22 bg-white/6 px-6 py-3.5 font-plus-jakarta-sans text-sm font-semibold text-white transition-[border-color,background-color,transform] duration-300 hover:border-white/45 hover:bg-white/10 active:scale-[0.97]'>
							<span>See the highlights</span>
							<ArrowForward />
						</SectionLink>
					</div>
				</div>
			</main>

			<footer className='relative z-2 mx-auto flex w-full max-w-300 flex-col gap-4 px-5 pb-7 sm:px-8 lg:flex-row lg:items-center lg:justify-between lg:px-10 lg:pb-8'>
				<nav
					aria-label='404 quick links'
					className='flex flex-wrap gap-x-6 gap-y-2'>
					{quickLinks.map((link) => (
						<SectionLink
							key={link.sectionId}
							href='/'
							sectionId={link.sectionId}
							className='font-manrope text-sm text-white/52 underline-offset-4 transition-colors duration-300 hover:text-white hover:underline'>
							{link.label}
						</SectionLink>
					))}
				</nav>
				<p className='m-0 font-dm-sans text-[10px] font-medium tracking-[0.18em] text-white/32 uppercase'>
					© {year} Halo. All rights reserved.
				</p>
			</footer>
		</div>
	);
};

export default NotFound;
