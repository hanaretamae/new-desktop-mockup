// The first Lock Set, Aurora: how the lock screen of the shell looks
// (docs/design/aurora/LOCK.md). screen-sets.js puts a set to use.
import { LOGIN } from "../login-sets/aurora.js";
import { asSigningIn } from "./as-signing-in.js";

export const LOCK = {
  ...asSigningIn(LOGIN),
  "screen-hint": "flex",
  "screen-hint-bottom": "56px",
  "screen-rise": "0.62s",
};
