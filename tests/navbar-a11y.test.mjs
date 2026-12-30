import assert from "node:assert/strict";
import test from "node:test";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { MemoryRouter } from "react-router-dom";
import { createServer } from "vite";

test("only links to the current page are marked in both navigation areas", async () => {
  const server = await createServer({ configFile: false, server: { middlewareMode: true, hmr: false }, optimizeDeps: { noDiscovery: true } });
  try {
    for (const name of ["Navbar", "Footer"]) {
      const { default: Component } = await server.ssrLoadModule(`/src/components/${name}.jsx`);
      for (const path of ["/donors", "/about", "/donors/other"]) {
        const html = renderToStaticMarkup(createElement(MemoryRouter, { initialEntries: [path] }, createElement(Component, { liveCount: 0 })));
        const links = html.match(/<a\b[^>]*>/g);
        assert.ok(links.some(link => link.includes('href="/donors"')));
        for (const link of links) {
          assert.equal(link.includes('aria-current="page"'), link.includes(`href="${path}"`), link);
        }
      }
    }
  } finally {
    await server.close();
  }
});
