import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const rootDir = path.resolve(__dirname, '..');
const distDir = path.join(rootDir, 'dist');
const indexHtmlPath = path.join(distDir, 'index.html');

console.log('🚀 Running Post-Build Static Route Generator...');

if (!fs.existsSync(indexHtmlPath)) {
  console.error('❌ Error: dist/index.html not found. Run build first.');
  process.exit(1);
}

const htmlContent = fs.readFileSync(indexHtmlPath, 'utf-8');

/**
 * Extracts frontmatter slug from MDX files.
 */
function extractSlugFromMdx(filePath) {
  try {
    const content = fs.readFileSync(filePath, 'utf-8');
    const match = content.match(/^slug:\s*([^\n\r]+)/m);
    if (match && match[1]) {
      return match[1].trim().replace(/['"]/g, '');
    }
  } catch (e) {
    // fallback to filename
  }
  return path.basename(filePath, '.mdx');
}

// Fixed static routes
const routes = [
  '/',
  '/about',
  '/missions',
  '/blog',
  '/profiles',
  '/profile/hirakosan',
  '/playground',
  '/playground/level-1',
  '/playground/level-2',
];

// Dynamically discover blog slugs
const blogDir = path.join(rootDir, 'src', 'content', 'blog');
if (fs.existsSync(blogDir)) {
  const blogFiles = fs.readdirSync(blogDir).filter((f) => f.endsWith('.mdx'));
  blogFiles.forEach((file) => {
    const slug = extractSlugFromMdx(path.join(blogDir, file));
    if (slug) routes.push(`/blog/${slug}`);
  });
}

// Dynamically discover profile slugs
const profileDir = path.join(rootDir, 'src', 'content', 'profiles');
if (fs.existsSync(profileDir)) {
  const profileFiles = fs.readdirSync(profileDir).filter((f) => f.endsWith('.mdx'));
  profileFiles.forEach((file) => {
    const slug = extractSlugFromMdx(path.join(profileDir, file));
    if (slug) routes.push(`/profiles/${slug}`);
  });
}

// Remove duplicates
const uniqueRoutes = Array.from(new Set(routes));

console.log(`📦 Generating static HTML entrypoints for ${uniqueRoutes.length} routes:`);

let generatedCount = 0;

uniqueRoutes.forEach((route) => {
  if (route === '/') return; // index.html already exists at dist root

  const routeClean = route.startsWith('/') ? route.slice(1) : route;
  const targetDir = path.join(distDir, routeClean);
  const targetHtmlPath = path.join(targetDir, 'index.html');

  fs.mkdirSync(targetDir, { recursive: true });
  fs.writeFileSync(targetHtmlPath, htmlContent, 'utf-8');
  generatedCount++;
  console.log(`  ✓ Generated: dist/${routeClean}/index.html`);
});

// Generate 404.html for GitHub Pages / static hosting SPA fallback
const fallback404Path = path.join(distDir, '404.html');
fs.writeFileSync(fallback404Path, htmlContent, 'utf-8');
console.log('  ✓ Generated: dist/404.html (SPA fallback)');

console.log(`\n✅ Static route generation complete! (${generatedCount + 1} html files ready in dist/)\n`);
