import { MapPin, Ruler, Layers, Droplets, Sprout, ChevronRight, Loader2, AlertTriangle, House } from 'lucide-react'

export default function HomeTab({ t, farm, loading, error, onRetry, shortcuts, onShortcut }) {
  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center h-full px-6 text-brand-700">
        <Loader2 className="w-8 h-8 animate-spin mb-3" />
        <p className="text-sm">{t.home.loading}</p>
      </div>
    )
  }

  if (error) {
    return (
      <div className="flex flex-col items-center justify-center h-full px-6 text-center">
        <AlertTriangle className="w-10 h-10 text-earth-500 mb-3" />
        <p className="text-sm text-brand-800 mb-4">{t.home.error}</p>
        <button
          onClick={onRetry}
          className="px-5 py-2.5 rounded-xl bg-brand-600 text-white font-semibold text-sm active:scale-95 transition"
        >
          {t.common.retry}
        </button>
      </div>
    )
  }

  if (!farm) {
    return (
      <div className="flex flex-col items-center justify-center h-full px-6 text-center text-brand-700">
        <House className="w-10 h-10 text-brand-300 mb-3" />
        <p className="text-sm">{t.home.noFarm}</p>
      </div>
    )
  }

  const details = [
    { icon: MapPin, label: t.home.village, value: farm.village },
    { icon: MapPin, label: t.home.district, value: farm.district },
    { icon: Ruler, label: t.home.acres, value: `${farm.land_acres} ${t.common.acresUnit}` },
    { icon: Layers, label: t.home.soil, value: farm.soil_type },
    { icon: Droplets, label: t.home.water, value: farm.water_source },
    { icon: Sprout, label: t.home.currentCrop, value: farm.current_crop },
  ]

  return (
    <div className="px-4 py-4 space-y-4">
      {/* Welcome card */}
      <section className="rounded-3xl bg-gradient-to-br from-brand-500 to-brand-700 text-white p-5 shadow-lg shadow-brand-600/20">
        <div className="flex items-center gap-2 mb-1">
          <Sprout className="w-4 h-4 text-brand-100" />
          <span className="text-xs font-medium text-brand-100">{t.tagline}</span>
        </div>
        <h2 className="text-2xl font-bold leading-tight">
          {t.home.welcome}, {farm.farmer_name}
        </h2>
        <div className="mt-4 grid grid-cols-2 gap-2.5">
          {details.map(({ icon: Icon, label, value }) => (
            <div key={label} className="bg-white/12 rounded-2xl p-3 backdrop-blur-sm">
              <div className="flex items-center gap-1.5 text-brand-100 mb-1">
                <Icon className="w-3.5 h-3.5" />
                <span className="text-[11px] font-medium">{label}</span>
              </div>
              <p className="text-sm font-semibold leading-snug">{value}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Shortcuts */}
      <section>
        <h3 className="text-sm font-semibold text-brand-800 mb-2.5 px-1">{t.home.shortcuts}</h3>
        <div className="grid grid-cols-2 gap-3">
          {shortcuts.map(({ id, icon: Icon, key }) => {
            const label = t.nav[key]
            return (
              <button
                key={id}
                onClick={() => onShortcut(id)}
                className="group flex items-center gap-3 rounded-2xl bg-white border border-brand-100 p-4 shadow-sm hover:shadow-md hover:border-brand-200 active:scale-[0.98] transition text-left"
              >
                <span className="flex items-center justify-center w-11 h-11 rounded-xl bg-brand-50 text-brand-600 group-hover:bg-brand-100 transition">
                  <Icon className="w-5 h-5" />
                </span>
                <span className="flex-1 text-sm font-semibold text-brand-900">{label}</span>
                <ChevronRight className="w-4 h-4 text-brand-300 group-hover:text-brand-500 transition" />
              </button>
            )
          })}
        </div>
      </section>
    </div>
  )
}
