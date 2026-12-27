// The Lock Set Aquarelle (docs/design/aquarelle/LOCK.md): the sheet of its sign-in with the one who
// locked it, for the lock screen of the shell. screen-sets.js puts a set to use.
import { AQUARELLE_LOGIN } from "../login-sets/aquarelle.js";
import { asSigningIn } from "./as-signing-in.js";

export const AQUARELLE_LOCK = {
  ...asSigningIn(AQUARELLE_LOGIN),
  "screen-hint": "none",
  "screen-hint-bottom": "48px",
  "screen-leave": "0.2s",
  "screen-rise": "0.35s",
};
