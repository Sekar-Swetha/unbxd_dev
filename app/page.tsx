import Link from 'next/link'

const steps = [
  {
    number: '01',
    title: 'You submit',
    body: 'Describe your unused product — sealed, opened but unused, or lightly used. We accept most cosmetics, skincare, haircare, and fragrance. Receive a tracking reference immediately.',
  },
  {
    number: '02',
    title: 'We verify',
    body: 'Our assessment team reviews every submission for safety, shelf life, authenticity, and condition. Items that pass are assigned a trust score. This typically takes 24–48 hours.',
  },
  {
    number: '03',
    title: 'We sell for you',
    body: "Approved items are priced fairly and listed in our marketplace. When your item sells, we transfer your agreed payout. You don't need to handle listing, shipping, or negotiations.",
  },
]

const stats = [
  { value: '2,400+', label: 'Products verified' },
  { value: '48 hrs', label: 'Average review time' },
  { value: '38%', label: 'Average buyer saving' },
  { value: '100%', label: 'Items safety-assessed' },
]

const trustPoints = [
  'Individually reviewed by our in-house assessment team before listing',
  'Assigned a safety and trust score based on condition, seal status, and shelf life',
  'Priced fairly with reference to current retail prices',
  'Eligible for a full buyer refund if not as described',
]

const accepted = [
  { category: 'Skincare', examples: 'Serums, moisturisers, SPF, eye creams, cleansers' },
  { category: 'Makeup', examples: 'Foundation, lipstick, eyeshadow, setting spray — sealed or opened-unused only' },
  { category: 'Haircare', examples: 'Treatments, oils, styling products, professional tools' },
  { category: 'Fragrance', examples: 'Eau de parfum, eau de toilette — sealed preferred' },
  { category: 'Bodycare', examples: 'Body creams, scrubs, bath products' },
]

export default function HomePage() {
  return (
    <>
      {/* Hero */}
      <section className="bg-white border-b border-stone-200">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-20 sm:py-28">
          <div className="max-w-2xl">
            <p className="text-xs font-medium tracking-widest uppercase text-stone-500 mb-4">
              Consumer to Business to Consumer
            </p>
            <h1 className="text-4xl sm:text-5xl font-semibold tracking-tight text-stone-900 leading-tight mb-6">
              Give unused cosmetics
              <br />a second life.
            </h1>
            <p className="text-lg text-stone-600 leading-relaxed mb-8 max-w-xl">
              Submit what you no longer need. We handle verification, safety
              assessment, pricing, and resale — and pay you when your item
              sells.
            </p>
            <div className="flex flex-col sm:flex-row gap-3">
              <Link href="/sell" className="btn-primary text-sm px-6 py-3">
                Start selling
              </Link>
              <Link href="/shop" className="btn-secondary text-sm px-6 py-3">
                Browse verified products
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Stats bar */}
      <section className="bg-stone-900 text-white">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8">
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-6 text-center">
            {stats.map((s) => (
              <div key={s.label}>
                <p className="text-2xl font-semibold">{s.value}</p>
                <p className="text-sm text-stone-400 mt-1">{s.label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* How it works */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 py-16 sm:py-20">
        <div className="mb-10">
          <h2 className="text-2xl font-semibold text-stone-900">How it works</h2>
          <p className="text-stone-500 mt-2">
            Unboxd operates as the intermediary between sellers and buyers — handling every step in between.
          </p>
        </div>

        <div className="grid sm:grid-cols-3 gap-6">
          {steps.map((step) => (
            <div key={step.number} className="card p-6">
              <span className="text-3xl font-semibold text-stone-200">
                {step.number}
              </span>
              <h3 className="text-base font-semibold text-stone-900 mt-3 mb-2">
                {step.title}
              </h3>
              <p className="text-sm text-stone-600 leading-relaxed">{step.body}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Why Unboxd / Trust */}
      <section className="bg-white border-y border-stone-200">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-16 sm:py-20">
          <div className="grid sm:grid-cols-2 gap-12 items-center">
            <div>
              <p className="text-xs font-medium tracking-widest uppercase text-stone-500 mb-3">
                Safety first
              </p>
              <h2 className="text-2xl font-semibold text-stone-900 mb-4">
                Every product on Unboxd is assessed before it reaches you.
              </h2>
              <p className="text-stone-600 text-sm leading-relaxed mb-6">
                Cosmetics are personal. We treat every submission with the same
                rigour we would apply to anything going on skin. Nothing lists
                without passing our internal review.
              </p>
              <ul className="space-y-3">
                {trustPoints.map((point) => (
                  <li key={point} className="flex items-start gap-3 text-sm text-stone-700">
                    <span className="mt-0.5 flex-shrink-0 w-4 h-4 rounded-full bg-green-100 flex items-center justify-center">
                      <svg className="w-2.5 h-2.5 text-green-700" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                      </svg>
                    </span>
                    {point}
                  </li>
                ))}
              </ul>
            </div>

            <div className="card p-6 space-y-4">
              <p className="text-sm font-medium text-stone-900">
                Our assessment covers:
              </p>
              <div className="space-y-3">
                {[
                  ['Seal & packaging integrity', 'Is the seal intact? Is packaging undamaged?'],
                  ['Shelf life check', 'Minimum 6 months remaining from listing date'],
                  ['Batch code verification', 'Cross-referenced against brand batch records'],
                  ['Condition match', 'Described condition vs physical inspection'],
                  ['Seller history', 'Seller account standing and prior submission record'],
                ].map(([title, desc]) => (
                  <div key={title} className="flex gap-3">
                    <div className="flex-shrink-0 w-1.5 h-1.5 rounded-full bg-stone-400 mt-2" />
                    <div>
                      <p className="text-sm font-medium text-stone-800">{title}</p>
                      <p className="text-xs text-stone-500 mt-0.5">{desc}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* What we accept */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 py-16 sm:py-20">
        <div className="mb-10">
          <h2 className="text-2xl font-semibold text-stone-900">What we accept</h2>
          <p className="text-stone-500 mt-2 text-sm">
            We accept products in three conditions: sealed, opened but unused, or lightly used (less than 20% used). All items must have a minimum of 6 months shelf life remaining.
          </p>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {accepted.map((item) => (
            <div key={item.category} className="card p-5">
              <p className="text-sm font-semibold text-stone-900 mb-1">
                {item.category}
              </p>
              <p className="text-sm text-stone-500">{item.examples}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Sustainability */}
      <section className="bg-stone-900 text-white">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-14 sm:py-16">
          <div className="max-w-2xl mx-auto text-center">
            <p className="text-xs font-medium tracking-widest uppercase text-stone-400 mb-3">
              Sustainability
            </p>
            <h2 className="text-2xl font-semibold mb-4">
              Cosmetic waste is a growing problem.
            </h2>
            <p className="text-stone-400 leading-relaxed text-sm mb-6">
              Millions of unused beauty products are discarded every year — wrong
              shades, unwanted gifts, allergic reactions. Unboxd exists to create
              a trusted secondary market where those products reach someone who
              will actually use them.
            </p>
            <Link href="/sell" className="btn-secondary text-sm px-6 py-3">
              Submit your first item
            </Link>
          </div>
        </div>
      </section>
    </>
  )
}
