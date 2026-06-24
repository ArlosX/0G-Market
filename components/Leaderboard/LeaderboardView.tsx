// --- Mock data (wired to Supabase later) ---
const LEADERS = [
  { rank: 1, user: "viper", points: 9820, streak: 21 },
  { rank: 2, user: "luna", points: 8740, streak: 14 },
  { rank: 3, user: "degenX", points: 8110, streak: 9 },
  { rank: 4, user: "mochi", points: 6900, streak: 12 },
  { rank: 5, user: "kestrel", points: 6420, streak: 7 },
  { rank: 6, user: "nori", points: 5980, streak: 5 },
  { rank: 7, user: "ace_22", points: 5510, streak: 8 },
  { rank: 8, user: "quokka", points: 4990, streak: 3 },
  { rank: 9, user: "z3ro", points: 4500, streak: 6 },
  { rank: 10, user: "tako", points: 4120, streak: 4 },
];

const YOU = { rank: 42, user: "panda_77", points: 1240, streak: 5 };

function rankColor(rank: number) {
  switch (rank) {
    case 1:
      return "var(--c3)";
    case 2:
      return "var(--c5)";
    case 3:
      return "var(--c2)";
    default:
      return undefined;
  }
}

function Row({
  rank,
  user,
  points,
  streak,
  me,
}: {
  rank: number;
  user: string;
  points: number;
  streak: number;
  me?: boolean;
}) {
  return (
    <div
      className={`glass ${me ? "glass-rainbow" : ""} flex items-center gap-4 p-4`}
    >
      <div
        className="w-8 text-center text-lg font-bold"
        style={{ color: rankColor(rank) }}
      >
        {rank}
      </div>
      <div className="flex-1">
        <div className="font-bold">{user}</div>
        <div className="text-xs text-foreground/50">Streak {streak}</div>
      </div>
      <div className="rainbow-text text-lg font-bold tabular-nums">{points}</div>
    </div>
  );
}

export default function LeaderboardView() {
  return (
    <div className="mx-auto flex min-h-dvh max-w-2xl flex-col gap-3 px-5 pt-28 pb-12">
      <h1 className="text-2xl font-bold">
        <span className="rainbow-text">Leaderboard</span>
      </h1>

      {LEADERS.map((l) => (
        <Row key={l.rank} {...l} />
      ))}

      <div className="mt-2 text-xs font-semibold text-foreground/50">
        YOUR RANK
      </div>
      <Row {...YOU} me />
    </div>
  );
}
