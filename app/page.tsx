import Header from "@/components/shared/Header";
import HeroVideo from "@/components/shared/HeroVideo";

export default function Home() {
  return (
    <main className="relative min-h-dvh w-full">
      <div className="absolute inset-0 overflow-hidden">
        <HeroVideo src="/videos/hero.mp4" />
      </div>
      <div className="absolute inset-0 bg-white/25" />

      <Header />

      <div className="relative z-10 flex min-h-dvh items-end justify-center px-6 pb-12 sm:pb-16">
        <div className="glass flex max-w-xl flex-col items-center gap-2 px-8 py-4 text-center">
          <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">
            Predict the market,
            <br />
            <span className="rainbow-text">climb the leaderboard</span>
          </h1>
          <p className="text-sm text-foreground/55 max-w-xs">
            Points-based crypto prediction — no real money, just skill
          </p>
          <a href="/auth" className="btn-iri btn-pulse mt-1 px-10 py-3.5 text-lg font-bold">
            Start playing →
          </a>
        </div>
      </div>
    </main>
  );
}
