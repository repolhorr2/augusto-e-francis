/**
 * Photo Upload Web App - Google Apps Script Backend
 * Mimics WedUploader functionality for direct Google Drive uploads
 */

// Configuration - Update these values after deployment
const CONFIG = {
  ADMIN_EMAIL: 'your-email@gmail.com', // Update with your email
  APP_NAME: 'PhotoUploader',
  BASE_FOLDER_NAME: 'PhotoUploader Albums',
  MAX_FILE_SIZE: 10 * 1024 * 1024, // 10MB in bytes
  ALLOWED_TYPES: ['image/jpeg', 'image/jpg', 'image/png', 'image/gif', 'image/webp']
};

/**
 * Initialize the application and create base folder structure
 */
function initializeApp() {
  try {
    // Create base folder if it doesn't exist
    const folders = DriveApp.getFoldersByName(CONFIG.BASE_FOLDER_NAME);
    let baseFolder;
    
    if (!folders.hasNext()) {
      baseFolder = DriveApp.createFolder(CONFIG.BASE_FOLDER_NAME);
      console.log('Created base folder:', CONFIG.BASE_FOLDER_NAME);
    } else {
      baseFolder = folders.next();
      console.log('Base folder already exists');
    }
    
    return baseFolder.getId();
  } catch (error) {
    console.error('Error initializing app:', error);
    throw error;
  }
}

/**
 * Create a new album with unique ID
 */
function createAlbum(albumName) {
  try {
    // Generate unique album ID
    const albumId = Utilities.getUuid().substring(0, 8);
    const timestamp = Utilities.formatDate(new Date(), Session.getScriptTimeZone(), 'yyyy-MM-dd_HH-mm');
    const folderName = `${albumName}_${timestamp}_${albumId}`;
    
    // Get or create base folder
    const baseFolderId = initializeApp();
    const baseFolder = DriveApp.getFolderById(baseFolderId);
    
    // Create album folder
    const albumFolder = baseFolder.createFolder(folderName);
    
    // Store album metadata in PropertiesService
    const albumData = {
      id: albumId,
      name: albumName,
      folderId: albumFolder.getId(),
      folderName: folderName,
      created: new Date().toISOString(),
      uploadCount: 0
    };
    
    PropertiesService.getScriptProperties().setProperty(`album_${albumId}`, JSON.stringify(albumData));
    
    // Send creation notification
    sendEmailNotification(
      CONFIG.ADMIN_EMAIL,
      `New Album Created: ${albumName}`,
      `A new photo album has been created:\n\nAlbum Name: ${albumName}\nAlbum ID: ${albumId}\nFolder: ${folderName}\nUpload URL: ${getWebAppUrl()}/album/${albumId}\n\nCreated: ${new Date()}`
    );
    
    return {
      success: true,
      albumId: albumId,
      albumName: albumName,
      uploadUrl: `${getWebAppUrl()}?album=${albumId}`,
      qrCodeData: `${getWebAppUrl()}?album=${albumId}`
    };
    
  } catch (error) {
    console.error('Error creating album:', error);
    return {
      success: false,
      error: error.toString()
    };
  }
}

/**
 * Get album information by ID
 */
function getAlbumInfo(albumId) {
  try {
    const albumDataString = PropertiesService.getScriptProperties().getProperty(`album_${albumId}`);
    
    if (!albumDataString) {
      return {
        success: false,
        error: 'Album not found'
      };
    }
    
    const albumData = JSON.parse(albumDataString);
    
    // Get file count from Drive folder
    const folder = DriveApp.getFolderById(albumData.folderId);
    const files = folder.getFiles();
    let fileCount = 0;
    while (files.hasNext()) {
      files.next();
      fileCount++;
    }
    
    return {
      success: true,
      album: {
        ...albumData,
        uploadCount: fileCount,
        uploadUrl: `${getWebAppUrl()}?album=${albumId}`
      }
    };
    
  } catch (error) {
    console.error('Error getting album info:', error);
    return {
      success: false,
      error: error.toString()
    };
  }
}

/**
 * Handle file upload to Google Drive
 */
function uploadFile(fileData, fileName, albumId) {
  try {
    // Validate album exists
    const albumInfo = getAlbumInfo(albumId);
    if (!albumInfo.success) {
      return albumInfo;
    }
    
    // Validate file
    const validation = validateFile(fileData, fileName);
    if (!validation.valid) {
      return {
        success: false,
        error: validation.error
      };
    }
    
    // Convert base64 to blob
    const blob = Utilities.newBlob(
      Utilities.base64Decode(fileData.split(',')[1]), 
      validation.mimeType, 
      fileName
    );
    
    // Upload to Drive folder
    const folder = DriveApp.getFolderById(albumInfo.album.folderId);
    const file = folder.createFile(blob);
    
    // Update album upload count
    albumInfo.album.uploadCount++;
    PropertiesService.getScriptProperties().setProperty(`album_${albumId}`, JSON.stringify(albumInfo.album));
    
    // Send upload notification
    sendEmailNotification(
      CONFIG.ADMIN_EMAIL,
      `New Photo Upload: ${fileName}`,
      `A new photo has been uploaded to album "${albumInfo.album.name}":\n\nFile Name: ${fileName}\nFile Size: ${blob.getBytes().length} bytes\nAlbum: ${albumInfo.album.name} (${albumId})\nUpload Time: ${new Date()}\n\nView File: ${file.getUrl()}\nView Folder: ${folder.getUrl()}`
    );
    
    return {
      success: true,
      fileId: file.getId(),
      fileName: fileName,
      fileUrl: file.getUrl(),
      albumName: albumInfo.album.name
    };
    
  } catch (error) {
    console.error('Error uploading file:', error);
    return {
      success: false,
      error: error.toString()
    };
  }
}

/**
 * Validate uploaded file
 */
function validateFile(fileData, fileName) {
  try {
    // Check file size (approximate from base64)
    const base64Data = fileData.split(',')[1];
    const sizeInBytes = (base64Data.length * 3) / 4;
    
    if (sizeInBytes > CONFIG.MAX_FILE_SIZE) {
      return {
        valid: false,
        error: `File size (${Math.round(sizeInBytes/1024/1024)}MB) exceeds maximum allowed size (${Math.round(CONFIG.MAX_FILE_SIZE/1024/1024)}MB)`
      };
    }
    
    // Check file type from data URL
    const mimeType = fileData.split(',')[0].split(':')[1].split(';')[0];
    
    if (!CONFIG.ALLOWED_TYPES.includes(mimeType)) {
      return {
        valid: false,
        error: `File type "${mimeType}" is not allowed. Allowed types: ${CONFIG.ALLOWED_TYPES.join(', ')}`
      };
    }
    
    // Check file extension
    const extension = fileName.toLowerCase().split('.').pop();
    const allowedExtensions = ['jpg', 'jpeg', 'png', 'gif', 'webp'];
    
    if (!allowedExtensions.includes(extension)) {
      return {
        valid: false,
        error: `File extension ".${extension}" is not allowed`
      };
    }
    
    return {
      valid: true,
      mimeType: mimeType,
      size: sizeInBytes
    };
    
  } catch (error) {
    return {
      valid: false,
      error: `File validation error: ${error.toString()}`
    };
  }
}

/**
 * Send email notification
 */
function sendEmailNotification(to, subject, body) {
  try {
    GmailApp.sendEmail(to, subject, body);
    console.log('Email sent to:', to);
    return true;
  } catch (error) {
    console.error('Error sending email:', error);
    return false;
  }
}

/**
 * Get web app URL (helper function)
 */
function getWebAppUrl() {
  return ScriptApp.getService().getUrl();
}

/**
 * List all albums (admin function)
 */
function listAllAlbums() {
  try {
    const properties = PropertiesService.getScriptProperties().getProperties();
    const albums = [];
    
    for (const key in properties) {
      if (key.startsWith('album_')) {
        const albumData = JSON.parse(properties[key]);
        albums.push(albumData);
      }
    }
    
    return {
      success: true,
      albums: albums.sort((a, b) => new Date(b.created) - new Date(a.created))
    };
    
  } catch (error) {
    console.error('Error listing albums:', error);
    return {
      success: false,
      error: error.toString()
    };
  }
}

/**
 * Main doGet function - serves the web interface
 */
function doGet(e) {
  try {
    const albumId = e.parameter.album;
    const action = e.parameter.action;
    
    if (action === 'create') {
      // Serve album creation interface
      return HtmlService.createTemplateFromFile('CreateAlbum').evaluate()
        .setTitle('PhotoUploader - Create Album')
        .setXFrameOptionsMode(HtmlService.XFrameOptionsMode.ALLOWALL);
    }
    
    if (albumId) {
      // Serve upload interface for specific album
      const template = HtmlService.createTemplateFromFile('Upload');
      template.albumId = albumId;
      
      return template.evaluate()
        .setTitle('PhotoUploader - Upload Photos')
        .setXFrameOptionsMode(HtmlService.XFrameOptionsMode.ALLOWALL);
    }
    
    // Serve main page
    return HtmlService.createTemplateFromFile('Index').evaluate()
      .setTitle('PhotoUploader - Home')
      .setXFrameOptionsMode(HtmlService.XFrameOptionsMode.ALLOWALL);
      
  } catch (error) {
    console.error('Error in doGet:', error);
    return HtmlService.createHtmlOutput(`<h1>Error</h1><p>${error.toString()}</p>`);
  }
}

/**
 * Main doPost function - handles API calls
 */
function doPost(e) {
  try {
    const action = e.parameter.action;
    
    if (action === 'createAlbum') {
      const albumName = e.parameter.albumName;
      return ContentService.createTextOutput(JSON.stringify(createAlbum(albumName)))
        .setMimeType(ContentService.MimeType.JSON);
    }
    
    if (action === 'getAlbumInfo') {
      const albumId = e.parameter.albumId;
      return ContentService.createTextOutput(JSON.stringify(getAlbumInfo(albumId)))
        .setMimeType(ContentService.MimeType.JSON);
    }
    
    if (action === 'uploadFile') {
      const fileData = e.parameter.fileData;
      const fileName = e.parameter.fileName;
      const albumId = e.parameter.albumId;
      
      return ContentService.createTextOutput(JSON.stringify(uploadFile(fileData, fileName, albumId)))
        .setMimeType(ContentService.MimeType.JSON);
    }
    
    if (action === 'listAlbums') {
      return ContentService.createTextOutput(JSON.stringify(listAllAlbums()))
        .setMimeType(ContentService.MimeType.JSON);
    }
    
    return ContentService.createTextOutput(JSON.stringify({
      success: false,
      error: 'Invalid action'
    })).setMimeType(ContentService.MimeType.JSON);
    
  } catch (error) {
    console.error('Error in doPost:', error);
    return ContentService.createTextOutput(JSON.stringify({
      success: false,
      error: error.toString()
    })).setMimeType(ContentService.MimeType.JSON);
  }
}

/**
 * Include HTML files (for templating)
 */
function include(filename) {
  return HtmlService.createHtmlOutputFromFile(filename).getContent();
}