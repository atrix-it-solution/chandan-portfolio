import Nav from "@/components/Nav";
import Preloader from "@/components/Preloader";
import Hero from "@/components/hero/Hero";
import About from "@/components/about/About";
import StackMarquee from "@/components/StackMarquee";
import Doors from "@/components/doors/Doors";
import FeaturedWork from "@/components/work/FeaturedWork";
import Timeline from "@/components/Timeline";
import Play from "@/components/game/Play";
import Contact from "@/components/Contact";
import HashScroll from "@/components/HashScroll";
import Safe from "@/components/Safe";

// Every section sits in its own <Safe> boundary: one broken section must never take the whole site down.
export default function Home() {
  return (
    <>
      <Safe name="Preloader"><Preloader /></Safe>
      <Safe name="HashScroll"><HashScroll /></Safe>
      <Safe name="Nav"><Nav /></Safe>
      <main>
        <Safe name="Hero"><Hero /></Safe>
        <Safe name="About"><About /></Safe>
        <Safe name="StackMarquee"><StackMarquee /></Safe>
        <Safe name="Doors"><Doors /></Safe>
        <Safe name="FeaturedWork"><FeaturedWork /></Safe>
        <Safe name="Timeline"><Timeline /></Safe>
        <Safe name="Play"><Play /></Safe>
        <Safe name="Contact"><Contact /></Safe>
      </main>
    </>
  );
}
