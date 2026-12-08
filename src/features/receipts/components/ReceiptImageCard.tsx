import { format, parseISO } from 'date-fns'
import { Image, PenLine, ZoomIn, ZoomOut } from 'lucide-react'
import { type CSSProperties, type ReactNode, useState } from 'react'
import { CardHeading, DashboardCard } from '@/components/DashboardCard'
import { Button } from '@/components/ui/button'
import { CardContent } from '@/components/ui/card'
import { cn } from '@/lib/utils'
import type { LineItem } from '@/types/expense'
import type { Cents } from '@/types/money'
import type { Receipt, ReviewIssue } from '@/types/receipt'
import { formatCurrency, formatDate } from '@/utils/format'
import { isUnclearItem } from '../utils/review'

const ZOOM_STEPS = [1, 1.25, 1.5]

type ReceiptImageCardProps = {
  receipt: Receipt
  items: LineItem[]
}

export function ReceiptImageCard({ receipt, items }: ReceiptImageCardProps) {
  const [zoomIndex, setZoomIndex] = useState(0)
  const zoom = ZOOM_STEPS[zoomIndex]
  const isManual = receipt.source === 'manual'
  const issues = receipt.issues ?? []

  return (
    <DashboardCard>
      <CardHeading
        icon={Image}
        title="Receipt"
        action={
          !isManual && (
            <div className="flex items-center gap-1">
              <Button
                variant="ghost"
                size="icon-sm"
                className="text-muted-foreground"
                aria-label="Zoom out"
                disabled={zoomIndex === 0}
                onClick={() => setZoomIndex((i) => i - 1)}
              >
                <ZoomOut />
              </Button>
              <span className="w-10 text-center text-xs text-muted-foreground tabular-nums">
                {Math.round(zoom * 100)}%
              </span>
              <Button
                variant="ghost"
                size="icon-sm"
                className="text-muted-foreground"
                aria-label="Zoom in"
                disabled={zoomIndex === ZOOM_STEPS.length - 1}
                onClick={() => setZoomIndex((i) => i + 1)}
              >
                <ZoomIn />
              </Button>
            </div>
          )
        }
      />
      <CardContent>
        {isManual ? (
          <div className="flex flex-col items-center rounded-xl border border-dashed border-white/10 px-6 py-12 text-center">
            <span className="grid size-11 place-items-center rounded-full bg-secondary text-muted-foreground">
              <PenLine className="size-5" aria-hidden />
            </span>
            <p className="mt-3 text-sm font-medium">No receipt image</p>
            <p className="mt-1 text-xs text-muted-foreground">
              Entered by hand for {formatDate(receipt.date, 'MMM d, yyyy')}.
            </p>
          </div>
        ) : (
          <>
            <div className="max-h-[640px] overflow-auto rounded-xl bg-black/30 p-6 ring-1 ring-border">
              {/* Stand-in for the scanned photo until scans keep their images: drawn from what the AI read. */}
              {/* The shadow sits on a wrapper so the torn-edge mask doesn't clip it. */}
              <div
                style={{ zoom }}
                className="drop-shadow-xl drop-shadow-black/50"
              >
                <ReceiptPaper receipt={receipt} items={items} issues={issues} />
              </div>
            </div>
            {issues.length > 0 && (
              <p className="mt-3 flex items-center gap-2 text-xs text-muted-foreground">
                <span
                  className="size-2.5 rounded-xs bg-warning/40 ring-1 ring-warning"
                  aria-hidden
                />
                Highlighted: what the AI wasn’t sure about
              </p>
            )}
          </>
        )}
      </CardContent>
    </DashboardCard>
  )
}

/** Thermal-paper look with a torn bottom edge. */
const paperEdge: CSSProperties = {
  maskImage:
    'conic-gradient(from -45deg at bottom, #0000, #000 1deg 89deg, #0000 90deg)',
  maskSize: '14px 100%',
  maskPosition: '50%',
}

/** Receipts print plain numbers ("86.40"); the ₱ only appears on the total. */
const printed = (cents: Cents) =>
  (cents / 100).toLocaleString('en-PH', { minimumFractionDigits: 2 })

function ReceiptPaper({
  receipt,
  items,
  issues,
}: {
  receipt: Receipt
  items: LineItem[]
  issues: ReviewIssue[]
}) {
  const flagged = (issue: ReviewIssue) => issues.includes(issue)

  return (
    <div
      aria-label={`Receipt from ${receipt.merchant}`}
      role="img"
      style={paperEdge}
      className="mx-auto w-[280px] bg-[#f4f1e8] px-5 pt-6 pb-10 font-mono text-[11px] leading-[1.7] text-[#2a2a2a]"
    >
      <Flag on={flagged('merchant_unclear')} className="block text-center">
        <span
          className={cn(
            'text-[13px] font-bold tracking-wider uppercase',
            flagged('merchant_unclear') && 'blur-[1.2px]',
          )}
        >
          {receipt.merchant}
        </span>
      </Flag>
      <p className="text-center text-[10px] text-[#2a2a2a]/70">
        Thank you for shopping!
      </p>

      <Rule />
      <Flag on={flagged('date_unreadable')} className="flex justify-between">
        <span>DATE</span>
        <span className={cn(flagged('date_unreadable') && 'blur-[1.5px]')}>
          {format(parseISO(receipt.date), 'MM/dd/yyyy')}
        </span>
      </Flag>
      <Rule />

      <Flag on={flagged('items_unreadable')} className="block">
        <ul>
          {items.map((item, i) => (
            <li key={item.id} className="flex justify-between gap-3">
              <span
                className={cn(
                  'truncate uppercase',
                  // Smudged names, like a crumpled receipt.
                  isUnclearItem(receipt, i) && 'blur-[1.5px]',
                )}
              >
                {item.name}
              </span>
              <span className="tabular-nums">{printed(item.amount)}</span>
            </li>
          ))}
        </ul>
      </Flag>

      <Rule />
      <Flag
        on={flagged('total_mismatch')}
        className="flex justify-between text-[13px] font-bold"
      >
        <span>TOTAL</span>
        <span className="tabular-nums">{formatCurrency(receipt.total)}</span>
      </Flag>
      <p className="flex justify-between text-[10px] text-[#2a2a2a]/70">
        <span>{receipt.itemCount} ITEM(S)</span>
        <span>VAT INCL.</span>
      </p>
      <Rule />
      <p className="text-center text-[10px] tracking-[0.3em] text-[#2a2a2a]/60">
        ********
      </p>
    </div>
  )
}

function Rule() {
  return <hr className="my-2 border-t border-dashed border-[#2a2a2a]/40" />
}

/** Amber box around the part of the receipt a review flag is about. */
function Flag({
  on,
  className,
  children,
}: {
  on: boolean
  className?: string
  children: ReactNode
}) {
  return (
    <div
      className={cn(
        className,
        on &&
          '-mx-1.5 rounded-[3px] bg-[#fbb315]/30 px-1.5 outline-2 outline-[#d28e05]',
      )}
    >
      {children}
    </div>
  )
}
