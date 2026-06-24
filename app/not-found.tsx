import BackgroundVideo from "@/components/shared/BackgroundVideo";

export default function NotFound() {
  return (
    <main className="relative flex min-h-dvh w-full items-center justify-center px-6">
      <BackgroundVideo src="/videos/bg-loop.mp4" blur={8} />
      <div className="glass glass-rainbow flex max-w-sm flex-col items-center gap-4 p-8 text-center">
        <h1 className="rainbow-text text-5xl font-bold">404</h1>
        <p className="text-foreground/70">
          This page drifted off-chain — let&apos;s get you back
        </p>
        <a href="/" className="btn-iri px-6 py-3 font-semibold">
          Go home
        </a>
      </div>
    </main>
  );
}
