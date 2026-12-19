export type ColorwayId = "cryo" | "titanium" | "sand" | "phantom" | "solar";

export type Colorway = {
	id: ColorwayId;
	index: string;
	label: string;
	/** Swatch shown in colour pickers */
	swatch: string;
	/** Halo accent colour used across the interface */
	halo: string;
	/** Same accent as space-separated RGB channels for alpha composition */
	haloRgb: string;
	/** Short material note */
	finish: string;
};

export const colorways: Colorway[] = [
	{
		id: "cryo",
		index: "01",
		label: "Cryo",
		swatch: "#B0C4CD",
		halo: "#a9d6f5",
		haloRgb: "169 214 245",
		finish: "Anodised aluminium · ice-grey knit",
	},
	{
		id: "titanium",
		index: "02",
		label: "Titanium",
		swatch: "#626973",
		halo: "#c9d1dc",
		haloRgb: "201 209 220",
		finish: "Brushed titanium · graphite knit",
	},
	{
		id: "sand",
		index: "03",
		label: "Sand",
		swatch: "#DFD3C7",
		halo: "#e8d7c3",
		haloRgb: "232 215 195",
		finish: "Warm ceramic coat · bone knit",
	},
	{
		id: "phantom",
		index: "04",
		label: "Phantom",
		swatch: "#CBC2D7",
		halo: "#cbbde8",
		haloRgb: "203 189 232",
		finish: "Vapour violet · lavender knit",
	},
	{
		id: "solar",
		index: "05",
		label: "Solar",
		swatch: "#EABCAC",
		halo: "#f2b49a",
		haloRgb: "242 180 154",
		finish: "Solar coral · terracotta knit",
	},
];

export const defaultColorway = colorways[0];

export function getColorway(id: string | null | undefined): Colorway {
	return colorways.find((colorway) => colorway.id === id) ?? defaultColorway;
}
