// The Lock Set Enamel (docs/design/enamel/LOCK.md): the band of its sign-in along the foot of the screen, and the
// one who locked it above it, for the lock screen of the shell. screen-sets.js puts a set to use.
import { ENAMEL_LOGIN } from "../login-sets/enamel.js";
import { asSigningIn } from "./as-signing-in.js";

export const ENAMEL_LOCK = {
  ...asSigningIn(ENAMEL_LOGIN),
  "screen-hint": "flex",
  "screen-hint-bottom": "56px",
  "screen-leave": "0.4s",
  "screen-rise": "0.5s",
};
