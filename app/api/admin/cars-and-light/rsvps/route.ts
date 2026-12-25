import { NextResponse } from 'next/server'
import { requireAdmin } from '@/lib/admin-auth'
import { supabaseAdmin } from '@/lib/supabase-admin'

const RSVP_FIELDS = 'id, name, email, food_stamp_code, food_stamp_sent_at, food_stamp_redeemed_at, created_at'
const MAX_QUERY_LENGTH = 100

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

  let query = supabaseAdmin
    .from('cars_and_light_rsvps')
    .select(RSVP_FIELDS)
    .order('created_at', { ascending: false })
    .limit(500)

  if (rawQuery) {
    const safeQuery = escapeSearchQuery(rawQuery)
    query = query.or(`name.ilike.%${safeQuery}%,email.ilike.%${safeQuery}%,food_stamp_code.ilike.%${safeQuery}%`)
  }

  const { data, error } = await query
  if (error) {
    console.error('Cars & Light RSVP admin search error:', error)
    return NextResponse.json({ error: 'Unable to load food stamps.' }, { status: 500 })
  }

  return NextResponse.json(data || [])
}

export async function POST(request: Request) {
  const auth = await requireAdmin(request)
  if (auth.response) return auth.response

  try {
    const body = await request.json()
    const code = typeof body?.code === 'string' ? body.code.trim().toUpperCase() : ''
    if (!/^[A-F0-9]{10}$/.test(code)) {
      return NextResponse.json({ error: 'Enter a valid 10-character food stamp number.' }, { status: 400 })
    }

    const { data: redeemed, error } = await supabaseAdmin
      .from('cars_and_light_rsvps')
      .update({ food_stamp_redeemed_at: new Date().toISOString() })
      .eq('food_stamp_code', code)
      .is('food_stamp_redeemed_at', null)
      .select(RSVP_FIELDS)
      .maybeSingle()

    if (error) {
      console.error('Cars & Light food stamp redemption error:', error)
      return NextResponse.json({ error: 'Unable to redeem this food stamp.' }, { status: 500 })
    }
    if (redeemed) return NextResponse.json({ rsvp: redeemed })

    const { data: existing, error: lookupError } = await supabaseAdmin
      .from('cars_and_light_rsvps')
      .select(RSVP_FIELDS)
      .eq('food_stamp_code', code)
      .maybeSingle()

    if (lookupError) {
      console.error('Cars & Light food stamp lookup error:', lookupError)
      return NextResponse.json({ error: 'Unable to verify this food stamp.' }, { status: 500 })
    }
    if (!existing) return NextResponse.json({ error: 'Food stamp not found.' }, { status: 404 })

    return NextResponse.json({ error: 'This food stamp has already been redeemed.', rsvp: existing }, { status: 409 })
  } catch (error) {
    console.error('Cars & Light food stamp redemption request error:', error)
    return NextResponse.json({ error: 'Unable to redeem this food stamp.' }, { status: 500 })
  }
}
