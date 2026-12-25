import { NextResponse } from 'next/server'
import { requireAdmin } from '@/lib/admin-auth'
import { supabaseAdmin } from '@/lib/supabase-admin'

const RSVP_FIELDS = 'id, name, email, food_stamp_code, food_stamp_sent_at, food_stamp_redeemed_at, created_at'
const MAX_QUERY_LENGTH = 100
const PAGE_SIZE = 500

function escapeSearchQuery(value: string) {
  return value
    .replace(/\\/g, '\\\\')
    .replace(/%/g, '\\%')
    .replace(/_/g, '\\_')
    .replace(/,/g, '\\,')
    .replace(/\(/g, '\\(')
    .replace(/\)/g, '\\)')
    .replace(/\./g, '\\.')
    .replace(/\*/g, '\\*')
}

export async function GET(request: Request) {
  const auth = await requireAdmin(request)
  if (auth.response) return auth.response

  const { searchParams } = new URL(request.url)
  const rawQuery = searchParams.get('q')?.trim().replace(/[\u0000-\u001F\u007F]/g, '').slice(0, MAX_QUERY_LENGTH) || ''
  const requestedOffset = Number.parseInt(searchParams.get('offset') || '0', 10)
  const offset = Number.isFinite(requestedOffset) ? Math.max(0, Math.min(requestedOffset, 1_000_000)) : 0

  let query = supabaseAdmin
    .from('cars_and_light_rsvps')
    .select(RSVP_FIELDS, { count: 'exact' })
    .order('created_at', { ascending: false })
    .order('id', { ascending: false })
    .range(offset, offset + PAGE_SIZE - 1)

  if (rawQuery) {
    const safeQuery = escapeSearchQuery(rawQuery)
    query = query.or(`name.ilike.%${safeQuery}%,email.ilike.%${safeQuery}%,food_stamp_code.ilike.%${safeQuery}%`)
  }

  const { data, error, count } = await query
  if (error) {
    console.error('Cars & Light RSVP admin search error:', error)
    return NextResponse.json({ error: 'Unable to load Pit Stop Passes.' }, { status: 500 })
  }

  return NextResponse.json({ rsvps: data || [], total: count || 0, offset, pageSize: PAGE_SIZE })
}

export async function POST(request: Request) {
  const auth = await requireAdmin(request)
  if (auth.response) return auth.response

  try {
    const body = await request.json()
    const code = typeof body?.code === 'string' ? body.code.trim().toUpperCase() : ''
    if (!/^[A-F0-9]{10}$/.test(code)) {
      return NextResponse.json({ error: 'Enter a valid 10-character Pit Stop Pass code.' }, { status: 400 })
    }

    const { data: redeemed, error } = await supabaseAdmin
      .from('cars_and_light_rsvps')
      .update({ food_stamp_redeemed_at: new Date().toISOString() })
      .eq('food_stamp_code', code)
      .is('food_stamp_redeemed_at', null)
      .select(RSVP_FIELDS)
      .maybeSingle()

    if (error) {
      console.error('Cars & Light Pit Stop Pass redemption error:', error)
      return NextResponse.json({ error: 'Unable to redeem this Pit Stop Pass.' }, { status: 500 })
    }
    if (redeemed) return NextResponse.json({ rsvp: redeemed })

    const { data: existing, error: lookupError } = await supabaseAdmin
      .from('cars_and_light_rsvps')
      .select(RSVP_FIELDS)
      .eq('food_stamp_code', code)
      .maybeSingle()

    if (lookupError) {
      console.error('Cars & Light Pit Stop Pass lookup error:', lookupError)
      return NextResponse.json({ error: 'Unable to verify this Pit Stop Pass.' }, { status: 500 })
    }
    if (!existing) return NextResponse.json({ error: 'Pit Stop Pass not found.' }, { status: 404 })

    return NextResponse.json({ error: 'This Pit Stop Pass has already been redeemed.', rsvp: existing }, { status: 409 })
  } catch (error) {
    console.error('Cars & Light Pit Stop Pass redemption request error:', error)
    return NextResponse.json({ error: 'Unable to redeem this Pit Stop Pass.' }, { status: 500 })
  }
}
