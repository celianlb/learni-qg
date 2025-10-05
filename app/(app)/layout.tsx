import { AppShell } from "@/components/layout/AppShell";
import { auth } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";
import type { ReactNode } from "react";

export default async function AppLayout({ children }: { children: ReactNode }) {
  const { userId } = await auth();
  if (!userId) redirect("/sign-in"); // ceinture & bretelles, la middleware protège déjà
  return <AppShell>{children}</AppShell>;
}
