import { useMemo, useState } from 'react'
import {
  Sprout,
  CalendarDays,
  MapPin,
  Ruler,
  Layers,
  Droplets,
  Wheat,
  Sparkles,
  Loader2,
  House,
  Droplet,
  FlaskConical,
  Scale,
  Lightbulb,
  RotateCcw,
} from 'lucide-react'

const SEASONS = ['kharif', 'rabi', 'zaid']

// Rule-based agronomy knowledge for Tumakuru district, Karnataka.
// Yields and prices are realistic per-acre ranges; scoring adapts to soil,
// water source and season to pick the 3 best fits.
const CROP_LIBRARY = [
  {
    key: 'groundnut',
    icon: '🥜',
    seasons: ['kharif', 'zaid'],
    soils: ['red', 'loamy', 'sandy'],
    water: 'moderate',
    yieldMin: 8, yieldMax: 10, // quintals per acre
    pricePerQ: 6200,
    costPerAcre: 18000,
    waterNeedEn: 'Medium — 4–6 irrigations; rainfed OK in Kharif',
    waterNeedKn: 'ಮಧ್ಯಮ — 4–6 ನೀರಾವಿ; ಖಾರೀಫ್‌ನಲ್ಲಿ ಮಳೆಯಲ್ಲೇ ಸಾಕು',
    fertEn: '10:26:26 NPK at sowing · 25 kg urea at 30 days · gypsum at flowering',
    fertKn: 'ಬಿತ್ತನೆಯಲ್ಲಿ 10:26:26 · 30 ದಿನಗಳಲ್ಲಿ 25 ಕೆಜಿ ಯೂರಿಯಾ · ಹೂವಿನ ಸಮಯದಲ್ಲಿ ಜಿಪ್ಸಮ್',
    whyEn: 'Tumakuru is a leading groundnut district and your current crop — proven fit for red loamy soil.',
    whyKn: 'ತುಮಕೂರು ಶೇಂಗಾಬೀಜಕ್ಕೆ ಪ್ರಸಿದ್ಧ; ನಿಮ್ಮ ಪ್ರಸ್ತುತ ಬೆಳೆ — ಕೆಂಪು ಮಣ್ಣಿಗೆ ಉತ್ತಮ.',
  },
  {
    key: 'ragi',
    icon: '🌾',
    seasons: ['kharif', 'rabi'],
    soils: ['red', 'loamy', 'black'],
    water: 'low',
    yieldMin: 10, yieldMax: 14,
    pricePerQ: 3800,
    costPerAcre: 12000,
    waterNeedEn: 'Low — mostly rainfed; 2–3 irrigations if available',
    waterNeedKn: 'ಕಡಿಮೆ — ಹೆಚ್ಚಾಗಿ ಮಳೆ ಆಧಾರಿತ; ಸಾಧ್ಯವಿದ್ದರೆ 2–3 ನೀರಾವಿ',
    fertEn: '40 kg urea + 40 kg DAP at transplanting · 20 kg urea at 25 days',
    fertKn: 'ನೆಡುವಾಗ 40 ಕೆಜಿ ಯೂರಿಯಾ + 40 ಕೆಜಿ ಡಿಎಪಿ · 25 ದಿನಗಳಲ್ಲಿ 20 ಕೆಜಿ ಯೂರಿಯಾ',
    whyEn: 'A staple of southern Tumakuru, thrives in red loamy soil with little water.',
    whyKn: 'ತುಮಕೂರಿನ ದಕ್ಷಿಣ ಭಾಗದ ಮುಖ್ಯ ಬೆಳೆ; ಕಡಿಮೆ ನೀರಿನಲ್ಲಿ ಚೆನ್ನಾಗಿ ಬೆಳೆಯುತ್ತದೆ.',
  },
  {
    key: 'tomato',
    icon: '🍅',
    seasons: ['kharif', 'rabi', 'zaid'],
    soils: ['red', 'loamy', 'black'],
    water: 'high',
    yieldMin: 120, yieldMax: 160,
    pricePerQ: 1800,
    costPerAcre: 45000,
    waterNeedEn: 'High — drip irrigation strongly advised; frequent light watering',
    waterNeedKn: 'ಹೆಚ್ಚು — ಹನಿ ನೀರಾವಿ ಅಗತ್ಯ; ಆಗಾಗ್ಗೆ ಸ್ವಲ್ಪ ನೀರು',
    fertEn: 'FYM 4 t/acre at ploughing · 60:80:60 NPK split in 4 doses via drip',
    fertKn: 'ಉಳುಮೆಯಲ್ಲಿ 4 ಟನ್ ಕೊಟ್ಟಿಗೆ ಗೊಬ್ಬರ · 60:80:60 ರಾಸಾಯನಿಕ 4 ಹಂತಗಳಲ್ಲಿ ಹನಿ ಮೂಲಕ',
    whyEn: 'High profit potential near Tumakuru APMC market, but needs reliable irrigation.',
    whyKn: 'ತುಮಕೂರು ಮಾರುಕಟ್ಟೆಗೆ ಹತ್ತಿರ — ಹೆಚ್ಚು ಲಾಭ; ಆದರೆ ಖಚಿತ ನೀರು ಬೇಕು.',
  },
  {
    key: 'onion',
    icon: '🧅',
    seasons: ['kharif', 'rabi', 'zaid'],
    soils: ['red', 'loamy', 'sandy', 'black'],
    water: 'moderate',
    yieldMin: 80, yieldMax: 110,
    pricePerQ: 2200,
    costPerAcre: 30000,
    waterNeedEn: 'Medium — 8–10 light irrigations; drip ideal',
    waterNeedKn: 'ಮಧ್ಯಮ — 8–10 ಹಗುರ ನೀರಾವಿ; ಹನಿ ಉತ್ತಮ',
    fertEn: 'FYM 4 t/acre · 50:40:40 NPK — half at planting, rest in 2 splits',
    fertKn: '4 ಟನ್ ಕೊಟ್ಟಿಗೆ ಗೊಬ್ಬರ · 50:40:40 — ಅರ್ಧ ನೆಡುವಾಗ, ಉಳಿದದ್ದು 2 ಹಂತದಲ್ಲಿ',
    whyEn: 'Stores well and sells steadily; Tumakuru cold storage access helps prices.',
    whyKn: 'ಹೆಚ್ಚು ದಿನ ಶೇಖರಿಸಬಹುದು; ತುಮಕೂರಿನ ಶೈತ್ಯಾಗಾರ ವ್ಯವಸ್ಥೆ ಲಾಭವನ್ನು ಕಾಪಾಡುತ್ತದೆ.',
  },
  {
    key: 'maize',
    icon: '🌽',
    seasons: ['kharif', 'rabi', 'zaid'],
    soils: ['red', 'black', 'loamy', 'sandy'],
    water: 'moderate',
    yieldMin: 22, yieldMax: 28,
    pricePerQ: 2100,
    costPerAcre: 16000,
    waterNeedEn: 'Medium — 5–6 irrigations; drought-tolerant hybrids available',
    waterNeedKn: 'ಮಧ್ಯಮ — 5–6 ನೀರಾವಿ; ಬರ ತಡೆದುಕೊಳ್ಳುವ ತಳಿಗಳಿವೆ',
    fertEn: '80:40:25 NPK — 1/3 at sowing, rest in 2 splits at knee-high and tasseling',
    fertKn: '80:40:25 — 1/3 ಬಿತ್ತನೆಯಲ್ಲಿ, ಉಳಿದದ್ದು ಮೊಣಕಾಲ ಎತ್ತರ ಮತ್ತು ಕಂಬಳಿ ಹಂತದಲ್ಲಿ',
    whyEn: 'Reliable market via poultry feed demand around Bengaluru; fits all soils.',
    whyKn: 'ಬೆಂಗಳೂರಿನ ಕೋಳಿ ಮೇವು ಬೇಡಿಕೆಯಿಂದ ಖಚಿತ ಮಾರುಕಟ್ಟೆ; ಎಲ್ಲಾ ಮಣ್ಣಿಗೆ ಹೊಂದುತ್ತದೆ.',
  },
  {
    key: 'sunflower',
    icon: '🌻',
    seasons: ['rabi', 'zaid'],
    soils: ['red', 'black', 'loamy', 'sandy'],
    water: 'low',
    yieldMin: 6, yieldMax: 8,
    pricePerQ: 6800,
    costPerAcre: 11000,
    waterNeedEn: 'Low — 2–3 irrigations; excellent for rainfed Rabi',
    waterNeedKn: 'ಕಡಿಮೆ — 2–3 ನೀರಾವಿ; ಮಳೆ ಆಧಾರಿತ ರಬಿಗೆ ಉತ್ತಮ',
    fertEn: '40:20:20 NPK — half at sowing, half at button stage',
    fertKn: '40:20:20 — ಅರ್ಧ ಬಿತ್ತನೆಯಲ್ಲಿ, ಅರ್ಧ ಮೊಗ್ಗು ಹಂತದಲ್ಲಿ',
    whyEn: 'Short 100-day duration and MSP support; safe choice with limited water.',
    whyKn: '100 ದಿನಗಳ ಕಡಿಮೆ ಅವಧಿ ಮತ್ತು ಬೆಂಬಲ ಬೆಲೆ; ಕಡಿಮೆ ನೀರಿಗೆ ಸುರಕ್ಷಿತ ಆಯ್ಕೆ.',
  },
  {
    key: 'horsegram',
    icon: '🫘',
    seasons: ['rabi', 'zaid'],
    soils: ['red', 'sandy', 'loamy'],
    water: 'verylow',
    yieldMin: 3, yieldMax: 5,
    pricePerQ: 7500,
    costPerAcre: 6000,
    waterNeedEn: 'Very low — purely rainfed residual moisture crop',
    waterNeedKn: 'ತುಂಬ ಕಡಿಮೆ — ಮಳೆಯ ತೇವದಲ್ಲೇ ಬೆಳೆಯುತ್ತದೆ',
    fertEn: 'None needed — fixes its own nitrogen; seed treatment with rhizobium only',
    fertKn: 'ಗೊಬ್ಬರ ಬೇಡ — ಸ್ವತಃ ಸಾರಜನಕ ಪಡೆಯುತ್ತದೆ; ಬಿತ್ತನೆಗೂ ಮೊದಲು ರೈಜೋಬಿಯಮ್ ಬೀಜ ಸಂಸ್ಕರಣೆ',
    whyEn: 'Lowest risk and near-zero input cost — good rotation after groundnut.',
    whyKn: 'ಅತಿ ಕಡಿಮೆ ಖರ್ಚು, ಕಡಿಮೆ ಅಪಾಯ; ಶೇಂಗಾಬೀಜದ ನಂತರ ಉತ್ತಮ ಸರದಿ ಬೆಳೆ.',
  },
]

const WATER_SCORE = { verylow: 0, low: 1, moderate: 2, high: 3 }

function scoreCrop(crop, { soil, water, season }) {
  if (!crop.seasons.includes(season)) return -1
  if (!crop.soils.includes(soil)) return -1
  let score = 50
  if (soil === 'red' && crop.soils[0] === 'red') score += 10
  const waterLevel = water === 'borewell' ? 3 : water === 'canal' ? 3 : 1
  const need = WATER_SCORE[crop.water]
  if (waterLevel >= need) score += 20
  else if (waterLevel + 1 >= need) score += 6
  else score -= 15
  const margin = (crop.yieldMax * crop.pricePerQ - crop.costPerAcre) / 1000
  score += Math.min(margin / 6, 12)
  return score
}

function estimateProfit(crop, acres) {
  const midYield = (crop.yieldMin + crop.yieldMax) / 2
  const perAcre = Math.round(midYield * crop.pricePerQ - crop.costPerAcre)
  return { perAcre, total: Math.round(perAcre * acres) }
}

function generatePlan({ soil, water, season, acres, currentCrop }) {
  const scored = CROP_LIBRARY.map((crop) => ({
    crop,
    score: scoreCrop(crop, { soil, water, season }) + (crop.key === currentCrop?.toLowerCase() ? 8 : 0),
  }))
    .filter((s) => s.score > 0)
    .sort((a, b) => b.score - a.score)

  return scored.slice(0, 3).map(({ crop, score }, i) => ({
    crop,
    rank: i,
    best: i === 0 && score >= 70,
    profit: estimateProfit(crop, acres),
  }))
}

export default function CropPlannerTab({ t, lang, farm, loadingFarm, onGoHome }) {
  const [season, setSeason] = useState('kharif')
  const [plan, setPlan] = useState(null)
  const [generating, setGenerating] = useState(false)

  const formInitial = useMemo(
    () => ({
      district: farm?.district ?? '',
      land_acres: farm?.land_acres ?? '',
      soil_type: farm?.soil_type?.toLowerCase() ?? 'red',
      water_source: farm?.water_source?.toLowerCase() ?? 'borewell',
      current_crop: farm?.current_crop ?? '',
    }),
    [farm]
  )
  const [form, setForm] = useState(formInitial)

  // Re-sync inputs when the profile finishes loading
  const [syncedFarm, setSyncedFarm] = useState(farm)
  if (farm !== syncedFarm) {
    setSyncedFarm(farm)
    setForm(formInitial)
  }

  const soilKey = ['red', 'black', 'sandy', 'loamy'].includes(form.soil_type)
    ? form.soil_type
    : form.soil_type.includes('red')
      ? 'red'
      : form.soil_type.includes('black')
        ? 'black'
        : form.soil_type.includes('sandy')
          ? 'sandy'
          : 'loamy'
  const waterKey = ['borewell', 'canal', 'rainfed'].includes(form.water_source)
    ? form.water_source
    : form.water_source.includes('bore')
      ? 'borewell'
      : form.water_source.includes('canal')
        ? 'canal'
        : 'rainfed'

  function handleGenerate(e) {
    e.preventDefault()
    setGenerating(true)
    // Brief pause so the plan feels deliberate rather than instant
    setTimeout(() => {
      setPlan(
        generatePlan({
          soil: soilKey,
          water: waterKey,
          season,
          acres: Number(form.land_acres) || 0,
          currentCrop: form.current_crop,
        })
      )
      setGenerating(false)
    }, 900)
  }

  if (loadingFarm) {
    return (
      <div className="flex flex-col items-center justify-center h-full px-6 text-brand-700">
        <Loader2 className="w-8 h-8 animate-spin mb-3" />
        <p className="text-sm">{t.planner.loadingProfile}</p>
      </div>
    )
  }

  if (!farm) {
    return (
      <div className="flex flex-col items-center justify-center h-full px-6 text-center">
        <House className="w-10 h-10 text-brand-300 mb-3" />
        <p className="text-sm text-brand-800 mb-4 max-w-xs">{t.planner.noProfile}</p>
        <button
          onClick={onGoHome}
          className="px-5 py-2.5 rounded-xl bg-brand-600 text-white font-semibold text-sm active:scale-95 transition"
        >
          {t.planner.goHome}
        </button>
      </div>
    )
  }

  const inputClass =
    'w-full px-4 py-3 rounded-xl border border-brand-200 bg-white text-brand-900 text-base focus:outline-none focus:ring-2 focus:ring-brand-400 focus:border-brand-400 transition'
  const labelClass = 'block text-sm font-semibold text-brand-800 mb-1.5'

  return (
    <div className="px-4 py-4 space-y-4">
      {/* Header */}
      <div className="flex items-center gap-3">
        <div className="w-11 h-11 rounded-2xl bg-brand-100 flex items-center justify-center text-brand-600">
          <Sprout className="w-5 h-5" />
        </div>
        <div>
          <h2 className="text-lg font-bold text-brand-900 leading-tight">{t.planner.title}</h2>
          <p className="text-xs text-brand-800/60">{t.planner.subtitle}</p>
        </div>
      </div>

      {/* Plan results */}
      {plan && (
        <section className="space-y-3">
          <div className="flex items-center justify-between px-1">
            <h3 className="text-sm font-semibold text-brand-800 flex items-center gap-1.5">
              <Sparkles className="w-4 h-4 text-brand-500" />
              {t.planner.planFor}
            </h3>
            <button
              onClick={() => setPlan(null)}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-brand-100 text-brand-700 text-xs font-semibold hover:bg-brand-200 active:scale-95 transition"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              {t.planner.planAnother}
            </button>
          </div>

          {plan.map(({ crop, rank, best, profit }) => (
            <article
              key={crop.key}
              className={`rounded-2xl border-2 p-4 shadow-sm transition ${
                best ? 'border-brand-400 bg-brand-50' : 'border-brand-100 bg-white'
              }`}
            >
              <div className="flex items-start gap-3 mb-3">
                <span className="shrink-0 w-11 h-11 rounded-xl bg-white border border-brand-100 flex items-center justify-center text-2xl">
                  {crop.icon}
                </span>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <h4 className="text-base font-bold text-brand-900 capitalize">{crop.key}</h4>
                    {best && (
                      <span className="px-2 py-0.5 rounded-full bg-brand-600 text-white text-[10px] font-bold">
                        {t.planner.bestMatch}
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-brand-800/60 mt-0.5">{t.planner.recommendations} #{rank + 1}</p>
                </div>
                <div className="text-right shrink-0">
                  <p className="text-[10px] font-semibold text-brand-800/60">{t.planner.estProfit}</p>
                  <p className="text-base font-bold text-brand-700 leading-tight">
                    ₹{profit.perAcre.toLocaleString('en-IN')}
                  </p>
                  <p className="text-[10px] text-brand-800/50">{t.planner.perAcre}</p>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2.5 mb-3">
                <div className="rounded-xl bg-brand-50/70 p-3">
                  <div className="flex items-center gap-1.5 text-brand-800/60 mb-1">
                    <Wheat className="w-3.5 h-3.5" />
                    <span className="text-[10px] font-semibold">{t.planner.expectedYield}</span>
                  </div>
                  <p className="text-sm font-bold text-brand-900">
                    {crop.yieldMin}–{crop.yieldMax} <span className="text-[11px] font-medium text-brand-800/60">qtl</span>
                  </p>
                </div>
                <div className="rounded-xl bg-brand-50/70 p-3">
                  <div className="flex items-center gap-1.5 text-brand-800/60 mb-1">
                    <Scale className="w-3.5 h-3.5" />
                    <span className="text-[10px] font-semibold">{t.planner.totalProfit}</span>
                  </div>
                  <p className="text-sm font-bold text-brand-900">
                    ₹{profit.total.toLocaleString('en-IN')}
                  </p>
                  <p className="text-[10px] text-brand-800/50">
                    {t.planner.forAcres.replace('{n}', String(Number(form.land_acres) || 0))}
                  </p>
                </div>
              </div>

              <div className="space-y-2">
                <div className="flex items-start gap-2.5 rounded-xl bg-white border border-brand-100 p-3">
                  <Droplet className="w-4 h-4 text-blue-500 shrink-0 mt-0.5" />
                  <div>
                    <p className="text-[10px] font-bold text-brand-800/60 uppercase tracking-wide">{t.planner.waterNeed}</p>
                    <p className="text-xs font-semibold text-brand-900 leading-snug">
                      {lang === 'kn' ? crop.waterNeedKn : crop.waterNeedEn}
                    </p>
                  </div>
                </div>
                <div className="flex items-start gap-2.5 rounded-xl bg-white border border-brand-100 p-3">
                  <FlaskConical className="w-4 h-4 text-earth-500 shrink-0 mt-0.5" />
                  <div>
                    <p className="text-[10px] font-bold text-brand-800/60 uppercase tracking-wide">{t.planner.fertSchedule}</p>
                    <p className="text-xs font-semibold text-brand-900 leading-snug">
                      {lang === 'kn' ? crop.fertKn : crop.fertEn}
                    </p>
                  </div>
                </div>
                <div className="flex items-start gap-2.5 rounded-xl bg-white border border-brand-100 p-3">
                  <Lightbulb className="w-4 h-4 text-orange-500 shrink-0 mt-0.5" />
                  <div>
                    <p className="text-[10px] font-bold text-brand-800/60 uppercase tracking-wide">{t.planner.whyThis}</p>
                    <p className="text-xs font-semibold text-brand-900 leading-snug">
                      {lang === 'kn' ? crop.whyKn : crop.whyEn}
                    </p>
                  </div>
                </div>
              </div>
            </article>
          ))}

          <p className="text-[11px] text-brand-800/50 text-center px-4 leading-relaxed">{t.planner.disclaimer}</p>
        </section>
      )}

      {/* Input form */}
      {!plan && (
        <form onSubmit={handleGenerate} className="space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className={labelClass}>
                <MapPin className="w-3.5 h-3.5 inline mr-1 -mt-0.5 text-brand-500" />
                {t.home.district}
              </label>
              <input
                type="text"
                required
                className={inputClass}
                value={form.district}
                onChange={(e) => setForm({ ...form, district: e.target.value })}
              />
            </div>
            <div>
              <label className={labelClass}>
                <Ruler className="w-3.5 h-3.5 inline mr-1 -mt-0.5 text-brand-500" />
                {t.home.acres}
              </label>
              <input
                type="number"
                step="0.1"
                min="0"
                required
                className={inputClass}
                value={form.land_acres}
                onChange={(e) => setForm({ ...form, land_acres: e.target.value })}
              />
            </div>
          </div>

          <div>
            <label className={labelClass}>
              <Layers className="w-3.5 h-3.5 inline mr-1 -mt-0.5 text-brand-500" />
              {t.home.soil}
            </label>
            <input type="text" disabled className={`${inputClass} opacity-60 bg-brand-50`} value={t.soilsFull[soilKey]} readOnly />
          </div>

          <div>
            <label className={labelClass}>
              <Droplets className="w-3.5 h-3.5 inline mr-1 -mt-0.5 text-brand-500" />
              {t.home.water}
            </label>
            <input type="text" disabled className={`${inputClass} opacity-60 bg-brand-50`} value={t.waters[waterKey]} readOnly />
          </div>

          <div>
            <label className={labelClass}>
              <CalendarDays className="w-3.5 h-3.5 inline mr-1 -mt-0.5 text-brand-500" />
              {t.planner.season}
            </label>
            <select
              value={season}
              onChange={(e) => setSeason(e.target.value)}
              className={inputClass}
            >
              {SEASONS.map((s) => (
                <option key={s} value={s}>
                  {t.planner[s]}
                </option>
              ))}
            </select>
          </div>

          <button
            type="submit"
            disabled={generating}
            className="w-full flex items-center justify-center gap-2 py-4 rounded-2xl bg-brand-600 text-white font-bold text-sm shadow-lg shadow-brand-600/25 hover:bg-brand-700 active:scale-[0.98] transition disabled:opacity-60"
          >
            {generating ? <Loader2 className="w-5 h-5 animate-spin" /> : <Sparkles className="w-5 h-5" />}
            {generating ? t.planner.generating : t.planner.getPlan}
          </button>
        </form>
      )}
    </div>
  )
}
