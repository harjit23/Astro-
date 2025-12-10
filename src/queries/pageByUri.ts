// src/queries/pageByUri.ts
export const PAGE_BY_URI = /* GraphQL */ `
  query PageByUri($uri: ID!) {
    nodeByUri(uri: $uri) {
      ... on Page {
        id
        title
        content
      }
    }
  }
`;
