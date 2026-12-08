import {
  Blocks,
  CircleHelp,
  House,
  Lightbulb,
  LogOut,
  type LucideIcon,
  ReceiptText,
  ScanLine,
  Users,
  Wallet,
} from 'lucide-react'
import { NavLink } from 'react-router'
import { useLogout } from '@/hooks/useAuth'
import { cn } from '@/lib/utils'
import { Logo } from './Logo'

type NavItem = {
  label: string
  to: string
  icon: LucideIcon
  badge?: string
}

const mainNav: NavItem[] = [
  { label: 'Dashboard', to: '/', icon: House },
  { label: 'Receipts', to: '/receipts', icon: ReceiptText },
  { label: 'Scan Receipt', to: '/scan', icon: ScanLine },
  { label: 'Expenses', to: '/expenses', icon: Wallet },
  { label: 'Split Bills', to: '/split', icon: Users, badge: 'New' },
]

const supportNav: NavItem[] = [
  { label: 'Insights', to: '/insights', icon: Lightbulb },
  { label: 'Integrations', to: '/integrations', icon: Blocks },
  { label: 'Help Center', to: '/help', icon: CircleHelp },
]

export function Sidebar() {
  const logout = useLogout()

  return (
    <aside className="sticky top-0 hidden h-svh w-60 shrink-0 flex-col border-r border-sidebar-border bg-sidebar px-4 py-6 lg:flex">
      <Logo className="px-2" />

      <nav
        aria-label="Main"
        className="mt-10 flex flex-1 flex-col gap-8 overflow-y-auto"
      >
        <NavSection title="Main menu" items={mainNav} />
        <NavSection title="Support" items={supportNav} />
      </nav>

      <button
        type="button"
        disabled={logout.isPending}
        onClick={() => logout.mutate()}
        className="mt-6 flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium text-danger transition-colors hover:bg-danger/10 disabled:opacity-60"
      >
        <LogOut className="size-4" aria-hidden />
        {logout.isPending ? 'Signing out…' : 'Sign Out'}
      </button>
    </aside>
  )
}

function NavSection({ title, items }: { title: string; items: NavItem[] }) {
  return (
    <div>
      <p className="mb-2 px-3 text-[11px] font-medium tracking-wider text-muted-foreground uppercase">
        {title}
      </p>
      <ul className="flex flex-col gap-1">
        {items.map(({ label, to, icon: Icon, badge }) => (
          <li key={to}>
            <NavLink
              to={to}
              end={to === '/'}
              className={({ isActive }) =>
                cn(
                  'flex items-center gap-3 rounded-lg border border-transparent px-3 py-2 text-sm text-muted-foreground transition-colors hover:bg-accent hover:text-foreground',
                  isActive &&
                    'border-border bg-accent text-foreground shadow-[inset_0_1px_0_rgb(255_255_255/0.05)]',
                )
              }
            >
              <Icon className="size-4" aria-hidden />
              <span className="flex-1">{label}</span>
              {badge && (
                <span className="rounded-full bg-secondary px-1.5 py-0.5 text-[10px] font-semibold tracking-wide text-foreground uppercase ring-1 ring-border">
                  {badge}
                </span>
              )}
            </NavLink>
          </li>
        ))}
      </ul>
    </div>
  )
}
