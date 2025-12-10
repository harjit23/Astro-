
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
  console.log('Guessing fields round 4...');

  // Hero Image
  await testQuery('Hero_Image_Node', `
    ... on PageBuilderBlocksPageBlocksHeroLayout {
      backgroundImage {
        node {
          sourceUrl
        }
      }
    }
  `);

  // FAQ Fields
  await testQuery('FAQ_Standard', `
    ... on PageBuilderBlocksPageBlocksFaqLayout {
      question
      answer
    }
  `);

  await testQuery('FAQ_Prefixed', `
    ... on PageBuilderBlocksPageBlocksFaqLayout {
      faqQuestion
      faqAnswer
    }
  `);

  await testQuery('FAQ_Repeater', `
    ... on PageBuilderBlocksPageBlocksFaqLayout {
      faqs {
        question
        answer
      }
    }
  `);
}

run();
