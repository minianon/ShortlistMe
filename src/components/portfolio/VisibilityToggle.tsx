"use client";

import { useState } from "react";
import { Loader2, Check } from "lucide-react";
import { useRouter } from "next/navigation";
import { useToast } from "@/components/ToastContext";

export default function VisibilityToggle({ 
  username, 
  primaryColor = "#10b981",
  accentText = "#ffffff"
}: { 
  username: string, 
  primaryColor?: string,
  accentText?: string
}) {
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const router = useRouter();
  const { showToast } = useToast();

  const handleMakePublic = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/user/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ publicVisibility: true })
      });
      
      if (!res.ok) throw new Error("Failed to update");
      
      setSuccess(true);
      showToast("Your page is visible again.", "success");
      
      // Wait a moment so the user sees the success state before refreshing
      setTimeout(() => {
        router.refresh();
      }, 1500);
    } catch (e) {
      console.error(e);
      showToast("Couldn't change that. Try again.", "error");
      setLoading(false);
    }
  };

  return (
    <button
      onClick={handleMakePublic}
      disabled={loading || success}
      className="h-10 px-5 inline-flex items-center justify-center gap-2 rounded-lg text-sm font-semibold transition-opacity hover:opacity-90 disabled:opacity-70 whitespace-nowrap"
      style={{ backgroundColor: primaryColor, color: accentText }}
    >
      {loading && <Loader2 className="w-4 h-4 animate-spin" />}
      {success && <Check className="w-4 h-4" />}
      {success ? "Done" : "Show my page"}
    </button>
  );
}
