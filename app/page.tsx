import Shell from "@/components/Shell";
import Hero from "@/components/Hero";
import Villas from "@/components/Villas";
import { Resort, Spa, Location } from "@/components/Sections";
import Dining from "@/components/Dining";
import Experiences from "@/components/Experiences";
import Weddings from "@/components/Weddings";
import Offers from "@/components/Offers";

export default function Page() {
  return (
    <Shell>
      <Hero />
      <Resort />
      <Villas />
      <Dining />
      <Spa />
      <Experiences />
      <Weddings />
      <Offers />
      <Location />
    </Shell>
  );
}
