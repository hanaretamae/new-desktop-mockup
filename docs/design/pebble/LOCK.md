# Pebble: the lock screen

The Lock Set of the design Pebble (`src/session/lock-sets/pebble.js`, form "shapes" in `src/session/screen-sets.js`).

Until someone comes, the time lies on one round shape in the middle, two thirds of the height of the screen: the hours above the minutes, and the date below. The shape is dark on a light wallpaper and pale on a dark one, so that the time can be read on every one, and it turns once in 90 seconds. When someone comes, it moves aside, and the panel of the [login manager](LOGIN.md) comes in beside it with the card of whoever locked the screen.
