import { LanguageCode } from '../../types/wishora';
import { TRANSLATIONS } from '../../config/i18n';

export function PricingPage({ lang, onStart }: { lang: LanguageCode; onStart: () => void }) {
  const t = TRANSLATIONS[lang];
  const plans = [
    {
      name: t.pricing.freeName,
      price: '$0',
      cadence: 'forever',
      audience: t.pricing.freeAudience,
      cta: t.pricing.currentPlan,
      active: true,
      features: [
        '5 personalized invitation templates',
        '3D double-gate & wax-seal reveal animations',
        'English, Bengali & Arabic (RTL) support',
        'Client-side Editable Layers SVG Studio',
        'Public share link, QR code & guest RSVPs',
      ],
    },
    {
      name: t.pricing.premiumName,
      price: 'TBD',
      cadence: 'monthly or per card',
      audience: t.pricing.premiumAudience,
      cta: t.pricing.comingSoon,
      active: false,
      features: [
        'All royal wedding & Nikah velvet suites',
        'High-resolution photo galleries (Storage)',
        'Custom background music uploads',
        'Password protection & expiration dates',
      ],
    },
    {
      name: t.pricing.proName,
      price: 'TBD',
      cadence: 'annual subscription',
      audience: t.pricing.proAudience,
      cta: t.pricing.comingSoon,
      active: false,
      features: [
        'Unlimited published celebration cards',
        'Team event organizer controls',
        'Bangladesh & international payment methods',
        'Advanced analytics & custom branding',
      ],
    },
  ];

  return (
    <div className="max-w-6xl mx-auto px-6 py-14">
      <div className="max-w-2xl mb-12">
        <p className="text-xs uppercase tracking-[0.2em] text-[#6B1F3A] mb-2">
          SaaS Architecture
        </p>
        <h1 className="font-display text-4xl text-[#123B32] mb-3">{t.sections.pricingTitle}</h1>
        <p className="text-sm text-[#57524C] leading-relaxed">{t.sections.pricingDesc}</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 border border-[#E2D8C7] divide-y md:divide-y-0 md:divide-x divide-[#E2D8C7] bg-white">
        {plans.map((plan) => (
          <div key={plan.name} className="p-8 flex flex-col justify-between">
            <div>
              <h2 className="font-display text-2xl text-[#123B32]">{plan.name}</h2>
              <p className="text-xs text-[#7B746C] mt-1 mb-6">{plan.audience}</p>
              <div className="flex items-baseline gap-2 mb-6">
                <span className="font-display text-4xl text-[#17151A] tabular-nums">{plan.price}</span>
                <span className="text-xs text-[#7B746C]">/ {plan.cadence}</span>
              </div>
              <ul className="space-y-3 text-sm text-[#47413C] mb-8">
                {plan.features.map((f) => (
                  <li key={f} className="border-t border-[#F3EDE3] pt-3 first:border-0 first:pt-0">
                    {f}
                  </li>
                ))}
              </ul>
            </div>
            <button
              onClick={plan.active ? onStart : undefined}
              disabled={!plan.active}
              className={`w-full py-3 text-xs font-medium tracking-wider uppercase transition-colors ${
                plan.active
                  ? 'bg-[#123B32] text-[#F7F2EA] hover:bg-[#0D2A24] cursor-pointer'
                  : 'bg-[#F1ECE2] text-[#8C847B] cursor-not-allowed'
              }`}
            >
              {plan.cta}
            </button>
          </div>
        ))}
      </div>
      <p className="text-xs text-[#7B746C] mt-5">{t.pricing.notice}</p>
    </div>
  );
}

export function InfoPage({ title, body }: { title: string; body: string[] }) {
  return (
    <div className="max-w-3xl mx-auto px-6 py-16">
      <p className="text-xs uppercase tracking-[0.2em] text-[#6B1F3A] mb-2">Wishora</p>
      <h1 className="font-display text-4xl text-[#123B32] mb-6">{title}</h1>
      <div className="space-y-4 text-[15px] text-[#4A433D] leading-relaxed">
        {body.map((p, idx) => (
          <p key={idx}>{p}</p>
        ))}
      </div>
    </div>
  );
}
