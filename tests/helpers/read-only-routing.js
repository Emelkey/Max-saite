const {test: base, expect} = require('@playwright/test');

async function handleRequest(route, origin) {
  const request = route.request();
  const requestOrigin = new URL(request.url()).origin;
  if (requestOrigin === origin && ['GET', 'HEAD'].includes(request.method())) {
    // Stop redirects from leaving the same-origin read-only boundary.
    const response = await route.fetch({maxRedirects: 0});
    if (response.status() >= 300 && response.status() < 400) return route.abort();
    return route.fulfill({response});
  }
  if (requestOrigin === 'https://www.googletagmanager.com') {
    return route.fulfill({status: 200, contentType: 'application/javascript', body: ''});
  }
  return route.abort();
}

const test = base.extend({
  readOnlyRouting: [async ({context, baseURL}, use) => {
    const origin = new URL(baseURL).origin;
    const pending = new Set();
    let finishing = false;
    await context.route('**/*', async route => {
      if (finishing) return route.abort();
      const handled = handleRequest(route, origin);
      pending.add(handled);
      try {
        await handled;
      } finally {
        pending.delete(handled);
      }
    });
    try {
      await use();
    } finally {
      finishing = true;
      await Promise.all(pending);
    }
  }, {auto: true}],
});

module.exports = {test, expect};
