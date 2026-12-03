import { motion } from "framer-motion";

const clinicWordmark = "/assets/logo-text-crop-Bpts9NDU.webp";

const toothLogo = "/assets/logo-tooth-crop-HmZWkA58.webp";
const heroManVertical = "/assets/hombre_sonriente_inicio_fondo.webp";
const heroManHorizontal = "/assets/hombre_sonriente_inicio_fondo_2.webp";

/** Conserva los resaltados en color de la frase original del hero. */
function HeroText({ text }) {
  const markers = ["comodidad", "confianza", "experiencia única"];
  let nodes = [text];

  markers.forEach((marker) => {
    nodes = nodes.flatMap((node) => {
      if (typeof node !== "string") return [node];
      const index = node.toLowerCase().indexOf(marker);
      if (index === -1) return [node];
      const before = node.slice(0, index);
      const match = node.slice(index, index + marker.length);
      const after = node.slice(index + marker.length);
      return [
        before,
        <span key={marker} className={marker === "confianza" ? "text-violet-700" : "text-blue-700"}>
          {match}
        </span>,
        after
      ].filter((part) => part !== "");
    });
  });

  return nodes.map((node, index) => (typeof node === "string" ? <span key={index}>{node}</span> : node));
}

export default function HeroSection({ clinic }) {
  const heroHighlights = [
  ["Tecnología", "Avanzada", "M11 15.5h7 18l3-2.6M5.5 9.8l3.1 2.6L18.5 5"],
  [
    "Atención",
    "Personalizada",
    "M16 11c1.7 0 3-1.3 3-3s-1.3-3-3-3-3 1.3-3 3 1.3 3 3 3ZM8 12c1.4 0 2.5-1.1 2.5-2.5S9.4 7 8 7 5.5 8.1 5.5 9.5 6.6 12 8 12Zm8 2c-2.7 0-5 1.4-5 3.2V19h10v-1.8c0-1.8-2.3-3.2-5-3.2Zm-8 .5c-2.2 0-4 1.1-4 2.6V19h5v-1.8c0-.9.4-1.8 1-2.5-.6-.1-1.3-.2-2-.2Z",
  ],
  [
    "Seguridad y",
    "Confianza",
    "M12 3l7 3v5c0 4.4-2.9 8.4-7 9.8-4.1-1.4-7-5.4-7-9.8V6l7-3Zm3.4 6.7-4.2 4.2-1.8-1.8L8 13.5l3.2 3.2 5.6-5.6-1.4-1.4Z",
  ],
];

  return (
    <section id="inicio" className="relative min-h-screen overflow-hidden bg-[#f7faff] text-slate-950">
      <div className="absolute inset-0">
        <picture className="absolute inset-0">
          <source media="(max-width: 1023px)" srcSet={heroManVertical} />
          <img
            src={heroManHorizontal}
            alt={`Paciente sonriendo en ${clinic?.name || "Dental Cabanillas"}`}
            className="hero-man-photo absolute inset-0 h-full w-full object-cover"
          />
        </picture>
        <div className="hero-shade absolute inset-0" />
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_78%_42%,rgba(37,99,235,0.26),transparent_34%),radial-gradient(circle_at_9%_18%,rgba(147,197,253,0.32),transparent_26%)]" />
        <div className="absolute right-0 top-0 h-full w-[45%] bg-gradient-to-l from-blue-700/18 via-blue-400/8 to-transparent" />
      </div>
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="absolute -left-28 bottom-[-12rem] h-[23rem] w-[45rem] rounded-[50%] border-4 border-blue-600/70" />
        <div className="absolute right-[18%] top-[6%] h-[58rem] w-[58rem] rounded-full border border-blue-700/15" />
        <div className="absolute left-8 top-56 grid grid-cols-7 gap-4 opacity-35">
          {Array.from({
            length: 42,
          }).map((particle, index) => (
            <span key={index} className="h-1.5 w-1.5 rounded-full bg-blue-500/45" />
          ))}
        </div>
        <div className="absolute right-[26%] top-[21%] h-24 w-[1px] rotate-45 bg-gradient-to-b from-transparent via-blue-600/35 to-transparent" />
      </div>
      <div className="relative z-10 mx-auto flex min-h-screen w-full max-w-[92rem] items-center px-6 pb-14 pt-36 md:px-10 lg:pt-32">
        <motion.div
          initial={{
            opacity: 0,
            y: 28,
          }}
          animate={{
            opacity: 1,
            y: 0,
          }}
          transition={{
            duration: 0.85,
            ease: "easeOut",
          }}
          className="w-full"
        >
          <div className="hero-copy flex flex-col items-start text-left">
            <img
              src={clinic?.images?.logoText || clinic?.logoText || clinicWordmark}
              alt={`${clinic?.name || "Dental Cabanillas"} - Consigue tu sonrisa perfecta`}
              className="hero-logo drop-shadow-[0_12px_28px_rgba(37,99,235,0.18)]"
            />
            <p className="mt-7 max-w-[690px] font-manrope text-base font-extrabold leading-8 text-slate-900 md:text-lg lg:text-xl">
              {clinic?.content?.heroTitle ? (
                <HeroText text={clinic.content.heroTitle} />
              ) : (
                <>
                  Atención integral en todas las especialidades odontológicas, respaldada por tecnología moderna,
                  tratamientos personalizados y ambientes diseñados para brindarte{" "}
                  <span className="text-blue-700">comodidad</span>
                  {", "}
                  <span className="text-violet-700">confianza</span>
                  {" y una"} <span className="text-blue-700">experiencia única.</span>
                </>
              )}
            </p>
            <div className="mt-8 flex w-full flex-col justify-start gap-4 sm:flex-row">
              <a
                href={clinic?.whatsapp || clinic?.whatsappUrl || "#contacto"}
                target="_blank"
                rel="noreferrer"
                className="group inline-flex items-center justify-center gap-3 rounded-full bg-gradient-to-r from-blue-600 via-blue-600 to-violet-700 px-8 py-4 text-sm font-extrabold text-white shadow-2xl shadow-blue-700/30 transition-all duration-300 hover:-translate-y-1 hover:shadow-blue-500/45"
              >
                <svg
                  viewBox="0 0 24 24"
                  className="h-5 w-5"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                >
                  <path d="M7 3v3M17 3v3M4 9h16M5 5h14a1 1 0 0 1 1 1v13a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1Z" />
                </svg>
                Reservar cita
                <span className="transition-transform duration-300 group-hover:translate-x-1">→</span>
              </a>
              <a
                href="#tratamientos"
                className="inline-flex items-center justify-center gap-3 rounded-full border border-blue-600/35 bg-white/72 px-8 py-4 text-sm font-extrabold text-slate-950 shadow-xl shadow-blue-950/5 backdrop-blur-xl transition-all duration-300 hover:-translate-y-1 hover:border-blue-600 hover:bg-white hover:text-blue-700"
              >
                <svg
                  viewBox="0 0 24 24"
                  className="h-5 w-5"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                >
                  <path d="M12 21c-3.5-4.5-6-8-6-12.2C6 5.6 8.3 3 11 3c.8 0 1.5.2 2 .7.5-.5 1.2-.7 2-.7 2.7 0 5 2.6 5 5.8 0 4.2-2.5 7.7-6 12.2-.5.7-1.5.7-2 0Z" />
                </svg>
                Ver tratamientos<span>›</span>
              </a>
            </div>
            <div className="mt-10 grid w-full max-w-[700px] grid-cols-1 gap-4 lg:grid-cols-3">
              {heroHighlights.map(([firstLine, secondLine, iconPath]) => (
                <div
                  key={`${firstLine}-${secondLine}`}
                  className="flex items-center justify-start gap-3 rounded-3xl bg-white/55 px-4 py-3 text-left shadow-sm shadow-blue-950/5 backdrop-blur-sm"
                >
                  <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border border-blue-200/70 bg-white text-blue-700 shadow-sm">
                    <svg
                      viewBox="0 0 24 24"
                      className="h-7 w-7"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.8"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <path d={iconPath} />
                    </svg>
                  </span>
                  <span className="font-manrope text-sm font-extrabold leading-5 text-slate-900">
                    {firstLine}
                    <br />
                    {secondLine}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </motion.div>
      </div>
      <img
        src={clinic?.images?.logoTooth || clinic?.logoTooth || toothLogo}
        alt=""
        aria-hidden="true"
        className="hero-tooth-logo hidden lg:block"
      />
    </section>
  );
}
