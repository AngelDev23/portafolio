import { NextResponse, type NextRequest } from "next/server"
import { createAdminClient } from "@/lib/supabase/admin"
import { assertAgentToken } from "@/lib/seo/agent-auth"

type Props = {
  params: Promise<{ runId: string }>
}

export async function POST(req: NextRequest, { params }: Props) {
  const unauthorized = assertAgentToken(req)
  if (unauthorized) return unauthorized

  const { runId } = await params

  let body: {
    pages_scanned?: number
    summary_md?: string | null
    raw_report?: unknown
    status?: "done" | "failed"
  } = {}
  try {
    body = await req.json()
  } catch {
    // body opcional, status default a 'done'
  }

  const status: "done" | "failed" = body.status === "failed" ? "failed" : "done"
  const supabase = createAdminClient()

  // Para issues_found: contamos cuántas suggestions tiene este run
  const { count: issues_found } = await supabase
    .from("seo_suggestions")
    .select("id", { count: "exact", head: true })
    .eq("run_id", runId)

  const { error } = await supabase
    .from("seo_audit_runs")
    .update({
      finished_at: new Date().toISOString(),
      status,
      pages_scanned: typeof body.pages_scanned === "number" ? body.pages_scanned : 0,
      issues_found: issues_found ?? 0,
      summary_md: body.summary_md ?? null,
      raw_report: body.raw_report ?? null,
    })
    .eq("id", runId)

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 })
  }

  return NextResponse.json({ ok: true, issues_found: issues_found ?? 0 })
}
