"use client";

import { useEffect, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { SignUp } from "@clerk/nextjs";
import AuthShell from "@/components/AuthShell";

export default function SignUpPage() {
  return (
    <AuthShell title="Create your account" subtitle="Then upload your resume and see what it makes. It's free.">
      <Suspense fallback={<div className="h-64" />}>
        <SignUpContent />
      </Suspense>
    </AuthShell>
  );
}

function SignUpContent() {
  const searchParams = useSearchParams();
  const slug = searchParams.get("slug");

  useEffect(() => {
    if (slug) {
      // Store preferred slug in cookie for 1 hour
      document.cookie = `claimed_slug=${slug}; path=/; max-age=3600; SameSite=Lax`;
    }
  }, [slug]);

  return (
    <SignUp
      routing="path"
      path="/sign-up"
      signInUrl="/sign-in"
      appearance={{
        variables: {
          colorPrimary: "#178163",
          fontFamily: "var(--font-body)",
        }
      }}
    />
  );
}
