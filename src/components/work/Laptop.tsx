import Image from "next/image";
import type { Project } from "@/content";
import MockScreen from "./MockScreen";

export function Screen({ p, sizes = "(min-width: 768px) 50vw, 100vw" }: { p: Project; sizes?: string }) {
  if (p.shot)
    return <Image src={p.shot} alt={`${p.name} screenshot`} fill sizes={sizes} className="object-cover object-top" />;
  return <MockScreen p={p} />;
}

export default function Laptop({ p, className = "" }: { p: Project; className?: string }) {
  return (
    <div className={`relative w-full ${className}`}>
      <div className="rounded-[16px] border border-white/10 bg-[#0c0c0e] p-[1.8%] shadow-[0_40px_80px_-30px_rgba(0,0,0,.75)]">
        <div className="relative aspect-[16/10] overflow-hidden rounded-[7px] bg-black">
          <div data-screen className="absolute inset-0">
            <Screen p={p} />
          </div>
        </div>
      </div>
      <div className="relative -mx-[3%] h-[12px] md:-mx-[5%] rounded-b-[16px] bg-gradient-to-b from-[#d4d4da] to-[#77777f]">
        <div className="absolute left-1/2 top-0 h-[5px] w-[16%] -translate-x-1/2 rounded-b-md bg-[#9a9aa2]" />
      </div>
    </div>
  );
}
