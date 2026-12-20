export type SpecCamera = {
	position: [number, number, number];
	target: [number, number, number];
};

export type SpecItem = {
	id: string;
	index: string;
	title: string;
	features: string[];
	caption: string;
	/** Pre-rendered still from the same 3D scene (fallback + poster) */
	view: string;
	imageAlt: string;
	/** Camera pose used by the live 3D viewer */
	camera: SpecCamera;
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
		imageAlt:
			"Halo headphones in the Cryo finish shown in a three-quarter studio view",
		camera: { position: [0, 0.15, 8.6], target: [0, -0.12, 0] },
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
		imageAlt: "Close-up of the right ear cup and its controls",
		camera: { position: [2.6, 0.1, 4.6], target: [0.95, -0.78, 0.15] },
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
		imageAlt: "Close-up of Halo's woven headband and aluminium frame",
		camera: { position: [1.0, 1.35, 4.8], target: [0.05, 1.05, 0] },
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
		imageAlt: "Close-up of the ear cushion and acoustic mesh",
		camera: { position: [-2.0, -0.7, 4.6], target: [-0.85, -0.9, 0.25] },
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
		imageAlt: "Close-up of the Halo ear cup and driver housing",
		camera: { position: [2.0, 0.15, -4.7], target: [0.65, -0.55, 0.05] },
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
		imageAlt: "Close-up of the left ear cup shell and hinge",
		camera: { position: [-3.0, 0.2, 3.8], target: [-0.9, -0.8, 0.1] },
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
		imageAlt: "Full view of the Halo headphones",
		camera: { position: [0, 1.1, 10.2], target: [0, -0.2, 0] },
	},
];
