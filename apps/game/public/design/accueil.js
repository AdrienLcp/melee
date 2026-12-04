const GROUPS = [
  ['Culture', false, [
    ['quiz', 'circle-question-mark', 'Quiz', 'Une question, et le premier qui sait.'],
    ['blindtest', 'eighth-notes', 'Blind test', 'Trouve le titre avant tout le monde.'],
    ['atlas', 'earth', 'Atlas', 'Un lieu. Pose ton pion dessus, ou nomme-le.'],
    ['fiveclues', 'telescope', 'Cinq indices', 'Trouve-le avant les autres.'],
    ['timeline', 'rotate-ccw-clock', 'Frise chronologique', 'Cinq événements. Lequel d’abord ?'],
    ['estimate', 'ruler', 'Le juste chiffre', 'Personne ne sait. Qui tombe le plus près ?'],
  ]],
  ['Lettres et chiffres', false, [
    ['mysteryword', 'whole-word', 'Mot mystère', 'Six essais pour trouver le mot caché.'],
    ['longestword', 'spell-check', 'Mot le plus long', 'Neuf lettres, un mot, le plus long possible.'],
    ['petitbac', 'case-sensitive', 'Petit Bac', 'Une lettre. Remplis chaque ligne.'],
    ['blacksquare', 'grid-3x3', 'Case noire', 'Des réponses cachées. Un mot noir.'],
    ['makenumber', 'calculator', 'Le compte est bon', 'Six plaques, un nombre, toutes les opérations.'],
    ['matchsticks', 'flame', 'Allumettes', 'Une allumette bouge. Trouve laquelle.'],
  ]],
  ['Instinct', false, [
    ['reflex', 'zap', 'Réflexe', 'L’écran change. Le plus rapide gagne.'],
    ['innerclock', 'hourglass', 'Horloge interne', 'Compte dans ta tête. Arrête-toi pile.'],
    ['swatch', 'palette', 'Nuancier', 'Une couleur, quelques secondes. Refais-la.'],
  ]],
  ['Entre vous', false, [
    ['mostlikely', 'users', 'Qui de nous ?', 'Une phrase, l’un de vous. C’est qui ?'],
    ['thinkalike', 'brain', 'Pense comme la table', 'Écris ce que tout le monde écrira.'],
  ]],
  ['Tu apportes les questions', true, [
    ['buzzer', 'bell-ring', 'Buzzer', 'Tes questions, et une course au buzz.'],
    ['slate', 'pencil-line', 'L’Ardoise', 'Chacun écrit. Personne ne copie.'],
    ['challenge', 'trophy', 'Défi', 'Joué à table, compté au classement.'],
  ]],
]
const face = (off, icon, name, pitch) => `<span class="box" ${off ? '' : 'data-checked'}><i data-icon="check"></i></span><div><b><i data-icon="${icon}"></i><span>${name}</span></b><small>${pitch}</small></div>`
document.getElementById('shelf').innerHTML = GROUPS.map(([title, off, games]) => `
  <div class="${off ? 'wide' : ''}">
    <div class="group-head"><h4>${title}</h4><hr>${off ? '' : '<button class="press sm f-ink" aria-pressed="false">Tout</button>'}</div>
    <div class="tiles">${games.map(([kind, icon, name, pitch]) => `
      <div class="game g-${kind}" ${off ? '' : 'data-checked'}>
        <button class="tile lift" data-toggle>${face(off, icon, name, pitch)}<span class="flood" aria-hidden="true">${face(off, icon, name, pitch)}</span></button>
        <button class="rules" aria-label="Règles : ${name}"><i data-icon="book-open"></i>Règles</button>
      </div>`).join('')}
    </div>
  </div>`).join('')
document.querySelectorAll('.tile[data-toggle]').forEach((tile) => tile.addEventListener('click', () => {
  const game = tile.parentElement
  game.toggleAttribute('data-checked')
  tile.querySelectorAll('.box').forEach((box) => box.toggleAttribute('data-checked', game.hasAttribute('data-checked')))
}))
document.querySelectorAll('.tile[data-toggle]').forEach((tile) => tile.removeAttribute('data-toggle'))

// where the icon's square sits inside its tile, so the colour can grow out of it
// (against the colour layer itself, which shifts with the content when the tile lifts)
const measure = (tile) => {
  const icon = tile.querySelector('b .ic').getBoundingClientRect()
  const flood = tile.querySelector('.flood').getBoundingClientRect()
  tile.style.setProperty('--it', `${icon.top - flood.top}px`)
  tile.style.setProperty('--il', `${icon.left - flood.left}px`)
  tile.style.setProperty('--ir', `${flood.right - icon.right}px`)
  tile.style.setProperty('--ib', `${flood.bottom - icon.bottom}px`)
}
const resized = new ResizeObserver((entries) => entries.forEach((entry) => measure(entry.target)))
addEventListener('DOMContentLoaded', () => {
  document.querySelectorAll('.tile').forEach((tile) => { measure(tile); resized.observe(tile) })
  requestAnimationFrame(() => requestAnimationFrame(() => document.getElementById('shelf').setAttribute('data-measured', '')))
  document.fonts.ready.then(() => document.querySelectorAll('.tile').forEach(measure))
})

document.querySelector('form.join')?.addEventListener('submit', (event) => event.preventDefault())
