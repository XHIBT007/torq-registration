import { NextResponse } from 'next/server'
import { supabaseAdmin } from '@/lib/supabase-admin'
import { Resend } from 'resend'

const resend = new Resend(process.env.RESEND_API_KEY)

type FoodStampRsvp = {
  id: string
  name: string
  email: string
  food_stamp_code: string | null
  food_stamp_sent_at: string | null
  confirmation_sent_at: string | null
}

function escapeHtml(value: string) {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;')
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

    const { data, error } = await supabaseAdmin.rpc('register_cars_and_light_rsvp', {
      p_name: name,
      p_email: email,
    })

    const rsvp = (Array.isArray(data) ? data[0] : data) as FoodStampRsvp | null
    if (error?.code === 'P0001' && error.message.includes('CARS_AND_LIGHT_EMAIL_ALREADY_REGISTERED')) {
      return NextResponse.json(
        { error: 'This email is already registered for Cars & Light.' },
        { status: 409 },
      )
    }

    if (error || !rsvp) {
      console.error('Cars & Light RSVP registration error:', error)
      return NextResponse.json({ error: 'Unable to save your RSVP right now. Please try again.' }, { status: 500 })
    }

    const hasFoodStamp = Boolean(rsvp.food_stamp_code)
    const alreadySent = hasFoodStamp ? rsvp.food_stamp_sent_at : rsvp.confirmation_sent_at
    if (!alreadySent) {
      const from = process.env.RESEND_FROM_EMAIL
      if (!process.env.RESEND_API_KEY || !from) {
        console.error('Cars & Light RSVP email is not configured.')
        return NextResponse.json({ error: 'Your RSVP is saved, but its confirmation email could not be sent yet. Please try again shortly.' }, { status: 503 })
      }

      const safeName = escapeHtml(rsvp.name)
      const siteUrl = 'https://torq.ng/cars-and-light'
      const subject = hasFoodStamp
        ? 'Your TOR’Q Pit Stop Pass for Cars & Light'
        : 'You’re on the Cars & Light RSVP list'
      const text = hasFoodStamp
        ? `Hey ${rsvp.name},\n\nYou’re on the Cars & Light RSVP list. Show your TOR’Q Pit Stop Pass code at the refreshment point to claim your food and drink:\n\n${rsvp.food_stamp_code}\n\nOne pass, one redemption. Cars & Light starts at 18:00 GMT on December 31 at FAVOS, Bodija, with a countdown to the new year and fireworks at midnight.\n\nSee you there,\nThe TOR’Q Team\n${siteUrl}`
        : `Hey ${rsvp.name},\n\nYour RSVP for Cars & Light is confirmed. All 300 TOR’Q Pit Stop Passes have been taken, so this confirmation does not include one.\n\nCars & Light starts at 18:00 GMT on December 31 at FAVOS, Bodija, with a countdown to the new year and fireworks at midnight.\n\nThe TOR’Q Team\n${siteUrl}`
      const html = hasFoodStamp
        ? `<!doctype html><html><body style="margin:0;background:#080808;color:#f5f5f5;font-family:Arial,sans-serif;padding:32px 16px"><main style="max-width:560px;margin:0 auto;border:1px solid #333;background:#111;padding:32px"><p style="font-size:12px;letter-spacing:3px;text-transform:uppercase;color:#f87171">TOR’Q · Cars &amp; Light</p><h1 style="font-size:28px;line-height:1.15;margin:24px 0 12px">Your Pit Stop Pass is ready.</h1><p style="font-size:16px;line-height:1.6;color:#ddd">Hey ${safeName}, you’re on the Cars &amp; Light RSVP list. Show this pass code at the refreshment point to claim your food and drink.</p><div style="margin:28px 0;padding:22px;background:#1b1b1b;border:1px solid #ef4444;text-align:center"><p style="margin:0 0 10px;color:#aaa;font-size:11px;letter-spacing:2px;text-transform:uppercase">Your Pit Stop Pass code</p><strong style="font-size:32px;letter-spacing:5px;color:#fff">${rsvp.food_stamp_code}</strong></div><p style="font-size:13px;line-height:1.6;color:#aaa">One pass, one redemption. Cars &amp; Light starts at 18:00 GMT on December 31 at FAVOS, Bodija, with a countdown to the new year and fireworks at midnight.</p><p style="margin-top:28px">See you there,<br /><strong>The TOR’Q Team</strong></p><a href="${siteUrl}" style="display:inline-block;margin-top:12px;color:#f87171">Event details</a></main></body></html>`
        : `<!doctype html><html><body style="margin:0;background:#080808;color:#f5f5f5;font-family:Arial,sans-serif;padding:32px 16px"><main style="max-width:560px;margin:0 auto;border:1px solid #333;background:#111;padding:32px"><p style="font-size:12px;letter-spacing:3px;text-transform:uppercase;color:#f87171">TOR’Q · Cars &amp; Light</p><h1 style="font-size:28px;line-height:1.15;margin:24px 0 12px">You’re on the list.</h1><p style="font-size:16px;line-height:1.6;color:#ddd">Hey ${safeName}, your RSVP for Cars &amp; Light is confirmed.</p><p style="font-size:14px;line-height:1.6;color:#aaa">All 300 TOR’Q Pit Stop Passes have been taken, so this confirmation doesn’t include one. Cars &amp; Light starts at 18:00 GMT on December 31 at FAVOS, Bodija, with a countdown to the new year and fireworks at midnight.</p><p style="margin-top:28px">The TOR’Q Team</p><a href="${siteUrl}" style="display:inline-block;margin-top:12px;color:#f87171">Event details</a></main></body></html>`

      const { error: emailError } = await resend.emails.send({ from, to: rsvp.email, subject, text, html })
      if (emailError) {
        console.error('Cars & Light RSVP email error:', emailError)
        return NextResponse.json({ error: 'Your RSVP is saved, but its confirmation email could not be sent yet. Please try again shortly.' }, { status: 502 })
      }

      const sentAtField = hasFoodStamp ? 'food_stamp_sent_at' : 'confirmation_sent_at'
      const { error: sentStatusError } = await supabaseAdmin
        .from('cars_and_light_rsvps')
        .update({ [sentAtField]: new Date().toISOString() })
        .eq('id', rsvp.id)

      if (sentStatusError) console.error('Cars & Light RSVP email sent status error:', sentStatusError)
    }

    return NextResponse.json({ ok: true, foodStampIssued: hasFoodStamp })
  } catch (error) {
    console.error('Cars & Light RSVP request error:', error)
    return NextResponse.json({ error: 'Unable to save your RSVP right now. Please try again.' }, { status: 500 })
  }
}
