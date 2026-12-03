import Link from "next/link";
import { headers } from "next/headers";
import { auth } from "@/app/libs/auth";

const shortcuts = [
  {
    href: "/documents",
    category: "Votre bibliothèque",
    title: "Documents",
    description: "Ajoutez, consultez et organisez vos fichiers PDF.",
    icon: (
      <>
        <path d="M13 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V9z" />
        <path d="M13 2v7h7M8 13h8M8 17h8" />
      </>
    ),
  },
  {
    href: "/correspondants",
    category: "Votre réseau",
    title: "Correspondants",
    description: "Retrouvez les coordonnées et informations de vos contacts.",
    icon: (
      <>
        <path d="M16 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
        <circle cx="10" cy="7" r="4" />
        <path d="M20 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75" />
      </>
    ),
  },
  {
    href: "/pathologies",
    category: "Votre suivi",
    title: "Pathologies",
    description: "Gardez vos informations de suivi à portée de main.",
    icon: (
      <>
        <path d="M22 12h-4l-3 9L9 3l-3 9H2" />
      </>
    ),
  },
];

export default async function AccueilPage() {
  const session = await auth.api.getSession({ headers: await headers() });
  const firstName = session?.user.name?.trim().split(/\s+/)[0];

  return (
    <main className="relative flex-1 px-5 py-10 md:px-8 md:py-14">
      <div className="mx-auto w-full max-w-6xl">
        <section
          aria-labelledby="welcome-title"
          className="relative isolate overflow-hidden rounded-[2rem] border border-white/70 bg-white/75 px-7 py-10 shadow-[0_24px_70px_rgba(27,65,56,0.12)] backdrop-blur-xl md:px-12 md:py-14"
        >
          <div
            aria-hidden="true"
            className="absolute -right-20 -top-28 -z-10 size-80 rounded-full bg-[#b9e8d2]/60 blur-3xl"
          />
          <div
            aria-hidden="true"
            className="absolute -bottom-36 right-1/4 -z-10 size-72 rounded-full bg-[#c4eeee]/70 blur-3xl"
          />
          <div className="max-w-3xl">
            <p className="mb-5 inline-flex items-center gap-2 rounded-full border border-[#1e7b6d]/15 bg-[#1e7b6d]/8 px-4 py-2 text-sm font-semibold tracking-wide text-[#145249]">
              <span
                aria-hidden="true"
                className="size-2 rounded-full bg-[#20aaac]"
              />
              LA DOC DU DOC
            </p>
            <h1
              id="welcome-title"
              className="text-4xl font-semibold leading-tight tracking-tight text-[#173b34] md:text-6xl"
            >
              {session
                ? `Bonjour${firstName ? ` ${firstName}` : ""},`
                : "Bienvenue dans votre espace"}
              <span className="mt-1 block text-[#1e7b6d]">
                {session ? "que souhaitez-vous faire ?" : "La doc du Doc"}
              </span>
            </h1>
            <p className="mt-5 max-w-2xl text-base leading-7 text-[#526761] md:text-lg">
              {session
                ? "Retrouvez vos documents, vos correspondants et vos informations de suivi au même endroit."
                : "Un espace simple pour retrouver vos documents, vos correspondants et vos informations de suivi."}
            </p>
            {!session && (
              <div className="mt-8 flex flex-wrap gap-3">
                <Link
                  href="/signin"
                  className="inline-flex items-center justify-center rounded-full bg-[#1e7b6d] px-6 py-3 font-semibold text-white shadow-lg shadow-[#1e7b6d]/20 transition hover:-translate-y-0.5 hover:bg-[#145249]"
                >
                  Se connecter
                </Link>
                <Link
                  href="/signup"
                  className="inline-flex items-center justify-center rounded-full border border-[#1e7b6d]/25 bg-white/70 px-6 py-3 font-semibold text-[#145249] transition hover:-translate-y-0.5 hover:bg-white"
                >
                  S&apos;inscrire
                </Link>
              </div>
            )}
          </div>
          <div
            aria-hidden="true"
            className="pointer-events-none absolute bottom-8 right-10 hidden size-36 items-center justify-center rounded-full border border-[#1e7b6d]/10 bg-white/35 md:flex"
          >
            <div className="flex size-24 items-center justify-center rounded-full border border-white/80 bg-gradient-to-br from-[#d8f1df] to-[#b4e3d4] text-[#1e7b6d] shadow-inner">
              <svg
                viewBox="0 0 48 48"
                fill="none"
                className="size-12"
                stroke="currentColor"
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth="1.8"
              >
                <path d="M24 7c-7 0-12 5.5-12 12 0 8.5 12 22 12 22s12-13.5 12-22c0-6.5-5-12-12-12Z" />
                <path d="M24 13v12M18 19h12" />
              </svg>
            </div>
          </div>
        </section>

        {session && (
          <section aria-labelledby="shortcuts-title" className="mt-12 md:mt-16">
            <div className="mb-6 flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <p className="text-sm font-semibold uppercase tracking-[0.18em] text-[#1e7b6d]">
                  Votre espace
                </p>
                <h2
                  id="shortcuts-title"
                  className="mt-2 text-2xl font-semibold tracking-tight text-[#173b34] md:text-3xl"
                >
                  Tout ce dont vous avez besoin
                </h2>
              </div>
              <p className="max-w-md text-sm leading-6 text-[#526761]">
                Choisissez un espace pour continuer votre travail.
              </p>
            </div>

            <div className="grid gap-4 md:grid-cols-3">
              {shortcuts.map((shortcut) => (
                <Link
                  key={shortcut.href}
                  href={shortcut.href}
                  className="group rounded-3xl border border-white/80 bg-white/75 p-6 shadow-[0_12px_36px_rgba(27,65,56,0.08)] backdrop-blur-lg transition duration-200 hover:-translate-y-1 hover:border-[#1e7b6d]/25 hover:bg-white hover:shadow-[0_20px_44px_rgba(27,65,56,0.13)] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#1e7b6d]"
                >
                  <div className="flex items-start justify-between">
                    <span className="flex size-12 items-center justify-center rounded-2xl bg-[#e6f4eb] text-[#1e7b6d] transition-colors group-hover:bg-[#1e7b6d] group-hover:text-white">
                      <svg
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth="1.7"
                        className="size-6"
                        aria-hidden="true"
                      >
                        {shortcut.icon}
                      </svg>
                    </span>
                    <svg
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth="1.8"
                      className="mt-1 size-5 text-[#78918a] transition group-hover:translate-x-1 group-hover:text-[#1e7b6d]"
                      aria-hidden="true"
                    >
                      <path d="M5 12h14M13 6l6 6-6 6" />
                    </svg>
                  </div>
                  <p className="mt-6 text-xs font-semibold uppercase tracking-[0.16em] text-[#668078]">
                    {shortcut.category}
                  </p>
                  <h3 className="mt-2 text-xl font-semibold text-[#173b34]">
                    {shortcut.title}
                  </h3>
                  <p className="mt-2 min-h-12 text-sm leading-6 text-[#526761]">
                    {shortcut.description}
                  </p>
                </Link>
              ))}
            </div>
          </section>
        )}
      </div>
    </main>
  );
}
