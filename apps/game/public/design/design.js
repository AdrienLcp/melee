{
  const SCREENS = [
    { file: 'accueil', name: 'Accueil', current: true },
    { file: 'console', name: 'Salle', current: true },
    { file: 'console-manche', name: 'Manche', current: true },
    { file: 'final', name: 'Classement', current: true },
    { file: 'telephone-salle', name: 'Téléphone', current: true, phone: true },
    { file: 'telephone-question', name: 'Question', current: true, phone: true },
    { file: 'telephone-resultat', name: 'Résultat', current: true, phone: true },
    { file: 'controles', name: 'Contrôles' },
  ]
  const SIDES = [
    { key: 'actuel', name: 'Actuel' },
    { key: 'douce', name: 'A' },
    { key: 'maison', name: 'B' },
  ]
  const screensEl = document.getElementById('screens')
  const trio = document.getElementById('trio')

  const named = (hash) => SCREENS.findIndex((s) => s.file === hash.slice(1))
  let at = Math.max(0, named(location.hash))

  screensEl.innerHTML = SCREENS.map((s, i) => `<button class="chip" type="button" data-screen="${i}" aria-pressed="${i === at}">${s.name}</button>`).join('')

  const side = (screen, { key, name }) => {
    if (key === 'actuel') {
      if (!screen.current) return `<div class="side"><h2>${name}</h2><div class="none">—</div></div>`
      return `<div class="side"><h2>${name}</h2><div class="shot"><img src="shots/${screen.file}-actuel.jpg" alt="${screen.name}, design actuel"></div></div>`
    }
    const live = `${screen.file}.html?palette=${key}&theme=jour`
    return `<div class="side"><h2>${name}<a href="${live}">Ouvrir</a></h2><a class="shot" href="${live}"><img src="shots/${screen.file}-${key}.jpg" alt="${screen.name}, proposition ${name}"></a></div>`
  }

  const render = () => {
    const screen = SCREENS[at]
    trio.toggleAttribute('data-phone', Boolean(screen.phone))
    trio.innerHTML = SIDES.map((s) => side(screen, s)).join('')
    screensEl.querySelectorAll('button').forEach((b) => b.setAttribute('aria-pressed', String(Number(b.dataset.screen) === at)))
  }

  const show = (index) => {
    if (index === at) return
    at = index
    history.replaceState(null, '', `#${SCREENS[at].file}`)
    trio.setAttribute('data-swapping', '')
    setTimeout(() => { render(); trio.removeAttribute('data-swapping') }, 200)
  }

  screensEl.addEventListener('click', (event) => {
    const button = event.target.closest('[data-screen]')
    if (button) show(Number(button.dataset.screen))
  })
  window.addEventListener('hashchange', () => { const i = named(location.hash); if (i >= 0) show(i) })
  render()
}
