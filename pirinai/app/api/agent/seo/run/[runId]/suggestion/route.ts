import { NextResponse, type NextRequest } from "next/server"
import { createAdminClient } from "@/lib/supabase/admin"
import { assertAgentToken } from "@/lib/seo/agent-auth"

const VALID_CATEGORIES = new Set([
  "meta",
  "schema",
  "content",
  "technical",
  "broken_link",
  "internal_link",
  "image_alt",
  "accessibility",
  "performance",
])

const VALID_SEVERITIES = new Set(["low", "medium", "high", "critical"])

type Props = {
  params: Promise<{ runId: string }>
}

export async function POST(req: NextRequest, { params }: Props) {
  const unauthorized = assertAgentToken(req)
  if (unauthorized) return unauthorized

  const { runId } = await params

  let body: {
    page_path?: string
    category?: string
    severity?: string
    field?: string | null
    current_value?: string | null
    proposed_value?: string | null
    rationale?: string | null
  } = {}
  try {
    body = await req.json()
  } catch {
    return NextResponse.json({ error: "invalid json" }, { status: 400 })
  }

  const page_path = (body.page_path ?? "").trim()
  if (!page_path) return NextResponse.json({ error: "page_path required" }, { status: 400 })

  const category = (body.category ?? "").toLowerCase()
  if (!VALID_CATEGORIES.has(category)) {
    return NextResponse.json({ error: `invalid category: ${category}` }, { status: 400 })
  }

  const severity = (body.severity ?? "medium").toLowerCase()
  if (!VALID_SEVERITIES.has(severity)) {
    return NextResponse.json({ error: `invalid severity: ${severity}` }, { status: 400 })
  }

  // Si la categoría es no-autoaplicable (broken_link, etc.), la propuesta entra
  // directamente como 'informational' (el humano la ve pero no la aprueba).
  const AUTO_APPLICABLE = new Set(["meta", "schema"])
  const initialStatus = AUTO_APPLICABLE.has(category) ? "pending" : "informational"

  const supabase = createAdminClient()
  const { data, error } = await supabase
    .from("seo_suggestions")
    .insert({
      run_id: runId,
      page_path,
      category,
      severity,
      field: body.field ?? null,
      current_value: body.current_value ?? null,
      proposed_value: body.proposed_value ?? null,
      rationale: body.rationale ?? null,
      status: initialStatus,
    })
    .select("id, status")
    .single()

  if (error || !data) {
    return NextResponse.json({ error: error?.message ?? "insert failed" }, { status: 500 })
  }

  return NextResponse.json({ suggestion_id: data.id, status: data.status })
}
