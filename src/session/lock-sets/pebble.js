// The Lock Set Pebble (docs/design/pebble/LOCK.md): the clock fills the screen, hours above minutes, until
// someone comes (`form` in screen-sets.js). For the lock screen of the shell. screen-sets.js puts a set to use.
import { PEBBLE_LOGIN } from "../login-sets/pebble.js";
import { asSigningIn } from "./as-signing-in.js";

export const PEBBLE_LOCK = {
  ...asSigningIn(PEBBLE_LOGIN),
  "screen-hint": "flex",
  "screen-hint-bottom": "56px",
  "screen-rise": "0.5s",
};
