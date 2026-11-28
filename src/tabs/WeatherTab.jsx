import { useEffect, useState } from 'react'
import { Cloud, Wind, Droplets, Thermometer, Loader2, AlertTriangle, CloudRain, Sun, AlertCircle, CheckCircle, Calendar } from 'lucide-react'

const LAT = 13.34
const LON = 77.1
const TIMEZONE = 'Asia/Kolkata'

const WEEKDAYS_EN = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']
const WEEKDAYS_KN = ['ಭಾನು', 'ಸೋಮ', 'ಮಂಗಳ', 'ಬುಧ', 'ಗುರು', 'ಶುಕ್ರ', 'ಶನಿ']

function computeAlerts(current, daily, t) {
  const alerts = []

  // Rain chance above 60% in next 2 days
  const next2 = daily.slice(0, 2)
  if (next2.some((d) => d.precipProb >= 60)) {
    alerts.push({ key: 'rain', text: t.weather.alertRain, tone: 'rain' })
  }

  // Temperature above 38°C (current)
  if (current.temp > 38) {
    alerts.push({ key: 'heat', text: t.weather.alertHeat, tone: 'heat' })
  }

  // Wind above 25 km/h (current)
  if (current.wind > 25) {
    alerts.push({ key: 'wind', text: t.weather.alertWind, tone: 'wind' })
  }

  if (alerts.length === 0) {
    alerts.push({ key: 'good', text: t.weather.alertGood, tone: 'good' })
  }

  return alerts
}

const TONE_STYLES = {
  rain: { bg: 'bg-blue-50', border: 'border-blue-300', icon: 'text-blue-600', chip: 'bg-blue-100 text-blue-700' },
  heat: { bg: 'bg-orange-50', border: 'border-orange-300', icon: 'text-orange-600', chip: 'bg-orange-100 text-orange-700' },
  wind: { bg: 'bg-earth-50', border: 'border-earth-300', icon: 'text-earth-600', chip: 'bg-earth-100 text-earth-700' },
  good: { bg: 'bg-brand-50', border: 'border-brand-300', icon: 'text-brand-600', chip: 'bg-brand-100 text-brand-700' },
}

function AlertIcon({ tone }) {
  if (tone === 'good') return <CheckCircle className="w-5 h-5" />
  return <AlertCircle className="w-5 h-5" />
}

export default function WeatherTab({ t, lang }) {
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(false)

  async function loadWeather() {
    setLoading(true)
    setError(false)
    try {
      const url =
        `https://api.open-meteo.com/v1/forecast` +
        `?latitude=${LAT}&longitude=${LON}` +
        `&current=temperature_2m,wind_speed_10m` +
        `&daily=precipitation_probability_max,temperature_2m_max` +
        `&timezone=${encodeURIComponent(TIMEZONE)}&forecast_days=7`

      const res = await fetch(url)
      if (!res.ok) throw new Error(`HTTP ${res.status}`)
      const json = await res.json()

      if (!json.current || !json.daily) {
        throw new Error('Unexpected response shape')
      }

      const current = {
        temp: json.current.temperature_2m,
        wind: json.current.wind_speed_10m,
      }

      const daily = json.daily.time.map((iso, i) => ({
        date: new Date(iso),
        precipProb: json.daily.precipitation_probability_max[i] ?? 0,
        maxTemp: json.daily.temperature_2m_max[i],
      }))

      setData({ current, daily })
    } catch {
      setError(true)
    }
    setLoading(false)
  }

  useEffect(() => {
    loadWeather()
  }, [])

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center h-full px-6 text-brand-700">
        <Loader2 className="w-8 h-8 animate-spin mb-3" />
        <p className="text-sm">{t.weather.loading}</p>
      </div>
    )
  }

  if (error) {
    return (
      <div className="flex flex-col items-center justify-center h-full px-6 text-center">
        <AlertTriangle className="w-10 h-10 text-earth-500 mb-3" />
        <p className="text-sm text-brand-800 mb-4">{t.weather.error}</p>
        <button
          onClick={loadWeather}
          className="px-5 py-2.5 rounded-xl bg-brand-600 text-white font-semibold text-sm active:scale-95 transition"
        >
          {t.weather.retry}
        </button>
      </div>
    )
  }

  const { current, daily } = data
  const alerts = computeAlerts(current, daily, t)
  const weekdays = lang === 'kn' ? WEEKDAYS_KN : WEEKDAYS_EN
  const dayLabels = daily.map((d, i) =>
    i === 0 ? t.weather.today : weekdays[d.date.getDay()],
  )

  return (
    <div className="px-4 py-4 space-y-4">
      <h2 className="text-lg font-bold text-brand-800 px-1 flex items-center gap-2">
        <Cloud className="w-5 h-5 text-brand-500" />
        {t.weather.title}
      </h2>

      {/* Current weather card */}
      <section className="rounded-3xl bg-gradient-to-br from-brand-500 to-brand-700 text-white p-5 shadow-lg shadow-brand-600/20">
        <div className="flex items-center gap-2 mb-3">
          <Cloud className="w-4 h-4 text-brand-100" />
          <span className="text-xs font-medium text-brand-100">{t.weather.current}</span>
        </div>
        <div className="flex items-center gap-3 mb-4">
          <Thermometer className="w-10 h-10 text-brand-100" />
          <div>
            <p className="text-4xl font-bold leading-none">{Math.round(current.temp)}°C</p>
          </div>
        </div>
        <div className="grid grid-cols-2 gap-2.5">
          <div className="bg-white/12 rounded-2xl p-3 backdrop-blur-sm">
            <div className="flex items-center gap-1.5 text-brand-100 mb-1">
              <Wind className="w-3.5 h-3.5" />
              <span className="text-[11px] font-medium">{t.weather.wind}</span>
            </div>
            <p className="text-sm font-semibold">{Math.round(current.wind)} km/h</p>
          </div>
          <div className="bg-white/12 rounded-2xl p-3 backdrop-blur-sm">
            <div className="flex items-center gap-1.5 text-brand-100 mb-1">
              <Droplets className="w-3.5 h-3.5" />
              <span className="text-[11px] font-medium">{t.weather.rain}</span>
            </div>
            <p className="text-sm font-semibold">{daily[0]?.precipProb ?? 0}%</p>
          </div>
        </div>
      </section>

      {/* Farming alerts */}
      <section className="space-y-2.5">
        <h3 className="text-sm font-semibold text-brand-800 px-1 flex items-center gap-1.5">
          <AlertTriangle className="w-4 h-4 text-earth-500" />
          {t.weather.farmAlert}
        </h3>
        {alerts.map((a) => {
          const tone = TONE_STYLES[a.tone]
          return (
            <div
              key={a.key}
              className={`flex items-start gap-3 rounded-2xl border-2 p-4 ${tone.bg} ${tone.border}`}
            >
              <span className={`shrink-0 ${tone.icon}`}>
                <AlertIcon tone={a.tone} />
              </span>
              <p className="text-sm font-semibold text-brand-900 leading-snug">{a.text}</p>
            </div>
          )
        })}
      </section>

      {/* 7-day forecast */}
      <section>
        <h3 className="text-sm font-semibold text-brand-800 mb-2.5 px-1 flex items-center gap-1.5">
          <Calendar className="w-4 h-4 text-brand-500" />
          {t.weather.forecast}
        </h3>
        <div className="rounded-2xl bg-white border border-brand-100 shadow-sm overflow-hidden divide-y divide-brand-50">
          {daily.map((d, i) => {
            const rainTone =
              d.precipProb >= 60
                ? 'text-blue-600'
                : d.precipProb >= 30
                ? 'text-brand-500'
                : 'text-brand-800/45'
            return (
              <div key={i} className="flex items-center gap-3 px-4 py-3">
                <span className="w-16 text-sm font-semibold text-brand-900">{dayLabels[i]}</span>
                <CloudRain className={`w-5 h-5 ${rainTone}`} />
                <span className={`text-sm font-medium ${rainTone}`}>
                  {d.precipProb}%
                </span>
                <span className="flex-1" />
                <Sun className="w-5 h-5 text-orange-400" />
                <span className="text-sm font-semibold text-brand-900">
                  {Math.round(d.maxTemp)}°C
                </span>
              </div>
            )
          })}
        </div>
      </section>
    </div>
  )
}
