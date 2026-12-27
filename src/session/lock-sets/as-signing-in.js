// What a Lock Set takes from the Login Set of its design: all but what only signing in has. So the two screens stay alike,
// and a Lock Set says only where it differs.
const SIGN_IN_ONLY = ["screen-users-bottom", "screen-users-gap", "screen-users-size", "screen-users-round", "screen-brand", "screen-busy-size", "screen-flight", "screen-return"];
export const asSigningIn = (login) => Object.fromEntries(Object.entries(login).filter(([name]) => !SIGN_IN_ONLY.includes(name)));
