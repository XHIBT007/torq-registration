import { randomBytes } from 'node:crypto'
import { NextResponse } from 'next/server'
import { supabaseAdmin } from '@/lib/supabase-admin'
import { Resend } from 'resend'

const resend = new Resend(process.env.RESEND_API_KEY)

type FoodStampRsvp = {
  id: string
  name: string
  email: string
  food_stamp_code: string
  food_stamp_sent_at: string | null
}

function escapeHtml(value: string) {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;')
}

async function findRsvp(email: string) {
  return supabaseAdmin
    .from('cars_and_light_rsvps')
    .select('id, name, email, food_stamp_code, food_stamp_sent_at')
    .eq('email', email)
    .maybeSingle()
}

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

    let { data: rsvp, error } = await findRsvp(email)

    if (error) {
      console.error('Cars & Light RSVP lookup error:', error)
      return NextResponse.json({ error: 'Unable to save your RSVP right now. Please try again.' }, { status: 500 })
    }

    if (!rsvp) {
      const code = randomBytes(5).toString('hex').toUpperCase()
      const inserted = await supabaseAdmin
        .from('cars_and_light_rsvps')
        .insert({ name, email, food_stamp_code: code })
        .select('id, name, email, food_stamp_code, food_stamp_sent_at')
        .single()

      if (inserted.error?.code === '23505') {
        const existing = await findRsvp(email)
        rsvp = existing.data
        error = existing.error
      } else {
        rsvp = inserted.data
        error = inserted.error
      }
    }

    if (error || !rsvp) {
      console.error('Cars & Light RSVP save error:', error)
      return NextResponse.json({ error: 'Unable to save your RSVP right now. Please try again.' }, { status: 500 })
    }

    const savedRsvp = rsvp as FoodStampRsvp
    if (!savedRsvp.food_stamp_sent_at) {
      const from = process.env.RESEND_FROM_EMAIL
      if (!process.env.RESEND_API_KEY || !from) {
        console.error('Cars & Light food stamp email is not configured.')
        return NextResponse.json({ error: 'Your RSVP is saved, but the food stamp email could not be sent yet. Please try again shortly.' }, { status: 503 })
      }

      const safeName = escapeHtml(savedRsvp.name)
      const siteUrl = 'https://torq.ng/cars-and-light'
      const { error: emailError } = await resend.emails.send({
        from,
        to: savedRsvp.email,
        subject: 'Your TOR’Q food stamp for Cars & Light',
        text: `Hey ${savedRsvp.name},\n\nYou’re on the Cars & Light RSVP list. Show this food stamp code at the refreshment point to redeem one refreshment:\n\n${savedRsvp.food_stamp_code}\n\nOne code, one redemption. Keep it handy for December 31 at FAVOS, Bodija.\n\nSee you there,\nThe TOR’Q Team\n${siteUrl}`,
        html: `<!doctype html><html><body style="margin:0;background:#080808;color:#f5f5f5;font-family:Arial,sans-serif;padding:32px 16px"><main style="max-width:560px;margin:0 auto;border:1px solid #333;background:#111;padding:32px"><p style="font-size:12px;letter-spacing:3px;text-transform:uppercase;color:#f87171">TOR’Q · Cars &amp; Light</p><h1 style="font-size:28px;line-height:1.15;margin:24px 0 12px">Your food stamp is ready.</h1><p style="font-size:16px;line-height:1.6;color:#ddd">Hey ${safeName}, you’re on the Cars &amp; Light RSVP list. Show this code at the refreshment point to redeem one refreshment.</p><div style="margin:28px 0;padding:22px;background:#1b1b1b;border:1px solid #ef4444;text-align:center"><p style="margin:0 0 10px;color:#aaa;font-size:11px;letter-spacing:2px;text-transform:uppercase">Your food stamp number</p><strong style="font-size:32px;letter-spacing:5px;color:#fff">${savedRsvp.food_stamp_code}</strong></div><p style="font-size:13px;line-height:1.6;color:#aaa">One code, one redemption. Keep it handy for December 31 at FAVOS, Bodija.</p><p style="margin-top:28px">See you there,<br /><strong>The TOR’Q Team</strong></p><a href="${siteUrl}" style="display:inline-block;margin-top:12px;color:#f87171">Event details</a></main></body></html>`,
      })

      if (emailError) {
        console.error('Cars & Light food stamp email error:', emailError)
        return NextResponse.json({ error: 'Your RSVP is saved, but the food stamp email could not be sent yet. Please try again shortly.' }, { status: 502 })
      }

      const { error: stampUpdateError } = await supabaseAdmin
        .from('cars_and_light_rsvps')
        .update({ food_stamp_sent_at: new Date().toISOString() })
        .eq('id', savedRsvp.id)

      if (stampUpdateError) {
        console.error('Cars & Light food stamp sent status error:', stampUpdateError)
      }
    }

    return NextResponse.json({ ok: true })
  } catch (error) {
    console.error('Cars & Light RSVP request error:', error)
    return NextResponse.json({ error: 'Unable to save your RSVP right now. Please try again.' }, { status: 500 })
  }
}
