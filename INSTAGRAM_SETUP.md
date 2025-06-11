# Instagram Integration Setup Guide

Your Instagram posts aren't showing because we're using placeholder data. Here are 3 ways to show your real Instagram posts:

## Option 1: Instagram Basic Display API (Recommended)

### Step 1: Create Facebook App
1. Go to [Facebook Developers](https://developers.facebook.com/)
2. Click "Create App" → "Consumer" → "Next"
3. Enter app name: "Entice Chocolates Website"
4. Add Instagram Basic Display product

### Step 2: Configure Instagram Basic Display
1. In your Facebook app, go to Instagram Basic Display
2. Click "Create New App"
3. Add Instagram Test User (your @entice_chocolatemakers account)
4. Generate Access Token

### Step 3: Add Environment Variables
Create a `.env` file in your project root:
```env
INSTAGRAM_ACCESS_TOKEN=your_long_lived_access_token_here
INSTAGRAM_USER_ID=your_instagram_user_id_here
```

### Step 4: Test
Your Instagram posts should now appear automatically!

---

## Option 2: Instafeed.js (Easier Setup)

### Step 1: Install Instafeed
```bash
npm install instafeed.js
```

### Step 2: Update Component
Replace the Instagram component with a client-side solution.

---

## Option 3: Manual Upload (Simplest)

### Step 1: Download Your Instagram Photos
1. Go to your Instagram posts
2. Save the images you want to display
3. Upload them to `/public/instagram/` folder

### Step 2: Update Mock Data
Replace the placeholder URLs in `InstagramFeed.astro` with your actual image paths:
```javascript
const mockPosts = [
  {
    id: '1',
    media_url: '/instagram/post1.jpg',
    caption: 'Your actual post caption',
    permalink: 'https://instagram.com/p/your_actual_post_id',
    media_type: 'IMAGE'
  },
  // ... more posts
];
```

---

## Option 4: Third-Party Widget (Fastest)

### Elfsight Instagram Feed
1. Go to [Elfsight Instagram Feed](https://elfsight.com/instagram-feed-widget/)
2. Connect your Instagram account
3. Customize the widget
4. Get the embed code
5. Add it to your website

### SnapWidget
1. Go to [SnapWidget](https://snapwidget.com/)
2. Create a free Instagram widget
3. Get the embed code
4. Add it to your component

---

## Current Status

✅ **Component is ready** - The Instagram component will automatically use real posts when you set up the API
✅ **Fallback working** - Mock posts are showing as placeholders
✅ **Styling complete** - All Instagram sections use your chocolate theme
✅ **Links updated** - All links point to @entice_chocolatemakers

## Quick Test

To quickly test with your own images:
1. Create folder: `/public/instagram/`
2. Add 8 images: `post1.jpg`, `post2.jpg`, etc.
3. Update the `mockPosts` array with `/instagram/post1.jpg` etc.

## Need Help?

If you need help with any of these options, let me know which approach you'd prefer and I can provide more detailed instructions!
