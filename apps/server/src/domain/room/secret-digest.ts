/** The hex SHA-256 of a secret, minted by `digestOf` in the infrastructure. */
export type SecretDigest = string

/**
 * Compares two digests to the end, so the time taken says nothing about how
 * much of them matched. Digests rather than the secrets themselves, so the
 * length compared never depends on what a screen sent.
 */
export const isSameDigest = (
  left: SecretDigest,
  right: SecretDigest
): boolean => {
  let difference = left.length ^ right.length

  for (let index = 0; index < left.length; index++) {
    difference |= left.charCodeAt(index) ^ right.charCodeAt(index)
  }

  return difference === 0
}
