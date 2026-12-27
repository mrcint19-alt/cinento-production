/*
File: app/[lang]/layout.tsx
Version: v2.1 CLEAN LANGUAGE LAYOUT
Updated: 2026-04-29 [Europe/Istanbul]
Status: HEADER/FOOTER DISABLED HERE BECAUSE PAGE HAS INTERNAL HEADER/FOOTER
*/

import FloatingAssistant from "./assistant/floating-assistant";
import {aiPreviewEnabled} from "../../lib/website-assistant-ai";
import {advisorEnabled} from "../../lib/website-advisor";

export default function LangLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}{advisorEnabled(process.env.VERCEL_ENV,process.env.NODE_ENV,process.env.CINENTO_AI_DEMO_LOCAL)&&<FloatingAssistant aiAvailable={aiPreviewEnabled(process.env)}/>}</>;
}
