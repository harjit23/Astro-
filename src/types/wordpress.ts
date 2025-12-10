// TypeScript types for WordPress GraphQL responses

export interface WPImage {
  sourceUrl: string;
  altText?: string;
  mediaDetails?: {
    width: number;
    height: number;
  };
  title?: string;
}

export interface SEOData {
  title?: string;
  metaDesc?: string;
  opengraphImage?: WPImage;
  canonical?: string;
  metaRobotsNoindex?: string;
  metaRobotsNofollow?: string;
  opengraphTitle?: string;
  opengraphDescription?: string;
  twitterTitle?: string;
  twitterDescription?: string;
  twitterImage?: WPImage;
}

// ACF Flexible Content Block Types
export interface HeroBlock {
  __typename: 'PageBuilderBlocksPageBlocksHeroLayout';
  heading?: string;
  subheading?: string;
  backgroundImage?: {
    node?: WPImage;
  };
  ctaText?: string;
  ctaLink?: string;
}

export interface RichTextBlock {
  __typename: 'PageBuilderBlocksPageBlocksRichTextLayout';
  content?: string;
}

export interface FAQBlock {
  __typename: 'PageBuilderBlocksPageBlocksFaqLayout';
  items?: Array<{
    question?: string;
    answer?: string;
  }>;
}

export interface CTABlock {
  __typename: 'PageBuilderBlocksPageBlocksCtaLayout';
  ctaText?: string;
  ctaLink?: string;
  style?: 'primary' | 'secondary' | 'outline';
}

export interface TestimonialBlock {
  __typename: 'PageBuilderBlocksPageBlocksTestimonialLayout';
  authorName?: string;
  quote?: string;
  authorImage?: {
    node?: WPImage;
  };
  authorTitle?: string;
  rating?: number;
}

export interface ComparisonTableRow {
  column1?: string;
  column2?: string;
  column3?: string;
}

export interface ComparisonTableBlock {
  __typename: 'PageBuilderBlocksPageBlocksComparisonTableLayout';
  rows?: ComparisonTableRow[];
  title?: string;
}

export interface ImageGalleryBlock {
  __typename: 'PageBuilderBlocksPageBlocksImageGalleryLayout';
  images?: WPImage[];
  columns?: number;
}

export interface VideoEmbedBlock {
  __typename: 'PageBuilderBlocksPageBlocksVideoEmbedLayout';
  videoUrl?: string;
  thumbnail?: WPImage;
  caption?: string;
}

export interface FeatureGridBlock {
  __typename: 'PageBuilderBlocksPageBlocksFeatureGridLayout';
  heading?: string;
  description?: string;
  columns?: number;
  features?: Array<{
    icon?: string; // or WPImage if using images
    title?: string;
    description?: string;
  }>;
}

export interface ContentImageBlock {
  __typename: 'PageBuilderBlocksPageBlocksContentImageLayout';
  heading?: string;
  content?: string;
  image?: {
    node?: WPImage;
  };
  imagePosition?: 'left' | 'right';
  ctaText?: string;
  ctaLink?: string;
}

export type PageBlock =
  | HeroBlock
  | RichTextBlock
  | FAQBlock
  | CTABlock
  | TestimonialBlock
  | ComparisonTableBlock
  | ImageGalleryBlock
  | VideoEmbedBlock
  | FeatureGridBlock
  | ContentImageBlock;

export interface PageBuilderBlocks {
  pageBlocks?: PageBlock[];
}

export interface WPPage {
  id: string;
  databaseId: number;
  title?: string;
  content?: string;
  slug: string;
  uri: string;
  date?: string;
  modified?: string;
  featuredImage?: {
    node?: WPImage;
  };
  seo?: SEOData;
  pageBuilderBlocks?: PageBuilderBlocks;
  author?: {
    node?: {
      name?: string;
      avatar?: {
        url?: string;
      };
    };
  };
}

export interface WPPost {
  id: string;
  databaseId: number;
  title?: string;
  content?: string;
  excerpt?: string;
  slug: string;
  uri: string;
  date?: string;
  modified?: string;
  featuredImage?: {
    node?: WPImage;
  };
  seo?: SEOData;
  author?: {
    node?: {
      name?: string;
      avatar?: {
        url?: string;
      };
    };
  };
  categories?: {
    nodes?: Array<{
      name?: string;
      slug?: string;
      uri?: string;
    }>;
  };
  tags?: {
    nodes?: Array<{
      name?: string;
      slug?: string;
    }>;
  };
}

export interface PageInfo {
  hasNextPage: boolean;
  endCursor?: string;
  hasPreviousPage: boolean;
  startCursor?: string;
}

export interface PagesResponse {
  pages: {
    nodes: WPPage[];
    pageInfo: PageInfo;
  };
}

export interface PostsResponse {
  posts: {
    nodes: WPPost[];
    pageInfo: PageInfo;
  };
}

export interface PageByUriResponse {
  nodeByUri?: WPPage;
}

export interface PostBySlugResponse {
  postBy?: WPPost;
}

export interface SiteSettings {
  generalSettings?: {
    title?: string;
    description?: string;
    url?: string;
    language?: string;
  };
}
