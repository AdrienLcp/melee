/**
 * Prints the usage and exits 0 when the command line asks for `--help` or
 * `-h`: called first, so asking a bank script what it does never rebuilds the
 * bank.
 */
export const exitOnHelp = (usage: string) => {
  if (!process.argv.includes('--help') && !process.argv.includes('-h')) return

  console.info(usage)
  process.exit(0)
}
