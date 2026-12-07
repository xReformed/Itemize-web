import { Check, Lightbulb, Sparkles } from 'lucide-react'
import { CardHeading, DashboardCard } from '@/components/DashboardCard'
import { CardContent } from '@/components/ui/card'

const STEPS = [
  {
    title: 'Snap or upload',
    body: 'Take a photo, or add images and PDFs. Several at once is fine.',
  },
  {
    title: 'AI reads every line',
    body: 'Merchant, date, each item, tax and total, usually in a few seconds.',
  },
  {
    title: 'Check what’s flagged',
    body: 'Anything unclear goes to your review queue. The rest is done.',
  },
]

export function HowItWorksCard() {
  return (
    <DashboardCard>
      <CardHeading icon={Sparkles} title="How It Works" />
      <CardContent>
        <ol className="flex flex-col gap-4">
          {STEPS.map((step, index) => (
            <li key={step.title} className="flex gap-3">
              <span className="grid size-6 shrink-0 place-items-center rounded-full bg-brand/15 text-xs font-semibold text-[#a9bdff] tabular-nums">
                {index + 1}
              </span>
              <div>
                <p className="text-sm font-medium">{step.title}</p>
                <p className="mt-0.5 text-xs leading-relaxed text-muted-foreground">
                  {step.body}
                </p>
              </div>
            </li>
          ))}
        </ol>
      </CardContent>
    </DashboardCard>
  )
}

const TIPS = [
  'Lay it flat on a plain, darker surface',
  'Use good light, without shadows or glare',
  'Fit the whole receipt in, including the total',
  'One receipt per photo',
]

export function ScanTipsCard() {
  return (
    <DashboardCard>
      <CardHeading icon={Lightbulb} title="Tips for a Clean Scan" />
      <CardContent>
        <ul className="flex flex-col gap-2.5">
          {TIPS.map((tip) => (
            <li key={tip} className="flex items-start gap-2.5 text-sm">
              <span className="mt-0.5 grid size-4 shrink-0 place-items-center rounded-full bg-success/15 text-success">
                <Check className="size-2.5" strokeWidth={3} aria-hidden />
              </span>
              <span className="text-foreground/90">{tip}</span>
            </li>
          ))}
        </ul>
      </CardContent>
    </DashboardCard>
  )
}
