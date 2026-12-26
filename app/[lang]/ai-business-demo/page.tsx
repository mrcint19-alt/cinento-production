import { notFound } from "next/navigation";
import { locales, type Locale } from "../../../lib/ai-business-demo";
import BusinessCenter from "../dashboard/ai-business/business-center";

export const dynamic = "force-dynamic";
export const metadata = { title: "AI Business Center — Synthetic demo", robots: { index: false, follow: false } };
// Public link in Preview ONLY. Never expose the protected dashboard or live data here.
export default async function DemoPage({params}:{params:Promise<{lang:string}>}) {
  if (process.env.VERCEL_ENV !== "preview") notFound();
  const {lang} = await params;
  if (!locales.includes(lang as Locale)) notFound();
  return <BusinessCenter lang={lang as Locale} standaloneDemo/>;
}
