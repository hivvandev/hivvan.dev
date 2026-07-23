import localFont from "next/font/local";

export const jetBrainsMono = localFont({
  src: "./fonts/JetBrainsMono-Variable.woff2",
  weight: "100 800",
  style: "normal",
  variable: "--font-jetbrains-mono",
  display: "swap",
});

export const ibmPlexMono = localFont({
  src: "./fonts/IBMPlexMono-SemiBold.woff2",
  weight: "600",
  style: "normal",
  variable: "--font-ibm-plex-mono",
  display: "swap",
});

export const tektur = localFont({
  src: "./fonts/Tektur-Variable.ttf",
  weight: "400 900",
  style: "normal",
  variable: "--font-tektur",
  display: "swap",
});

export const silkscreen = localFont({
  src: "./fonts/Silkscreen-Bold.ttf",
  weight: "700",
  style: "normal",
  variable: "--font-silkscreen",
  display: "swap",
  preload: false,
});
