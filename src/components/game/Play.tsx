import Reveal from "../Reveal";
import Breakout from "./Breakout";

export default function Play() {
  return (
    <section id="play" className="relative px-4 py-28 md:px-10 md:py-36">
      <div className="mx-auto max-w-[1100px]">
        <div className="label mb-4 flex items-center justify-center gap-2">
          <span className="h-1.5 w-1.5 rounded-full bg-accent" /> Interactive arcade session
        </div>
        <Reveal as="h2" by="chars" className="text-center font-display text-[clamp(2.2rem,5vw,4.8rem)] font-black uppercase tracking-[-0.04em] md:whitespace-nowrap">
          Break it if you can
        </Reveal>
        <p className="mx-auto mb-12 mt-3 max-w-md text-center text-sm text-muted">
          Smash the wall, then let&apos;s build something that doesn&apos;t break. Move with your mouse or arrow keys.
        </p>
        <Breakout />
      </div>
    </section>
  );
}
