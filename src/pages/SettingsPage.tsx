import { KeyRound, LogOut, UserRound, Wallet } from 'lucide-react'
import { useEffect } from 'react'
import { useLocation } from 'react-router'
import { PageHeader } from '@/components/layout/PageHeader'
import {
  BudgetSettings,
  PasswordSettings,
  ProfileSettings,
  SessionSettings,
  SettingsSection,
} from '@/features/settings'

export function SettingsPage() {
  // The router doesn't scroll to #budget and the like on its own.
  const { hash } = useLocation()
  useEffect(() => {
    if (hash) document.getElementById(hash.slice(1))?.scrollIntoView()
  }, [hash])

  return (
    <>
      <PageHeader
        title="Settings"
        description="Your profile, budget and sign-in."
      />

      <div className="max-w-5xl divide-y divide-border">
        <SettingsSection
          id="profile"
          icon={UserRound}
          title="Profile"
          description="Your name, and the email you sign in with."
        >
          <ProfileSettings />
        </SettingsSection>

        <SettingsSection
          id="budget"
          icon={Wallet}
          title="Monthly budget"
          description="A spending limit for each month. The Budget Left card on your dashboard counts down from it."
        >
          <BudgetSettings />
        </SettingsSection>

        <SettingsSection
          id="password"
          icon={KeyRound}
          title="Password"
          description="Change the password you sign in with. Your other devices will be signed out."
        >
          <PasswordSettings />
        </SettingsSection>

        <SettingsSection
          id="sign-out"
          icon={LogOut}
          title="Sign out"
          description="Sign out of Itemize on this browser."
        >
          <SessionSettings />
        </SettingsSection>
      </div>
    </>
  )
}
