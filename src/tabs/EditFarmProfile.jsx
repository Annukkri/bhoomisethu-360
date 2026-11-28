import { useState } from 'react'
import { X, Loader2, AlertTriangle } from 'lucide-react'

const SOIL_OPTIONS = ['red', 'black', 'sandy', 'loamy']
const WATER_OPTIONS = ['borewell', 'canal', 'rainfed']

export default function EditFarmProfile({ t, farm, onSave, onClose }) {
  const [form, setForm] = useState({
    farmer_name: farm.farmer_name ?? '',
    village: farm.village ?? '',
    district: farm.district ?? '',
    land_acres: farm.land_acres ?? '',
    soil_type: farm.soil_type?.toLowerCase() ?? 'red',
    water_source: farm.water_source?.toLowerCase() ?? 'borewell',
    current_crop: farm.current_crop ?? '',
  })
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState(false)

  function update(field, value) {
    setForm((f) => ({ ...f, [field]: value }))
  }

  async function handleSubmit(e) {
    e.preventDefault()
    setSaving(true)
    setError(false)
    try {
      await onSave({
        ...form,
        land_acres: Number(form.land_acres),
      })
    } catch {
      setError(true)
      setSaving(false)
    }
  }

  const inputClass =
    'w-full px-4 py-3 rounded-xl border border-brand-200 bg-white text-brand-900 text-base focus:outline-none focus:ring-2 focus:ring-brand-400 focus:border-brand-400 transition'
  const labelClass = 'block text-sm font-semibold text-brand-800 mb-1.5'

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center">
      <div className="absolute inset-0 bg-brand-900/50 backdrop-blur-sm" onClick={onClose} />
      <div className="relative w-full max-w-md bg-brand-50 rounded-t-3xl sm:rounded-3xl shadow-2xl max-h-[92vh] overflow-y-auto">
        {/* Header */}
        <div className="sticky top-0 bg-brand-600 text-white px-5 py-4 flex items-center justify-between rounded-t-3xl">
          <h2 className="text-base font-bold">{t.edit.title}</h2>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-lg bg-white/15 hover:bg-white/25 active:scale-95 flex items-center justify-center transition"
            aria-label="Close"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-5 space-y-4">
          <div>
            <label className={labelClass} htmlFor="farmer_name">{t.edit.farmerName}</label>
            <input
              id="farmer_name"
              type="text"
              required
              className={inputClass}
              value={form.farmer_name}
              onChange={(e) => update('farmer_name', e.target.value)}
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className={labelClass} htmlFor="village">{t.edit.village}</label>
              <input
                id="village"
                type="text"
                required
                className={inputClass}
                value={form.village}
                onChange={(e) => update('village', e.target.value)}
              />
            </div>
            <div>
              <label className={labelClass} htmlFor="district">{t.edit.district}</label>
              <input
                id="district"
                type="text"
                required
                className={inputClass}
                value={form.district}
                onChange={(e) => update('district', e.target.value)}
              />
            </div>
          </div>

          <div>
            <label className={labelClass} htmlFor="land_acres">{t.edit.landAcres}</label>
            <input
              id="land_acres"
              type="number"
              step="0.1"
              min="0"
              required
              className={inputClass}
              value={form.land_acres}
              onChange={(e) => update('land_acres', e.target.value)}
            />
          </div>

          <div>
            <label className={labelClass}>{t.edit.soilType}</label>
            <div className="grid grid-cols-2 gap-2">
              {SOIL_OPTIONS.map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => update('soil_type', s)}
                  className={`px-4 py-3 rounded-xl border-2 text-sm font-semibold transition active:scale-95 ${
                    form.soil_type === s
                      ? 'border-brand-500 bg-brand-100 text-brand-700'
                      : 'border-brand-200 bg-white text-brand-800/70'
                  }`}
                >
                  {t.soils[s]}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className={labelClass}>{t.edit.waterSource}</label>
            <div className="grid grid-cols-3 gap-2">
              {WATER_OPTIONS.map((w) => (
                <button
                  key={w}
                  type="button"
                  onClick={() => update('water_source', w)}
                  className={`px-3 py-3 rounded-xl border-2 text-sm font-semibold transition active:scale-95 ${
                    form.water_source === w
                      ? 'border-brand-500 bg-brand-100 text-brand-700'
                      : 'border-brand-200 bg-white text-brand-800/70'
                  }`}
                >
                  {t.waters[w]}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className={labelClass} htmlFor="current_crop">{t.edit.currentCrop}</label>
            <input
              id="current_crop"
              type="text"
              required
              className={inputClass}
              value={form.current_crop}
              onChange={(e) => update('current_crop', e.target.value)}
            />
          </div>

          {error && (
            <div className="flex items-center gap-2 px-4 py-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-sm">
              <AlertTriangle className="w-4 h-4 shrink-0" />
              <span>{t.edit.error}</span>
            </div>
          )}

          <div className="flex gap-3 pt-1">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 px-4 py-3.5 rounded-xl border-2 border-brand-200 bg-white text-brand-800 font-semibold text-sm active:scale-95 transition"
            >
              {t.edit.cancel}
            </button>
            <button
              type="submit"
              disabled={saving}
              className="flex-1 px-4 py-3.5 rounded-xl bg-brand-600 text-white font-semibold text-sm active:scale-95 transition disabled:opacity-60 flex items-center justify-center gap-2"
            >
              {saving ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  {t.edit.saving}
                </>
              ) : (
                t.edit.save
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
