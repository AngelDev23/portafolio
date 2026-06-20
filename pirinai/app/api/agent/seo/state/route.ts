import { NextResponse, type NextRequest } from "next/server"
import { assertAgentToken } from "@/lib/seo/agent-auth"
import { getSeoAgentState } from "@/lib/academy-data"

export async function GET(req: NextRequest) {
  const unauthorized = assertAgentToken(req)
  if (unauthorized) return unauthorized

  const state = await getSeoAgentState()
  return NextResponse.json(state, {
    headers: { "Cache-Control": "no-store" },
  })
}
