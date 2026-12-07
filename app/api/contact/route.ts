import { NextResponse } from 'next/server'
import { sendBrevoMail } from '@/lib/brevo'

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

function escapeHtml(value: string) {
    return value
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;')
}

export async function POST(request: Request) {
    let body: Record<string, unknown>
    try {
        body = await request.json()
    } catch {
        return NextResponse.json({ error: 'Invalid request body' }, { status: 400 })
    }

    // Honeypot: real users never fill this hidden field, bots usually do.
    // Pretend it worked so the bot moves on.
    if (typeof body.company === 'string' && body.company.trim() !== '') {
        return NextResponse.json({ ok: true })
    }

    const name = typeof body.name === 'string' ? body.name.trim() : ''
    const email = typeof body.email === 'string' ? body.email.trim() : ''
    const message = typeof body.message === 'string' ? body.message.trim() : ''
    const consent = body.consent === true

    if (!name || name.length > 200) {
        return NextResponse.json({ error: 'Please enter your full name.' }, { status: 400 })
    }
    if (!EMAIL_RE.test(email) || email.length > 320) {
        return NextResponse.json({ error: 'Please enter a valid email address.' }, { status: 400 })
    }
    if (!message || message.length > 5000) {
        return NextResponse.json({ error: 'Please enter a message (max 5000 characters).' }, { status: 400 })
    }
    if (!consent) {
        return NextResponse.json({ error: 'Please agree to be contacted.' }, { status: 400 })
    }

    const receiver = process.env.CONTACT_RECEIVER_EMAIL
    if (!receiver) {
        console.error('CONTACT_RECEIVER_EMAIL is not set')
        return NextResponse.json({ error: 'Something went wrong. Please try again later.' }, { status: 500 })
    }

    const safeName = escapeHtml(name)
    const safeEmail = escapeHtml(email)
    const safeMessage = escapeHtml(message).replace(/\n/g, '<br />')

    try {
        await sendBrevoMail({
            to: receiver,
            subject: `New contact form message from ${name}`,
            replyTo: { email, name },
            html: `
                <h2>New contact form submission</h2>
                <p><strong>Name:</strong> ${safeName}</p>
                <p><strong>Email:</strong> ${safeEmail}</p>
                <p><strong>Message:</strong></p>
                <p>${safeMessage}</p>
            `,
        })
    } catch (error) {
        console.error('Failed to send contact email', error)
        return NextResponse.json({ error: 'Something went wrong. Please try again later.' }, { status: 500 })
    }

    return NextResponse.json({ ok: true })
}
