import Portfolio from "@/components/Portfolio";
import { getContent } from "@/lib/content";

export const dynamic = "force-dynamic";

export default async function Home() {
  const content = await getContent();
  return <Portfolio content={content} />;
}
