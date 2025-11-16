"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@clerk/nextjs";

export default function Home() {
  const router = useRouter();
  const { isLoaded, isSignedIn } = useAuth();

  useEffect(() => {
    if (!isLoaded) return; // Still loading

    if (isSignedIn) {
      router.push("/dashboard");
    } else {
      router.push("/login");
    }
  }, [isSignedIn, isLoaded, router]);

  return (
    <div className="bg-white text-black min-h-screen flex items-center justify-center">
      <div className="text-center">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-black mx-auto mb-4"></div>
        <h1 className="text-2xl font-bold">
          {!isLoaded ? "Loading..." : isSignedIn ? "Redirecting to Dashboard..." : "Redirecting to Login..."}
        </h1>
      </div>
    </div>
  );
}