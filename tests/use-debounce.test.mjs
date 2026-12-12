import assert from "node:assert/strict";
import { test } from "node:test";
import { fileURLToPath } from "node:url";
import { build } from "esbuild";

const { outputFiles } = await build({
  stdin: {
    contents: `
      export { createElement, useLayoutEffect } from "react";
      export { flushSync } from "react-dom";
      export { createRoot } from "react-dom/client";
      export { useDebounce } from "./src/hooks/useDebounce.js";
    `,
    resolveDir: fileURLToPath(new URL("../", import.meta.url)),
  },
  bundle: true,
  format: "esm",
  write: false,
  define: { "process.env.NODE_ENV": '"production"' },
});

const { createElement, createRoot, flushSync, useLayoutEffect, useDebounce } =
  await import("data:text/javascript;base64," + Buffer.from(outputFiles[0].text).toString("base64"));

// The probe renders no DOM nodes. React only needs a root for event and focus setup.
globalThis.window = { HTMLIFrameElement: class {} };

function mountProbe(t) {
  t.mock.timers.enable({ apis: ["setTimeout"] });
  const ownerDocument = { nodeType: 9, activeElement: null, addEventListener() {} };
  const root = createRoot({
    nodeType: 1,
    tagName: "DIV",
    ownerDocument,
    addEventListener() {},
  });
  let mounted = true;
  const values = [];

  function Probe({ value }) {
    const debounced = useDebounce(value, 100);
    useLayoutEffect(() => {
      values.push(debounced);
    }, [debounced]);
    return null;
  }

  function unmount() {
    if (mounted) {
      root.unmount();
      mounted = false;
    }
  }
  t.after(unmount);

  return {
    values,
    unmount,
    render: (value) => flushSync(() => root.render(createElement(Probe, { value }))),
    tick: (ms) => flushSync(() => t.mock.timers.tick(ms)),
  };
}

test("useDebounce returns the initial value immediately", (t) => {
  const probe = mountProbe(t);
  probe.render("I");
  assert.deepEqual(probe.values, ["I"]);
});

test("useDebounce waits for the last value to settle after rapid updates", (t) => {
  const probe = mountProbe(t);
  probe.render("I");
  probe.render("Is");
  probe.tick(50);
  probe.render("Istanbul");
  probe.tick(99);
  assert.deepEqual(probe.values, ["I"]);

  probe.tick(1);
  assert.deepEqual(probe.values, ["I", "Istanbul"]);
});

test("useDebounce clears the pending timer on unmount", (t) => {
  const probe = mountProbe(t);
  const startTimer = t.mock.method(globalThis, "setTimeout");
  const clearTimer = t.mock.method(globalThis, "clearTimeout");
  probe.render("I");
  probe.render("Istanbul");
  const pendingTimer = startTimer.mock.calls.at(-1).result;

  probe.unmount();
  assert.deepEqual(clearTimer.mock.calls.at(-1).arguments, [pendingTimer]);
});
