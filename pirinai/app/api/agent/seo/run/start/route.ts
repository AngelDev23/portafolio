import { NextResponse, type NextRequest } from "next/server"
import { createAdminClient } from "@/lib/supabase/admin"
import { assertAgentToken } from "@/lib/seo/agent-auth"

export async function POST(req: NextRequest) {
  const unauthorized = assertAgentToken(req)
  if (unauthorized) return unauthorized

  let body: { agent_name?: string } = {}
  try {
    body = await req.json()
  } catch {
    // body opcional
  }
  const agentName = (body.agent_name ?? "unknown-agent").slice(0, 100)

  const supabase = createAdminClient()
  const { data, error } = await supabase
    .from("seo_audit_runs")
    .insert({ agent_name: agentName, status: "running" })
    .select("id, started_at")
    .single()

  if (error || !data) {
    return NextResponse.json({ error: error?.message ?? "insert failed" }, { status: 500 })
  }

  return NextResponse.json({ run_id: data.id, started_at: data.started_at })
}
