export default function Home() {
  return (
    <main className="flex min-h-screen flex-col items-center px-6 py-16 backdrop-blur-md">
      <section
        aria-labelledby="home-title"
        className="flex w-full flex-col items-center"
      >
        <h1
          id="home-title"
          className="max-w-4xl text-center text-5xl font-bold text-(--foreground) md:text-7xl"
        >
          Bienvenue sur l&apos;application de gestion de documents
        </h1>
        <p className="mt-4 max-w-2xl text-center text-lg">
          Ajoutez vos fichiers PDF, consultez-les et supprimez-les depuis votre espace.
        </p>
      </section>
    </main>
  );
}   
