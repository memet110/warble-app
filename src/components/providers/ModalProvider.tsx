'use client'

import { useEffect, useState } from 'react'
import { CreateChannelModal } from '@/components/modals/CreateChannelModal'
import { EditChannelModal } from '@/components/modals/EditChannelModal'
import { ServerSettingsModal } from '@/components/modals/ServerSettingsModal'
import { ServerBoostModal } from '@/components/modals/ServerBoostModal'
import { LeaderboardModal } from '@/components/modals/LeaderboardModal'

import { UserSettingsModal } from '@/components/modals/UserSettingsModal'

export function ModalProvider() {
  const [isMounted, setIsMounted] = useState(false)

  useEffect(() => {
    setIsMounted(true)
  }, [])

  if (!isMounted) {
    return null
  }

  return (
    <>
      <CreateChannelModal />
      <EditChannelModal />
      <ServerSettingsModal />
      <ServerBoostModal />
      <LeaderboardModal />
      <UserSettingsModal />
    </>
  )
}
