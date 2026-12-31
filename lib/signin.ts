export type Message = { id: string; from: string; text: string; at: number }

/** The exact text a wallet signs to enter the chat. Client and server build it from here. */
export const signInText = (address: string, time: number) =>
  `HIVEMIND holder chat (hivecoin.pro)\nSigning costs nothing and moves nothing.\nWallet: ${address}\nTime: ${time}`

/** The only wallet that may post announcements. */
export const DEV_WALLET = '79GYPWQhaxAB6Hv8FNZc66KxV4Qg496y9enDbznRKG8H'

/** Signed for every announcement, so a saved chat sign-in can never post one. */
export const announceText = (time: number, text: string) =>
  `HIVEMIND announcement (hivecoin.pro)\nSigning costs nothing and moves nothing.\nTime: ${time}\n${text}`

/** Fired by the chat when a wallet connects or disconnects. */
export const SESSION_EVENT = 'hive:session'
export const SESSION_KEY = 'hive-chat'
