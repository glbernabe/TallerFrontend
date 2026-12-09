"use client";

import Image from "next/image";
import { useEffect, useState } from "react";

const slides = [
    {
        src: "/content/images/history/Entrada_taller.jpeg",
        alt: "Exterior de las instalaciones de Auto-Talleres Orihuela.",
    },
    {
        src: "/content/images/history/Entrada2_taller.jpeg",
        alt: "Fachada de Auto-Talleres Orihuela.",
    },
    {
        src: "/content/images/history/Daimler_taller.jpeg",
        alt: "Instalaciones y zona de trabajo de Daimler Truck.",
    },
    {
        src: "/content/images/history/Fuso_taller.jpeg",
        alt: "Zona de talleres y servicio FUSO.",
    },
];

export default function HistoryHeroCarousel() {
    const [activeIndex, setActiveIndex] = useState(0);
    const [isPaused, setIsPaused] = useState(false);

    function showPrevious() {
        setActiveIndex(
            (current) => (current - 1 + slides.length) % slides.length
        );
    }

    function showNext() {
        setActiveIndex(
            (current) => (current + 1) % slides.length
        );
    }

    useEffect(() => {
        const prefersReducedMotion = window.matchMedia(
            "(prefers-reduced-motion: reduce)"
        ).matches;

        if (isPaused || prefersReducedMotion) {
            return;
        }

        const intervalId = window.setInterval(() => {
            setActiveIndex(
                (current) => (current + 1) % slides.length
            );
        }, 6500);

        return () => {
            window.clearInterval(intervalId);
        };
    }, [isPaused]);

    function handleBlur(
        event: React.FocusEvent<HTMLElement>
    ) {
        const nextTarget = event.relatedTarget;

        if (
            !(nextTarget instanceof Node) ||
            !event.currentTarget.contains(nextTarget)
        ) {
            setIsPaused(false);
        }
    }

    return (
        <section
            aria-label="Carrusel de fotografías de las instalaciones"
            aria-roledescription="carrusel"
            className="w-full min-w-0"
            onMouseEnter={() => setIsPaused(true)}
            onMouseLeave={() => setIsPaused(false)}
            onFocusCapture={() => setIsPaused(true)}
            onBlurCapture={handleBlur}
        >
            {/* CARRUSEL */}

            <div className="group relative aspect-[4/3] w-full overflow-hidden border border-white/15 bg-neutral-900 shadow-[0_24px_70px_rgba(0,0,0,0.3)]">

                {/* PISTA DE DESLIZAMIENTO */}

                <div
                    className="
                        absolute
                        inset-0
                        flex
                        h-full
                        transition-transform
                        duration-700
                        ease-in-out
                        motion-reduce:transition-none
                    "
                    style={{
                        width: `${slides.length * 100}%`,
                        transform: `translateX(-${
                            (activeIndex * 100) / slides.length
                        }%)`,
                    }}
                >
                    {slides.map((slide, index) => (
                        <div
                            key={slide.src}
                            className="relative h-full shrink-0"
                            style={{
                                width: `${100 / slides.length}%`,
                            }}
                            aria-hidden={activeIndex !== index}
                        >
                            <Image
                                src={slide.src}
                                alt={slide.alt}
                                fill
                                priority={index === 0}
                                sizes="(min-width: 1024px) 52vw, 100vw"
                                className="object-cover"
                            />
                        </div>
                    ))}
                </div>

                {/* SUPERPOSICIÓN */}

                <div className="pointer-events-none absolute inset-0 z-[1] bg-gradient-to-t from-black/20 via-transparent to-black/5" />

                {/* ANTERIOR */}

                <button
                    type="button"
                    onClick={showPrevious}
                    aria-label="Mostrar fotografía anterior"
                    className="
                        absolute
                        left-4
                        top-1/2
                        z-10
                        flex
                        size-11
                        -translate-y-1/2
                        items-center
                        justify-center
                        rounded-full
                        border
                        border-white/25
                        bg-black/55
                        text-white
                        shadow-lg
                        backdrop-blur-sm
                        transition-all
                        duration-200
                        hover:scale-105
                        hover:bg-black/80
                        active:scale-95
                        focus-visible:outline-none
                        focus-visible:ring-2
                        focus-visible:ring-white
                    "
                >
                    <svg
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="1.8"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        aria-hidden="true"
                        className="size-5"
                    >
                        <path d="m15 18-6-6 6-6" />
                    </svg>
                </button>

                {/* SIGUIENTE */}

                <button
                    type="button"
                    onClick={showNext}
                    aria-label="Mostrar fotografía siguiente"
                    className="
                        absolute
                        right-4
                        top-1/2
                        z-10
                        flex
                        size-11
                        -translate-y-1/2
                        items-center
                        justify-center
                        rounded-full
                        border
                        border-white/25
                        bg-black/55
                        text-white
                        shadow-lg
                        backdrop-blur-sm
                        transition-all
                        duration-200
                        hover:scale-105
                        hover:bg-black/80
                        active:scale-95
                        focus-visible:outline-none
                        focus-visible:ring-2
                        focus-visible:ring-white
                    "
                >
                    <svg
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="1.8"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        aria-hidden="true"
                        className="size-5"
                    >
                        <path d="m9 18 6-6-6-6" />
                    </svg>
                </button>
            </div>

            {/* INDICADORES */}

            <div className="mt-5 flex items-center justify-between gap-4">
                <div
                    role="group"
                    aria-label="Seleccionar fotografía"
                    className="flex items-center gap-2"
                >
                    {slides.map((slide, index) => (
                        <button
                            key={slide.src}
                            type="button"
                            onClick={() => setActiveIndex(index)}
                            aria-label={`Mostrar fotografía ${index + 1} de ${slides.length}`}
                            aria-pressed={activeIndex === index}
                            className={`
                                h-1.5
                                rounded-full
                                transition-all
                                duration-300
                                focus-visible:outline-none
                                focus-visible:ring-2
                                focus-visible:ring-white
                                focus-visible:ring-offset-2
                                focus-visible:ring-offset-black
                                ${
                                    activeIndex === index
                                        ? "w-9 bg-white"
                                        : "w-3 bg-white/35 hover:bg-white/70"
                                }
                            `}
                        />
                    ))}
                </div>

                <span className="font-sans text-xs font-medium tabular-nums tracking-[0.16em] text-white/55">
                    {String(activeIndex + 1).padStart(2, "0")}
                    {" / "}
                    {String(slides.length).padStart(2, "0")}
                </span>
            </div>
        </section>
    );
}
