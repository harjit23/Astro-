
import fetch from 'node-fetch';

const ENDPOINT = 'https://flybitlux.com/graphql/';

async function testQuery(name, fragment) {
  const query = `
    query Test${name} {
      pages(first: 1) {
        nodes {
          pageBuilderBlocks {
            pageBlocks {
              __typename
              ${fragment}
            }
          }
        }
      }
    }
  `;

  try {
    const response = await fetch(ENDPOINT, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ query })
    });

    const data = await response.json();
    
    if (data.errors) {
      const fieldErrors = data.errors.filter(e => e.message.includes('Cannot query field'));
      if (fieldErrors.length > 0) {
        console.log(`❌ ${name}: Failed (${fieldErrors[0].message})`);
      } else {
        console.log(`❌ ${name}: Error (${data.errors[0].message})`);
      }
    } else {
      console.log(`✅ ${name}: Success!`);
    }
  } catch (error) {
    console.error(`❌ ${name}: Network Error`);
  }
}

async function run() {
  console.log('Guessing fields round 3...');

  await testQuery('Comparison_Col1', `
    ... on PageBuilderBlocksPageBlocksComparisonTableLayout {
      rows {
        col1
      }
    }
  `);

  await testQuery('Comparison_Feature', `
    ... on PageBuilderBlocksPageBlocksComparisonTableLayout {
      rows {
        feature
      }
    }
  `);

  await testQuery('Comparison_Item', `
    ... on PageBuilderBlocksPageBlocksComparisonTableLayout {
      rows {
        item
      }
    }
  `);
  
  await testQuery('Comparison_Title_Row', `
    ... on PageBuilderBlocksPageBlocksComparisonTableLayout {
      rows {
        title
      }
    }
  `);
}

run();
