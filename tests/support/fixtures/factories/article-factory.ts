/**
 * Article Factory
 *
 * Creates test articles with automatic cleanup.
 * Integrates with existing content structure.
 *
 * Knowledge Base Reference: data-factories.md
 */

import { faker } from '@faker-js/faker';
import type { APIRequestContext } from '@playwright/test';

export interface ArticleInput {
  title?: string;
  slug?: string;
  excerpt?: string;
  content?: string;
  authorId?: string;
  published?: boolean;
  featured?: boolean;
  tags?: string[];
}

export interface Article {
  id: string;
  slug: string;
  title: string;
  excerpt: string;
  filePath: string;
  authorId: string;
  published: boolean;
  featured: boolean;
  tags: string[];
  createdAt: string;
}

/**
 * Article Factory Class
 */
export class ArticleFactory {
  private request: APIRequestContext;
  private createdArticles: string[] = [];

  constructor(request: APIRequestContext) {
    this.request = request;
  }

  /**
   * Create a test article with automatic cleanup tracking
   */
  async createArticle(overrides: ArticleInput = {}): Promise<Article> {
    const slug =
      overrides.slug || faker.helpers.slugify(faker.lorem.words(3)).toLowerCase();
    const articleData = {
      title: overrides.title || faker.lorem.sentence(),
      slug,
      excerpt: overrides.excerpt || faker.lorem.paragraph(),
      content: overrides.content || this.generateMarkdownContent(),
      authorId: overrides.authorId || '', // Will need valid author
      published: overrides.published ?? true,
      featured: overrides.featured ?? false,
      tags: overrides.tags || [faker.lorem.word(), faker.lorem.word()],
    };

    try {
      const response = await this.request.post(
        `${process.env.API_URL}/articles.create`,
        {
          data: articleData,
        }
      );

      if (!response.ok()) {
        throw new Error(
          `Failed to create article: ${response.status()} ${await response.text()}`
        );
      }

      const result = await response.json();
      const article: Article = {
        id: result.article.id,
        slug: articleData.slug,
        title: articleData.title,
        excerpt: articleData.excerpt,
        filePath: result.article.filePath,
        authorId: articleData.authorId,
        published: articleData.published,
        featured: articleData.featured,
        tags: articleData.tags,
        createdAt: result.article.createdAt,
      };

      this.createdArticles.push(article.id);
      return article;
    } catch (error) {
      console.error('Article factory creation failed:', error);
      throw error;
    }
  }

  /**
   * Create multiple articles
   */
  async createMultiple(
    count: number,
    overrides: ArticleInput = {}
  ): Promise<Article[]> {
    const articles: Article[] = [];
    for (let i = 0; i < count; i++) {
      articles.push(await this.createArticle(overrides));
    }
    return articles;
  }

  /**
   * Create a featured article
   */
  async createFeatured(overrides: ArticleInput = {}): Promise<Article> {
    return this.createArticle({
      ...overrides,
      featured: true,
      published: true,
    });
  }

  /**
   * Generate realistic markdown content
   */
  private generateMarkdownContent(): string {
    return `# ${faker.lorem.sentence()}

${faker.lorem.paragraphs(3)}

## ${faker.lorem.sentence({ min: 2, max: 4 })}

${faker.lorem.paragraphs(2)}

\`\`\`typescript
// Example code
const example = "${faker.lorem.word()}";
console.log(example);
\`\`\`

${faker.lorem.paragraph()}
`;
  }

  /**
   * Cleanup all articles created by this factory
   */
  async cleanup(): Promise<void> {
    for (const articleId of this.createdArticles) {
      try {
        await this.request.delete(`${process.env.API_URL}/articles.delete`, {
          data: { articleId },
        });
      } catch (error) {
        console.warn(`Failed to delete article ${articleId}:`, error);
      }
    }
    this.createdArticles = [];
  }
}
