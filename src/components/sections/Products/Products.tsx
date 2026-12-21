"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import { Element } from "react-scroll";
import { MdArrowBack, MdArrowForward } from "react-icons/md";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { ScrollTrigger } from "@/lib/gsap";
import { Lens } from "@/components/ui/lens";

type ProductPalette = {
	id: string;
	label: string;
	swatch: string;
	images: string[];
};

type PaletteLayer = {
	uid: number;
	palette: ProductPalette;
	entering: boolean;
};

const palettes: ProductPalette[] = [
	{
		id: "cryo",
		label: "Cryo",
		swatch: "#B0C4CD",
		images: [
			"halo-cryo-1",
			"halo-cryo-2",
			"halo-cryo-3",
			"halo-cryo-4",
		],
	},
	{
		id: "titanium",
		label: "Titanium",
		swatch: "#626973",
		images: [
			"halo-titanium-1",
			"halo-titanium-2",
			"halo-titanium-3",
			"halo-titanium-4",
		],
	},
	{
		id: "sand",
		label: "Sand",
		swatch: "#DFD3C7",
		images: [
			"halo-sand-1",
			"halo-sand-2",
			"halo-sand-3",
			"halo-sand-4",
		],
	},
	{
		id: "phantom",
		label: "Phantom",
		swatch: "#CBC2D7",
		images: [
			"halo-phantom-1",
			"halo-phantom-2",
			"halo-phantom-3",
			"halo-phantom-4",
		],
	},
	{
		id: "solar",
		label: "Solar",
		swatch: "#EABCAC",
		images: [
			"halo-solar-1",
			"halo-solar-2",
			"halo-solar-3",
			"halo-solar-4",
		],
	},
];

const PRODUCT_IMAGE_SIZES = "(min-width: 1024px) 900px, 450px";
const PRODUCT_GAP = 24;
const TRANSITION_MS = 850;
const PRODUCT_GUTTER = "px-[max(5%,calc((100%-80rem)/2))]";

const productImageUrl = (name: string, width: 900 | 1660) =>
	`/products/opt/${name}-${width}.webp`;

const productImageSrcSet = (name: string) =>
	`${productImageUrl(name, 900)} 900w, ${productImageUrl(name, 1660)} 1660w`;

function preloadProductImage(name: string) {
	return new Promise<void>((resolve) => {
		const img = new window.Image();
		img.decoding = "async";
		img.sizes = PRODUCT_IMAGE_SIZES;
		img.srcset = productImageSrcSet(name);
		img.src = productImageUrl(name, 900);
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
}

const Products: React.FC = () => {
	const sectionRef = useRef<HTMLElement>(null);
	const trackRef = useRef<HTMLDivElement>(null);
	const dragRef = useRef<{
		pointerId: number;
		startX: number;
		startScrollLeft: number;
	} | null>(null);
	const activePaletteIdRef = useRef(palettes[0].id);
	const layerUidRef = useRef(0);
	const cleanupTimerRef = useRef<number | null>(null);
	const imagePromisesRef = useRef(new Map<string, Promise<void>>());

	const [activePalette, setActivePalette] = useState<ProductPalette>(
		palettes[0]
	);
	const [layers, setLayers] = useState<PaletteLayer[]>([
		{ uid: 0, palette: palettes[0], entering: false },
	]);
	const [inView, setInView] = useState(false);
	const [isDragging, setIsDragging] = useState(false);
	const [isBeginning, setIsBeginning] = useState(true);
	const [isEnd, setIsEnd] = useState(false);

	const loadProductImage = useCallback((name: string) => {
		let promise = imagePromisesRef.current.get(name);
		if (!promise) {
			promise = preloadProductImage(name);
			imagePromisesRef.current.set(name, promise);
		}
		return promise;
	}, []);

	const preloadPalette = useCallback(
		(palette: ProductPalette) =>
			Promise.all(palette.images.map(loadProductImage)).then(() => undefined),
		[loadProductImage]
	);

	// Warm every palette shortly before Products approaches the viewport, and
	// pause the idle tilt animation while the section is offscreen.
	useEffect(() => {
		const section = sectionRef.current;
		if (!section) return;

		let started = false;
		const startPreload = () => {
			if (started) return;
			started = true;
			palettes.forEach((palette) => void preloadPalette(palette));
		};

		if (typeof IntersectionObserver === "undefined") {
			startPreload();
			const fallbackTimer = window.setTimeout(() => setInView(true), 0);
			return () => window.clearTimeout(fallbackTimer);
		}

		// ScrollTrigger understands ScrollSmoother's transformed wrapper, unlike
		// IntersectionObserver rootMargin inside the clipped smooth viewport.
		const preloadTrigger = ScrollTrigger.create({
			trigger: section,
			start: "top 250%",
			onEnter: startPreload,
			onRefresh: (self) => {
				if (self.isActive) startPreload();
			},
		});
		if (preloadTrigger.isActive) startPreload();

		const viewObserver = new IntersectionObserver(
			(entries) => {
				const entry = entries[0];
				if (entry) setInView(entry.isIntersecting);
			},
			{ threshold: 0.05 }
		);
		viewObserver.observe(section);

		return () => {
			preloadTrigger.kill();
			viewObserver.disconnect();
		};
	}, [preloadPalette]);

	useEffect(
		() => () => {
			if (cleanupTimerRef.current !== null) {
				window.clearTimeout(cleanupTimerRef.current);
			}
		},
		[]
	);

	const syncScrollState = useCallback(() => {
		const track = trackRef.current;
		if (!track) return;
		const maxScroll = track.scrollWidth - track.clientWidth;
		setIsBeginning(track.scrollLeft <= 1);
		setIsEnd(maxScroll <= 1 || track.scrollLeft >= maxScroll - 1);
	}, []);

	useEffect(() => {
		const track = trackRef.current;
		if (!track) return;
		if (typeof ResizeObserver === "undefined") {
			window.addEventListener("resize", syncScrollState);
			return () => window.removeEventListener("resize", syncScrollState);
		}
		const observer = new ResizeObserver(syncScrollState);
		observer.observe(track);
		return () => observer.disconnect();
	}, [syncScrollState]);

	const shiftCards = (direction: 1 | -1) => {
		const track = trackRef.current;
		if (!track) return;
		const slide = track.querySelector<HTMLElement>("[data-product-slide]");
		const step = (slide?.offsetWidth ?? track.clientWidth) + PRODUCT_GAP;
		const reducedMotion = window.matchMedia(
			"(prefers-reduced-motion: reduce)"
		).matches;
		track.scrollBy({
			left: direction * step,
			behavior: reducedMotion ? "auto" : "smooth",
		});
	};

	const handlePointerDown = (event: React.PointerEvent<HTMLDivElement>) => {
		if (event.pointerType !== "mouse" || event.button !== 0) return;
		const track = trackRef.current;
		if (!track) return;
		dragRef.current = {
			pointerId: event.pointerId,
			startX: event.clientX,
			startScrollLeft: track.scrollLeft,
		};
		setIsDragging(true);
		track.setPointerCapture(event.pointerId);
	};

	const handlePointerMove = (event: React.PointerEvent<HTMLDivElement>) => {
		const drag = dragRef.current;
		const track = trackRef.current;
		if (!drag || !track || drag.pointerId !== event.pointerId) return;
		track.scrollLeft = drag.startScrollLeft - (event.clientX - drag.startX);
	};

	const endDrag = (event: React.PointerEvent<HTMLDivElement>) => {
		const drag = dragRef.current;
		const track = trackRef.current;
		if (!drag || drag.pointerId !== event.pointerId) return;
		dragRef.current = null;
		setIsDragging(false);
		if (track?.hasPointerCapture(event.pointerId)) {
			track.releasePointerCapture(event.pointerId);
		}
	};

	const handlePaletteChange = (palette: ProductPalette) => {
		if (palette.id === activePaletteIdRef.current) return;
		activePaletteIdRef.current = palette.id;
		setActivePalette(palette);

		const uid = ++layerUidRef.current;
		void preloadPalette(palette).then(() => {
			// A newer swatch click superseded this one while it was loading.
			if (activePaletteIdRef.current !== palette.id) return;

			if (cleanupTimerRef.current !== null) {
				window.clearTimeout(cleanupTimerRef.current);
				cleanupTimerRef.current = null;
			}

			setLayers((prev) => {
				if (prev[prev.length - 1]?.uid === uid) return prev;
				return [...prev, { uid, palette, entering: true }];
			});

			cleanupTimerRef.current = window.setTimeout(() => {
				cleanupTimerRef.current = null;
				setLayers((prev) =>
					prev.some((layer) => layer.uid === uid)
						? prev
								.filter((layer) => layer.uid === uid)
								.map((layer) => ({ ...layer, entering: false }))
						: prev
				);
			}, TRANSITION_MS + 70);
		});
	};

	useGSAP(() => {
		const tl = gsap.timeline({ paused: true });
		tl.fromTo(
			".products-title",
			{ opacity: 0, y: 20 },
			{ opacity: 1, y: 0, duration: 1, ease: "power2.in" }
		)
			.fromTo(
				".product-card-row",
				{ opacity: 0 },
				{ opacity: 1, duration: 1, ease: "power2.in" },
				"<"
			)
			.fromTo(
				".product-palette",
				{ opacity: 0, y: 30 },
				{ opacity: 1, y: 0, duration: 1, delay: 0.5, ease: "power2.in" },
				"<"
			);

		gsap.timeline({
			scrollTrigger: {
				trigger: "#products",
				start: "top bottom",
				end: "bottom top",
				onEnter: () => tl.restart(),
				onEnterBack: () => tl.restart(),
				onLeave: () => tl.reverse(),
			},
		});
	});

	return (
		<>
			<Element name='products' id='products'>
				<section
					ref={sectionRef}
					className='relative w-full pt-15 pb-25 lg:pb-18 bg-background overflow-hidden'>
					<div className={PRODUCT_GUTTER}>
						<h2 className='products-title text-4xl lg:text-5xl font-bold text-left font-plus-jakarta-sans tracking-tight'>
							Take a closer look.
						</h2>
					</div>

					{/* Cards row */}
					<div className='relative product-card-row mt-8'>
						<div
							ref={trackRef}
							role='region'
							aria-label='Halo product gallery'
							onScroll={syncScrollState}
							onPointerDown={handlePointerDown}
							onPointerMove={handlePointerMove}
							onPointerUp={endDrag}
							onPointerCancel={endDrag}
							className={`scrollbar-none! flex w-full gap-6 overflow-x-auto overflow-y-hidden overscroll-x-contain [&::-webkit-scrollbar]:hidden ${PRODUCT_GUTTER} ${
								isDragging ? "cursor-grabbing select-none" : ""
							}`}>
							{activePalette.images.map((_, idx) => (
								<div
									key={idx}
									data-product-slide
									className='w-112.5 shrink-0 lg:w-225'>
									<Lens>
										<div
											style={{ backgroundColor: activePalette.swatch }}
											className='relative h-75 w-112.5 lg:h-150 lg:w-225 rounded-xl overflow-hidden flex items-center justify-center shadow-md transition-colors duration-700 ease-out'>
											<div
												style={{ backgroundColor: "#000" }}
												className='absolute inset-0 opacity-50'
											/>
											<div
												style={{ perspective: 1000 }}
												className={`absolute inset-0 z-10 cursor-pointer will-change-transform ${
													inView
														? "animate-[product-tilt_4s_ease-in-out_infinite_alternate_running]"
														: "animate-[product-tilt_4s_ease-in-out_infinite_alternate_paused]"
												}`}>
												{layers.map((layer, layerIndex) => {
													const isTop = layerIndex === layers.length - 1;
													return (
														<div
															key={layer.uid}
															className={`absolute inset-0 ${
																layer.entering
																	? "animate-[product-layer-in_850ms_cubic-bezier(0.22,1,0.36,1)_both]"
																	: ""
															}`}>
															{/* eslint-disable-next-line @next/next/no-img-element */}
															<img
																src={productImageUrl(
																	layer.palette.images[idx],
																	900
																)}
																srcSet={productImageSrcSet(
																	layer.palette.images[idx]
																)}
																sizes={PRODUCT_IMAGE_SIZES}
																alt={
																	isTop
																		? `${layer.palette.label}-${idx}`
																		: ""
																}
																aria-hidden={!isTop}
																draggable={false}
																loading='lazy'
																decoding='async'
																className='h-full w-full object-cover select-none'
															/>
														</div>
													);
												})}
											</div>
										</div>
									</Lens>
								</div>
							))}
						</div>

						{/* Nav arrows */}
						<div
							className={`pointer-events-none absolute inset-x-0 -bottom-12 flex justify-end ${PRODUCT_GUTTER}`}>
							<div className='pointer-events-auto flex gap-3'>
								<button
									type='button'
									aria-label='Previous product image'
									onClick={() => shiftCards(-1)}
									disabled={isBeginning}
									className={`products-prev bg-white rounded-full shadow-md p-2 hover:bg-gray-100 text-background cursor-pointer ${
										isBeginning ? "opacity-50 pointer-events-none" : ""
									}`}>
									<MdArrowBack size={16} />
								</button>
								<button
									type='button'
									aria-label='Next product image'
									onClick={() => shiftCards(1)}
									disabled={isEnd}
									className={`products-next bg-white rounded-full shadow-md p-2 hover:bg-gray-100 text-background cursor-pointer ${
										isEnd ? "opacity-50 pointer-events-none" : ""
									}`}>
									<MdArrowForward size={16} />
								</button>
							</div>
						</div>
					</div>

					{/* Palette */}
					<div className='absolute scale-[0.89] md:scale-100 bottom-3 md:bottom-5 lg:bottom-7 left-0 translate-x-0 md:left-[50%] md:translate-x-[-50%] z-20 flex flex-col gap-2 product-palette'>
						<div className='bg-black/20 p-2 backdrop-blur-lg rounded-full w-fit min-w-20 mx-auto border border-white/50'>
							<h3 className='text-xs font-semibold text-center'>
								{activePalette.label}
							</h3>
						</div>
						<div className='flex gap-2 justify-center bg-white/20 backdrop-blur-lg py-2 px-4 rounded-full border border-white/50'>
							{palettes.map((palette) => (
								<div
									key={palette.id}
									className={`w-7 h-7 rounded-full flex justify-center items-center border-2 transition-all duration-700 ease-in-out ${
										activePalette.id === palette.id
											? "border-white"
											: "border-transparent"
									}`}>
									<button
										onClick={() => handlePaletteChange(palette)}
										className='w-5 h-5 rounded-full cursor-pointer border border-white/10'
										style={{ backgroundColor: palette.swatch }}
									/>
								</div>
							))}
						</div>
						<div className='bg-white/20 px-4 py-2 backdrop-blur-lg rounded-full w-fit min-w-20 mx-auto border border-white/50'>
							<h3 className='text-xs font-semibold text-center'>
								Starting at $199
							</h3>
						</div>
					</div>
				</section>
			</Element>
		</>
	);
};

export default Products;
