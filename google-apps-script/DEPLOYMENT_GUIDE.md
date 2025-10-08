# PhotoUploader - Step-by-Step Deployment Guide

## Quick Start (5 minutes)

### Step 1: Create Google Apps Script Project
1. Open [script.google.com](https://script.google.com)
2. Click **"New Project"**
3. Name your project "PhotoUploader"

### Step 2: Add the Code Files

#### Replace Code.gs:
1. Select all default code in `Code.gs`
2. Delete it and paste the content from `/app/google-apps-script/Code.gs`
3. **IMPORTANT**: Update line 9 in the CONFIG object:
   ```javascript
   ADMIN_EMAIL: 'your-email@gmail.com', // ← Change this to YOUR email
   ```

#### Add HTML Files:
1. Click the **"+"** next to "Files" → Select **"HTML"**
2. Create `Index.html` and paste content from `/app/google-apps-script/Index.html`
3. Create `CreateAlbum.html` and paste content from `/app/google-apps-script/CreateAlbum.html`  
4. Create `Upload.html` and paste content from `/app/google-apps-script/Upload.html`

### Step 3: Enable Required APIs
1. Click **"Services"** (gear icon ⚙️) in left sidebar
2. Click **"+"** to add services:
   - Add **"Drive API"** 
   - Add **"Gmail API"**
3. Save project (Ctrl+S)

### Step 4: Deploy as Web App
1. Click **"Deploy"** → **"New deployment"**
2. Click gear icon ⚙️ next to "Type" → Select **"Web app"**
3. Configure settings:
   - **Execute as**: **"Me"** (CRITICAL - this gives access to your Drive)
   - **Who has access**: **"Anyone"** (allows guests to upload without login)
4. Click **"Deploy"**

### Step 5: Grant Permissions
1. Click **"Review permissions"**
2. Choose your Google account  
3. Click **"Advanced"** → **"Go to PhotoUploader (unsafe)"**
4. Click **"Allow"** to grant Drive and Gmail access
5. **Copy the Web App URL** - this is your app's main URL!

## Testing Your App

### Test 1: Create Album
1. Open your Web App URL
2. Click "Create New Album"
3. Enter album name like "Test Wedding Photos"
4. You should get:
   - Unique Album ID (e.g., `abc12345`)
   - Upload URL 
   - QR code
   - Email notification in your inbox

### Test 2: Upload Photos  
1. Visit the upload URL from step above OR scan QR code
2. Drag/drop a test image or click to select file
3. Click "Upload Photos"
4. Check your Google Drive → "PhotoUploader Albums" folder
5. You should receive another email notification

## Usage Instructions

### For You (Album Owner):
1. **Create albums** for each event/occasion
2. **Share the upload URL** or QR code with guests
3. **Photos automatically save** to your Google Drive
4. **Get email notifications** for each upload

### For Your Guests:
1. **Visit the shared URL** (no login required!)
2. **Upload photos** via drag-and-drop or file selection
3. **See upload progress** and success confirmation
4. **Mobile-friendly** - works great on phones

## Security Features

✅ **Direct to YOUR Google Drive** - no third-party storage  
✅ **No guest authentication** required - just visit URL  
✅ **File validation** - only images, max 10MB  
✅ **Email notifications** - you're notified of all activity  
✅ **Owner control** - only you can create albums  

## File Organization

Your Google Drive will have this structure:
```
📁 PhotoUploader Albums/
  📁 Wedding Photos_2024-01-15_abc123/
    📸 photo1.jpg
    📸 photo2.png
  📁 Birthday Party_2024-01-20_def456/
    📸 celebration1.jpg
```

## Troubleshooting

**❌ "Permission denied" errors:**
- Ensure deployment uses "Execute as: Me"
- Re-run the authorization process

**❌ Files not in Drive:**
- Check "PhotoUploader Albums" folder in Drive
- Verify email notifications are working

**❌ Upload fails:**
- File must be under 10MB
- Only image files allowed (JPG, PNG, GIF, WebP)

**❌ Can't access app:**
- Verify Web App URL is correct
- Check deployment is "Active" not "Paused"

## Getting Your Web App URL

After deployment, your URL will look like:
```
https://script.google.com/macros/s/[LONG_ID]/exec
```

This is the URL you bookmark and share for creating albums!

## Advanced Configuration

### Change Upload Limits:
Edit `Code.gs` line 12:
```javascript
MAX_FILE_SIZE: 10 * 1024 * 1024, // Change to desired size in bytes
```

### Change Allowed File Types:
Edit `Code.gs` line 13:
```javascript
ALLOWED_TYPES: ['image/jpeg', 'image/jpg', 'image/png', 'image/gif', 'image/webp']
```

### Change Folder Name:
Edit `Code.gs` line 11:
```javascript
BASE_FOLDER_NAME: 'PhotoUploader Albums', // Change to your preferred name
```

## Stopping the Service

To disable uploads:
1. Go to Apps Script → Deploy → Manage deployments
2. Click "Archive" on your active deployment

To revoke permissions:
1. Visit [Google Account Permissions](https://myaccount.google.com/permissions)
2. Remove PhotoUploader app permissions

---

**🎉 You're all set!** Your PhotoUploader is ready to use. Create your first album and start collecting photos from guests without any login hassles!