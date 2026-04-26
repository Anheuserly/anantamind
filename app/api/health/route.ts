import { NextResponse } from "next/server";
import { getConfiguredProviders } from "@/lib/ai/provider-registry";
import { isAppwritePublicConfigured, isAppwriteServerConfigured } from "@/lib/appwrite/config";
import { serverEnv } from "@/lib/config/env";

export const runtime = "nodejs";

export async function GET() {
  return NextResponse.json({
    ok: true,
    appwrite: {
      public: isAppwritePublicConfigured(),
      server: isAppwriteServerConfigured()
    },
    providers: getConfiguredProviders(),
    router: {
      preferPython: serverEnv.preferPythonRouter,
      pythonServiceUrl: serverEnv.pythonServiceUrl
    }
  });
}

