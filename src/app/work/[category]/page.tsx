import { notFound } from "next/navigation";
import Nav from "@/components/Nav";
import CategoryView from "@/components/work/CategoryView";
import Safe from "@/components/Safe";
import { categories } from "@/content";

export const dynamicParams = false;

export function generateStaticParams() {
  return categories.map((c) => ({ category: c.slug }));
}

const shareImage = { url: "/opengraph-image.jpg", width: 1200, height: 630, alt: "Chandan, Full Stack Developer" };

export async function generateMetadata({ params }: PageProps<"/work/[category]">) {
  const { category } = await params;
  const c = categories.find((x) => x.slug === category);
  const title = c ? `${c.title} · Chandan` : "Work · Chandan";
  return {
    title,
    description: c?.blurb,
    alternates: { canonical: `/work/${category}/` },
    // A page-level openGraph replaces the root one, so repeat the share image here.
    openGraph: { title, description: c?.blurb, url: `/work/${category}/`, images: [shareImage] },
    twitter: { card: "summary_large_image", title, description: c?.blurb, images: [shareImage] },
  };
}

export default async function WorkCategory({ params }: PageProps<"/work/[category]">) {
  const { category } = await params;
  const c = categories.find((x) => x.slug === category);
  if (!c) notFound();
  return (
    <>
      <Safe name="Nav"><Nav /></Safe>
      <main>
        <Safe name="CategoryView"><CategoryView slug={c.slug} /></Safe>
      </main>
    </>
  );
}
