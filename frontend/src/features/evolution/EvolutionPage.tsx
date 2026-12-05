import { BarChart3 } from 'lucide-react'
import { Card } from '../../components/ui/Card'
import { PageHeader } from '../../components/ui/PageHeader'
import { EvolutionStats } from './EvolutionStats'
import { FrequencyChart } from './FrequencyChart'
import { MeasurementHistory } from './MeasurementHistory'
import { PerformanceChart } from './PerformanceChart'
import { PeriodSummary } from './PeriodSummary'
import { useEvolutionData } from './useEvolutionData'
import { WeightChart } from './WeightChart'

export function EvolutionPage() {
  const {
    isLoading,
    hasData,
    overview,
    weightChart,
    workoutFrequency,
    monthlyPerformance,
    measurements,
    weightPositive,
  } = useEvolutionData()

  return (
    <div className="flex flex-col gap-8">
      <PageHeader
        title="Minha Evolução"
        icon={BarChart3}
        subtitle="Acompanhe seus indicadores, desempenho e histórico de avaliações em um só lugar."
      />

      {isLoading && <p className="text-sm text-text-muted animate-pulse">Carregando dados...</p>}

      {!isLoading && !hasData && (
        <Card className="py-16 text-center">
          <p className="text-text-muted">Registre sua primeira avaliação corporal.</p>
        </Card>
      )}

      {!isLoading && hasData && (
        <>
          <EvolutionStats overview={overview} weightPositive={weightPositive} />

          <div className="grid grid-cols-12 gap-4">
            <div className="col-span-12 md:col-span-4">
              <WeightChart data={weightChart} />
            </div>
            <div className="col-span-12 md:col-span-4">
              <FrequencyChart data={workoutFrequency} />
            </div>
            <div className="col-span-12 md:col-span-4">
              <PerformanceChart data={monthlyPerformance} />
            </div>
          </div>

          <div className="grid grid-cols-12 gap-4">
            <div className="col-span-12 lg:col-span-8">
              <MeasurementHistory measurements={measurements} />
            </div>
            <div className="col-span-12 lg:col-span-4">
              <PeriodSummary overview={overview} />
            </div>
          </div>
        </>
      )}
    </div>
  )
}
