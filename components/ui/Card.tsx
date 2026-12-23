import Image from "next/image";
import { Link } from "@/i18n/navigation";
import { routing } from "@/i18n/routing";

type InternalHref = Exclude<
    keyof typeof routing.pathnames,
    "/noticias/[slug]"
>;

type Props = {
    src: string;
    alt: string;
    title: string;
    description: string;
    href?: InternalHref;
    imageClassName?: string;
};

export default function Card({
    src,
    alt,
    title,
    description,
    href,
    imageClassName = "",
}: Props) {
    const content = (
        <article
            className="
                group
                overflow-hidden
                rounded-sm
                border
                border-white/30
                bg-black
                transition-all
                duration-300
                hover:border-white/50
            "
        >
            <div className="relative h-[420px] overflow-hidden">
                <Image
                    src={src}
                    alt={alt}
                    fill
                    sizes="
                        (min-width: 1024px) 29vw,
                        (min-width: 768px) calc(100vw - 3.5rem),
                        calc(100vw - 3rem)
                    "
                    className={`object-cover transition-all duration-500 group-hover:scale-105 ${imageClassName}`}
                    quality={75}
                />

                <div className="absolute inset-x-0 bottom-0 h-48 bg-gradient-to-t from-black via-black/80 to-transparent" />
            </div>

            <div className="flex flex-col gap-3 px-5 py-5">
                <h3 className="font-title text-[2rem] leading-tight text-white">
                    {title}
                </h3>

                <p className="font-text text-base leading-relaxed text-white/80">
                    {description}
                </p>
            </div>
        </article>
    );

    if (!href) {
        return content;
    }

    return (
        <Link href={href} className="block">
            {content}
        </Link>
    );
}
