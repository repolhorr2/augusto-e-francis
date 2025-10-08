# PhotoUploader - Google Apps Script Web App

A minimal, functional photo-upload web app that allows guests to upload photos directly to the owner's Google Drive without requiring guest authentication. Built with Google Apps Script.

## Features

- **Direct Google Drive Storage**: All uploaded photos are saved directly to the owner's Google Drive account
- **No Guest Authentication**: Guests can upload photos via a simple web page without signing in
- **Album Management**: Create unique albums with short IDs for easy sharing
- **QR Code Generation**: Automatically generated QR codes for easy mobile sharing
- **Email Notifications**: Owner receives email notifications for new uploads and album creation
- **Multiple File Upload**: Support for drag-and-drop and multiple file selection
- **File Validation**: Size limits, file type checking, and progress tracking
- **Responsive Design**: Works on desktop and mobile devices

## Deployment Instructions

### Step 1: Create a New Google Apps Script Project

1. Go to [Google Apps Script](https://script.google.com)
2. Click "New Project"
3. Replace the default code with the contents of `Code.gs`
4. Add the HTML files:
   - Go to the editor and click the "+" next to "Files"
   - Select "HTML" and create:
     - `Index.html` (paste content from Index.html)
     - `CreateAlbum.html` (paste content from CreateAlbum.html)
     - `Upload.html` (paste content from Upload.html)

### Step 2: Configure the Script

1. Open `Code.gs` in the Apps Script editor
2. Update the `CONFIG` object at the top of the file:
   ```javascript
   const CONFIG = {
     ADMIN_EMAIL: 'your-email@gmail.com', // Replace with your email
     APP_NAME: 'PhotoUploader',
     BASE_FOLDER_NAME: 'PhotoUploader Albums',
     MAX_FILE_SIZE: 10 * 1024 * 1024, // 10MB
     ALLOWED_TYPES: ['image/jpeg', 'image/jpg', 'image/png', 'image/gif', 'image/webp']
   };
   ```

### Step 3: Set Permissions

1. In the Apps Script editor, click on "Services" (gear icon) in the left sidebar
2. Add the following services if not already present:
   - **Drive API**: For file uploads and folder management
   - **Gmail API**: For email notifications
3. Save the project (Ctrl+S or Cmd+S)

### Step 4: Deploy as Web App

1. Click "Deploy" → "New deployment"
2. Click the gear icon ⚙️ next to "Type" and select "Web app"
3. Configure the deployment:
   - **Description**: "PhotoUploader v1"
   - **Execute as**: "Me" (this is crucial - allows the script to access your Drive)
   - **Who has access**: "Anyone" (allows guests to upload without authentication)
4. Click "Deploy"
5. **Grant Permissions**: You'll be prompted to authorize the script
   - Click "Review permissions"
   - Select your Google account
   - Click "Advanced" → "Go to [Project Name] (unsafe)"
   - Click "Allow"
6. Copy the **Web app URL** - this is your main application URL

### Step 5: Test the Application

1. Open the Web app URL in your browser
2. Test creating a new album:
   - Click "Create New Album"
   - Enter an album name
   - Note the generated Album ID and upload URL
3. Test file upload:
   - Visit the upload URL or scan the QR code
   - Upload a test image
   - Check your Google Drive for the uploaded file in "PhotoUploader Albums" folder
4. Check your email for notifications

## How to Use the System

### For Album Owners (You)

1. **Create Albums**:
   - Visit your web app URL
   - Click "Create New Album"
   - Enter a descriptive album name
   - Share the generated URL or QR code with guests

2. **Manage Albums**:
   - Each album gets a unique folder in your Google Drive
   - Albums are organized under "PhotoUploader Albums" folder
   - You receive email notifications for new uploads

3. **Access Photos**:
   - Photos are stored in your Google Drive
   - Navigate to "PhotoUploader Albums" → [Album Name]
   - Download, share, or organize photos as needed

### For Guests

1. **Upload Photos**:
   - Visit the upload URL shared by the album owner
   - Drag and drop photos or click to select files
   - Click "Upload Photos"
   - No sign-in required!

2. **Mobile Usage**:
   - Scan the QR code with your phone camera
   - Opens the upload page directly in your browser
   - Upload photos from your camera roll

## Security & Privacy Features

### Security Measures

- **File Type Validation**: Only image files are accepted (JPG, PNG, GIF, WebP)
- **File Size Limits**: Maximum 10MB per file to prevent abuse
- **Server-side Validation**: All validation happens on Google's servers
- **Access Control**: Only the owner can create albums; guests can only upload to existing albums

### Privacy Considerations

- **Owner-only Access**: All files are saved to the owner's Google Drive account
- **No Guest Data Storage**: Guest information is not stored or tracked
- **Google's Security**: Leverages Google's enterprise-level security infrastructure
- **HTTPS Encryption**: All data transmission is encrypted

### Abuse Mitigation

- **File Size Limits**: Prevents large file attacks
- **File Type Restrictions**: Only allows image uploads
- **Email Notifications**: Owner is notified of all uploads
- **Google Drive Quotas**: Natural limit based on Drive storage capacity

## Maintenance & Management

### Revoking Access

If you need to stop the service:

1. **Disable the Web App**:
   - Go to Apps Script → Deploy → Manage deployments
   - Click "Archive" on your deployment

2. **Remove Permissions** (if needed):
   - Go to [Google Account Permissions](https://myaccount.google.com/permissions)
   - Find and remove the Apps Script permissions

### Deleting Photos

- **Individual Photos**: Delete files directly from Google Drive
- **Entire Albums**: Delete the album folder from Google Drive
- **All Data**: Delete the entire "PhotoUploader Albums" folder

### Monitoring Usage

- **Email Notifications**: Check your email for upload activity
- **Google Drive**: Monitor storage usage in your Drive account
- **Apps Script Logs**: View execution logs in the Apps Script editor

## Troubleshooting

### Common Issues

1. **"Permission denied" errors**:
   - Ensure deployment is set to "Execute as: Me"
   - Re-authorize the script permissions

2. **Files not appearing in Drive**:
   - Check the "PhotoUploader Albums" folder
   - Verify email notifications are working

3. **Upload failures**:
   - Check file size (must be under 10MB)
   - Verify file type (images only)
   - Try uploading one file at a time

4. **QR codes not working**:
   - Ensure the URL is accessible
   - Try copying and pasting the URL directly

### Getting Help

- Check the Apps Script execution log for detailed error messages
- Test with small files first
- Verify your Google Drive has sufficient storage space

## Technical Specifications

- **Platform**: Google Apps Script (JavaScript)
- **Storage**: Google Drive API
- **Notifications**: Gmail API
- **Frontend**: HTML5, CSS3, Vanilla JavaScript
- **QR Codes**: QRCode.js library
- **File Handling**: HTML5 File API with base64 encoding
- **Responsive**: Mobile-friendly design

## Limitations

- **File Size**: Maximum 10MB per file (Google Apps Script limitation)
- **Concurrent Uploads**: Limited by Google Apps Script execution time
- **Storage**: Limited by your Google Drive storage quota
- **Execution Time**: 6-minute maximum execution time for Apps Script

## Version History

- **v1.0**: Initial release with basic upload functionality
- Album creation and management
- QR code generation
- Email notifications
- Mobile-responsive design

---

**Note**: This is an original implementation inspired by WedUploader functionality but built from scratch using Google Apps Script. No copyrighted code or assets from WedUploader are used.