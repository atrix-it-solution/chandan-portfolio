import { notFound } from "next/navigation";
import Nav from "@/components/Nav";
import CategoryView from "@/components/work/CategoryView";
import { categories } from "@/content";

export const dynamicParams = false;

export function generateStaticParams() {
  return categories.map((c) => ({ category: c.slug }));
}

export async function generateMetadata({ params }: PageProps<"/work/[category]">) {
  const { category } = await params;
  const c = categories.find((x) => x.slug === category);
  return { title: c ? `${c.title} · Chandan` : "Work · Chandan", description: c?.blurb };
}

export default async function WorkCategory({ params }: PageProps<"/work/[category]">) {
  const { category } = await params;
  const c = categories.find((x) => x.slug === category);
  if (!c) notFound();
  return (
    <>
      <Nav />
      <main>
        <CategoryView slug={c.slug} />
      </main>
    </>
  );
}
