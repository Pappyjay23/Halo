export type SpecCamera = {
	position: [number, number, number];
	target: [number, number, number];
};

export type SpecHotspot = {
	/** Normalized position on the exploded plate */
	x: number;
	y: number;
};

export type SpecFocus = {
	/** Normalized point on the plate to bring toward the centre */
	x: number;
	y: number;
	scale: number;
};

export type SpecItem = {
	id: string;
	index: string;
	title: string;
	features: string[];
	caption: string;
	/** Pre-rendered close-up from the same 3D scene (detail inset in the stage footer) */
	view: string;
	/** Camera pose used by the capture harness */
	camera: SpecCamera;
	/** Numbered pins on the exploded plate for this chapter */
	hotspots: SpecHotspot[];
	/** Exploded-plate framing for this chapter */
	focus: SpecFocus;
};

export const explodedView = {
	src: "/images/specs/exploded-halo.webp",
	width: 1800,
	height: 1800,
	alt: "Exploded studio view of the Halo headphones: woven knit headband and frame, ear cushions, driver units, circuit boards, battery module and circular control dial separated in layers",
};

export const specs: SpecItem[] = [
	{
		id: "general-features",
		index: "01",
		title: "General Features",
		features: [
			"High-resolution audio support",
			"Premium build quality",
			"Ergonomic design",
			"Multiple connectivity options",
		],
		caption: "Halo, in Cryo.",
		view: "/images/specs/views/general-features.webp",
		camera: { position: [0, 0.15, 8.6], target: [0, -0.12, 0] },
		hotspots: [],
		focus: { x: 0.5, y: 0.5, scale: 1.03 },
	},
	{
		id: "battery",
		index: "02",
		title: "Battery",
		features: [
			"Up to 30 hours playback time",
			"Quick charge: 15 minutes for 3 hours",
			"USB-C charging port",
			"Battery level indicator",
		],
		caption: "USB-C and controls on the right cup.",
		view: "/images/specs/views/battery.webp",
		camera: { position: [2.6, 0.1, 4.6], target: [0.95, -0.78, 0.15] },
		hotspots: [
			{ x: 0.762, y: 0.632 },
			{ x: 0.691, y: 0.757 },
		],
		focus: { x: 0.72, y: 0.66, scale: 1.52 },
	},
	{
		id: "bluetooth",
		index: "03",
		title: "Bluetooth® Specification",
		features: [
			"Bluetooth 5.2 technology",
			"aptX HD codec support",
			"10-meter range",
			"Multi-device pairing",
		],
		caption: "Woven knit and machined aluminium.",
		view: "/images/specs/views/bluetooth.webp",
		camera: { position: [1.0, 1.35, 4.8], target: [0.05, 1.05, 0] },
		hotspots: [
			{ x: 0.5, y: 0.21 },
			{ x: 0.753, y: 0.428 },
		],
		focus: { x: 0.5, y: 0.33, scale: 1.3 },
	},
	{
		id: "noise-cancelling",
		index: "04",
		title: "Noise Cancelling",
		features: [
			"Active noise cancellation (ANC)",
			"Ambient sound mode",
			"Adaptive noise control",
			"Wind noise reduction",
		],
		caption: "Acoustic mesh over memory foam.",
		view: "/images/specs/views/noise-cancelling.webp",
		camera: { position: [-2.0, -0.7, 4.6], target: [-0.85, -0.9, 0.25] },
		hotspots: [
			{ x: 0.152, y: 0.66 },
			{ x: 0.38, y: 0.595 },
		],
		focus: { x: 0.32, y: 0.61, scale: 1.5 },
	},
	{
		id: "amplifier",
		index: "05",
		title: "Portable Headphone Amplifier",
		features: [
			"Built-in DAC/amplifier",
			"High impedance driver support",
			"Low distortion output",
			"Customizable EQ settings",
		],
		caption: "Tuned to keep the signal clean.",
		view: "/images/specs/views/amplifier.webp",
		camera: { position: [2.0, 0.15, -4.7], target: [0.65, -0.55, 0.05] },
		hotspots: [
			{ x: 0.213, y: 0.645 },
			{ x: 0.282, y: 0.646 },
		],
		focus: { x: 0.27, y: 0.64, scale: 1.7 },
	},
	{
		id: "processor",
		index: "06",
		title: "Processor/Transmitter",
		features: [
			"Advanced DSP chip",
			"Real-time audio processing",
			"Low-latency transmission",
			"Automatic gain control",
		],
		caption: "Real-time processing, without the lag.",
		view: "/images/specs/views/processor.webp",
		camera: { position: [-3.0, 0.2, 3.8], target: [-0.9, -0.8, 0.1] },
		hotspots: [
			{ x: 0.333, y: 0.755 },
			{ x: 0.635, y: 0.75 },
		],
		focus: { x: 0.45, y: 0.71, scale: 1.62 },
	},
	{
		id: "whats-in-box",
		index: "07",
		title: "What's In The Box",
		features: [
			"Wireless headphones",
			"USB-C charging cable",
			"3.5mm audio cable",
			"Carrying case",
			"Quick start guide",
		],
		caption: "Everything in the box.",
		view: "/images/specs/views/whats-in-box.webp",
		camera: { position: [0, 1.1, 10.2], target: [0, -0.2, 0] },
		hotspots: [],
		focus: { x: 0.5, y: 0.52, scale: 1.04 },
	},
];
