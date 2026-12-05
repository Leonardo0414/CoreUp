import { createBrowserRouter, Navigate, type RouteObject } from 'react-router'
import { AuthLayout } from './components/layout/AuthLayout'
import { ForgotPasswordPage } from './features/auth/ForgotPasswordPage'
import { LoginPage } from './features/auth/LoginPage'
import { RegisterPage } from './features/auth/RegisterPage'
import { RequireAdmin } from './features/auth/RequireAdmin'
import { RequireAuth } from './features/auth/RequireAuth'
import { ExercisesAdminPage } from './features/admin/ExercisesAdminPage'
import { MuscleGroupsAdminPage } from './features/admin/MuscleGroupsAdminPage'
import { ResetPasswordPage } from './features/auth/ResetPasswordPage'
import { AppLayout } from './components/layout/AppLayout'
import { DashboardPage } from './features/dashboard/DashboardPage'
import { EvolutionPage } from './features/evolution/EvolutionPage'
import { ExerciseDetailPage } from './features/exercises/ExerciseDetailPage'
import { NutritionPage } from './features/nutrition/NutritionPage'
import { PlanningPage } from './features/planning/PlanningPage'
import { ProfilePage } from './features/profile/ProfilePage'
import { WorkoutsPage } from './features/workouts/WorkoutsPage'
import { NotFoundPage } from './NotFoundPage'

const devRoutes: RouteObject[] = import.meta.env.DEV
  ? [
      {
        path: '/dev/ui',
        lazy: async () => ({ Component: (await import('./features/dev/DevUiPage')).DevUiPage }),
      },
    ]
  : []

export const router = createBrowserRouter([
  ...devRoutes,
  {
    element: <AuthLayout />,
    children: [
      { path: '/login', element: <LoginPage /> },
      { path: '/cadastro', element: <RegisterPage /> },
      { path: '/esqueci-senha', element: <ForgotPasswordPage /> },
      { path: '/redefinir-senha', element: <ResetPasswordPage /> },
    ],
  },
  {
    element: <RequireAuth />,
    children: [
      {
        element: <AppLayout />,
        children: [
          { path: '/', element: <DashboardPage /> },
          { path: '/treinos', element: <WorkoutsPage /> },
          { path: '/treinos/:workoutId', element: <WorkoutsPage /> },
          { path: '/exercicios/:exerciseId', element: <ExerciseDetailPage /> },
          { path: '/alimentacao', element: <NutritionPage /> },
          { path: '/evolucao', element: <EvolutionPage /> },
          { path: '/planejamento', element: <PlanningPage /> },
          { path: '/perfil', element: <ProfilePage /> },
          {
            element: <RequireAdmin />,
            children: [
              { path: '/admin', element: <Navigate to="/admin/exercicios" replace /> },
              { path: '/admin/exercicios', element: <ExercisesAdminPage /> },
              { path: '/admin/musculos', element: <MuscleGroupsAdminPage /> },
            ],
          },
          { path: '*', element: <NotFoundPage /> },
        ],
      },
    ],
  },
])
