import Link from "next/link";
import { AuthForms } from "@/components/auth/auth-forms";

export default function LoginPage() {
  return (
    <main className="mx-auto flex min-h-screen max-w-6xl flex-col justify-center px-6 py-10 sm:px-8">
      <div className="grid gap-8 lg:grid-cols-[1fr_480px]">
        <div className="flex flex-col justify-center">
          <Link className="mb-8 font-heading text-2xl font-semibold tracking-tight" href="/">
            AnantaMind
          </Link>
          <h1 className="max-w-xl font-heading text-5xl font-semibold tracking-tight">
            Sign in to your multi-model AI workspace.
          </h1>
          <p className="mt-6 max-w-xl text-lg leading-8 text-muted-foreground">
            Use Appwrite auth for secure chat history, saved prompts, and document-backed retrieval across
            your workspace.
          </p>
        </div>
        <AuthForms />
      </div>
    </main>
  );
}

