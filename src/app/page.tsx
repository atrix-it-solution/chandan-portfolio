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

export default function Home() {
  return (
    <>
      <Preloader />
      <HashScroll />
      <Nav />
      <main>
        <Hero />
        <About />
        <StackMarquee />
        <Doors />
        <FeaturedWork />
        <Timeline />
        <Play />
        <Contact />
      </main>
    </>
  );
}
