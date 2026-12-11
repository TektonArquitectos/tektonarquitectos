import { Metadata } from "next";
import ProyectosIndice from "./PageClient";
import { aIndice } from "@/lib/indice";
import BreadcrumbJsonLd from "@/components/seo/BreadcrumbJsonLd";
import { getPublicProjects } from "@/lib/projects";

// El índice va en el HTML inicial y se genera en cada visita con los datos de la base:
// así lo que se publica o retira en /admin se ve al momento.
export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Proyectos de arquitectura y construcción en Hidalgo",
  description:
    "Casos de Tekton Arquitectos: qué necesitaba cada cliente, qué parte del proyecto desarrollamos y cómo se documentó. Vivienda, comercio, industria y obra pública en Hidalgo.",
  alternates: { canonical: "/proyectos" },
  openGraph: {
    title: "Proyectos de arquitectura y construcción | Tekton Arquitectos",
    description: "Encuentra un caso parecido al tuyo: vivienda, comercio, industria y obra pública en Hidalgo.",
    url: "/proyectos",
    images: [{ url: "/images/og-image.jpg", alt: "Proyectos de Tekton Arquitectos en Hidalgo" }],
  },
};

export default async function ProyectosPage() {
  const proyectos = (await getPublicProjects()).map(aIndice);
  return (
    <>
      <BreadcrumbJsonLd items={[{ name: "Proyectos", path: "/proyectos" }]} />
      <ProyectosIndice proyectos={proyectos} />
    </>
  );
}
