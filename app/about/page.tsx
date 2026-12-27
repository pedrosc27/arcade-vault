import type { Metadata } from "next";

import { About } from "@/components/about";

export const metadata: Metadata = {
  title: "Acerca de · Arcade Vault",
  description: "Conoce la misión de Arcade Vault y escríbenos tus sugerencias.",
};

export default function AboutPage() {
  return <About />;
}
