import { useState } from 'react'
import { PageHeader } from '../../components/ui/PageHeader'
import { SegmentedTabs } from '../../components/ui/SegmentedTabs'
import { ComingSoonCard } from './components/ComingSoonCard'
import { MainGoalsCard } from './components/MainGoalsCard'
import { MeasureModal } from './components/MeasureModal'
import { MeasurementsCard } from './components/MeasurementsCard'
import { MyDataCard } from './components/MyDataCard'
import { ObjectivesCard } from './components/ObjectivesCard'
import { ProfileHeroCard } from './components/ProfileHeroCard'
import { useProfileData } from './hooks/useProfileData'
import { COMING_SOON_TABS, TAB_ITEMS, type TabValue } from './labels'

function StatusMessage({ children }: { children: string }) {
  return (
    <div className="flex flex-1 items-center justify-center py-20">
      <span className="text-sm text-text-muted">{children}</span>
    </div>
  )
}

export function ProfilePage() {
  const { profile, goals, isLoading } = useProfileData()
  const [activeTab, setActiveTab] = useState<TabValue>('meus-dados')
  const [measureModalOpen, setMeasureModalOpen] = useState(false)

  if (isLoading) return <StatusMessage>Carregando perfil…</StatusMessage>
  if (!profile) return <StatusMessage>Não foi possível carregar o perfil.</StatusMessage>

  const comingSoonLabel = COMING_SOON_TABS.includes(activeTab)
    ? TAB_ITEMS.find((tab) => tab.value === activeTab)?.label
    : undefined

  return (
    <div className="flex flex-col gap-6">
      <PageHeader title="Perfil" subtitle="Gerencie seus dados pessoais, metas e preferências." />

      <ProfileHeroCard profile={profile} />

      <SegmentedTabs items={TAB_ITEMS} value={activeTab} onChange={setActiveTab} label="Seções do perfil">
        {activeTab === 'meus-dados' && (
          <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-2">
            <MyDataCard profile={profile} />
            <div className="flex flex-col gap-6">
              <MainGoalsCard goals={goals} />
              <MeasurementsCard profile={profile} onOpenModal={() => setMeasureModalOpen(true)} />
            </div>
          </div>
        )}

        {activeTab === 'objetivos' && (
          <div className="mt-6">
            <ObjectivesCard goals={goals} />
          </div>
        )}

        {comingSoonLabel && (
          <div className="mt-6">
            <ComingSoonCard label={comingSoonLabel} />
          </div>
        )}
      </SegmentedTabs>

      {measureModalOpen && <MeasureModal onClose={() => setMeasureModalOpen(false)} />}
    </div>
  )
}
