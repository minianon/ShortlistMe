"use client";

import { useEffect, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { SignIn } from "@clerk/nextjs";
import AuthShell from "@/components/AuthShell";

export default function SignInPage() {
  return (
    <AuthShell title="Sign in" subtitle="Pick up where you left off with your portfolio.">
      <Suspense fallback={<div className="h-64" />}>
        <SignInContent />
      </Suspense>
    </AuthShell>
  );
}

function SignInContent() {
  const searchParams = useSearchParams();
  const slug = searchParams.get("slug");

  useEffect(() => {
    if (slug) {
      // Store preferred slug in cookie for 1 hour
      document.cookie = `claimed_slug=${slug}; path=/; max-age=3600; SameSite=Lax`;
    }
  }, [slug]);

  return (
    <SignIn
      routing="path"
      path="/sign-in"
      signUpUrl="/sign-up"
      appearance={{
        variables: {
          colorPrimary: "#178163",
          fontFamily: "var(--font-body)",
        }
      }}
    />
  );
}
