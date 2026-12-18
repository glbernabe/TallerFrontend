import { notFound, redirect } from "next/navigation";

import { getPathname } from "@/i18n/navigation";
import { getNewsBySlug } from "@/lib/news/newsDependencies";

type Props = {
    params: Promise<{
        locale: string;
        slug: string;
    }>;
};

/**
 * Compatibilidad con enlaces antiguos: las noticias ya no tienen una página
 * de detalle propia. La ficha redirige al sitio externo asociado a la noticia.
 */
export default async function NewsDetailRedirect({
    params,
}: Props) {
    const { locale, slug } = await params;
    const news = await getNewsBySlug.execute(slug);

    if (!news) {
        notFound();
    }

    if (!news.externalUrl) {
        redirect(getPathname({ locale: locale as "es" | "en" | "fr" | "de", href: "/noticias" }));
    }

    redirect(news.externalUrl);
}
