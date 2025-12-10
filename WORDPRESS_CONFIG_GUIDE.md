# WordPress Configuration - Visual Guide

## Overview

This guide will help you configure WordPress as a headless CMS for your Astro frontend.

**Time Required:** 30-45 minutes  
**Difficulty:** Beginner-friendly

---

## Step 1: Install Plugins ✅

### 1.1 Install WPGraphQL

1. Log into WordPress admin: `https://flybitlux.com/wp-admin`
2. Navigate to **Plugins → Add New**
3. Search for: `WPGraphQL`
4. Find the plugin by "WPGraphQL" (should be the first result)
5. Click **Install Now**
6. Click **Activate**

✅ **Success indicator:** You'll see "Plugin activated" message

---

### 1.2 Install ACF Pro

1. Go to **Plugins → Add New**
2. Click **Upload Plugin** button at the top
3. Click **Choose File**
4. Select your ACF Pro zip file (download from advancedcustomfields.com if needed)
5. Click **Install Now**
6. Click **Activate Plugin**
7. Enter your ACF Pro license key when prompted

✅ **Success indicator:** You'll see "Custom Fields" in the left sidebar

---

### 1.3 Install WPGraphQL for ACF

1. Go to **Plugins → Add New**
2. Search for: `WPGraphQL for Advanced Custom Fields`
3. Click **Install Now**
4. Click **Activate**

✅ **Success indicator:** No errors, plugin shows as active

---

## Step 2: Verify GraphQL Endpoint ✅

1. Open a new browser tab
2. Visit: `https://flybitlux.com/graphql`
3. You should see the **GraphiQL IDE** interface

**What you should see:**
- A code editor on the left
- A "Play" button in the middle
- Documentation explorer on the right

**Test Query:**
Copy and paste this into the left panel:

\`\`\`graphql
query TestQuery {
  generalSettings {
    title
    url
  }
}
\`\`\`

Click the **Play** button (▶️)

**Expected Result:**
\`\`\`json
{
  "data": {
    "generalSettings": {
      "title": "FlyBitLux",
      "url": "https://flybitlux.com"
    }
  }
}
\`\`\`

✅ **Success indicator:** You see data returned, no errors

---

## Step 3: Create ACF Field Group 🎨

This is the most important step! Follow carefully.

### 3.1 Create New Field Group

1. In WordPress admin, go to **Custom Fields → Add New**
2. **Title:** Enter `Page Builder Blocks`

---

### 3.2 Add Flexible Content Field

1. Click **+ Add Field** button
2. Configure the field:

**Field Settings:**
- **Field Label:** `Page Blocks`
- **Field Name:** `page_blocks` (lowercase, underscore)
- **Field Type:** Select **Flexible Content** from dropdown

---

### 3.3 Add Layouts (Block Types)

Now we'll add 6 different layout types. Click **+ Add Layout** for each:

#### Layout 1: Hero Block

**Layout Settings:**
- **Layout Name:** `hero`
- **Layout Label:** `Hero`

**Click "+ Add Field" to add sub-fields:**

1. **Heading**
   - Field Label: `Heading`
   - Field Name: `heading`
   - Field Type: `Text`

2. **Subheading**
   - Field Label: `Subheading`
   - Field Name: `subheading`
   - Field Type: `Textarea`

3. **Background Image**
   - Field Label: `Background Image`
   - Field Name: `background_image`
   - Field Type: `Image`
   - Return Format: `Image Array`

4. **CTA Text**
   - Field Label: `CTA Text`
   - Field Name: `cta_text`
   - Field Type: `Text`

5. **CTA Link**
   - Field Label: `CTA Link`
   - Field Name: `cta_link`
   - Field Type: `URL`

---

#### Layout 2: Rich Text Block

**Layout Settings:**
- **Layout Name:** `rich_text`
- **Layout Label:** `Rich Text`

**Sub-field:**

1. **Content**
   - Field Label: `Content`
   - Field Name: `content`
   - Field Type: `WYSIWYG Editor`

---

#### Layout 3: FAQ Block

**Layout Settings:**
- **Layout Name:** `faq`
- **Layout Label:** `FAQ`

**Sub-fields:**

1. **Question**
   - Field Label: `Question`
   - Field Name: `question`
   - Field Type: `Text`

2. **Answer**
   - Field Label: `Answer`
   - Field Name: `answer`
   - Field Type: `WYSIWYG Editor`

---

#### Layout 4: CTA Block

**Layout Settings:**
- **Layout Name:** `cta`
- **Layout Label:** `Call to Action`

**Sub-fields:**

1. **Text**
   - Field Label: `Text`
   - Field Name: `text`
   - Field Type: `Text`

2. **Link**
   - Field Label: `Link`
   - Field Name: `link`
   - Field Type: `URL`

3. **Style**
   - Field Label: `Style`
   - Field Name: `style`
   - Field Type: `Select`
   - Choices (one per line):
     ```
     primary : Primary
     secondary : Secondary
     outline : Outline
     ```

---

#### Layout 5: Testimonial Block

**Layout Settings:**
- **Layout Name:** `testimonial`
- **Layout Label:** `Testimonial`

**Sub-fields:**

1. **Name**
   - Field Label: `Name`
   - Field Name: `name`
   - Field Type: `Text`

2. **Message**
   - Field Label: `Message`
   - Field Name: `message`
   - Field Type: `Textarea`

3. **Company**
   - Field Label: `Company`
   - Field Name: `company`
   - Field Type: `Text`
   - Required: `No`

4. **Rating**
   - Field Label: `Rating`
   - Field Name: `rating`
   - Field Type: `Number`
   - Min: `1`
   - Max: `5`
   - Required: `No`

5. **Avatar**
   - Field Label: `Avatar`
   - Field Name: `avatar`
   - Field Type: `Image`
   - Return Format: `Image Array`

---

#### Layout 6: Comparison Table Block

**Layout Settings:**
- **Layout Name:** `comparison_table`
- **Layout Label:** `Comparison Table`

**Sub-fields:**

1. **Heading**
   - Field Label: `Heading`
   - Field Name: `heading`
   - Field Type: `Text`
   - Required: `No`

2. **Rows**
   - Field Label: `Rows`
   - Field Name: `rows`
   - Field Type: `Repeater`
   
   **Repeater Sub-fields:**
   - **Column 1**
     - Field Name: `column1`
     - Field Type: `Text`
   
   - **Column 2**
     - Field Name: `column2`
     - Field Type: `Text`
   
   - **Column 3**
     - Field Name: `column3`
     - Field Type: `Text`
     - Required: `No`

---

### 3.4 Configure Location Rules

Scroll down to the **Location** section:

1. Click **Add rule group** if needed
2. Set the rule:
   - **Show this field group if**
   - **Post Type** | **is equal to** | **Page**

---

### 3.5 Configure Settings (CRITICAL!)

Scroll down to the **Settings** section:

**IMPORTANT:** These settings are critical for GraphQL to work!

- **Show in GraphQL:** `Yes` ✅ (MUST be enabled!)
- **GraphQL Field Name:** `pageBuilderBlocks`
- **Position:** `Normal (after content)`
- **Style:** `Default (WP metabox)`
- **Label Placement:** `Top aligned`

---

### 3.6 Publish Field Group

1. Click the blue **Publish** button in the top right
2. You should see "Field group published" message

✅ **Success indicator:** Field group appears in the list at Custom Fields

---

## Step 4: Test with a Page ✅

Let's create a test page to verify everything works:

### 4.1 Create Test Page

1. Go to **Pages → Add New**
2. **Title:** `Test Page`
3. Scroll down - you should see **Page Builder Blocks** section
4. Click **+ Add Row**
5. Select **Hero** layout
6. Fill in:
   - **Heading:** `Welcome to FlyBitLux`
   - **Subheading:** `Book private jets with cryptocurrency`
   - **Background Image:** Upload any image
   - **CTA Text:** `Get Started`
   - **CTA Link:** `/contact`
7. Click **+ Add Row** again
8. Select **Rich Text** layout
9. Add some content in the editor
10. Click **Publish**

---

### 4.2 Test in GraphiQL

1. Go back to `https://flybitlux.com/graphql`
2. Paste this query:

\`\`\`graphql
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
\`\`\`

3. Click **Play** button

**Expected Result:**
You should see all the data you entered!

\`\`\`json
{
  "data": {
    "nodeByUri": {
      "id": "...",
      "title": "Test Page",
      "pageBuilderBlocks": {
        "pageBlocks": [
          {
            "__typename": "Page_Pagebuilderblocks_PageBlocks_Hero",
            "heading": "Welcome to FlyBitLux",
            "subheading": "Book private jets with cryptocurrency",
            "backgroundImage": {
              "sourceUrl": "https://..."
            },
            "ctaText": "Get Started",
            "ctaLink": "/contact"
          },
          {
            "__typename": "Page_Pagebuilderblocks_PageBlocks_RichText",
            "content": "<p>Your content here...</p>"
          }
        ]
      }
    }
  }
}
\`\`\`

✅ **Success indicator:** You see your data with no errors!

---

## Step 5: Set Up WordPress Credentials 🔐

### 5.1 Create Application Password

1. In WordPress admin, go to **Users → Profile**
2. Scroll down to **Application Passwords** section
3. **New Application Password Name:** `Astro Migration`
4. Click **Add New Application Password**
5. **IMPORTANT:** Copy the generated password immediately (you can't see it again!)

Example password: `xxxx xxxx xxxx xxxx xxxx xxxx`

---

### 5.2 Update .env File

1. Open your Astro project
2. Create/edit `.env` file in the root directory
3. Add these lines:

\`\`\`env
WORDPRESS_BASE=https://flybitlux.com
WP_GRAPHQL_ENDPOINT=https://flybitlux.com/graphql
WP_USERNAME=your_admin_username
WP_APP_PASSWORD=xxxx xxxx xxxx xxxx xxxx xxxx
\`\`\`

Replace:
- `your_admin_username` with your WordPress username
- `xxxx xxxx...` with the application password you just created

---

## Step 6: Test Astro Connection ✅

1. Open terminal in your Astro project
2. Run:

\`\`\`bash
npm install
npm run dev
\`\`\`

3. Visit: `http://localhost:4321/test-page`

**Expected Result:**
You should see your test page rendered with the Hero and Rich Text blocks!

✅ **Success indicator:** Page loads with your content, no errors in console

---

## Troubleshooting 🔧

### GraphQL Endpoint Returns 404

**Solution:**
1. Go to **Settings → Permalinks**
2. Click **Save Changes** (don't change anything, just save)
3. Try accessing `/graphql` again

---

### ACF Fields Not Showing in GraphQL

**Solution:**
1. Check that **"Show in GraphQL"** is set to **Yes** in field group settings
2. Verify **GraphQL Field Name** is set to `pageBuilderBlocks`
3. Try deactivating and reactivating "WPGraphQL for ACF" plugin

---

### Field Names Don't Match

**Important:** ACF uses snake_case, GraphQL converts to camelCase:
- ACF: `background_image` → GraphQL: `backgroundImage`
- ACF: `cta_text` → GraphQL: `ctaText`

---

### CORS Errors

**Solution:**
Install "WPGraphQL CORS" plugin from WordPress plugin directory

---

## Next Steps 🚀

Once WordPress is configured and tested:

1. ✅ WordPress is ready
2. → Run migration script: `npm run migrate-pages`
3. → Test all pages locally
4. → Deploy to Vercel/Cloudflare Pages

---

## Quick Reference

**GraphQL Endpoint:** `https://flybitlux.com/graphql`  
**Field Group Name:** `Page Builder Blocks`  
**GraphQL Field Name:** `pageBuilderBlocks`  
**Field Name:** `page_blocks`

**Layouts:**
- `hero` - Hero Block
- `rich_text` - Rich Text
- `faq` - FAQ
- `cta` - Call to Action
- `testimonial` - Testimonial
- `comparison_table` - Comparison Table

---

**Need help?** Check the detailed guide in `WORDPRESS_SETUP.md` or the troubleshooting section above.

**Ready to migrate?** Once everything is working, run: `npm run migrate-pages`
