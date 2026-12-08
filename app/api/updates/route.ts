import { NextResponse } from 'next/server'
import { supabaseAdmin } from '@/lib/supabase-admin'

export async function POST(request: Request) {
  try {
    const body = await request.json()
    const email = typeof body?.email === 'string' ? body.email.trim().toLowerCase() : ''
    if (!body?.consent || email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return NextResponse.json({ error: 'Enter a valid email and agree to receive updates.' }, { status: 400 })
    }

    const { error } = await supabaseAdmin
      .from('event_update_subscribers')
      .upsert({ email, consented_at: new Date().toISOString() }, { onConflict: 'email', ignoreDuplicates: true })

    if (error) {
      console.error('Event update signup error:', error)
      return NextResponse.json({ error: 'Unable to save your email right now. Please try again.' }, { status: 500 })
    }

    return NextResponse.json({ ok: true })
  } catch (error) {
    console.error('Event update signup request error:', error)
    return NextResponse.json({ error: 'Unable to save your email right now. Please try again.' }, { status: 500 })
  }
}
