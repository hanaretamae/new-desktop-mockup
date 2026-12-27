// The Lock Set Bevel (docs/design/bevel/LOCK.md): as its sign-in, for the lock screen of the
// shell. screen-sets.js puts a set to use.
import { BEVEL_LOGIN } from "../login-sets/bevel.js";
import { asSigningIn } from "./as-signing-in.js";

export const BEVEL_LOCK = {
  ...asSigningIn(BEVEL_LOGIN),
  "screen-hint": "none",
  "screen-hint-bottom": "48px",
  "screen-rise": "0.01s",
};
