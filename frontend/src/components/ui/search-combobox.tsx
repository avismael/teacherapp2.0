import { useEffect, useMemo, useRef, useState, type KeyboardEvent } from 'react'
import { LoaderCircle, Search } from 'lucide-react'
import { Alert } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'
import { useDebounced } from '@/lib/use-debounced'

export type ComboboxOption = {
  value: string
  label: string
  detail?: string
  match?: string
}

type SearchComboboxProps = {
  id: string
  label: string
  value: string
  onChange: (value: string, option: ComboboxOption | null) => void
  options?: ComboboxOption[]
  loadOptions?: (query: string) => Promise<ComboboxOption[]>
  selectedOption?: ComboboxOption | null
  placeholder?: string
  hint?: string
  emptyText?: string
  minChars?: number
  required?: boolean
  disabled?: boolean
  autoFocus?: boolean
  autoSelectExact?: boolean
  className?: string
  invalid?: boolean
  describedBy?: string
}

function normalize(value: string) {
  return value.normalize('NFD').replace(/\p{Diacritic}/gu, '').toLocaleLowerCase('es')
}

export function SearchCombobox({
  id,
  label,
  value,
  onChange,
  options = [],
  loadOptions,
  selectedOption,
  placeholder = 'Escribe para buscar…',
  hint,
  emptyText = 'No encontramos coincidencias.',
  minChars = 2,
  required = false,
  disabled = false,
  autoFocus = false,
  autoSelectExact = false,
  className,
  invalid,
  describedBy,
}: SearchComboboxProps) {
  const listId = `${id}-listbox`
  const helpId = `${id}-help`
  const [query, setQuery] = useState('')
  const [remoteOptions, setRemoteOptions] = useState<ComboboxOption[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [open, setOpen] = useState(false)
  const [activeIndex, setActiveIndex] = useState(-1)
  const input = useRef<HTMLInputElement>(null)
  const exactSelected = useRef<string | null>(null)
  const onChangeRef = useRef(onChange)
  const debounced = useDebounced(query)
  const hasSelected = Boolean(value)
  const selected = value
    ? selectedOption ?? options.find(option => option.value === value) ?? { value, label: value }
    : null

  const localOptions = useMemo(() => {
    if (loadOptions) return []
    const text = normalize(query.trim())
    const matching = text
      ? options.filter(option => normalize(`${option.label} ${option.detail ?? ''} ${option.match ?? ''}`).includes(text))
      : options
    return matching.slice(0, 30)
  }, [loadOptions, options, query])

  const visibleOptions = loadOptions ? remoteOptions : localOptions
  const showList = open && !selected && (loadOptions ? query.trim().length >= minChars : true)

  useEffect(() => { onChangeRef.current = onChange }, [onChange])

  useEffect(() => {
    if (!loadOptions) return
    if (hasSelected) {
      setRemoteOptions([])
      setLoading(false)
      exactSelected.current = null
      return
    }
    const text = debounced.trim()
    if (text !== query.trim()) return
    if (text.length < minChars) {
      setRemoteOptions([])
      setLoading(false)
      setError('')
      setActiveIndex(-1)
      return
    }
    let active = true
    setLoading(true)
    setError('')
    loadOptions(text)
      .then(items => {
        if (!active) return
        setRemoteOptions(items)
        setActiveIndex(-1)
        if (autoSelectExact) {
          const exact = items.find(item => normalize(item.match ?? '') === normalize(text))
          if (exact && exactSelected.current !== exact.value) {
            exactSelected.current = exact.value
            onChangeRef.current(exact.value, exact)
            setQuery('')
            setOpen(false)
          }
        }
      })
      .catch(cause => {
        if (active) setError(cause instanceof Error ? cause.message : 'No pudimos buscar coincidencias.')
      })
      .finally(() => { if (active) setLoading(false) })
    return () => { active = false }
  }, [autoSelectExact, debounced, hasSelected, loadOptions, minChars, query])

  useEffect(() => {
    setActiveIndex(index => index < visibleOptions.length ? index : visibleOptions.length - 1)
  }, [visibleOptions.length])

  function choose(option: ComboboxOption) {
    onChange(option.value, option)
    setQuery('')
    setOpen(false)
    setActiveIndex(-1)
  }

  function clear() {
    onChange('', null)
    setQuery('')
    setRemoteOptions([])
    exactSelected.current = null
    setOpen(false)
    window.setTimeout(() => input.current?.focus(), 0)
  }

  function onKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    if (event.key === 'Escape') {
      if (open) {
        event.preventDefault()
        event.stopPropagation()
        setOpen(false)
      }
      return
    }
    if (event.key === 'ArrowDown') {
      event.preventDefault()
      setOpen(true)
      setActiveIndex(index => Math.min(index + 1, visibleOptions.length - 1))
      return
    }
    if (event.key === 'ArrowUp') {
      event.preventDefault()
      setOpen(true)
      setActiveIndex(index => Math.max(index - 1, 0))
      return
    }
    if (event.key === 'Home' && open) {
      event.preventDefault()
      setActiveIndex(0)
      return
    }
    if (event.key === 'End' && open) {
      event.preventDefault()
      setActiveIndex(visibleOptions.length - 1)
      return
    }
    if (event.key === 'Enter' && open && activeIndex >= 0) {
      event.preventDefault()
      const option = visibleOptions[activeIndex]
      if (option) choose(option)
      return
    }
    if (event.key === 'Tab') setOpen(false)
  }

  if (selected) {
    return <div className={`search-combobox ${className ?? ''}`.trim()}>
      <span className="search-combobox-label">{label}{required && <span aria-hidden="true"> *</span>}</span>
      <div className="search-combobox-selected" aria-live="polite">
        <span className="search-combobox-selected-icon" aria-hidden="true"><Search size={17} /></span>
        <div>
          <strong>{selected.label}</strong>
          {selected.detail && <span>{selected.detail}</span>}
        </div>
        <Button type="button" variant="ghost" disabled={disabled} onClick={clear} aria-invalid={invalid} aria-describedby={describedBy} data-autofocus={autoFocus ? '' : undefined}>Cambiar</Button>
      </div>
    </div>
  }

  return <div className={`search-combobox ${className ?? ''}`.trim()}>
    <label htmlFor={id}>{label}{required && <span aria-hidden="true"> *</span>}</label>
    <div className="search-combobox-input">
      <Search aria-hidden="true" size={18} />
      <input
        ref={input}
        id={id}
        value={query}
        onChange={event => {
          setQuery(event.target.value)
          setOpen(true)
          setActiveIndex(-1)
          setError('')
          exactSelected.current = null
        }}
        onFocus={() => setOpen(true)}
        onBlur={() => window.setTimeout(() => setOpen(false), 120)}
        onKeyDown={onKeyDown}
        placeholder={placeholder}
        autoComplete="off"
        role="combobox"
        aria-autocomplete="list"
        aria-expanded={showList}
        aria-controls={listId}
        aria-required={required}
        aria-invalid={invalid}
        aria-describedby={[hint ? helpId : '', describedBy].filter(Boolean).join(' ') || undefined}
        aria-activedescendant={activeIndex >= 0 ? `${id}-option-${activeIndex}` : undefined}
        disabled={disabled}
        data-autofocus={autoFocus ? '' : undefined}
      />
      {loading && <LoaderCircle aria-hidden="true" className="motion-safe:animate-spin" size={18} />}
    </div>
    {hint && <p id={helpId} className="search-combobox-help">{hint}</p>}
    {error && <Alert variant="danger" className="alert-inline">{error}</Alert>}
    {showList && !loading && !error && loadOptions && query.trim().length < minChars && <p className="search-combobox-help">Escribe al menos {minChars} caracteres para buscar.</p>}
    {showList && !loading && !error && query.trim().length >= minChars && visibleOptions.length === 0 && <p className="search-combobox-empty">{emptyText}</p>}
    {showList && visibleOptions.length > 0 && <ul id={listId} className="search-combobox-results" role="listbox" aria-label={label}>
      {visibleOptions.map((option, index) => <li
        key={option.value}
        id={`${id}-option-${index}`}
        role="option"
        aria-selected={index === activeIndex}
        onClick={() => choose(option)}
        onMouseEnter={() => setActiveIndex(index)}
      >
        <strong>{option.label}</strong>
        {option.detail && <span>{option.detail}</span>}
      </li>)}
    </ul>}
    {showList && loading && <p className="search-combobox-help" role="status">Buscando…</p>}
  </div>
}
