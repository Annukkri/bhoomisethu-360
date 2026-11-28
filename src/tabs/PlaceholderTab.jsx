export default function PlaceholderTab({ t, label, icon: Icon }) {
  return (
    <div className="flex flex-col items-center justify-center h-full px-6 text-center">
      <div className="w-20 h-20 rounded-3xl bg-brand-100 flex items-center justify-center mb-4 text-brand-500">
        {Icon ? <Icon className="w-9 h-9" /> : null}
      </div>
      <h2 className="text-lg font-bold text-brand-800 mb-1">{label}</h2>
      <span className="inline-block px-3 py-1 rounded-full bg-earth-100 text-earth-700 text-xs font-semibold mb-3">
        {t.common.comingSoon}
      </span>
      <p className="text-sm text-brand-800/60 max-w-xs">{t.common.comingSoonDesc}</p>
    </div>
  )
}
