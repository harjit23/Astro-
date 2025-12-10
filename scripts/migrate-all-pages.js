// Migration script to bulk migrate WordPress pages to ACF structure
// This script will migrate all 250 pages at once

import fetch from 'node-fetch';
import * as dotenv from 'dotenv';
import { writeFileSync } from 'fs';

dotenv.config();

const WP_BASE = process.env.WORDPRESS_BASE || 'https://flybitlux.com';
const WP_REST_API = `${WP_BASE}/wp-json/wp/v2`;
const WP_GRAPHQL = `${WP_BASE}/graphql`;

// WordPress credentials (you'll need to provide these)
const WP_USERNAME = process.env.WP_USERNAME;
const WP_APP_PASSWORD = process.env.WP_APP_PASSWORD;

if (!WP_USERNAME || !WP_APP_PASSWORD) {
  console.error('❌ Missing WordPress credentials!');
  console.error('Please set WP_USERNAME and WP_APP_PASSWORD in your .env file');
  process.exit(1);
}

const auth = Buffer.from(`${WP_USERNAME}:${WP_APP_PASSWORD}`).toString('base64');

// Migration statistics
const stats = {
  total: 0,
  success: 0,
  failed: 0,
  skipped: 0,
  errors: []
};

/**
 * Fetch all pages from WordPress REST API
 */
async function fetchAllPages() {
  console.log('📥 Fetching all pages from WordPress...');
  
  let allPages = [];
  let page = 1;
  let hasMore = true;

  while (hasMore) {
    try {
      const response = await fetch(
        `${WP_REST_API}/pages?per_page=100&page=${page}&status=publish`,
        {
          headers: {
            'Authorization': `Basic ${auth}`
          }
        }
      );

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}: ${response.statusText}`);
      }

      const pages = await response.json();
      allPages = allPages.concat(pages);

      // Check if there are more pages
      const totalPages = parseInt(response.headers.get('X-WP-TotalPages') || '1');
      hasMore = page < totalPages;
      page++;

      console.log(`   Fetched page ${page - 1}/${totalPages} (${pages.length} pages)`);
    } catch (error) {
      console.error(`❌ Error fetching pages:`, error.message);
      hasMore = false;
    }
  }

  console.log(`✅ Fetched ${allPages.length} total pages\n`);
  stats.total = allPages.length;
  return allPages;
}

/**
 * Parse HTML content into ACF blocks
 * This is a simplified parser - you may need to customize based on your content
 */
function parseContentToBlocks(content, title) {
  const blocks = [];

  // Remove WordPress blocks and get clean HTML
  const cleanContent = content
    .replace(/<!-- wp:.*?-->/g, '')
    .replace(/<!-- \/wp:.*?-->/g, '')
    .trim();

  // If content is empty, skip
  if (!cleanContent) {
    return blocks;
  }

  // Add a hero block with the page title
  blocks.push({
    acf_fc_layout: 'hero',
    heading: title,
    subheading: '',
    background_image: null,
    cta_text: '',
    cta_link: ''
  });

  // Add the content as a rich text block
  blocks.push({
    acf_fc_layout: 'rich_text',
    content: cleanContent
  });

  return blocks;
}

/**
 * Update a page with ACF field data
 */
async function updatePageWithACF(pageId, blocks) {
  try {
    const response = await fetch(
      `${WP_REST_API}/pages/${pageId}`,
      {
        method: 'POST',
        headers: {
          'Authorization': `Basic ${auth}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          acf: {
            page_blocks: blocks
          }
        })
      }
    );

    if (!response.ok) {
      const error = await response.text();
      throw new Error(`HTTP ${response.status}: ${error}`);
    }

    return await response.json();
  } catch (error) {
    throw new Error(`Failed to update page ${pageId}: ${error.message}`);
  }
}

/**
 * Migrate a single page
 */
async function migratePage(page) {
  try {
    console.log(`   Migrating: ${page.title.rendered} (ID: ${page.id})`);

    // Check if page already has ACF blocks
    if (page.acf && page.acf.page_blocks && page.acf.page_blocks.length > 0) {
      console.log(`   ⏭️  Skipped (already has ACF blocks)`);
      stats.skipped++;
      return;
    }

    // Parse content into blocks
    const blocks = parseContentToBlocks(page.content.rendered, page.title.rendered);

    if (blocks.length === 0) {
      console.log(`   ⏭️  Skipped (no content to migrate)`);
      stats.skipped++;
      return;
    }

    // Update page with ACF data
    await updatePageWithACF(page.id, blocks);

    console.log(`   ✅ Success (${blocks.length} blocks created)`);
    stats.success++;

  } catch (error) {
    console.error(`   ❌ Failed: ${error.message}`);
    stats.failed++;
    stats.errors.push({
      pageId: page.id,
      title: page.title.rendered,
      error: error.message
    });
  }
}

/**
 * Main migration function
 */
async function migrateAllPages() {
  console.log('🚀 Starting bulk migration...\n');
  console.log('⚠️  WARNING: This will migrate ALL pages at once!');
  console.log('⚠️  Make sure you have a backup of your WordPress database!\n');

  // Fetch all pages
  const pages = await fetchAllPages();

  if (pages.length === 0) {
    console.log('❌ No pages found to migrate');
    return;
  }

  console.log(`📝 Migrating ${pages.length} pages...\n`);

  // Migrate each page
  for (let i = 0; i < pages.length; i++) {
    console.log(`[${i + 1}/${pages.length}]`);
    await migratePage(pages[i]);
    
    // Add a small delay to avoid overwhelming the server
    await new Promise(resolve => setTimeout(resolve, 100));
  }

  // Print summary
  console.log('\n' + '='.repeat(60));
  console.log('📊 Migration Summary');
  console.log('='.repeat(60));
  console.log(`Total Pages:    ${stats.total}`);
  console.log(`✅ Successful:  ${stats.success}`);
  console.log(`⏭️  Skipped:     ${stats.skipped}`);
  console.log(`❌ Failed:      ${stats.failed}`);
  console.log('='.repeat(60));

  // Save error log if there were failures
  if (stats.errors.length > 0) {
    const errorLog = {
      timestamp: new Date().toISOString(),
      stats,
      errors: stats.errors
    };

    writeFileSync(
      'migration-errors.json',
      JSON.stringify(errorLog, null, 2)
    );

    console.log('\n❌ Errors logged to: migration-errors.json');
  }

  console.log('\n✨ Migration complete!');
}

// Run migration
migrateAllPages().catch(error => {
  console.error('\n💥 Fatal error:', error);
  process.exit(1);
});
