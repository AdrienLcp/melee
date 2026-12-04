document.querySelectorAll('[data-select]').forEach((select) => {
  const trigger = select.querySelector('.trigger')
  const setOpen = (open) => { select.toggleAttribute('data-open', open); trigger.setAttribute('aria-expanded', String(open)) }
  trigger.addEventListener('click', () => setOpen(!select.hasAttribute('data-open')))
  select.querySelectorAll('.option').forEach((option) => option.addEventListener('click', () => {
    select.querySelectorAll('.option').forEach((o) => o.setAttribute('aria-selected', String(o === option)))
    select.querySelector('[data-value]').textContent = option.textContent.trim()
    setOpen(false)
  }))
  document.addEventListener('click', (event) => { if (!select.contains(event.target)) setOpen(false) })
  document.addEventListener('keydown', (event) => { if (event.key === 'Escape') setOpen(false) })
})
document.querySelectorAll('[data-switch]').forEach((el) => el.addEventListener('click', () => el.setAttribute('aria-checked', String(el.getAttribute('aria-checked') !== 'true'))))
const exclusive = (group, selector, attr) => group.querySelectorAll(selector).forEach((el, i, all) => el.addEventListener('click', () => {
  all.forEach((other) => other.setAttribute(attr, String(other === el)))
  group.dispatchEvent(new CustomEvent('pick', { detail: i }))
}))
document.querySelectorAll('[data-radios]').forEach((g) => exclusive(g, '[role=radio]', 'aria-checked'))
document.querySelectorAll('[data-segmented]').forEach((g) => {
  exclusive(g, 'button', 'aria-pressed')
  g.addEventListener('pick', (event) => g.style.setProperty('--at', event.detail))
})
document.querySelectorAll('[data-tabs]').forEach((g) => {
  exclusive(g, '[role=tab]', 'aria-selected')
  let at = 0
  g.addEventListener('pick', (event) => {
    const to = event.detail
    g.style.setProperty('--at', to)
    g.parentElement.querySelectorAll('[data-panels] > p').forEach((p, i) => {
      p.style.setProperty('--from', i === to ? Math.sign(to - at) : Math.sign(at - to))
      p.toggleAttribute('data-active', i === to)
    })
    at = to
  })
})
document.querySelectorAll('[data-range]').forEach((range) => {
  const out = range.closest('.slider').querySelector('[data-out]')
  const unit = out.dataset.unit ?? ' %'
  const paint = () => { range.style.setProperty('--pct', `${(range.value - range.min) / (range.max - range.min) * 100}%`); out.textContent = `${range.value}${unit}` }
  range.addEventListener('input', paint)
  paint()
})
document.querySelectorAll('[data-stepper]').forEach((stepper) => {
  const [minus, plus] = stepper.querySelectorAll('button')
  const out = stepper.querySelector('output')
  const step = (by) => {
    const next = Math.min(20, Math.max(1, Number(out.textContent) + by))
    if (String(next) === out.textContent) return
    out.dataset.dir = ''
    out.innerHTML = `<span>${next}</span>`
    out.dataset.dir = by > 0 ? 'up' : 'down'
  }
  minus.addEventListener('click', () => step(-1))
  plus.addEventListener('click', () => step(1))
})
document.querySelectorAll('.chip.removable button').forEach((button) => button.addEventListener('click', () => {
  const chip = button.closest('.chip')
  chip.animate([{ opacity: 1, transform: 'none' }, { opacity: 0, transform: 'scale(.85)' }], { duration: 160, easing: 'ease-in' }).onfinish = () => chip.remove()
}))
let toastTimer
document.querySelector('[data-copy]').addEventListener('click', () => {
  const toast = document.querySelector('[data-toast]')
  toast.setAttribute('data-open', '')
  clearTimeout(toastTimer)
  toastTimer = setTimeout(() => toast.removeAttribute('data-open'), 1800)
})
