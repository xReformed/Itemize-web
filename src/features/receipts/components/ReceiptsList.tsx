import {
  ArrowDown,
  ArrowUp,
  ChevronsUpDown,
  Ellipsis,
  PenLine,
} from 'lucide-react'
import { Link } from 'react-router'
import { CategoryLabel } from '@/components/CategoryLabel'
import { MerchantAvatar } from '@/components/MerchantAvatar'
import { Button, buttonVariants } from '@/components/ui/button'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { cn } from '@/lib/utils'
import type { Receipt } from '@/types/receipt'
import { formatCurrency, formatDate } from '@/utils/format'
import type { SortOption } from '../utils/receiptFilters'
import { ReceiptStatusBadge } from './ReceiptStatusBadge'

type ReceiptsListProps = {
  receipts: Receipt[]
  /** Pass both to make the Date and Amount columns sortable. */
  sort?: SortOption
  onSortChange?: (sort: SortOption) => void
}

/** Table on md+ screens, stacked cards on phones. */
export function ReceiptsList({
  receipts,
  sort,
  onSortChange,
}: ReceiptsListProps) {
  return (
    <>
      <div className="hidden md:block">
        <ReceiptsTable
          receipts={receipts}
          sort={sort}
          onSortChange={onSortChange}
        />
      </div>
      <ReceiptCards receipts={receipts} className="md:hidden" />
    </>
  )
}

const headClass =
  'h-9 text-[11px] font-medium tracking-wide text-muted-foreground uppercase'

function ReceiptsTable({ receipts, sort, onSortChange }: ReceiptsListProps) {
  return (
    <Table>
      <TableHeader>
        <TableRow className="hover:bg-transparent">
          <TableHead className={headClass}>Merchant</TableHead>
          <TableHead className={headClass}>Category</TableHead>
          <SortableHead
            label="Date"
            field="date"
            sort={sort}
            onSortChange={onSortChange}
          />
          <SortableHead
            label="Amount"
            field="amount"
            sort={sort}
            onSortChange={onSortChange}
            className="text-right"
          />
          <TableHead className={headClass}>Status</TableHead>
          <TableHead className={cn(headClass, 'text-right')}>Actions</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {receipts.map((r) => (
          <TableRow key={r.id}>
            <TableCell>
              <div className="flex items-center gap-2.5">
                <MerchantAvatar name={r.merchant} />
                <div className="min-w-0">
                  <p className="flex items-center gap-2">
                    <Link
                      to={`/receipts/${r.id}`}
                      className="font-medium underline-offset-4 hover:underline"
                    >
                      {r.merchant}
                    </Link>
                    {r.source === 'manual' && <ManualTag />}
                  </p>
                  <p className="max-w-56 truncate text-xs text-muted-foreground">
                    {itemsLine(r)}
                  </p>
                </div>
              </div>
            </TableCell>
            <TableCell>
              <CategoryLabel category={r.category} />
            </TableCell>
            <TableCell className="text-muted-foreground">
              {formatDate(r.date)}
            </TableCell>
            <TableCell className="text-right font-medium tabular-nums">
              {formatCurrency(r.total)}
            </TableCell>
            <TableCell>
              <ReceiptStatusBadge status={r.status} />
            </TableCell>
            <TableCell className="text-right">
              <RowAction receipt={r} />
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  )
}

type SortableHeadProps = {
  label: string
  field: 'date' | 'amount'
  sort?: SortOption
  onSortChange?: (sort: SortOption) => void
  className?: string
}

function SortableHead({
  label,
  field,
  sort,
  onSortChange,
  className,
}: SortableHeadProps) {
  if (!onSortChange) {
    return <TableHead className={cn(headClass, className)}>{label}</TableHead>
  }

  const isActive = sort?.startsWith(field) ?? false
  const isAscending = isActive && sort?.endsWith('_asc')
  // First click sorts descending (newest / highest); the next click flips it.
  const next = (
    isActive && !isAscending ? `${field}_asc` : `${field}_desc`
  ) as SortOption
  const Icon = !isActive ? ChevronsUpDown : isAscending ? ArrowUp : ArrowDown

  return (
    <TableHead
      aria-sort={!isActive ? 'none' : isAscending ? 'ascending' : 'descending'}
      className={cn(headClass, className)}
    >
      <button
        type="button"
        onClick={() => onSortChange(next)}
        className={cn(
          'inline-flex items-center gap-1 tracking-wide uppercase transition-colors hover:text-foreground',
          isActive && 'text-foreground',
        )}
      >
        {label}
        <Icon className="size-3" aria-hidden />
      </button>
    </TableHead>
  )
}

function ReceiptCards({
  receipts,
  className,
}: {
  receipts: Receipt[]
  className?: string
}) {
  return (
    <ul className={cn('divide-y divide-border', className)}>
      {receipts.map((r) => (
        <li key={r.id}>
          <Link
            to={`/receipts/${r.id}`}
            className="flex items-start gap-3 rounded-xl px-2 py-3 transition-colors hover:bg-accent"
          >
            <MerchantAvatar name={r.merchant} />
            <div className="min-w-0 flex-1">
              <div className="flex items-baseline justify-between gap-2">
                <p className="flex min-w-0 items-center gap-2">
                  <span className="truncate text-sm font-medium">
                    {r.merchant}
                  </span>
                  {r.source === 'manual' && <ManualTag />}
                </p>
                <p className="shrink-0 text-sm font-semibold tabular-nums">
                  {formatCurrency(r.total)}
                </p>
              </div>
              <p className="truncate text-xs text-muted-foreground">
                {itemsLine(r)}
              </p>
              <div className="mt-2 flex items-center justify-between gap-2">
                <span className="flex items-center gap-2 text-xs text-muted-foreground">
                  {formatDate(r.date, 'MMM d')}
                  <span aria-hidden>·</span>
                  <CategoryLabel category={r.category} />
                </span>
                <ReceiptStatusBadge status={r.status} />
              </div>
            </div>
          </Link>
        </li>
      ))}
    </ul>
  )
}

/** Marks spending that was typed in, so there's no receipt image to look at. */
function ManualTag() {
  return (
    <span className="inline-flex shrink-0 items-center gap-1 rounded-md bg-white/6 px-1.5 py-0.5 text-[10px] font-medium text-muted-foreground">
      <PenLine className="size-2.5" aria-hidden />
      No receipt
    </span>
  )
}

function RowAction({ receipt }: { receipt: Receipt }) {
  if (receipt.status === 'needs_review') {
    return (
      <Link
        to={`/receipts/${receipt.id}`}
        aria-label={`Review ${receipt.merchant} receipt`}
        className={cn(
          buttonVariants({ variant: 'secondary', size: 'xs' }),
          'px-3',
        )}
      >
        Review
      </Link>
    )
  }
  return (
    <Button
      variant="ghost"
      size="icon-xs"
      className="text-muted-foreground"
      aria-label={`More actions for ${receipt.merchant} receipt`}
    >
      <Ellipsis />
    </Button>
  )
}

/** "14 items · Milk 1L, Eggs (12), Sourdough bread" */
function itemsLine(receipt: Receipt) {
  if (receipt.source === 'manual') {
    // Typed-in spending has one item, often named the same as the merchant.
    const [description] = receipt.itemPreview ?? []
    return (
      receipt.note ??
      (description && description !== receipt.merchant
        ? description
        : 'Entered by hand')
    )
  }
  const count = `${receipt.itemCount} ${receipt.itemCount === 1 ? 'item' : 'items'}`
  return receipt.itemPreview?.length
    ? `${count} · ${receipt.itemPreview.join(', ')}`
    : count
}
