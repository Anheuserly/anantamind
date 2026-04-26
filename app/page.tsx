import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Panel } from "@/components/ui/panel";

const highlights = [
  "Streaming chat with model routing and usage awareness",
  "Appwrite-backed auth, prompt library, and chat persistence",
  "FastAPI microservice boundary for RAG and provider orchestration",
  "Auto mode that shifts between code, research, and general tasks"
];

export default function HomePage() {
  return (
    <main className="mx-auto flex min-h-screen max-w-7xl flex-col px-6 py-10 sm:px-8">
      <div className="mb-10 flex items-center justify-between gap-4">
        <Link className="font-heading text-2xl font-semibold tracking-tight" href="/">
          AnantaMind
        </Link>
        <div className="flex items-center gap-3">
          <Button href="/login" variant="ghost">
            Sign In
          </Button>
          <Button href="/workspace">Open Workspace</Button>
        </div>
      </div>

      <section className="grid flex-1 gap-6 lg:grid-cols-[1.25fr_0.75fr]">
        <Panel className="relative overflow-hidden p-8 sm:p-12">
          <div className="absolute right-0 top-0 h-60 w-60 rounded-full bg-[#0d7b67]/15 blur-3xl" />
          <div className="absolute bottom-0 left-0 h-56 w-56 rounded-full bg-[#d47338]/10 blur-3xl" />
          <div className="relative z-10 max-w-3xl">
            <div className="mb-4 inline-flex rounded-full border border-line bg-white/70 px-4 py-2 text-sm text-muted-foreground">
              Production-ready AI SaaS starter
            </div>
            <h1 className="text-balance font-heading text-5xl font-semibold tracking-tight text-foreground sm:text-6xl">
              A multi-model AI workspace built for real product velocity.
            </h1>
            <p className="mt-6 max-w-2xl text-lg leading-8 text-muted-foreground">
              AnantaMind combines a ChatGPT-style experience with provider routing, Appwrite persistence,
              and a FastAPI service tier that is already shaped for retrieval, analytics, and future agent
              workloads.
            </p>
            <div className="mt-8 flex flex-wrap gap-4">
              <Button href="/workspace">Launch Workspace</Button>
              <Button href="/login" variant="secondary">
                Connect Appwrite Session
              </Button>
            </div>
          </div>
        </Panel>

        <div className="grid gap-6">
          {highlights.map((highlight, index) => (
            <Panel className="p-6" key={highlight}>
              <div className="mb-3 font-mono text-sm text-accent">{String(index + 1).padStart(2, "0")}</div>
              <h2 className="font-heading text-xl font-semibold">{highlight}</h2>
            </Panel>
          ))}
        </div>
      </section>
    </main>
  );
}

