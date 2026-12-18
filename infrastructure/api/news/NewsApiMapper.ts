import type { News } from "@/core/news/domain/News";
import { getPublicAssetUrl } from "../ApiClient";
import type { ApiNews } from "./NewsApiTypes";

function mapExternalUrl(value: string | null | undefined): string | null {
    if (!value) return null;

    try {
        const url = new URL(value);

        if (url.protocol !== "https:" && url.protocol !== "http:") {
            return null;
        }

        if (url.username || url.password) {
            return null;
        }

        return url.toString();
    } catch {
        return null;
    }
}

export function mapApiNews(news: ApiNews): News {
    const media = news.archivo_multimedia;

    return {
        id: String(news.id),
        title: news.titulo,
        slug: news.identificador_url,
        summary: news.resumen,
        content: Array.isArray(news.contenido) ? news.contenido : [],
        externalUrl: mapExternalUrl(news.url_externa),
        image: media?.url_publica
            ? {
                  url: getPublicAssetUrl(media.url_publica),
                  alt: media.texto_alternativo?.trim() || news.titulo,
                  width: media.ancho_pixeles ?? 1200,
                  height: media.alto_pixeles ?? 675,
              }
            : null,
        publishedAt: news.fecha_publicacion,
    };
}
