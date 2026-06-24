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
          <span className="rainbow-text text-sm font-semibold tracking-wide uppercase">
            Built on 0G
          </span>
          <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">
            Predict the market
            <br />
            <span className="rainbow-text">Climb the leaderboard</span>
          </h1>
          <p className="text-foreground/75">
            A points-based prediction market with no real money, just skill
          </p>
          <ul className="flex flex-col gap-1 text-sm text-foreground/70">
            <li>Call the market each day, up or down</li>
            <li>Earn points by being right, harder calls pay more</li>
            <li>Keep your streak and climb the leaderboard</li>
            <li>Invite friends and earn a share of their points</li>
          </ul>
          <a href="/auth" className="btn-iri mt-1 px-8 py-3 text-lg">
            Start
          </a>
        </div>
      </div>
    </main>
  );
}
