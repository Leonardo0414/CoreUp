import { Outlet } from 'react-router'
import { DecorativeWaves } from './DecorativeWaves'
import { Sidebar } from './Sidebar'
import { Topbar } from './Topbar'

export function AppLayout() {
  return (
    <div className="flex min-h-screen bg-bg-app">
      <Sidebar />
      <div className="flex min-w-0 flex-1 flex-col">
        <Topbar />
        <main className="relative flex-1 overflow-x-hidden px-4 py-6 md:px-10">
          <DecorativeWaves position="top-right" />
          <div className="relative">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  )
}
