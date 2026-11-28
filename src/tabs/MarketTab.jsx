import { useEffect, useMemo, useState } from 'react'
import {
  Store,
  Search,
  MapPin,
  Package,
  IndianRupee,
  Phone,
  Plus,
  X,
  Loader2,
  AlertTriangle,
  Sprout,
  CheckCircle,
} from 'lucide-react'
import { supabase } from '../lib/supabase'

const FORM_EMPTY = { crop: '', quantity_quintals: '', price_per_quintal: '', village: '', contact_number: '' }
const NAME_FIELDS = ['crop', 'village']
const DUMMY_NAMES = new Set(['test', 'abc', 'xyz', 'asdf', 'qwerty', 'demo', 'sample', 'none', 'null'])
const VALID_CROPS = [
  'Ragi', 'Rice', 'Paddy', 'Wheat', 'Maize', 'Groundnut', 'Tomato', 'Onion', 'Potato',
  'Coconut', 'Areca Nut', 'Tur Dal', 'Green Gram', 'Sugarcane', 'Cotton', 'Sunflower',
  'Banana', 'Mango', 'Chilli', 'Turmeric', 'Ginger', 'Garlic',
]

function normalizePhone(value) {
  return value.replace(/[^+\d]/g, '')
}

function validateName(value, field) {
  const name = value.trim()
  const invalidMessage = `Invalid ${field.toLowerCase()} name`
  if (name.replace(/\s/g, '').length < 3 || !/^[\p{L}\s]+$/u.test(name)) return invalidMessage

  const words = name.toLowerCase().match(/\p{L}+/gu) || []
  for (const word of words) {
    if (
      DUMMY_NAMES.has(word) ||
      /^(.)\1{2,}$/u.test(word) ||
      (word.length <= 3 && /(.)\1/u.test(word)) ||
      (/^[a-z]+$/i.test(word) &&
        (!/[aeiouy]/i.test(word) || /[aeiouy]{3,}/i.test(word) || /[^aeiouy]{4,}/i.test(word)))
    ) {
      return invalidMessage
    }
  }
  return ''
}

function validateField(field, value) {
  if (NAME_FIELDS.includes(field)) {
    return validateName(value, field === 'crop' ? 'Crop' : 'Village')
  }
  if (field === 'quantity_quintals' || field === 'price_per_quintal') {
    return Number.isFinite(Number(value)) && Number(value) > 0
      ? ''
      : `${field === 'quantity_quintals' ? 'Quantity' : 'Price'} must be greater than 0.`
  }
  if (field === 'contact_number' && !/^[6-9]\d{9}$/.test(value)) {
    return 'Enter a valid 10-digit Indian mobile number starting with 6, 7, 8, or 9.'
  }
  return ''
}

export default function MarketTab({ t }) {
  const [listings, setListings] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(false)
  const [search, setSearch] = useState('')
  const [cropFilter, setCropFilter] = useState('all')
  const [formOpen, setFormOpen] = useState(false)
  const [form, setForm] = useState(FORM_EMPTY)
  const [submitting, setSubmitting] = useState(false)
  const [formError, setFormError] = useState(false)
  const [touched, setTouched] = useState({})
  const [success, setSuccess] = useState(false)

  async function loadListings() {
    setLoading(true)
    setError(false)
    const { data, error } = await supabase
      .from('market_listings')
      .select('*')
      .order('created_at', { ascending: false })

    if (error) {
      setError(true)
    } else {
      setListings(data || [])
    }
    setLoading(false)
  }

  useEffect(() => {
    loadListings()
  }, [])

  const cropOptions = useMemo(() => {
    return [...new Set(listings.map((l) => l.crop).filter(Boolean))].sort()
  }, [listings])

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase()
    return listings.filter((l) => {
      const matchesCrop = cropFilter === 'all' || l.crop === cropFilter
      const matchesSearch =
        !q ||
        (l.crop || '').toLowerCase().includes(q) ||
        (l.village || '').toLowerCase().includes(q)
      return matchesCrop && matchesSearch
    })
  }, [listings, search, cropFilter])

  const validationErrors = Object.fromEntries(
    Object.entries(form).map(([field, value]) => [field, validateField(field, value)])
  )

  async function handleSubmit(e) {
    e.preventDefault()
    setTouched(Object.fromEntries(Object.keys(form).map((field) => [field, true])))
    if (Object.values(validationErrors).some(Boolean)) {
      return
    }
    setSubmitting(true)
    setFormError(false)
    const { data, error } = await supabase
      .from('market_listings')
      .insert({
        crop: form.crop.trim(),
        quantity_quintals: Number(form.quantity_quintals),
        price_per_quintal: Number(form.price_per_quintal),
        village: form.village.trim(),
        contact_number: form.contact_number.trim(),
      })
      .select()
      .single()

    if (error || !data) {
      setFormError(true)
      setSubmitting(false)
      return
    }

    setListings((prev) => [data, ...prev])
    setSubmitting(false)
    setForm(FORM_EMPTY)
    setTouched({})
    setFormOpen(false)
    setSuccess(true)
    setTimeout(() => setSuccess(false), 3000)
  }

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center h-full px-6 text-brand-700">
        <Loader2 className="w-8 h-8 animate-spin mb-3" />
        <p className="text-sm">{t.market.loading}</p>
      </div>
    )
  }

  if (error) {
    return (
      <div className="flex flex-col items-center justify-center h-full px-6 text-center">
        <AlertTriangle className="w-10 h-10 text-earth-500 mb-3" />
        <p className="text-sm text-brand-800 mb-4">{t.market.error}</p>
        <button
          onClick={loadListings}
          className="px-5 py-2.5 rounded-xl bg-brand-600 text-white font-semibold text-sm active:scale-95 transition"
        >
          {t.common.retry}
        </button>
      </div>
    )
  }

  return (
    <div className="px-4 py-4 pb-28">
      {/* Success banner */}
      {success && (
        <div className="fixed top-20 left-1/2 -translate-x-1/2 z-40 flex items-center gap-2 px-4 py-3 rounded-xl bg-brand-600 text-white text-sm font-semibold shadow-lg shadow-brand-600/30 animate-[fadeIn_0.2s_ease-out]">
          <CheckCircle className="w-4 h-4" />
          {t.market.success}
        </div>
      )}

      {/* Header */}
      <div className="flex items-center gap-3 mb-4">
        <div className="w-11 h-11 rounded-2xl bg-brand-100 flex items-center justify-center text-brand-600">
          <Store className="w-5 h-5" />
        </div>
        <div>
          <h2 className="text-lg font-bold text-brand-900 leading-tight">{t.market.title}</h2>
          <p className="text-xs text-brand-800/60">{t.market.subtitle}</p>
        </div>
      </div>

      {/* Search + filter */}
      <div className="space-y-2.5 mb-4">
        <div className="relative">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-brand-800/40" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={t.market.searchPlaceholder}
            className="w-full pl-10 pr-4 py-3 rounded-2xl bg-white border border-brand-100 text-sm text-brand-900 placeholder:text-brand-800/40 focus:outline-none focus:ring-2 focus:ring-brand-400 focus:border-brand-400 transition"
          />
        </div>
        <select
          value={cropFilter}
          onChange={(e) => setCropFilter(e.target.value)}
          className="w-full px-3 py-3 rounded-2xl bg-white border border-brand-100 text-sm text-brand-900 focus:outline-none focus:ring-2 focus:ring-brand-400 focus:border-brand-400 transition"
        >
          <option value="all">{t.market.allCrops}</option>
          {cropOptions.map((crop) => (
            <option key={crop} value={crop}>
              {crop}
            </option>
          ))}
        </select>
      </div>

      {/* Listings */}
      {filtered.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-14 text-center text-brand-700">
          <Store className="w-10 h-10 text-brand-300 mb-3" />
          <p className="text-sm">{search || cropFilter !== 'all' ? t.market.emptyFiltered : t.market.empty}</p>
        </div>
      ) : (
        <div className="space-y-3">
          {filtered.map((l) => (
            <article
              key={l.id}
              className="rounded-2xl bg-white border border-brand-100 p-4 shadow-sm hover:shadow-md hover:border-brand-200 transition"
            >
              <div className="flex items-start justify-between gap-3 mb-3">
                <div className="flex items-center gap-3 min-w-0">
                  <span className="shrink-0 w-11 h-11 rounded-xl bg-brand-50 flex items-center justify-center text-brand-600">
                    <Sprout className="w-5 h-5" />
                  </span>
                  <h3 className="text-base font-bold text-brand-900 truncate">{l.crop}</h3>
                </div>
                <div className="text-right shrink-0">
                  <p className="flex items-center justify-end text-sm font-bold text-brand-700 leading-tight">
                    <IndianRupee className="w-3.5 h-3.5" />
                    {Number(l.price_per_quintal).toLocaleString('en-IN')}
                    <span className="text-[11px] font-medium text-brand-800/60">{t.market.perQuintal}</span>
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-4 mb-3 text-xs text-brand-800/70">
                <span className="flex items-center gap-1">
                  <Package className="w-3.5 h-3.5 text-brand-500" />
                  <span className="font-semibold text-brand-800">{Number(l.quantity_quintals)}</span>
                  {t.market.quantity}
                </span>
                <span className="flex items-center gap-1">
                  <MapPin className="w-3.5 h-3.5 text-brand-500" />
                  {l.village}
                </span>
              </div>
              <a
                href={`tel:${normalizePhone(l.contact_number || '')}`}
                className="flex items-center justify-center gap-2 w-full py-2.5 rounded-xl bg-brand-600 text-white text-sm font-semibold hover:bg-brand-700 active:scale-[0.98] transition"
              >
                <Phone className="w-4 h-4" />
                {t.market.callFarmer}
              </a>
            </article>
          ))}
        </div>
      )}

      {/* Floating sell button */}
      <button
        onClick={() => {
          setTouched({})
          setFormOpen(true)
        }}
        className="fixed bottom-24 left-1/2 -translate-x-1/2 w-[calc(100%-2rem)] max-w-[calc(28rem-2rem)] flex items-center justify-center gap-2 py-3.5 rounded-2xl bg-earth-600 text-white font-bold text-sm shadow-lg shadow-earth-600/30 hover:bg-earth-700 active:scale-[0.98] transition z-30"
      >
        <Plus className="w-5 h-5" />
        {t.market.sellProduce}
      </button>

      {/* Sell form modal */}
      {formOpen && (
        <div
          className="fixed inset-0 z-50 flex items-end justify-center bg-brand-900/50 backdrop-blur-sm animate-[fadeIn_0.15s_ease-out]"
          onClick={() => !submitting && setFormOpen(false)}
        >
          <div
            className="w-full max-w-md rounded-t-3xl bg-white p-5 pb-8 shadow-2xl animate-[slideUp_0.25s_ease-out]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-base font-bold text-brand-900">{t.market.newListing}</h3>
              <button
                onClick={() => !submitting && setFormOpen(false)}
                className="w-9 h-9 rounded-xl bg-brand-50 flex items-center justify-center text-brand-700 hover:bg-brand-100 active:scale-95 transition"
                aria-label="Close"
              >
                <X className="w-4.5 h-4.5" />
              </button>
            </div>
            <form onSubmit={handleSubmit} noValidate className="space-y-3">
              <div>
                <label className="block text-xs font-semibold text-brand-800 mb-1.5">{t.market.crop}</label>
                <input
                  type="text"
                  required
                  value={form.crop}
                  onChange={(e) => {
                    const crop = e.target.value.replace(/[^\p{L}\s]/gu, '')
                    setForm((prev) => ({ ...prev, crop }))
                    setTouched((prev) => ({ ...prev, crop: true }))
                  }}
                  placeholder={t.market.cropPlaceholder}
                  list="valid-crops"
                  aria-invalid={Boolean(touched.crop && validationErrors.crop)}
                  aria-describedby={touched.crop && validationErrors.crop ? 'market-crop-error' : undefined}
                  className="w-full px-4 py-3 rounded-2xl bg-brand-50 border border-brand-100 text-sm text-brand-900 placeholder:text-brand-800/40 focus:outline-none focus:ring-2 focus:ring-brand-400 focus:border-brand-400 transition"
                />
                <datalist id="valid-crops">
                  {VALID_CROPS.map((crop) => <option key={crop} value={crop} />)}
                </datalist>
                {touched.crop && validationErrors.crop && <p id="market-crop-error" className="mt-1 text-xs font-medium text-red-600">{validationErrors.crop}</p>}
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-brand-800 mb-1.5">{t.market.quantityQuintals}</label>
                  <input
                    type="number"
                    required
                    min="0.01"
                    step="0.01"
                    value={form.quantity_quintals}
                    onChange={(e) => {
                      const quantity_quintals = e.target.value
                      setForm((prev) => ({ ...prev, quantity_quintals }))
                      setTouched((prev) => ({ ...prev, quantity_quintals: true }))
                    }}
                    aria-invalid={Boolean(touched.quantity_quintals && validationErrors.quantity_quintals)}
                    aria-describedby={touched.quantity_quintals && validationErrors.quantity_quintals ? 'market-quantity-error' : undefined}
                    className="w-full px-4 py-3 rounded-2xl bg-brand-50 border border-brand-100 text-sm text-brand-900 focus:outline-none focus:ring-2 focus:ring-brand-400 focus:border-brand-400 transition"
                  />
                  {touched.quantity_quintals && validationErrors.quantity_quintals && <p id="market-quantity-error" className="mt-1 text-xs font-medium text-red-600">{validationErrors.quantity_quintals}</p>}
                </div>
                <div>
                  <label className="block text-xs font-semibold text-brand-800 mb-1.5">{t.market.pricePerQuintal}</label>
                  <input
                    type="number"
                    required
                    min="0.01"
                    step="0.01"
                    value={form.price_per_quintal}
                    onChange={(e) => {
                      const price_per_quintal = e.target.value
                      setForm((prev) => ({ ...prev, price_per_quintal }))
                      setTouched((prev) => ({ ...prev, price_per_quintal: true }))
                    }}
                    aria-invalid={Boolean(touched.price_per_quintal && validationErrors.price_per_quintal)}
                    aria-describedby={touched.price_per_quintal && validationErrors.price_per_quintal ? 'market-price-error' : undefined}
                    className="w-full px-4 py-3 rounded-2xl bg-brand-50 border border-brand-100 text-sm text-brand-900 focus:outline-none focus:ring-2 focus:ring-brand-400 focus:border-brand-400 transition"
                  />
                  {touched.price_per_quintal && validationErrors.price_per_quintal && <p id="market-price-error" className="mt-1 text-xs font-medium text-red-600">{validationErrors.price_per_quintal}</p>}
                </div>
              </div>
              <div>
                <label className="block text-xs font-semibold text-brand-800 mb-1.5">{t.market.village}</label>
                <input
                  type="text"
                  required
                  value={form.village}
                  onChange={(e) => {
                    const village = e.target.value.replace(/[^\p{L}\s]/gu, '')
                    setForm((prev) => ({ ...prev, village }))
                    setTouched((prev) => ({ ...prev, village: true }))
                  }}
                  aria-invalid={Boolean(touched.village && validationErrors.village)}
                  aria-describedby={touched.village && validationErrors.village ? 'market-village-error' : undefined}
                  className="w-full px-4 py-3 rounded-2xl bg-brand-50 border border-brand-100 text-sm text-brand-900 focus:outline-none focus:ring-2 focus:ring-brand-400 focus:border-brand-400 transition"
                />
                {touched.village && validationErrors.village && <p id="market-village-error" className="mt-1 text-xs font-medium text-red-600">{validationErrors.village}</p>}
              </div>
              <div>
                <label className="block text-xs font-semibold text-brand-800 mb-1.5">{t.market.contactNumber}</label>
                <input
                  type="tel"
                  inputMode="numeric"
                  pattern="[6-9][0-9]{9}"
                  required
                  value={form.contact_number}
                  onChange={(e) => {
                    const contact_number = e.target.value.replace(/\D/g, '')
                    setForm((prev) => ({ ...prev, contact_number }))
                    setTouched((prev) => ({ ...prev, contact_number: true }))
                  }}
                  aria-invalid={Boolean(touched.contact_number && validationErrors.contact_number)}
                  aria-describedby={touched.contact_number && validationErrors.contact_number ? 'market-contact-error' : undefined}
                  className="w-full px-4 py-3 rounded-2xl bg-brand-50 border border-brand-100 text-sm text-brand-900 focus:outline-none focus:ring-2 focus:ring-brand-400 focus:border-brand-400 transition"
                />
                {touched.contact_number && validationErrors.contact_number && <p id="market-contact-error" className="mt-1 text-xs font-medium text-red-600">Invalid 10-digit mobile number</p>}
              </div>
              {formError && <p className="text-xs font-medium text-red-600">{t.market.saveError}</p>}
              <div className="flex gap-3 pt-1">
                <button
                  type="button"
                  onClick={() => setFormOpen(false)}
                  disabled={submitting}
                  className="flex-1 py-3 rounded-2xl bg-brand-50 text-brand-800 text-sm font-semibold hover:bg-brand-100 active:scale-[0.98] transition disabled:opacity-50"
                >
                  {t.market.cancel}
                </button>
                <button
                  type="submit"
                  disabled={submitting || Object.values(validationErrors).some(Boolean)}
                  className="flex-1 flex items-center justify-center gap-2 py-3 rounded-2xl bg-brand-600 text-white text-sm font-bold hover:bg-brand-700 active:scale-[0.98] transition disabled:opacity-50"
                >
                  {submitting && <Loader2 className="w-4 h-4 animate-spin" />}
                  {submitting ? t.market.submitting : t.market.submit}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}