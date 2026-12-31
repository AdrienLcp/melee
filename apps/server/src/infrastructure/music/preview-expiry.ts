/** Deezer signs a preview's address with `hdnea=exp=<epoch seconds>~acl=…`. */
const SIGNED_EXPIRY = /[?&]hdnea=exp=(\d+)~/

/**
 * When a preview's address stops answering, in epoch milliseconds, and `null`
 * for one that does not say: a quarter of an hour after Deezer gave it,
 * measured 31 December 2026.
 */
export const previewExpiresAt = (previewUrl: string): number | null => {
  const seconds = SIGNED_EXPIRY.exec(previewUrl)?.[1]

  return seconds === undefined ? null : Number(seconds) * 1_000
}
