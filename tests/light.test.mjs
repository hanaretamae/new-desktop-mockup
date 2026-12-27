import test from "node:test";
import assert from "node:assert/strict";

import { LIGHT_RADIUS, lightGeometry, lightGround, lightHost, lightTarget } from "../src/ui/light.js";

const box = (width, height) => [{ left: 0, top: 0, width, height }, { width, height }];

test("the light sits under the pointer, also in a scaled element", () => {
  const rect = { left: 100, top: 50, width: 200, height: 40 };
  for (const size of [{ width: 200, height: 40 }, { width: 400, height: 80 }]) {
    const light = lightGeometry(rect, size, 150, 60);
    assert.deepEqual([light.x, light.y, light.distance], [25, 25, 0]);
  }
});

test("a neighbour is lit from outside, by its distance", () => {
  const light = lightGeometry(...box(100, 50), 130, 90);
  assert.deepEqual([light.x, light.y, light.distance], [130, 180, 50]);
});

test("the light is as large in every item, and smaller in small buttons", () => {
  const radius = (width, height) => lightGeometry(...box(width, height), 0, 0).radius;
  assert.equal(radius(600, 40), LIGHT_RADIUS);
  assert.equal(radius(300, 200), LIGHT_RADIUS);
  assert.equal(radius(50, 50), 45);
  assert.equal(radius(14, 14), 30);
});

test("a held light reaches the farthest corner", () => {
  assert.equal(lightGeometry(...box(300, 400), 0, 0).cover, 500);
  assert.equal(lightGeometry(...box(300, 400), 150, 200).cover, 250);
});

test("only items that react to a click light up", () => {
  const node = (own) => {
    const item = {
      closest: (selector) => (selector.split(",").includes(own) ? item : null),
      matches: () => false,
    };
    return item;
  };
  for (const own of ["button", "a[href]", ".shelf-card", ".browser-tab", ".picture-card"]) assert.ok(lightTarget(node(own)), own);
  for (const own of [".setting-row", ".sidebar-row", ".mail-row", ".note-item", ".browser-card", ".help-card", ".cal-cell", ".notification-row"]) {
    assert.equal(lightTarget(node(own)), null, own);
  }
});

test("the screens of the firmware have no light", () => {
  for (const place of [".firmware-setup *", ".session-firmware *"]) {
    const button = { closest: () => button, matches: (selector) => selector.split(", ").includes(place) };
    assert.equal(lightTarget({ closest: (selector) => (selector.includes("button") ? button : null) }), null, place);
  }
});

test("on the sign-in screen the picture or the round glass is lit, not the words", () => {
  const item = (name) => ({ classList: { contains: (other) => other === name }, querySelector: (selector) => selector });
  assert.equal(lightHost(item("session-user")), ".user-avatar");
  assert.equal(lightHost(item("session-round")), "i");
  assert.equal(lightHost(item("picture-card")), ".slab-face");
  const plain = item("plain");
  assert.equal(lightHost(plain), plain);
});

test("a notification is lit as one piece, its own buttons besides", () => {
  const card = { matches: () => false };
  const part = (isButton) => {
    const item = { matches: (selector) => isButton && selector.startsWith(".push-button"), closest: (selector) => (selector.startsWith(".banner,") ? card : item) };
    return item;
  };
  assert.equal(lightTarget(part(false)), card);
  const reply = part(true);
  assert.equal(lightTarget(reply), reply);
  assert.equal(lightGround(reply), card);
  // The room between the parts belongs to it as well.
  assert.equal(lightTarget({ closest: (selector) => (selector.startsWith(".banner,") ? card : null) }), card);
});
