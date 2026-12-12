import {
  DM_Serif_Display,
  Space_Mono,
  Archivo,
  Noto_Sans_Gujarati,
} from "next/font/google";
export const fontDisplay = DM_Serif_Display({
  weight: "400",
  subsets: ["latin"],
  variable: "--font-display",
  display: "swap",
});
export const fontBody = Space_Mono({
  weight: ["400", "700"],
  subsets: ["latin"],
  variable: "--font-body",
  display: "swap",
});
export const fontUi = Archivo({
  weight: ["500", "800"],
  subsets: ["latin"],
  variable: "--font-ui",
  display: "swap",
});
export const fontGujarati = Noto_Sans_Gujarati({
  weight: ["400", "700"],
  subsets: ["gujarati"],
  variable: "--font-gujarati",
  display: "swap",
});
