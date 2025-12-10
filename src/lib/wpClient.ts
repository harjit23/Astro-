export async function fetchWP(query: string, variables: any = {}) {
  const endpoint = "https://flybitlux.com/graphql";

  const response = await fetch(endpoint, {
    method: "POST",
    headers: {
      "Content-Type": "application/json"
    },
    body: JSON.stringify({ query, variables })
  });

  const json = await response.json();
  return json.data;
}
