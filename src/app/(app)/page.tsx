import { redirect } from "next/navigation";

// Home lives at app/page.tsx to avoid route-group conflict at "/"
export default function DashboardPage() {
  redirect("/");
}
