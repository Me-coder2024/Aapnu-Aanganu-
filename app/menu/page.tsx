import { permanentRedirect } from "next/navigation";
export default function LegacyMenu() {
  permanentRedirect("/packages");
}
