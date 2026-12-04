document.querySelectorAll('.choice').forEach((button) => button.addEventListener('click', () => {
  document.querySelectorAll('.choice').forEach((b) => b.setAttribute('aria-pressed', String(b === button)))
}))
