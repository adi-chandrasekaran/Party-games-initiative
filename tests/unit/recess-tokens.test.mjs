import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";

const source = readFileSync(new URL("../../packages/design-tokens/recess.css", import.meta.url), "utf8");

function tokensIn(selector) {
  const start = source.indexOf(`${selector} {`);
  assert.notEqual(start, -1, `missing block ${selector}`);
  const body = source.slice(source.indexOf("{", start) + 1, source.indexOf("}", start));
  return Object.fromEntries([...body.matchAll(/(--rx-[a-z-]+):\s*([^;]+);/g)].map(([, name, value]) => [name, value.trim()]));
}

const light = tokensIn(":root[data-forge-shell='recess']");
const darkOverrides = tokensIn(":root[data-forge-shell='recess'][data-forge-theme='dark']");
const dark = { ...light, ...darkOverrides };

function luminance(hex) {
  const channels = hex.slice(1).match(/../g).map((pair) => parseInt(pair, 16) / 255);
  const [red, green, blue] = channels.map((value) => (value <= 0.03928 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4));
  return 0.2126 * red + 0.7152 * green + 0.0722 * blue;
}

function contrast(foreground, background) {
  const [lighter, darker] = [luminance(foreground), luminance(background)].sort((a, b) => b - a);
  return (lighter + 0.05) / (darker + 0.05);
}

test("the tokens are scoped to a Recess document and never leak to an unmarked one", () => {
  const rules = source.replace(/\/\*[\s\S]*?\*\//g, "");
  const selectors = [...rules.matchAll(/([^{}]+)\{/g)].map(([, selector]) => selector.trim());
  assert.ok(selectors.length >= 2);
  for (const selector of selectors) {
    assert.ok(selector.startsWith(":root[data-forge-shell='recess']"), selector);
  }
});

test("every token the dark theme sets also exists in the light theme", () => {
  for (const name of Object.keys(darkOverrides)) {
    assert.ok(name in light, `${name} is only defined for dark`);
  }
});

test("every theme-dependent colour has a dark value", () => {
  const themed = [
    "--rx-ground", "--rx-surface", "--rx-raised", "--rx-hover", "--rx-ink", "--rx-muted", "--rx-line",
    "--rx-line-strong", "--rx-field", "--rx-link", "--rx-focus", "--rx-tab-on", "--rx-tab-on-ink",
    "--rx-ok", "--rx-ok-surface", "--rx-error", "--rx-error-surface",
  ];
  for (const name of themed) {
    assert.ok(name in light, `${name} missing`);
    assert.ok(name in darkOverrides, `${name} has no dark value`);
    assert.notEqual(darkOverrides[name], light[name], `${name} is the same in both themes`);
  }
});

test("block colours and the text on them are the same in both themes", () => {
  for (const name of ["--rx-cobalt", "--rx-on-cobalt", "--rx-yellow", "--rx-on-yellow", "--rx-on-yellow-muted"]) {
    assert.ok(name in light, `${name} missing`);
    assert.ok(!(name in darkOverrides), `${name} must not change with the theme`);
  }
});

test("text meets 4.5:1 contrast on every surface it is used on, in both themes", () => {
  const pairs = [
    ["--rx-ink", "--rx-ground"],
    ["--rx-ink", "--rx-surface"],
    ["--rx-ink", "--rx-hover"],
    ["--rx-ink", "--rx-field"],
    ["--rx-muted", "--rx-ground"],
    ["--rx-muted", "--rx-surface"],
    ["--rx-link", "--rx-ground"],
    ["--rx-link", "--rx-surface"],
    ["--rx-on-cobalt", "--rx-cobalt"],
    ["--rx-on-cobalt", "--rx-cobalt-hover"],
    ["--rx-on-cobalt-muted", "--rx-cobalt"],
    ["--rx-on-yellow", "--rx-yellow"],
    ["--rx-on-yellow-muted", "--rx-yellow"],
    ["--rx-on-raised", "--rx-raised"],
    ["--rx-on-raised-muted", "--rx-raised"],
    ["--rx-tab-on-ink", "--rx-tab-on"],
    ["--rx-ok", "--rx-ok-surface"],
    ["--rx-ok", "--rx-surface"],
    ["--rx-error", "--rx-error-surface"],
    ["--rx-error", "--rx-surface"],
  ];
  for (const [themeName, theme] of [["light", light], ["dark", dark]]) {
    for (const [foreground, background] of pairs) {
      const ratio = contrast(theme[foreground], theme[background]);
      assert.ok(ratio >= 4.5, `${themeName}: ${foreground} on ${background} is ${ratio.toFixed(2)}:1`);
    }
  }
});

test("the focus ring is visible against the ground in both themes", () => {
  for (const [themeName, theme] of [["light", light], ["dark", dark]]) {
    const ratio = contrast(theme["--rx-focus"], theme["--rx-ground"]);
    assert.ok(ratio >= 3, `${themeName}: focus ring is ${ratio.toFixed(2)}:1`);
  }
});
