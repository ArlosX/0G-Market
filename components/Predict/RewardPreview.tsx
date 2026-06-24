import { rewardFor } from "@/lib/excitement-mock";

/** Live preview of the points you'd win, with the difficulty multiplier. */
export default function RewardPreview({
  stake,
  up,
  direction,
}: {
  stake: number;
  up: number;
  direction: "up" | "down";
}) {
  const { reward, mult } = rewardFor(stake, up, direction);
  return (
    <div className="glass glass-rainbow flex items-center justify-between p-4">
      <div>
        <div className="text-xs text-foreground/60">If you&apos;re right</div>
        <div className="text-xs text-foreground/50">
          ×{mult.toFixed(2)} difficulty
        </div>
      </div>
      <div className="rainbow-text text-3xl font-bold">+{reward}</div>
    </div>
  );
}
