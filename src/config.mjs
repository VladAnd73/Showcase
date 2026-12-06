// Build-time configuration. SITE_URL is the only value to change for production.
// Every absolute URL (canonical, Open Graph, JSON-LD, sitemap, llms.txt) is built from it.
export const SITE_URL = (process.env.SITE_URL || 'http://localhost:8080').replace(/\/+$/, '');
export const OUT_DIR = process.env.OUT_DIR || 'dist';
