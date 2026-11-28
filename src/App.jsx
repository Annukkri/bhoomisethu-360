import { useEffect, useMemo, useState } from 'react'
import { supabase } from './lib/supabase'
import { STRINGS } from './i18n'
import { Home, Sprout, Leaf, Cloud, Store, Wallet, Languages, Loader2, AlertTriangle } from 'lucide-react'
import HomeTab from './tabs/HomeTab'
import WeatherTab from './tabs/WeatherTab'
import MarketTab from './tabs/MarketTab'
import FinanceTab from './tabs/FinanceTab'
import CropPlannerTab from './tabs/CropPlannerTab'
import DiseaseCheckTab from './tabs/DiseaseCheckTab'
import PlaceholderTab from './tabs/PlaceholderTab'

export default function App() {
  const [lang, setLang] = useState('en')
  const [active, setActive] = useState('home')
  const [farm, setFarm] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(false)

  const t = useMemo(() => STRINGS[lang], [lang])

  async function loadFarm() {
    setLoading(true)
    setError(false)
    const { data, error } = await supabase
      .from('farm_profiles')
      .select('*')
      .order('created_at', { ascending: true })
      .limit(1)
      .maybeSingle()

    if (error) {
      setError(true)
    } else {
      setFarm(data)
    }
    setLoading(false)
  }

  async function saveFarm(updates) {
    if (!farm?.id) throw new Error('No farm to update')
    const { data, error } = await supabase
      .from('farm_profiles')
      .update({
        farmer_name: updates.farmer_name,
        village: updates.village,
        district: updates.district,
        land_acres: updates.land_acres,
        soil_type: updates.soil_type,
        water_source: updates.water_source,
        current_crop: updates.current_crop,
      })
      .eq('id', farm.id)
      .select()
      .single()
    if (error) throw error
    setFarm(data)
    return data
  }

  useEffect(() => {
    loadFarm()
  }, [])

  const tabs = [
    { id: 'home', label: t.nav.home, icon: Home },
    { id: 'planner', label: t.nav.planner, icon: Sprout },
    { id: 'disease', label: t.nav.disease, icon: Leaf },
    { id: 'weather', label: t.nav.weather, icon: Cloud },
    { id: 'market', label: t.nav.market, icon: Store },
    { id: 'finance', label: t.nav.finance, icon: Wallet },
  ]

  const shortcuts = [
    { id: 'planner', icon: Sprout, key: 'planner' },
    { id: 'disease', icon: Leaf, key: 'disease' },
    { id: 'weather', icon: Cloud, key: 'weather' },
    { id: 'market', icon: Store, key: 'market' },
    { id: 'finance', icon: Wallet, key: 'finance' },
  ]

  function renderTab() {
    if (active === 'home') {
      return (
        <HomeTab
          t={t}
          farm={farm}
          loading={loading}
          error={error}
          onRetry={loadFarm}
          onSave={saveFarm}
          shortcuts={shortcuts}
          onShortcut={(id) => setActive(id)}
        />
      )
    }
    if (active === 'planner') {
      return (
        <CropPlannerTab
          t={t}
          lang={lang}
          farm={farm}
          loadingFarm={loading}
          onGoHome={() => setActive('home')}
        />
      )
    }
    if (active === 'disease') {
      return <DiseaseCheckTab t={t} lang={lang} />
    }
    if (active === 'weather') {
      return <WeatherTab t={t} lang={lang} />
    }
    if (active === 'market') {
      return <MarketTab t={t} />
    }
    if (active === 'finance') {
      return <FinanceTab t={t} />
    }
    const tab = tabs.find((x) => x.id === active)
    return <PlaceholderTab t={t} label={tab.label} icon={tab.icon} />
  }

  return (
    <div className="flex flex-col h-full max-w-md mx-auto bg-brand-50">
      {/* Top bar */}
      <header className="sticky top-0 z-20 bg-brand-600 text-white shadow-md">
        <div className="px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-white/15 flex items-center justify-center">
              <Sprout className="w-5 h-5" />
            </div>
            <div>
              <h1 className="text-base font-bold leading-tight">{t.appName}</h1>
              <p className="text-[11px] text-brand-100 leading-tight">{t.tagline}</p>
            </div>
          </div>
          <button
            onClick={() => setLang(lang === 'en' ? 'kn' : 'en')}
            className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-white/15 hover:bg-white/25 active:scale-95 transition text-sm font-medium"
            aria-label="Toggle language"
          >
            <Languages className="w-4 h-4" />
            {t.langLabel}
          </button>
        </div>
      </header>

      {/* Tab content */}
      <main className="flex-1 overflow-y-auto pb-24">{renderTab()}</main>

      {/* Bottom navigation */}
      <nav className="fixed bottom-0 left-0 right-0 max-w-md mx-auto bg-white border-t border-brand-100 shadow-[0_-2px_10px_rgba(0,0,0,0.04)] z-20">
        <div className="grid grid-cols-6">
          {tabs.map((tab) => {
            const Icon = tab.icon
            const isActive = active === tab.id
            return (
              <button
                key={tab.id}
                onClick={() => setActive(tab.id)}
                className={`flex flex-col items-center justify-center gap-1 py-2.5 transition-colors ${
                  isActive ? 'text-brand-600' : 'text-brand-800/55'
                }`}
              >
                <span
                  className={`flex items-center justify-center w-10 h-7 rounded-lg transition-all ${
                    isActive ? 'bg-brand-100' : ''
                  }`}
                >
                  <Icon className="w-5 h-5" strokeWidth={isActive ? 2.4 : 2} />
                </span>
                <span className={`text-[10px] leading-tight ${isActive ? 'font-semibold' : 'font-medium'}`}>
                  {tab.label}
                </span>
              </button>
            )
          })}
        </div>
      </nav>
    </div>
  )
}
