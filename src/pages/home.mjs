// Page module for / and /404.html (architecture 4.1). Bodies live in src/render/page.mjs.
import { layout } from '../render/layout.mjs';
import { homePage, notFoundPage } from '../render/page.mjs';

export const order = 0;

// The home link is the site name in the header, so home adds no nav item.
export function nav() {
  return null;
}

export function render(ctx) {
  const home = homePage(ctx);
  return [
    {
      path: '/',
      body: layout(ctx, home),
      sitemap: true,
      llms: { title: 'Profile', description: home.description },
    },
    { path: '/404.html', body: layout(ctx, notFoundPage(ctx)) },
  ];
}
