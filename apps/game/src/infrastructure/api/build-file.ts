import { z } from 'zod'

/** The file `vite.config.ts` writes beside the pages, naming the build online. */
export const BUILD_FILE = 'build.json'

/** The `<meta>` each page carries, naming the build it was written by. */
export const BUILD_META = 'melee-build'

export const buildFileSchema = z.object({ build: z.string().min(1) })

export type BuildFile = z.infer<typeof buildFileSchema>
