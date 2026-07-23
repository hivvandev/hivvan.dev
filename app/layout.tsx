import type { ReactNode } from "react";
import type { Metadata } from "next";
import { AppShell } from "@/components/AppShell";
import { siteMeta } from "@/lib/site";
import {
  ibmPlexMono,
  jetBrainsMono,
  silkscreen,
  tektur,
} from "./fonts";
import "./globals.css";

const fontClassNames = [
  jetBrainsMono.variable,
  ibmPlexMono.variable,
  tektur.variable,
  silkscreen.variable,
  jetBrainsMono.className,
].join(" ");

export const metadata: Metadata = {
  metadataBase: new URL(siteMeta.url),
  title: {
    default: siteMeta.title,
    template: "%s · Héctor Vargas",
  },
  description: siteMeta.description,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: ReactNode;
}>) {
  return (
    <html lang="en">
      <body className={fontClassNames}>
        <AppShell>
          {children}
        </AppShell>
      </body>
    </html>
  );
}
