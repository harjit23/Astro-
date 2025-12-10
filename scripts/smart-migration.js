
import fetch from 'node-fetch';
import * as dotenv from 'dotenv';
import { writeFileSync } from 'fs';
import * as cheerio from 'cheerio';

dotenv.config();

// Configuration
const WP_BASE = process.env.WORDPRESS_BASE || 'https://flybitlux.com';
const WP_REST_API = `${WP_BASE}/wp-json/wp/v2`;
const BATCH_SIZE = 5; // Process 5 pages at a time
const DELAY_MS = 1000; // Delay betwee  n batches

// Credentials
const WP_USERNAME = process.env.WP_USERNAME;
const WP_APP_PASSWORD = process.env.WP_APP_PASSWORD;

if (!WP_USERNAME || !WP_APP_PASSWORD) {
  console.error('❌ Missing WordPress credentials! Set WP_USERNAME and WP_APP_PASSWORD in .env');
  process.exit(1);
}

const auth = Buffer.from(`${WP_USERNAME}:${WP_APP_PASSWORD}`).toString('base64');

// Statistics
const stats = {
  total: 0,
  success: 0,  
  failed: 0,
  skipped: 0,
  errors: []
};

/**
 * Fetch all pages from WordPress                
 */
async function fetchAllPages() {
  console.log('📥 Fetching all pages from WordPress...');
  let allPages = [];
  let page = 1;
  let hasMore = true;

  while (hasMore) {
    try {
      const response = await fetch(`${WP_REST_API}/pages?per_page=100&page=${page}&status=publish`, {
        headers: { 'Authorization': `Basic ${auth}` }
      });

      if (!response.ok) throw new Error(`HTTP ${response.status}: ${response.statusText}`);
      
      const pages = await response.json();
      allPages = allPages.concat(pages);
      
      const totalPages = parseInt(response.headers.get('X-WP-TotalPages') || '1');
      console.log(`   Fetched page ${page}/${totalPages} (${pages.length} pages)`);
      
      hasMore = page < totalPages;
      page++;
    } catch (error) {
      console.error(`❌ Error fetching pages:`, error.message);
      hasMore = false;
    }
  }
  return allPages;
}

/**
 * Intelligent Content Parser
 * Converts raw HTML into structured ACF Flexible Content blocks
 */
function parseContentToBlocks(htmlContent, pageTitle, featuredMediaId) {
  const $ = cheerio.load(htmlContent);
  const blocks = [];

  // --- 1. Hero Block Strategy ---
  // We always want a hero. We use the page title.
  // If there is a featured image (passed as ID), we would ideally use that.
  // For now, we'll check if the first element is an image and use it if no featured image exists.
  
  let heroImage = null;
  const firstImg = $('img').first();
  if (firstImg.length) {
    heroImage = firstImg.attr('src');
    // Optional: Remove the first image from content if we used it in the hero
    // firstImg.remove(); 
  }

  blocks.push({
    acf_fc_layout: 'hero',
    heading: pageTitle,
    subheading: '', // Could try to find the first <p> if it's short?
    cta_text: 'Contact Us', // Default CTA
    cta_link: '/contact',
    // Note: Passing an image ID or URL depends on your ACF setup. 
    // Usually ACF expects an Image ID. If we don't have it, we might need to upload it or skip.
    // For this script, we'll leave it empty or use a placeholder logic.
  });

  // --- 2. FAQ Extraction Strategy ---
  // Look for patterns like "Frequently Asked Questions" followed by H3s/H4s
  const faqSection = $('.faq, #faq, .frequently-asked-questions');
  if (faqSection.length) {
    const items = [];
    faqSection.find('.question').each((i, el) => {
       items.push({
         question: $(el).find('.title').text(),
         answer: $(el).find('.answer').html()
       });
    });
    
    if (items.length) {
      blocks.push({
        acf_fc_layout: 'faq',
        items: items
      });
      faqSection.remove(); // Remove from main content so it doesn't duplicate
    }
  }

  // --- 3. Comparison Table Strategy ---
  const tables = $('table');
  if (tables.length) {
    tables.each((i, el) => {
      // Logic to extract table data could go here
      // For now, we might just wrap the table in a rich_text block or a specific table block
      // blocks.push({ acf_fc_layout: 'comparison_table', ... })
    });
  }

  // --- 4. Remaining Content -> Rich Text ---
  // Whatever is left becomes the main content
  // We clean up empty tags first
  $('p:empty').remove();
  
  const remainingContent = $.html();
  if (remainingContent.trim()) {
    blocks.push({
      acf_fc_layout: 'rich_text',
      content: remainingContent
    });
  }

  return blocks;
}

/**
 * Update Page in WordPress
 */
async function updatePage(pageId, blocks) {
  const response = await fetch(`${WP_REST_API}/pages/${pageId}`, {
    method: 'POST',
    headers: {
      'Authorization': `Basic ${auth}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({
      acf: {
        page_blocks: blocks // Ensure this matches your ACF Field Group Name exactly!
      }
    })
  });

  if (!response.ok) {
    const txt = await response.text();
    throw new Error(`Failed to update: ${txt}`);
  }
  return response.json();
}

/**
 * Main Runner
 */
async function run() {
  console.log('🚀 Starting Smart Migration...');
  
  const pages = await fetchAllPages();
  console.log(`Found ${pages.length} pages.`);

  for (const page of pages) {
    // Skip if already migrated (optional check)
    if (page.acf && page.acf.page_blocks && page.acf.page_blocks.length > 0) {
      console.log(`⏭️  Skipping ${page.title.rendered} (already has blocks)`);
      stats.skipped++;
      continue;
    }

    console.log(`Processing: ${page.title.rendered}...`);
    
    try {
      const blocks = parseContentToBlocks(page.content.rendered, page.title.rendered, page.featured_media);
      await updatePage(page.id, blocks);
      console.log(`✅ Migrated ${page.title.rendered}`);
      stats.success++;
    } catch (e) {
      console.error(`❌ Failed ${page.title.rendered}: ${e.message}`);
      stats.failed++;
      stats.errors.push({ id: page.id, title: page.title.rendered, error: e.message });
    }

    // Rate limiting
    await new Promise(r => setTimeout(r, 200));
  }

  console.log('\nMigration Complete!');
  console.log(stats);
  
  if (stats.errors.length) {
    writeFileSync('migration_errors.json', JSON.stringify(stats.errors, null, 2));
    console.log('Errors saved to migration_errors.json');
  }
}

run();
