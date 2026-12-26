import { notFound } from "next/navigation";
import { locales, type Locale } from "../../../../lib/ai-business-demo";
import BusinessCenter from "./business-center";

export const dynamic = "force-dynamic";
export const metadata = { title: "AI Business Center | CINENTO", robots: { index: false, follow: false } };
export default async function Page({ params }: { params: Promise<{lang:string}> }) {
  // Preview auth is enforced by the existing proxy. No server API or customer data in WP-01.
  const allowed = process.env.VERCEL_ENV === "preview" ||
    (process.env.NODE_ENV === "development" && process.env.CINENTO_AI_DEMO_LOCAL === "1");
  if (!allowed) notFound();
  const {lang} = await params;
  if (!locales.includes(lang as Locale)) notFound();
  return <BusinessCenter lang={lang as Locale}/>;
}
