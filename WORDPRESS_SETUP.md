# WordPress Backend Setup Guide

This guide will walk you through setting up your WordPress installation as a headless CMS for the Astro frontend.

## Prerequisites

- WordPress admin access ✓
- ACF Pro license ✓
- FTP/SSH access (for troubleshooting if needed)

---

## Step 1: Install Required Plugins

### 1.1 WPGraphQL (Free)

1. Log into WordPress admin dashboard
2. Go to **Plugins → Add New**
3. Search for "WPGraphQL"
4. Click **Install Now** on "WPGraphQL" by WPGraphQL
5. Click **Activate**

### 1.2 ACF Pro (Paid - You have license)

1. Download ACF Pro from your account at advancedcustomfields.com
2. Go to **Plugins → Add New → Upload Plugin**
3. Upload the ACF Pro zip file
4. Click **Install Now** then **Activate**
5. Enter your license key when prompted

### 1.3 WPGraphQL for Advanced Custom Fields (Free)

1. Go to **Plugins → Add New**
2. Search for "WPGraphQL for Advanced Custom Fields"
3. Click **Install Now**
4. Click **Activate**

### 1.4 Optional: WPGraphQL CORS (For Development)

If you encounter CORS issues during development:

1. Go to **Plugins → Add New**
2. Search for "WPGraphQL CORS"
3. Install and activate

---

## Step 2: Verify GraphQL Endpoint

1. In WordPress admin, go to **GraphQL → Settings**
2. Verify the GraphQL endpoint is enabled
3. Note the endpoint URL (usually `https://flybitlux.com/graphql`)
4. Test the endpoint by visiting `https://flybitlux.com/graphql` in your browser
5. You should see the GraphiQL IDE interface

---

## Step 3: Create ACF Field Groups

### 3.1 Create Page Builder Field Group

1. Go to **Custom Fields → Add New**
2. Name it "Page Builder Blocks"
3. Click **Add Field**
4. Configure as follows:

**Field Settings:**
- **Field Label:** Page Blocks
- **Field Name:** `page_blocks`
- **Field Type:** Flexible Content

### 3.2 Add Flexible Content Layouts

Click "Add Layout" for each block type:

#### Layout 1: Hero Block

**Layout Name:** `hero`
**Layout Label:** Hero

Add these sub-fields:
1. **Heading** (Text)
   - Field Name: `heading`
2. **Subheading** (Textarea)
   - Field Name: `subheading`
3. **Background Image** (Image)
   - Field Name: `background_image`
   - Return Format: Image Array
4. **CTA Text** (Text)
   - Field Name: `cta_text`
5. **CTA Link** (URL)
   - Field Name: `cta_link`

#### Layout 2: Rich Text Block

**Layout Name:** `rich_text`
**Layout Label:** Rich Text

Add sub-field:
1. **Content** (WYSIWYG Editor)
   - Field Name: `content`

#### Layout 3: FAQ Block

**Layout Name:** `faq`
**Layout Label:** FAQ

Add sub-fields:
1. **Question** (Text)
   - Field Name: `question`
2. **Answer** (WYSIWYG Editor)
   - Field Name: `answer`

#### Layout 4: CTA Block

**Layout Name:** `cta`
**Layout Label:** Call to Action

Add sub-fields:
1. **Text** (Text)
   - Field Name: `text`
2. **Link** (URL)
   - Field Name: `link`
3. **Style** (Select)
   - Field Name: `style`
   - Choices:
     - `primary` : Primary
     - `secondary` : Secondary
     - `outline` : Outline

#### Layout 5: Testimonial Block

**Layout Name:** `testimonial`
**Layout Label:** Testimonial

Add sub-fields:
1. **Name** (Text)
   - Field Name: `name`
2. **Message** (Textarea)
   - Field Name: `message`
3. **Company** (Text)
   - Field Name: `company`
   - Optional: Yes
4. **Rating** (Number)
   - Field Name: `rating`
   - Min: 1, Max: 5
   - Optional: Yes
5. **Avatar** (Image)
   - Field Name: `avatar`
   - Return Format: Image Array

#### Layout 6: Comparison Table Block

**Layout Name:** `comparison_table`
**Layout Label:** Comparison Table

Add sub-fields:
1. **Heading** (Text)
   - Field Name: `heading`
   - Optional: Yes
2. **Rows** (Repeater)
   - Field Name: `rows`
   - Sub-fields:
     - **Column 1** (Text) - `column1`
     - **Column 2** (Text) - `column2`
     - **Column 3** (Text) - `column3` (Optional)

### 3.3 Configure Field Group Location

Scroll down to **Location** section:
- Set rule: **Post Type** is equal to **Page**
- Click **Add rule group** if you want to add it to Posts as well

### 3.4 Configure Field Group Settings

Scroll to **Settings** section:
- **Show in GraphQL:** Yes ✓ (IMPORTANT!)
- **GraphQL Field Name:** `pageBuilderBlocks`
- **Position:** Normal (after content)
- **Style:** Default
- **Label Placement:** Top aligned

Click **Publish** to save the field group.

---

## Step 4: Create SEO Field Group (Optional but Recommended)

1. Go to **Custom Fields → Add New**
2. Name it "SEO Meta Data"
3. Add these fields:

**Fields:**
1. **Meta Title** (Text)
   - Field Name: `meta_title`
2. **Meta Description** (Textarea)
   - Field Name: `meta_description`
   - Character Limit: 160
3. **OG Image** (Image)
   - Field Name: `og_image`
4. **No Index** (True/False)
   - Field Name: `no_index`

**Location:** Post Type is equal to Page (and Post if needed)

**Settings:**
- **Show in GraphQL:** Yes
- **GraphQL Field Name:** `seoMeta`

---

## Step 5: Configure WPGraphQL Settings

1. Go to **GraphQL → Settings**
2. **Enable GraphQL Endpoint:** Yes
3. **GraphQL Endpoint:** `/graphql` (default)
4. **Enable GraphiQL IDE:** Yes (for development)
5. **Public Introspection:** Enable (for development, disable in production)
6. Save changes

---

## Step 6: Test GraphQL Queries

1. Go to **GraphQL → GraphiQL IDE**
2. Test this query:

```graphql
query TestQuery {
  pages(first: 5) {
    nodes {
      id
      title
      uri
      pageBuilderBlocks {
        pageBlocks {
          __typename
        }
      }
    }
  }
}
```

3. You should see a list of pages with their block types
4. If you see errors, check:
   - ACF fields are set to "Show in GraphQL"
   - WPGraphQL for ACF plugin is activated
   - Field names match exactly

---

## Step 7: Create Test Page

Let's create a test page to verify everything works:

1. Go to **Pages → Add New**
2. Title: "Test Page"
3. Scroll down to **Page Builder Blocks**
4. Click **Add Row** → Select **Hero**
5. Fill in:
   - Heading: "Welcome to FlyBitLux"
   - Subheading: "Book private jets with cryptocurrency"
   - Upload a background image
   - CTA Text: "Get Started"
   - CTA Link: "/contact"
6. Click **Add Row** → Select **Rich Text**
7. Add some content
8. Click **Publish**

---

## Step 8: Verify in GraphiQL

Test the page you just created:

```graphql
query GetTestPage {
  nodeByUri(uri: "/test-page/") {
    ... on Page {
      id
      title
      pageBuilderBlocks {
        pageBlocks {
          __typename
          ... on Page_Pagebuilderblocks_PageBlocks_Hero {
            heading
            subheading
            backgroundImage {
              sourceUrl
            }
            ctaText
            ctaLink
          }
          ... on Page_Pagebuilderblocks_PageBlocks_RichText {
            content
          }
        }
      }
    }
  }
}
```

You should see all the data you entered!

---

## Step 9: Update .env File

In your Astro project, create/update `.env`:

```env
WORDPRESS_BASE=https://flybitlux.com
WP_GRAPHQL_ENDPOINT=https://flybitlux.com/graphql
```

---

## Step 10: Test Astro Connection

Run these commands in your Astro project:

```bash
npm install
npm run dev
```

Visit `http://localhost:4321/test-page` to see your test page rendered!

---

## Troubleshooting

### GraphQL Endpoint Returns 404
- Check that WPGraphQL plugin is activated
- Try visiting `/graphql` and `/?graphql` endpoints
- Check permalink settings (Settings → Permalinks, click Save)

### ACF Fields Not Showing in GraphQL
- Verify "Show in GraphQL" is enabled for field group
- Check that WPGraphQL for ACF plugin is activated
- Try deactivating and reactivating WPGraphQL for ACF

### CORS Errors During Development
- Install WPGraphQL CORS plugin
- Or add this to your WordPress theme's `functions.php`:

```php
add_action('graphql_init', function() {
    header('Access-Control-Allow-Origin: *');
    header('Access-Control-Allow-Methods: POST, GET, OPTIONS');
    header('Access-Control-Allow-Headers: Content-Type');
});
```

### Field Names Don't Match
- ACF field names should be snake_case (e.g., `background_image`)
- GraphQL converts them to camelCase (e.g., `backgroundImage`)
- Check the exact field names in GraphiQL IDE

---

## Next Steps

Once WordPress is configured:

1. ✓ WordPress backend is ready
2. → Start migrating existing pages
3. → Enhance Astro components
4. → Add more block types as needed
5. → Set up deployment

---

## Important Notes

- **Backup First:** Always backup your WordPress database before making changes
- **Field Names:** Keep ACF field names consistent (snake_case)
- **GraphQL Names:** Use descriptive GraphQL field names
- **Testing:** Test each block type in GraphiQL before using in Astro
- **Performance:** Limit the number of flexible content blocks per page for better performance

---

## Support Resources

- **WPGraphQL Docs:** https://www.wpgraphql.com/docs/introduction
- **ACF Docs:** https://www.advancedcustomfields.com/resources/
- **WPGraphQL for ACF:** https://github.com/wp-graphql/wp-graphql-acf

---

**Ready to proceed?** Once you've completed these steps, we can start migrating your 250 pages!
