'use client'

import React, { useState } from 'react'
import Image from 'next/image'
import TextInput from '@/components/TextInput'
import PrimaryButton from '@/components/PrimaryButton'

type Status = { type: 'idle' } | { type: 'sending' } | { type: 'success' } | { type: 'error'; message: string }

const ContactUs = () => {
    const [status, setStatus] = useState<Status>({ type: 'idle' })
    const sending = status.type === 'sending'

    const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault()
        const form = e.currentTarget
        const data = new FormData(form)

        setStatus({ type: 'sending' })

        try {
            const res = await fetch('/api/contact', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    name: data.get('name'),
                    email: data.get('email'),
                    message: data.get('message'),
                    consent: data.get('consent') === 'on',
                    company: data.get('company'),
                }),
            })
            const json = await res.json().catch(() => ({}))

            if (!res.ok) {
                setStatus({ type: 'error', message: json.error || 'Something went wrong. Please try again.' })
                return
            }

            form.reset()
            setStatus({ type: 'success' })
        } catch {
            setStatus({ type: 'error', message: 'Network error. Please try again.' })
        }
    }

    return (
        <div id="contact" className='w-full  section-con padding-x flex flex-col md:flex-row  mt-[50px] scroll-mt-[100px]'>

            <div className='md:w-[40%] w-full  max-md:h-[300px]  bg-gray-100 rounded-lg'>

                <Image src="https://images.pexels.com/photos/7688336/pexels-photo-7688336.jpeg" alt="contact" width={1000} height={1000} className='w-full h-full object-cover' />

            </div>

            <div className='flex-1  shadow-xl shadow-gray-200 flex flex-col p-8'>
                <h1 className='md:text-4xl text-2xl font-medium'>Get In Touch</h1>

                <form onSubmit={handleSubmit} className='w-full md:mt-[70px] mt-[40px] flex flex-col gap-10'>
                    <div className='w-full grid sm:grid-cols-2 md:gap-4 gap-10'>

                        <TextInput label="Full name*" name="name" disabled={sending} />
                        <TextInput label="Email*" name="email" type="email" disabled={sending} />

                    </div>

                    {/* Honeypot for bots: hidden from users and screen readers */}
                    <input type="text" name="company" tabIndex={-1} autoComplete="off" aria-hidden="true" className='hidden' />

                    <textarea name="message" id="message" required disabled={sending} maxLength={5000} placeholder='Message*' aria-label='Message' rows={4} className='w-full p-2 border-b outline-none placeholder:text-black border-gray-300 rounded-md resize-none disabled:opacity-60' ></textarea>

                    <div className='flex flex-row items-center gap-2'>
                        <input type="checkbox" id="terms" name="consent" required disabled={sending} className='w-5 h-5 border border-gray-300 rounded-md' />
                        <label htmlFor="terms">I agree to be contacted by Cross Impact Capital about my inquiry.</label>
                    </div>

                    <div className='flex flex-col gap-3'>
                        <PrimaryButton text={sending ? 'Sending...' : 'Submit Now'} disabled={sending} />

                        <p aria-live="polite" className='text-sm min-h-5'>
                            {status.type === 'success' && <span className='text-green-700'>Thanks! Your message has been sent. We&apos;ll be in touch soon.</span>}
                            {status.type === 'error' && <span className='text-red-600'>{status.message}</span>}
                        </p>
                    </div>

                </form>

            </div>

        </div>
    )
}

export default ContactUs
