// server/middleware/upload.js
import multer from 'multer';
import cloudinary from 'cloudinary';
import { Readable } from 'stream';

// Configure Cloudinary (using environment variables)
cloudinary.v2.config({
  cloud_name: "dtd9y5or2",
  api_key: "862417879494859",
  api_secret: "hiPud6igN3iBPiXcEPbT41YBobE"
});

// Store files in memory (for Cloudinary upload)
const storage = multer.memoryStorage();

// File filter for images only
const fileFilter = (req, file, cb) => {
  if (file.mimetype.startsWith('image/')) {
    cb(null, true);
  } else {
    cb(new Error('Only image files are allowed!'), false);
  }
};

// Multer upload instance
const upload = multer({
  storage: storage,
  fileFilter: fileFilter,
  limits: {
    fileSize: 5 * 1024 * 1024 // 5MB limit
  }
});

// Export base upload instance for custom usage
export { upload };

// Helper function to upload buffer to Cloudinary
const uploadToCloudinary = (buffer, folderName) => {
  return new Promise((resolve, reject) => {
    const uploadStream = cloudinary.v2.uploader.upload_stream(
      { folder: folderName },
      (error, result) => {
        if (error) {
          reject(error);
        } else {
          resolve(result);
        }
      }
    );
    
    // Convert buffer to stream
    const readableStream = new Readable();
    readableStream.push(buffer);
    readableStream.push(null);
    readableStream.pipe(uploadStream);
  });
};

// Single file upload middleware
export const uploadSingle = (fieldName) => {
  return [
    upload.single(fieldName),
    async (req, res, next) => {
      try {
        if (req.file) {
          // Upload to Cloudinary
          const folderName = fieldName === 'hostelImage' ? 'hostels' : 
                           fieldName === 'roomImage' ? 'rooms' : 'general';
          
          const result = await uploadToCloudinary(req.file.buffer, folderName);
          req.file.cloudinaryUrl = result.secure_url;
          req.body[fieldName + 'Url'] = result.secure_url;
        }
        next();
      } catch (error) {
        console.error('Single upload error:', error);
        res.status(500).json({ 
          success: false, 
          message: 'Image upload failed' 
        });
      }
    }
  ];
};

// Multiple files upload middleware
export const uploadMultiple = (fieldName) => {
  return [
    upload.array(fieldName, 10), // Max 10 files
    async (req, res, next) => {
      try {
        if (req.files && req.files.length > 0) {
          const folderName = fieldName === 'images' ? 'hostels' : 'general';
          const uploadPromises = req.files.map(file => 
            uploadToCloudinary(file.buffer, folderName)
          );
          
          const results = await Promise.all(uploadPromises);
          const imageUrls = results.map(result => result.secure_url);
          
          req.body.imageUrls = imageUrls;
        }
        next();
      } catch (error) {
        console.error('Multiple upload error:', error);
        res.status(500).json({ 
          success: false, 
          message: 'Image upload failed' 
        });
      }
    }
  ];
};