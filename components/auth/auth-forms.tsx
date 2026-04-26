"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Panel } from "@/components/ui/panel";
import { useAuth } from "@/hooks/use-auth";

export function AuthForms() {
  const router = useRouter();
  const { signIn, signUp, isConfigured } = useAuth();
  const [isPending, startTransition] = useTransition();
  const [mode, setMode] = useState<"signin" | "signup">("signin");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit() {
    setError(null);

    startTransition(() => {
      void (async () => {
        try {
          if (mode === "signin") {
            await signIn(email, password);
          } else {
            await signUp(name, email, password);
          }

          router.push("/workspace");
        } catch (submitError) {
          setError(submitError instanceof Error ? submitError.message : "Authentication failed.");
        }
      })();
    });
  }

  return (
    <Panel className="p-8">
      <div className="mb-6 flex gap-2 rounded-full bg-muted p-1">
        <button
          className={`flex-1 rounded-full px-4 py-2 text-sm ${mode === "signin" ? "bg-white" : "text-muted-foreground"}`}
          onClick={() => setMode("signin")}
          type="button"
        >
          Sign In
        </button>
        <button
          className={`flex-1 rounded-full px-4 py-2 text-sm ${mode === "signup" ? "bg-white" : "text-muted-foreground"}`}
          onClick={() => setMode("signup")}
          type="button"
        >
          Create Account
        </button>
      </div>

      {!isConfigured && (
        <div className="mb-4 rounded-2xl border border-[#d47338]/20 bg-[#d47338]/10 px-4 py-3 text-sm text-foreground">
          Configure `NEXT_PUBLIC_APPWRITE_ENDPOINT` and `NEXT_PUBLIC_APPWRITE_PROJECT_ID` to enable auth.
        </div>
      )}

      <div className="space-y-4">
        {mode === "signup" && (
          <Input onChange={(event) => setName(event.target.value)} placeholder="Full name" value={name} />
        )}
        <Input onChange={(event) => setEmail(event.target.value)} placeholder="Work email" type="email" value={email} />
        <Input
          onChange={(event) => setPassword(event.target.value)}
          placeholder="Password"
          type="password"
          value={password}
        />
      </div>

      {error && <p className="mt-4 text-sm text-[#b54424]">{error}</p>}

      <Button className="mt-6 w-full" disabled={isPending || !isConfigured} onClick={handleSubmit} type="button">
        {isPending ? "Working..." : mode === "signin" ? "Continue to workspace" : "Create account"}
      </Button>
    </Panel>
  );
}
