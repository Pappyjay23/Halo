import type { Metadata, Viewport } from "next";
import {
	DM_Sans,
	Geist_Mono,
	Manrope,
	Plus_Jakarta_Sans,
} from "next/font/google";

import { Toaster } from "sonner";
import "./globals.css";

const plusJakartaSans = Plus_Jakarta_Sans({
	variable: "--font-plus-jakarta-sans",
	subsets: ["latin"],
	display: "swap",
});

const manrope = Manrope({
	variable: "--font-manrope",
	subsets: ["latin"],
	display: "swap",
});

const dmSans = DM_Sans({
	variable: "--font-dm-sans",
	subsets: ["latin"],
	display: "swap",
});

const geistMono = Geist_Mono({
	variable: "--font-geist-mono",
	subsets: ["latin"],
	display: "swap",
});

const siteUrl = "https://halo-vp.vercel.app";

export const metadata: Metadata = {
	metadataBase: new URL(siteUrl),
	title: "Halo — Premium Headphones",
	description:
		"Halo headphones deliver immersive sound, premium design, and next-level comfort. Redefine how you listen—experience Halo today.",

	openGraph: {
		title: "Halo — Premium Headphones",
		description:
			"Discover Halo headphones: immersive sound, premium design, and ultimate comfort. Redefine your listening experience.",
		url: "/",
		siteName: "Halo",
		images: [
			{
				url: "/og-image.png",
				width: 1200,
				height: 630,
				alt: "Halo Headphones",
			},
		],
		locale: "en_US",
		type: "website",
	},

	twitter: {
		card: "summary_large_image",
		title: "Halo — Premium Headphones",
		description:
			"Premium sound. Iconic design. Meet Halo headphones—the ultimate way to experience music.",
		images: ["/og-image.png"],
	},

	icons: {
		icon: "/favicon.ico",
	},
};

export const viewport: Viewport = {
	themeColor: "#02000f",
	colorScheme: "dark",
};

/**
 * Chooses the entrance mode before first paint so the veil never flashes:
 *  - static: reduced motion or non-home routes (no veil)
 *  - hero:   returning visit in this session or a deep link (no veil)
 *  - intro:  first visit this session (aperture veil plays)
 */
const entryBoot = `(function(){try{var root=document.documentElement;var entry="static";try{var reduced=window.matchMedia("(prefers-reduced-motion: reduce)").matches;var seen=false;try{seen=sessionStorage.getItem("halo.entry.seen")==="1";}catch(e){}var hash=window.location.hash&&window.location.hash!=="#";var onHome=window.location.pathname.replace(/\\/+$/,"")==="";if(reduced||!onHome){entry="static";}else if(hash||seen){entry="hero";}else{entry="intro";try{sessionStorage.setItem("halo.entry.seen","1");}catch(e){}}}catch(e){entry="static";}root.dataset.entry=entry;}catch(e){document.documentElement.dataset.entry="static";}})();`;

export default function RootLayout({
	children,
}: Readonly<{
	children: React.ReactNode;
}>) {
	return (
		<html lang='en' suppressHydrationWarning>
			<body
				className={`${geistMono.variable} ${dmSans.variable} ${manrope.variable} ${plusJakartaSans.variable} antialiased`}>
				<script dangerouslySetInnerHTML={{ __html: entryBoot }} />
				{children}
				<Toaster
					position='top-center'
					toastOptions={{
						style: {
							background: "transparent",
							border: "none",
							boxShadow: "none",
						},
					}}
				/>
			</body>
		</html>
	);
}
