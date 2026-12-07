import type { Gender, GoalType } from '../../types/api'

export const GENDER_LABELS: Record<Gender, string> = {
  female: 'Feminino',
  male: 'Masculino',
  not_informed: 'Não informado',
}

export const GOAL_TYPE_LABELS: Record<GoalType, string> = {
  gain_muscle: 'Ganhar músculo',
  lose_weight: 'Perder peso',
  lose_fat: 'Perder gordura',
  improve_conditioning: 'Melhorar condicionamento',
  maintain_health: 'Manter saúde',
  custom: 'Meta personalizada',
}

export const BMI_CATEGORY_LABELS: Record<string, string> = {
  underweight: 'Abaixo do peso',
  normal: 'Peso normal',
  overweight: 'Sobrepeso',
  obese: 'Obesidade',
}

export type TabValue =
  | 'meus-dados'
  | 'objetivos'
  | 'plano-atual'
  | 'notificacoes'
  | 'seguranca'
  | 'preferencias'

export const TAB_ITEMS: Array<{ value: TabValue; label: string }> = [
  { value: 'meus-dados', label: 'Meus dados' },
  { value: 'objetivos', label: 'Objetivos' },
  { value: 'plano-atual', label: 'Plano atual' },
  { value: 'notificacoes', label: 'Notificações' },
  { value: 'seguranca', label: 'Segurança' },
  { value: 'preferencias', label: 'Preferências' },
]

/** Abas ainda sem conteúdo (exibem "Em breve"). */
export const COMING_SOON_TABS: TabValue[] = ['plano-atual', 'notificacoes', 'seguranca', 'preferencias']
