import type { useDashboard } from './api'

/** Payload do dashboard, inferido do hook de dados. */
export type Dashboard = NonNullable<ReturnType<typeof useDashboard>['data']>
