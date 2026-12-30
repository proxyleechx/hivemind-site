export type Message = { id: string; from: string; text: string; at: number }

/** The exact text a wallet signs to enter the chat. Client and server build it from here. */
export const signInText = (address: string, time: number) =>
  `HIVEMIND holder chat (hivecoin.pro)\nSigning costs nothing and moves nothing.\nWallet: ${address}\nTime: ${time}`
