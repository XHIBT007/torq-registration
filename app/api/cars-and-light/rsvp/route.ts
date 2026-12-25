import { NextResponse } from 'next/server'
import { supabaseAdmin } from '@/lib/supabase-admin'

export async function POST(request: Request) {
  try {
    const body = await request.json()
    const name = typeof body?.name === 'string' ? body.name.trim() : ''
    const email = typeof body?.email === 'string' ? body.email.trim().toLowerCase() : ''

    if (
      !body?.consent ||
      name.length < 1 ||
      name.length > 120 ||
      email.length > 254 ||
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
    ) {
      return NextResponse.json({ error: 'Enter your name, a valid email, and agree to the RSVP details.' }, { status: 400 })
    }

    const { error } = await supabaseAdmin
      .from('cars_and_light_rsvps')
      .upsert({ name, email }, { onConflict: 'email', ignoreDuplicates: true })

    if (error) {
      console.error('Cars & Light RSVP error:', error)
      return NextResponse.json({ error: 'Unable to save your RSVP right now. Please try again.' }, { status: 500 })
    }

    return NextResponse.json({ ok: true })
  } catch (error) {
    console.error('Cars & Light RSVP request error:', error)
    return NextResponse.json({ error: 'Unable to save your RSVP right now. Please try again.' }, { status: 500 })
  }
}
