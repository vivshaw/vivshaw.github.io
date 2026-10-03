import fs from "fs/promises";
import path from "path";

import { BlogFrontmatter, PageFrontmatter, PostMeta } from "#data";

const isProduction = process.env.NODE_ENV === "production";

/**
 * lists all valid blog post slugs.
 * each subdirectory under `posts/` contains a blog post. the slugs are the subdirectory names.
 */
export async function listAllBlogSlugs() {
  const root = path.join(process.cwd(), "../../posts");
  const allEntities = await fs.readdir(root, { withFileTypes: true });
  const allDirectories = allEntities.filter((entity) => entity.isDirectory());
  const allSlugs = allDirectories.map((dir) => dir.name);

  if (!isProduction) return allSlugs;

  const published = await Promise.all(
    allSlugs.map(async (slug) => {
      const { meta } = await importBlogPost(slug);
      return meta.draft ? null : slug;
    }),
  );

  return published.filter((slug): slug is string => slug !== null);
}

/**
 * imports a given blog post, returning both its content and metadata.
 */
export async function importBlogPost(slug: string) {
  const { default: PostContent, frontmatter } = await import(`#/../../posts/${slug}/post.mdx`);

  const parsedFrontmatter = BlogFrontmatter.parse(frontmatter);
  const postMeta = PostMeta.parse({
    ...parsedFrontmatter,
    date: new Date(parsedFrontmatter.date),
    dateModified: parsedFrontmatter.dateModified
      ? new Date(parsedFrontmatter.dateModified)
      : undefined,
    slug,
  });

  return {
    PostContent,
    meta: postMeta,
  };
}

/**
 * lists all valid page slugs.
 * each subdirectory under `pages/` contains a page. the slugs are the subdirectory names.
 */
export async function listAllPageSlugs() {
  const root = path.join(process.cwd(), "../../pages");
  const allEntities = await fs.readdir(root, { withFileTypes: true });
  const allDirectories = allEntities.filter((entity) => entity.isDirectory());
  const allSlugs = allDirectories.map((dir) => dir.name);

  if (!isProduction) return allSlugs;

  const published = await Promise.all(
    allSlugs.map(async (slug) => {
      const { meta } = await importPage(slug);
      return meta.draft ? null : slug;
    }),
  );

  return published.filter((slug): slug is string => slug !== null);
}

/**
 * imports a standalone page, returning both its content and metadata.
 */
export async function importPage(slug: string) {
  const { default: PageContent, frontmatter } = await import(`#/../../pages/${slug}/page.mdx`);

  const meta = PageFrontmatter.parse(frontmatter);

  return {
    PageContent,
    meta,
  };
}
