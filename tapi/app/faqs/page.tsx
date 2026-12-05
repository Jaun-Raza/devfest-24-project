import React from 'react'
import type { Metadata } from 'next'
import Link from 'next/link'
import { ChevronDown } from 'lucide-react'
import Footer from '@/components/partials/Footer'
import Header from '@/components/partials/Header'
import { PROFILE_LIMITS } from '@/components/planLimits'

export const metadata: Metadata = {
  title: 'FAQs | taruf.cards',
  description: 'Answers about taruf cards, profiles, orders and enquiries.',
}

const faqs = [
  {
    question: 'What is taruf?',
    answer: 'One online profile for your business, with your details, services and links, that you share with an NFC card or a link.',
  },
  {
    question: 'How does the NFC card work?',
    answer: 'Your card is linked to your profile. When someone taps it with an NFC phone, your profile opens in their browser. They do not need an app.',
  },
  {
    question: 'Can I change my details after I get the card?',
    answer: 'Yes. Edit your profile from your account whenever you like, and the card opens the updated version.',
  },
  {
    question: 'How much does a card cost?',
    answer: 'A premium colour card is 1500 PKR and a custom design card is 2500 PKR. A custom link adds 300 PKR, and delivery is 200 PKR.',
  },
  {
    question: 'How can I pay?',
    answer: 'You can choose cash on delivery, or pay online and upload a screenshot of the payment at checkout.',
  },
  {
    question: 'What can I add to my profile?',
    answer: `Your business details and colours, plus up to ${PROFILE_LIMITS.products} products, ${PROFILE_LIMITS.websites} websites, ${PROFILE_LIMITS.socials} social links and ${PROFILE_LIMITS.payments} payment methods.`,
  },
  {
    question: 'How do customers contact me?',
    answer: 'Turn on the enquiry form in your profile. Visitors can send you their details and a message, and you follow up from the CRM in your account.',
  },
  {
    question: 'Can I see how my profile is doing?',
    answer: 'Yes. The analytics tab in your account shows profile visits and link clicks.',
  },
  {
    question: 'What if I forget my password?',
    answer: 'Use "Forgot Password?" on the sign-in page to reset it.',
  },
]

const page = () => {
  return (
    <>
      <Header />
      <section className='min-h-screen bg-gradient-to-br from-slate-50 via-blue-50/30 to-purple-50/30 px-4 pt-32 pb-20'>
        <div className='max-w-3xl mx-auto'>
          <h1 className='text-4xl md:text-5xl font-bold text-center bg-gradient-to-r from-[#0137a3] to-purple-600 bg-clip-text text-transparent pb-2'>
            Frequently Asked Questions
          </h1>
          <p className='mt-3 text-center text-slate-600'>Quick answers about your taruf card and profile.</p>

          <div className='mt-10 space-y-4'>
            {faqs.map(({ question, answer }) => (
              <details key={question} className='group rounded-2xl border border-slate-200/60 bg-white p-5 shadow-sm open:shadow-md'>
                <summary className='flex cursor-pointer list-none items-center justify-between gap-4 text-lg font-medium text-slate-800 [&::-webkit-details-marker]:hidden'>
                  {question}
                  <ChevronDown className='h-5 w-5 shrink-0 text-purple-600 transition-transform group-open:rotate-180' />
                </summary>
                <p className='mt-3 leading-relaxed text-slate-600'>{answer}</p>
              </details>
            ))}
          </div>

          <div className='mt-12 text-center'>
            <Link href='/#shop' className='inline-block rounded-xl bg-gradient-to-r from-[#0137a3] to-purple-600 px-8 py-3 font-medium text-white transition-transform hover:scale-105'>
              Get your card
            </Link>
          </div>
        </div>
      </section>
      <Footer />
    </>
  )
}

export default page
