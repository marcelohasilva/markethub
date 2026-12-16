"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";

const SLIDE_INTERVAL_MS = 4500;

type HomeCarouselSlide = {
  id: number;
  title: string;
  subtitle: string;
  cta: string;
  image: string;
  bgFrom: string;
  bgTo: string;
  position: string;
  fullBleed: boolean;
  href?: string;
};

const HomeCarousel = () => {
  const slides = useMemo<HomeCarouselSlide[]>(
    () => [
      {
        id: 1,
        title: "ANUNCIE SEUS PRODUTOS AQUI",
        subtitle: "Alcance milhares de clientes e aumente suas vendas.",
        cta: "COMECE AGORA",
        image: "/assets/anuncie-seus-produtos.jpeg",
        bgFrom: "#7026C9",
        bgTo: "#1A7FF0",
        position: "center",
        fullBleed: true,
        href: "/loja",
      },
      {
        id: 2,
        title: "OFERTAS\nDA SEMANA",
        subtitle: "ATE 50% OFF",
        cta: "VER OFERTAS",
        image: "/assets/ofertas-da-semana.jpeg",
        bgFrom: "#111A20",
        bgTo: "#3A342C",
        position: "center",
        fullBleed: true,
      },
      {
        id: 3,
        title: "NOVIDADES DA SEMANA",
        subtitle: "CONFIRA OS LANÇAMENTOS",
        cta: "CONFIRA AGORA",
        image: "/assets/novidades-semana.jpeg",
        bgFrom: "#F1F4F8",
        bgTo: "#E5EAF2",
        position: "center",
        fullBleed: true,
      },
      {
        id: 4,
        title: "OFERTAS\nEXCLUSIVAS",
        subtitle: "SÓ PARA VOCÊ",
        cta: "APROVEITE AGORA",
        image: "/assets/ofertas-exclusivas.jpeg",
        bgFrom: "#071E58",
        bgTo: "#0B8FFF",
        position: "center",
        fullBleed: true,
      },
      {
        id: 5,
        title: "VIVA O ESPORTE\nDO SEU JEITO",
        subtitle: "Seu ritmo, suas escolhas. Encontre sua próxima inspiração.",
        cta: "EXPLORE AGORA",
        image: "/assets/viva-esporte.jpeg",
        bgFrom: "#073A28",
        bgTo: "#145C3D",
        position: "center",
        fullBleed: true,
      },
    ],
    []
  );

  const [activeIndex, setActiveIndex] = useState(0);

  useEffect(() => {
    const id = window.setInterval(() => {
      setActiveIndex((current) => (current + 1) % slides.length);
    }, SLIDE_INTERVAL_MS);

    return () => window.clearInterval(id);
  }, [slides.length]);

  const goTo = (index: number) => {
    setActiveIndex(index % slides.length);
  };

  const prev = () => {
    setActiveIndex((current) => (current - 1 + slides.length) % slides.length);
  };

  const next = () => {
    setActiveIndex((current) => (current + 1) % slides.length);
  };

  const activeSlide = slides[activeIndex];
  const bannerImage = (
    <img
      src={activeSlide.image}
      alt={activeSlide.title.replace("\n", " ")}
      className="absolute inset-0 h-full w-full object-contain md:object-cover"
      style={{ objectPosition: "center 56%" }}
    />
  );

  return (
    <section className="w-full">
      <div
        className="relative aspect-[5/3] w-full overflow-hidden md:aspect-[10/3]"
        style={{
          backgroundImage: activeSlide.fullBleed
            ? undefined
            : `linear-gradient(90deg, ${activeSlide.bgFrom} 0%, ${activeSlide.bgFrom}DD 52%, ${activeSlide.bgTo} 100%)`,
          backgroundPosition: activeSlide.position,
          backgroundRepeat: "no-repeat",
          backgroundColor: activeSlide.bgFrom,
        }}
      >
        {activeSlide.fullBleed ? (
          activeSlide.href ? (
            <Link
              href={activeSlide.href}
              aria-label="Anuncie seus produtos na loja MarketHub"
              className="absolute inset-0 z-0"
            >
              {bannerImage}
            </Link>
          ) : (
            bannerImage
          )
        ) : (
          <div className="mx-auto grid h-full w-full max-w-[1400px] grid-cols-[1.15fr_0.85fr] gap-4 px-5 py-5 md:grid-cols-[1.1fr_0.9fr] md:px-10 md:py-6 lg:px-14">
            <div className="z-10 flex flex-col justify-center text-white">
              <h2 className="text-3xl md:text-5xl font-extrabold leading-tight whitespace-pre-line">
                {activeSlide.title}
              </h2>
              <p className="mt-2 text-sm md:text-xl tracking-wide text-white/90">
                {activeSlide.subtitle}
              </p>
              <button
                type="button"
                className="mt-5 inline-flex w-fit items-center justify-center rounded-full bg-white px-5 py-2.5 text-xs font-semibold uppercase text-[#1A4FC7] shadow-sm hover:opacity-90"
              >
                {activeSlide.cta}
              </button>
            </div>

            <div className="relative flex items-center justify-center">
              <div
                className="absolute h-52 w-52 rounded-full bg-white/10 blur-sm md:h-64 md:w-64"
                aria-hidden="true"
              />
              <img
                src={activeSlide.image}
                alt=""
                className="relative z-10 h-[82%] w-full object-contain drop-shadow-2xl"
              />
            </div>
          </div>
        )}

        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 z-10 h-12 bg-gradient-to-b from-transparent to-[#f8f9fc] md:h-20 dark:to-[#111]"
        />

        <button
          type="button"
          onClick={prev}
          aria-label="Slide anterior"
          className="absolute left-4 top-1/2 z-20 hidden h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full bg-white/25 text-white backdrop-blur hover:bg-white/40 lg:flex"
        >
          ‹
        </button>
        <button
          type="button"
          onClick={next}
          aria-label="Proximo slide"
          className="absolute right-4 top-1/2 z-20 hidden h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full bg-white/25 text-white backdrop-blur hover:bg-white/40 lg:flex"
        >
          ›
        </button>
      </div>

      <div className="mt-2 flex items-center justify-center gap-2">
        {slides.map((slide, index) => (
          <button
            key={slide.id}
            type="button"
            onClick={() => goTo(index)}
            aria-label={`Ir para o slide ${index + 1}`}
            className={`h-2.5 w-2.5 rounded-full transition ${
              index === activeIndex
                ? "bg-[#6F5AF5]"
                : "bg-gray-300 hover:bg-gray-400"
            }`}
          />
        ))}
      </div>
    </section>
  );
};

export default HomeCarousel;
