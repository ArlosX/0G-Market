import { redirect } from "next/navigation";

export default function LeaderboardRedirect() {
  redirect("/predict?tab=leaderboard");
}
