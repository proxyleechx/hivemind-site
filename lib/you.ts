export type You = { address: string; balance: number | null; share: number | null }

export const YOU_EVENT = 'hive:you'

/** Tells the holder web which wallet belongs to the visitor. Nothing is stored. */
export const announceYou = (you: You | null) => window.dispatchEvent(new CustomEvent(YOU_EVENT, { detail: you }))
