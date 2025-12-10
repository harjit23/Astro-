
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
  console.log('Guessing fields round 2...');

  // CTA Style
  await testQuery('CTA_Style', `
    ... on PageBuilderBlocksPageBlocksCtaLayout {
      style
    }
  `);

  // Testimonial Image
  await testQuery('Testimonial_Image_Node', `
    ... on PageBuilderBlocksPageBlocksTestimonialLayout {
      authorImage {
        node {
          sourceUrl
        }
      }
    }
  `);

  await testQuery('Testimonial_Image_Flat', `
    ... on PageBuilderBlocksPageBlocksTestimonialLayout {
      authorImage {
        sourceUrl
      }
    }
  `);

  // Comparison Table
  await testQuery('Comparison_Title', `
    ... on PageBuilderBlocksPageBlocksComparisonTableLayout {
      title
    }
  `);

  await testQuery('Comparison_TableHeading', `
    ... on PageBuilderBlocksPageBlocksComparisonTableLayout {
      tableHeading
    }
  `);

  await testQuery('Comparison_Rows', `
    ... on PageBuilderBlocksPageBlocksComparisonTableLayout {
      rows {
        column1
      }
    }
  `);
  
  await testQuery('Comparison_TableRows', `
    ... on PageBuilderBlocksPageBlocksComparisonTableLayout {
      tableRows {
        column1
      }
    }
  `);
}

run();
