export const prerender = false;
import type { APIRoute } from 'astro';
import { getCollection } from 'astro:content';
import satori from 'satori';
import { Resvg } from '@resvg/resvg-js';
import { db, PageViews, PageLikes, eq } from 'astro:db';
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const MAIN_PAGES: Record<string, { title: string; description: string }> = {
  home: {
    title: 'Manthan Ankolekar',
    description: 'Full-Stack Software Engineer • Next.js, Angular, Node.js and Python.',
  },
  about: {
    title: 'About Me',
    description: 'Full-stack software engineer with 3.5+ years of experience building scalable web applications and AI workflows.',
  },
  projects: {
    title: 'Projects',
    description: 'Production client systems, interactive landing page architectures, and open-source curricula.',
  },
  blog: {
    title: 'Technical Blog',
    description: 'Thoughts, tutorials, and deep dives into Angular, TypeScript, Node.js, and modern web development.',
  },
  contact: {
    title: 'Get In Touch',
    description: 'Open to full-time roles and freelance projects, remote or on-site.',
  },
  dashboard: {
    title: 'Developer Dashboard',
    description: 'Site engagement metrics, local telemetry, and coding statistics.',
  },
  packages: {
    title: 'NPM Packages',
    description: 'Open-source Angular and utility packages published to npm by Manthan Ankolekar.',
  },
  timeline: {
    title: 'Career Timeline',
    description: 'From computer science student to full-stack software engineer.',
  },
  bookmarks: {
    title: 'Bookmarks',
    description: 'Curated tools, resources, blogs, and extensions I use and recommend.',
  },
  ama: {
    title: 'Ask Me Anything',
    description: 'Submit a question about engineering, Angular, or careers and read public answers.',
  },
  guestbook: {
    title: 'Guestbook',
    description: 'Leave a note, feedback, or say hello.',
  },
  uses: {
    title: 'Uses',
    description: 'Hardware, software, and developer tools I use daily.',
  },
  now: {
    title: 'Now',
    description: 'What I am currently building, learning, and focused on.',
  },
  snippets: {
    title: 'Code Snippets',
    description: 'Bite-sized code snippets, TypeScript patterns, and interactive web demos.',
  },
  tags: {
    title: 'Tags',
    description: 'Browse blog posts and projects by topic.',
  },
  series: {
    title: 'Series',
    description: 'Connected multi-part engineering article collections.',
  },
  search: {
    title: 'Search',
    description: 'Search across blog posts and project case studies.',
  },
  chat: {
    title: 'AI Portfolio Assistant',
    description: 'Ask questions about Manthan Ankolekar’s experience, stack, and projects.',
  },
};

async function readFirstExisting(candidates: string[]): Promise<Buffer | null> {
  for (const candidate of candidates) {
    try {
      return await fs.readFile(candidate);
    } catch {
      // try next path
    }
  }
  return null;
}

function safeDecodeURIComponent(value: string): string {
  try {
    return decodeURIComponent(value);
  } catch {
    return value;
  }
}

async function resolveMetadata(id: string): Promise<{ title: string; description: string; isArticle: boolean }> {
  if (MAIN_PAGES[id]) {
    return { ...MAIN_PAGES[id], isArticle: false };
  }

  const [posts, projects, snippets] = await Promise.all([
    getCollection('blog', ({ data }) => !data.draft),
    getCollection('projects'),
    getCollection('snippets'),
  ]);

  const post = posts.find((p) => p.id === id);
  if (post) {
    return { title: post.data.title, description: post.data.description, isArticle: true };
  }

  const project = projects.find((p) => p.id === id);
  if (project) {
    return { title: project.data.title, description: project.data.description, isArticle: false };
  }

  const snippet = snippets.find((s) => s.id === id);
  if (snippet) {
    return { title: snippet.data.title, description: snippet.data.description, isArticle: true };
  }

  if (id.startsWith('tag-')) {
    const requestedTag = safeDecodeURIComponent(id.slice(4)).trim().slice(0, 80).toLowerCase();
    const knownTags = new Map<string, string>();
    for (const p of posts) {
      for (const t of p.data.tags || []) knownTags.set(t.toLowerCase(), t);
    }
    for (const p of projects) {
      for (const t of p.data.tags || []) knownTags.set(t.toLowerCase(), t);
    }
    const matchedTag = knownTags.get(requestedTag);
    if (matchedTag) {
      return {
        title: `#${matchedTag}`,
        description: `Articles and projects tagged with ${matchedTag}.`,
        isArticle: false,
      };
    }
    return { ...MAIN_PAGES.home, isArticle: false };
  }

  if (id.startsWith('series-')) {
    const requestedSeries = safeDecodeURIComponent(id.slice(7)).trim().slice(0, 80).toLowerCase();
    const knownSeries = new Map<string, string>();
    for (const p of posts) {
      const series = (p.data as { series?: string }).series;
      if (series) knownSeries.set(series.toLowerCase(), series);
    }
    const matchedSeries = knownSeries.get(requestedSeries);
    if (matchedSeries) {
      return {
        title: matchedSeries,
        description: `Multi-part article series: ${matchedSeries}.`,
        isArticle: false,
      };
    }
    return { ...MAIN_PAGES.home, isArticle: false };
  }

  return { ...MAIN_PAGES.home, isArticle: false };
}

export const GET: APIRoute = async ({ params }) => {
  const id = (params.id || 'home').trim();
  const { title, description, isArticle } = await resolveMetadata(id);

  let views = 0;
  let likes = 0;
  try {
    const [viewsRes, likesRes] = await Promise.all([
      db.select().from(PageViews).where(eq(PageViews.slug, id)),
      db.select().from(PageLikes).where(eq(PageLikes.slug, id)),
    ]);
    if (viewsRes.length > 0) views = viewsRes[0].count;
    if (likesRes.length > 0) likes = likesRes[0].count;
  } catch {
    // Fallback cleanly to 0 counts if DB is unavailable
  }

  const prefix = isArticle ? 'Technical Article' : 'manthanank.dev';
  const showCounts = isArticle || views > 0 || likes > 0;
  const metaText = showCounts
    ? `${prefix} • ${views} Views • ${likes} Likes`
    : `${prefix} • Full-Stack Software Engineer`;

  try {
    const projectRoot = process.cwd();
    const currentDir = path.dirname(fileURLToPath(import.meta.url));

    const [interRegularData, interBoldData, profileImgData] = await Promise.all([
      readFirstExisting([
        path.join(projectRoot, 'src/assets/fonts/Inter-Regular.ttf'),
        path.resolve(currentDir, '../../assets/fonts/Inter-Regular.ttf'),
        path.resolve(currentDir, '../../../src/assets/fonts/Inter-Regular.ttf'),
      ]),
      readFirstExisting([
        path.join(projectRoot, 'src/assets/fonts/Inter-Bold.ttf'),
        path.resolve(currentDir, '../../assets/fonts/Inter-Bold.ttf'),
        path.resolve(currentDir, '../../../src/assets/fonts/Inter-Bold.ttf'),
      ]),
      readFirstExisting([
        path.join(projectRoot, 'public/profile.jpg'),
        path.join(projectRoot, 'dist/profile.jpg'),
        path.resolve(currentDir, '../../../public/profile.jpg'),
      ]),
    ]);

    if (!interRegularData || !interBoldData) {
      throw new Error('Required Inter font files not found for OG image generation.');
    }

    const profileImgBase64 = profileImgData
      ? `data:image/jpeg;base64,${profileImgData.toString('base64')}`
      : null;

    const footerChildren: any[] = [];
    if (profileImgBase64) {
      footerChildren.push({
        type: 'img',
        props: {
          src: profileImgBase64,
          style: {
            width: '80px',
            height: '80px',
            borderRadius: '50%',
            border: '3px solid #00d4ff',
          },
        },
      });
    }
    footerChildren.push({
      type: 'div',
      props: {
        style: {
          display: 'flex',
          flexDirection: 'column',
        },
        children: [
          {
            type: 'span',
            props: {
              style: {
                fontSize: '28px',
                fontWeight: 'bold',
                color: '#ffffff',
              },
              children: 'Manthan Ankolekar',
            },
          },
          {
            type: 'span',
            props: {
              style: {
                fontSize: '20px',
                color: '#94a3b8',
              },
              children: 'Full-Stack Software Engineer • manthanank.dev',
            },
          },
        ],
      },
    });

    const svg = await satori(
      {
        type: 'div',
        props: {
          style: {
            display: 'flex',
            width: '1200px',
            height: '630px',
            backgroundColor: '#0f172a',
            padding: '80px',
            flexDirection: 'column',
            justifyContent: 'space-between',
            fontFamily: 'Inter',
            position: 'relative',
          },
          children: [
            {
              type: 'div',
              props: {
                style: {
                  position: 'absolute',
                  top: '-10%',
                  right: '-10%',
                  width: '600px',
                  height: '600px',
                  background: 'radial-gradient(circle, rgba(0, 212, 255, 0.1) 0%, transparent 70%)',
                  borderRadius: '50%',
                },
              },
            },
            {
              type: 'div',
              props: {
                style: {
                  display: 'flex',
                  flexDirection: 'column',
                },
                children: [
                  {
                    type: 'div',
                    props: {
                      style: {
                        display: 'flex',
                        alignItems: 'center',
                        gap: '12px',
                        marginBottom: '24px',
                      },
                      children: [
                        {
                          type: 'div',
                          props: {
                            style: {
                              width: '40px',
                              height: '4px',
                              backgroundColor: '#00d4ff',
                              borderRadius: '2px',
                            },
                          },
                        },
                        {
                          type: 'span',
                          props: {
                            style: {
                              fontSize: '24px',
                              color: '#00d4ff',
                              fontWeight: 'bold',
                              textTransform: 'uppercase',
                              letterSpacing: '2px',
                            },
                            children: metaText,
                          },
                        },
                      ],
                    },
                  },
                  {
                    type: 'h1',
                    props: {
                      style: {
                        fontSize: title.length > 36 ? '56px' : '72px',
                        fontWeight: 'bold',
                        color: '#ffffff',
                        marginBottom: '24px',
                        lineHeight: 1.1,
                      },
                      children: title,
                    },
                  },
                  {
                    type: 'p',
                    props: {
                      style: {
                        fontSize: '30px',
                        color: '#94a3b8',
                        lineHeight: 1.4,
                        maxWidth: '950px',
                      },
                      children: description,
                    },
                  },
                ],
              },
            },
            {
              type: 'div',
              props: {
                style: {
                  display: 'flex',
                  alignItems: 'center',
                  gap: '24px',
                },
                children: footerChildren,
              },
            },
          ],
        },
      },
      {
        width: 1200,
        height: 630,
        fonts: [
          {
            name: 'Inter',
            data: interRegularData,
            weight: 400,
            style: 'normal',
          },
          {
            name: 'Inter',
            data: interBoldData,
            weight: 700,
            style: 'normal',
          },
        ],
      }
    );

    const resvg = new Resvg(svg);
    const pngBuffer = resvg.render().asPng();

    return new Response(pngBuffer as any, {
      headers: {
        'Content-Type': 'image/png',
        'Cache-Control': 'public, max-age=3600',
        'Netlify-CDN-Cache-Control': 'public, durable, s-maxage=86400, stale-while-revalidate=604800',
      },
    });
  } catch (e) {
    console.error('Error generating OG image:', e);
    return new Response('Error generating image', { status: 500 });
  }
};
