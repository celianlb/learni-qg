// middleware.ts
import { clerkMiddleware, createRouteMatcher } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";

const isPublicRoute = createRouteMatcher([
  "/",
  "/sign-in(.*)",
  "/sign-up(.*)",
  // "/api/webhooks(.*)", // décommente si tu as des webhooks publics
]);

const isAdminRoute = createRouteMatcher([
  "/admin(.*)",
]);

const isTrainerRoute = createRouteMatcher([
  "/dashboard",
  "/missions(.*)",
  "/applications(.*)",
  "/documents(.*)",
]);

export default clerkMiddleware(async (auth, req) => {
  // Routes publiques
  if (isPublicRoute(req)) {
    return NextResponse.next();
  }

  const { userId, sessionClaims } = await auth();
  const role = sessionClaims?.metadata?.role as string | undefined;

  // Protection des routes admin
  if (isAdminRoute(req)) {
    if (!userId) {
      return NextResponse.redirect(new URL("/sign-in", req.url));
    }

    if (role !== "ADMIN" && role !== "STAFF") {
      // Rediriger vers le dashboard formateur si pas admin
      return NextResponse.redirect(new URL("/dashboard", req.url));
    }
  }

  // Rediriger les admins vers /admin s'ils tentent d'accéder aux routes formateur
  if (isTrainerRoute(req) && userId && (role === "ADMIN" || role === "STAFF")) {
    return NextResponse.redirect(new URL("/admin", req.url));
  }

  // Protection par défaut pour les routes privées
  await auth.protect();
  return NextResponse.next();
});

export const config = {
  matcher: [
    "/((?!_next|[^?]*\\.(?:html?|css|js(?!on)|jpe?g|webp|png|gif|svg|ttf|woff2?|ico|csv|docx?|xlsx?|zip|webmanifest)).*)",
    "/(api|trpc)(.*)",
  ],
};
