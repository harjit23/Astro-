export const ALL_PAGES = /* GraphQL */ `
  query AllPages($after: String) {
    pages(first: 100, after: $after, where: { status: PUBLISH }) {
      pageInfo { hasNextPage endCursor }
      nodes { id uri }
    }
  }
`;