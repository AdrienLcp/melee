/**
 * The gain a slider position plays at. The ear hears loudness on a log scale,
 * so a straight line spends the slider's first notches on a jump and its top
 * half on nothing; the square spreads the change across the whole travel.
 */
export const audibleVolume = (volume: number): number => volume ** 2
