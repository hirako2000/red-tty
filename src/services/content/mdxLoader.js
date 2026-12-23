import rawLevel1Blog from '@/content/blog/level-1-subnet-reconnaissance.mdx';
import rawLevel2Blog from '@/content/blog/level-2-service-exploitation.mdx';
import rawX86InTheBrowser from '@/content/blog/x86-in-the-browser.mdx';
import rawIntroBlog from '@/content/blog/introducing-red-tty.mdx';
import rawHirakoProfile from '@/content/profiles/hirakosan.mdx';
import { logger } from '@/services/logger.js';

const blogMdxFiles = {
  '/src/content/blog/level-2-service-exploitation.mdx': rawLevel2Blog,
  '/src/content/blog/level-1-subnet-reconnaissance.mdx': rawLevel1Blog,
  '/src/content/blog/x86-in-the-browser.mdx': rawX86InTheBrowser,
  '/src/content/blog/introducing-red-tty.mdx': rawIntroBlog,
};

const profileMdxFiles = {
  '/src/content/profiles/hirakosan.mdx': rawHirakoProfile,
};

/**
 * Pure client-side zero-dependency browser frontmatter & MDX parser.
 * Supports simple keys, scalar arrays, and nested object arrays in frontmatter.
 */
function parseMdxRaw(rawContent) {
  const rawString = typeof rawContent === 'object' && rawContent.default ? rawContent.default : String(rawContent || '');
  const lines = rawString.split('\n');
  const data = {};
  const bodyLines = [];
  let inFrontmatter = false;
  let frontmatterEnded = false;

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    if (line.trim() === '---') {
      if (!inFrontmatter && !frontmatterEnded) {
        inFrontmatter = true;
        continue;
      } else if (inFrontmatter) {
        inFrontmatter = false;
        frontmatterEnded = true;
        continue;
      }
    }

    if (inFrontmatter) {
      const colonIdx = line.indexOf(':');
      if (colonIdx !== -1) {
        const key = line.slice(0, colonIdx).trim();
        let value = line.slice(colonIdx + 1).trim();

        if (!value && lines[i + 1] && lines[i + 1].trim().startsWith('-')) {
          const list = [];
          let currentObj = null;

          while (lines[i + 1] && (lines[i + 1].trim().startsWith('-') || (currentObj && typeof currentObj === 'object' && lines[i + 1].trim().includes(':')))) {
            i++;
            const l = lines[i].trim();
            if (l.startsWith('-')) {
              if (currentObj) list.push(currentObj);
              const content = l.slice(1).trim();
              if (content.includes(':')) {
                const [k, ...vParts] = content.split(':');
                currentObj = { [k.trim()]: vParts.join(':').trim() };
              } else {
                currentObj = content;
              }
            } else if (currentObj && typeof currentObj === 'object' && l.includes(':')) {
              const [k, ...vParts] = l.split(':');
              currentObj[k.trim()] = vParts.join(':').trim();
            }
          }
          if (currentObj) list.push(currentObj);
          data[key] = list;
          continue;
        } else {
          if ((value.startsWith('"') && value.endsWith('"')) || (value.startsWith("'") && value.endsWith("'"))) {
            value = value.slice(1, -1);
          }
          data[key] = value;
        }
      }
    } else {
      bodyLines.push(line);
    }
  }

  const blocks = [];
  let inFencedCode = false;
  let codeBuffer = [];
  let currentComment = '';

  for (let i = 0; i < bodyLines.length; i++) {
    const rawLine = bodyLines[i];
    const line = rawLine.trim();

    if (line.startsWith('```')) {
      if (!inFencedCode) {
        inFencedCode = true;
        codeBuffer = [];
      } else {
        inFencedCode = false;
        blocks.push({
          type: 'code',
          comment: currentComment || '',
          code: codeBuffer.join('\n'),
        });
        codeBuffer = [];
        currentComment = '';
      }
      continue;
    }

    if (inFencedCode) {
      codeBuffer.push(rawLine);
      continue;
    }

    if (!line) continue;

    if (line.startsWith('## ')) {
      blocks.push({
        type: 'heading',
        text: line.replace(/^##\s*/, ''),
      });
    } else if (line.startsWith('# ')) {
      currentComment = line.replace(/^#\s*/, '');
    } else if (line.startsWith('`') && line.endsWith('`') && line.length > 2) {
      const code = line.slice(1, -1);
      blocks.push({
        type: 'code',
        comment: currentComment || '',
        code,
      });
      currentComment = '';
    } else {
      blocks.push({
        type: 'paragraph',
        text: line,
      });
    }
  }

  return {
    ...data,
    body: bodyLines.join('\n'),
    content: blocks,
  };
}

/**
 * Returns all parsed blog articles from MDX files in /src/content/blog/, sorted DESCENDING by date.
 */
export function getAllBlogArticles() {
  const articles = [];
  for (const [path, raw] of Object.entries(blogMdxFiles)) {
    try {
      const article = parseMdxRaw(raw);
      articles.push(article);
    } catch (err) {
      logger.error('MDXLoader', `Failed to parse blog MDX file at ${path}`, err);
    }
  }

  // Sort descending by date (newest articles first)
  return articles.sort((a, b) => {
    const dA = new Date(a.date || 0);
    const dB = new Date(b.date || 0);
    return dB - dA;
  });
}

/**
 * Returns a single blog article by slug.
 */
export function getBlogArticleBySlug(slug) {
  const articles = getAllBlogArticles();
  return articles.find((a) => a.slug === slug) || articles[0] || null;
}

/**
 * Returns all parsed developer profiles from MDX files in /src/content/profiles/
 */
export function getAllProfiles() {
  const profiles = [];
  for (const [path, raw] of Object.entries(profileMdxFiles)) {
    try {
      const profile = parseMdxRaw(raw);
      profiles.push(profile);
    } catch (err) {
      logger.error('MDXLoader', `Failed to parse profile MDX file at ${path}`, err);
    }
  }
  return profiles;
}

/**
 * Returns a single profile by slug.
 */
export function getProfileBySlug(slug) {
  const profiles = getAllProfiles();
  return profiles.find((p) => p.slug === slug) || profiles[0] || null;
}
