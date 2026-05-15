import { clerkMiddleware, createRouteMatcher } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";

const isPublicRoute = createRouteMatcher([
  "/sign-in(.*)",
  "/sign-up(.*)",
  "/api/webhooks/clerk(.*)",
]);

const isClientPortal = createRouteMatcher(["/portal(.*)"]);
const isDashboard = createRouteMatcher(["/((?!sign-in|sign-up|portal|api).*)"]);

export default clerkMiddleware(async (auth, req) => {
  if (isPublicRoute(req)) return;

  const { userId, sessionClaims } = await auth();

  if (!userId) {
    return (await auth()).redirectToSignIn();
  }

  const role = (sessionClaims?.metadata as { role?: string })?.role;

  if (isClientPortal(req) && role !== "CLIENTE") {
    return NextResponse.redirect(new URL("/dashboard", req.url));
  }

  if (isDashboard(req) && role === "CLIENTE") {
    return NextResponse.redirect(new URL("/portal", req.url));
  }
});

export const config = {
  matcher: [
    "/((?!_next|[^?]*\\.(?:html?|css|js(?!on)|jpe?g|webp|png|gif|svg|ttf|woff2?|ico|csv|docx?|xlsx?|zip|webmanifest)).*)",
    "/(api|trpc)(.*)",
  ],
};
