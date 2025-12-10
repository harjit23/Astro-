export async function fetchAllPages() {
  const allPages = [];
  let hasNextPage = true;
  let after = null;

  while (hasNextPage) {
    const query = `
      query GetPages($after: String) {
        pages(first: 100, after: $after) {
          pageInfo {
            hasNextPage
            endCursor
          }
          nodes {
            slug
            uri
          }
        }
      }
    `;

    const response = await fetch("https://flybitlux.com/graphql", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ query, variables: { after } }),
    });

    const { data, errors } = await response.json();

    if (errors) {
      console.error("GraphQL errors:", errors);
      break;
    }

    if (!data?.pages) {
      console.error("No pages returned", data);
      break;
    }

    allPages.push(...data.pages.nodes);
    hasNextPage = data.pages.pageInfo.hasNextPage;
    after = data.pages.pageInfo.endCursor;
  }

  return allPages.filter(page => page.uri && !page.uri.includes(".ico"));
}
