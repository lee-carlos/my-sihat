import { Compass, Info, PhoneCall } from 'lucide-react'

interface ServiceTemplate {
  name: string
  category: string
  purpose: string
  whenToVisit: string
  needsVerification: string[]
}

const TEMPLATES: ServiceTemplate[] = [
  {
    name: 'Campus Wellbeing Clinic',
    category: 'Primary student health support',
    purpose: 'General health checks, sudden or persistent pain, dizziness, illness, or injury guidance.',
    whenToVisit: 'If an exercise causes sharp pain, swelling, dizziness, or discomfort that does not settle with rest.',
    needsVerification: ['Official clinic name', 'Campus building & room', 'Operating hours', 'Appointment / walk-in rules', 'Official campus URL or phone'],
  },
  {
    name: 'Campus Dietitian / Nutrition Counselling',
    category: 'Nutrition & metabolic support',
    purpose: 'Personalised meal planning, allergy management, underweight/weight concerns, and blood-sugar guidance.',
    whenToVisit: 'When you want medical or personalised nutrition advice beyond general educational estimates.',
    needsVerification: ['Service provider name', 'Location or telehealth link', 'Eligibility & fee status', 'Booking instructions', 'Verified contact email'],
  },
  {
    name: 'Campus Sports & Gym Facility',
    category: 'Exercise technique & safe training',
    purpose: 'Movement form checks, beginner gym orientation, and adapting programmes safely.',
    whenToVisit: 'When learning compound lifts or adjusting weights after returning from a break.',
    needsVerification: ['Facility name', 'Access hours', 'Student membership / booking steps', 'Coach availability', 'Official facility page'],
  },
]

export default function ServicesPage() {
  return (
    <div className="space-y-4">
      <div className="card space-y-2">
        <div className="flex items-center gap-2">
          <Compass size={19} className="text-[#176B52]" />
          <h1 className="text-lg font-semibold text-[#17231F]">Community & Campus Health Services</h1>
        </div>
        <p className="muted">
          MySihat helps you navigate support services. It does not diagnose illness or replace a healthcare professional.
        </p>
        <div className="flex gap-2.5 rounded-xl border border-[#D99A32]/40 bg-[#D99A32]/10 p-3 text-sm text-[#7A5212]">
          <Info size={18} className="mt-0.5 shrink-0" />
          <p>
            <strong>Demo templates only:</strong> Specific campus addresses, opening hours, fees, and contact numbers are not yet verified for your institution. Check your university’s official student services portal before visiting.
          </p>
        </div>
      </div>

      <div className="rounded-2xl border border-[#C94C4C]/35 bg-[#C94C4C]/10 p-4 text-sm text-[#8F2828]">
        <p className="flex items-center gap-2 font-semibold">
          <PhoneCall size={16} /> Urgent or emergency help in Malaysia
        </p>
        <p className="mt-1">
          For severe chest pain, breathing difficulty, fainting, or acute injury, call <strong>999</strong> or go to the nearest emergency department immediately.
        </p>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        {TEMPLATES.map((s) => (
          <section key={s.name} className="card flex flex-col justify-between space-y-3">
            <div className="space-y-2">
              <p className="text-xs font-medium text-[#176B52]">{s.category} · Unverified template</p>
              <h2 className="h2">{s.name}</h2>
              <p className="text-sm text-[#17231F]">{s.purpose}</p>
              <p className="text-xs text-[#68756E]">
                <strong>When helpful:</strong> {s.whenToVisit}
              </p>
            </div>
            <div className="border-t border-[#E3E9E4] pt-3">
              <p className="text-xs font-semibold text-[#68756E]">Verified campus data still needed:</p>
              <ul className="mt-1.5 list-disc space-y-0.5 pl-4 text-xs text-[#68756E]">
                {s.needsVerification.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </div>
          </section>
        ))}
      </div>
    </div>
  )
}
