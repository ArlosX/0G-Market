/** Shows how the community is split between up and down. */
export default function CrowdMeter({ up }: { up: number }) {
  const down = 100 - up;
  return (
    <div className="flex flex-col gap-1.5">
      <div className="flex justify-between text-xs font-semibold">
        <span style={{ color: "var(--c4)" }}>▲ {up}%</span>
        <span className="text-foreground/50">Crowd</span>
        <span style={{ color: "var(--c1)" }}>{down}% ▼</span>
      </div>
      <div
        className="h-2 w-full overflow-hidden rounded-full"
        style={{ background: "rgba(255,59,59,0.3)" }}
      >
        <div
          className="h-full rounded-full"
          style={{
            width: `${up}%`,
            background: "var(--c4)",
            transition: "width 0.5s ease",
          }}
        />
      </div>
    </div>
  );
}
