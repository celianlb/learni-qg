import { auth } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";
import type { ReactNode } from "react";

export default async function AuthLayout({
  children,
}: {
  children: ReactNode;
}) {
  const { userId } = await auth();
  if (userId) redirect("/dashboard"); // si déjà connecté, on évite de voir sign-in/up
  return (
    <div className="min-h-screen grid place-items-center p-6">
      <div className="w-full max-w-md">{children}</div>
    </div>
  );
}
