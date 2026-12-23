import { notFound, redirect } from "next/navigation";
import { isAuthenticated } from "@/lib/auth";

export default async function ConsoleLayout({ children }: { children: React.ReactNode }) {
  const authed = await isAuthenticated();
  if (!authed) {
    if (process.env.NODE_ENV === "development") {
      redirect("/console/signin");
    }
    notFound();
  }

  return <>{children}</>;
}
