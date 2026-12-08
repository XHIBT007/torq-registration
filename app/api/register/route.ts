import { NextResponse } from 'next/server'

export async function POST() {
  return NextResponse.json(
    { error: "Registration for TOR'Q 2026 is closed." },
    { status: 410 },
  )
}
