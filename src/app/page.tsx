import Hero from "@/components/chapters/hero/hero";
import CTA from "@/components/sections/CTA/CTA";
import Footer from "@/components/sections/Footer/Footer";
import Highlights from "@/components/sections/Highlights/Highlights";
import Products from "@/components/sections/Products/Products";
import Specs from "@/components/sections/Specs/Specs";
import Testimonials from "@/components/sections/Testimonials/Testimonials";
import { SiteFrame } from "@/components/shared/site-frame";

export default function Home() {
	return (
		<SiteFrame>
			<Hero />
			<Specs />
			<Highlights />
			<Products />
			<Testimonials />
			<CTA />
			<Footer />
		</SiteFrame>
	);
}
