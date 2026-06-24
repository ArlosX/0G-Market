import { redirect } from "next/navigation";

export default function AgentRedirect() {
  redirect("/predict?tab=agent");
}
