// src/lib/wp.ts - WordPress GraphQL Client
import type { PageByUriResponse, PagesResponse, PostsResponse, PostBySlugResponse } from '../types/wordpress';

// Get WordPress GraphQL endpoint from environment
const WORDPRESS_BASE = import.meta.env.WORDPRESS_BASE || import.meta.env.WP_GRAPHQL_ENDPOINT || "https://flybitlux.com";
const WP_GRAPHQL_ENDPOINT = WORDPRESS_BASE.replace(/\/$/, "") + "/graphql/";

if (!WORDPRESS_BASE) {
  console.warn("WORDPRESS_BASE not set in .env - using default: https://flybitlux.com");
}

interface GraphQLResponse<T> {
  data?: T;
  errors?: Array<{
    message: string;
    locations?: Array<{ line: number; column: number }>;
    path?: string[];
  }>;
}

interface FetchOptions {
  retries?: number;
  retryDelay?: number;
  cache?: RequestCache;
}

/**
 * Execute a GraphQL query against WordPress
 * @param query - GraphQL query string
 * @param variables - Query variables
 * @param options - Fetch options including retry logic
 */
export async function gqlQuery<T = any>(
  query: string,
  variables: Record<string, any> = {},
  options: FetchOptions = {}
): Promise<T> {
  const { retries = 3, retryDelay = 1000, cache = 'default' } = options;

  if (!query || typeof query !== "string") {
    throw new Error("GraphQL query is required and must be a string");
  }

  let lastError: Error | null = null;

  for (let attempt = 0; attempt <= retries; attempt++) {
    try {
      const response = await fetch(WP_GRAPHQL_ENDPOINT, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Accept": "application/json",
        },
        body: JSON.stringify({ query, variables }),
        cache,
      });

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}: ${response.statusText}`);
      }

      const json: GraphQLResponse<T> = await response.json();

      // Check for GraphQL errors
      if (json.errors && json.errors.length > 0) {
        const errorMessages = json.errors.map(e => e.message).join(", ");
        throw new Error(`GraphQL Error: ${errorMessages}`);
      }

      if (!json.data) {
        throw new Error("No data returned from GraphQL query");
      }

      return json.data;

    } catch (error) {
      lastError = error instanceof Error ? error : new Error(String(error));

      // Don't retry on the last attempt
      if (attempt < retries) {
        console.warn(`[WPGraphQL] Attempt ${attempt + 1} failed, retrying in ${retryDelay}ms...`, lastError.message);
        await new Promise(resolve => setTimeout(resolve, retryDelay));
      }
    }
  }

  console.error("[WPGraphQL] All retry attempts failed");
  throw lastError || new Error("GraphQL request failed");
}

/**
 * Legacy function name for backward compatibility
 * @deprecated Use gqlQuery instead
 */
export const gqlGet = gqlQuery;

/**
 * Fetch a single page by URI
 */
export async function getPageByUri(uri: string): Promise<PageByUriResponse> {
  const query = `
    query PageByUri($uri: String!) {
      nodeByUri(uri: $uri) {
        ... on Page {
          id
          databaseId
          title
          content
          slug
          uri
          date
          modified
          # seo {
          #   title
          #   metaDesc
          #   opengraphTitle
          #   opengraphDescription
          #   opengraphImage {
          #     sourceUrl
          #     altText
          #   }
          # }
          featuredImage {
            node {
              sourceUrl
              altText
              mediaDetails {
                width
                height
              }
            }
          }
            pageBuilderBlocks {
            pageBlocks {
              __typename
              ... on PageBuilderBlocksPageBlocksHeroLayout {
                heading
                subheading
                backgroundImage {
                  node {
                    sourceUrl
                    altText
                  }
                }
                ctaText
                ctaLink
              }
              ... on PageBuilderBlocksPageBlocksRichTextLayout {
                content
              }
              ... on PageBuilderBlocksPageBlocksFaqLayout {
                items {
                  question
                  answer
                }
              }
              ... on PageBuilderBlocksPageBlocksCtaLayout {
                ctaText
                ctaLink
                style
              }
              ... on PageBuilderBlocksPageBlocksTestimonialLayout {
                quote
                authorName
                authorTitle
                rating
                authorImage {
                  node {
                    sourceUrl
                    altText
                  }
                }
              }
              ... on PageBuilderBlocksPageBlocksComparisonTableLayout {
                title
              }
              # ... on PageBuilderBlocksPageBlocksFeatureGridLayout {
              #   heading
              #   description
              #   columns
              #   features {
              #     icon
              #     title
              #     description
              #   }
              # }
              # ... on PageBuilderBlocksPageBlocksContentImageLayout {
              #   heading
              #   content
              #   imagePosition
              #   ctaText
              #   ctaLink
              #   image {
              #     node {
              #       sourceUrl
              #       altText
              #     }
              #   }
              # }
            }
          }
        }
      }
    }
  `;

  return gqlQuery<PageByUriResponse>(query, { uri });
}

/**
 * Fetch all pages with pagination
 */
export async function getAllPages(after?: string): Promise<PagesResponse> {
  const query = `
    query AllPages($after: String) {
      pages(first: 100, after: $after, where: { status: PUBLISH }) {
        pageInfo {
          hasNextPage
          endCursor
          hasPreviousPage
          startCursor
        }
        nodes {
          id
          databaseId
          title
          slug
          uri
          date
          modified
        }
      }
    }
  `;

  return gqlQuery<PagesResponse>(query, { after });
}
