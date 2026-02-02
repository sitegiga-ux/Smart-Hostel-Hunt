// server/middleware/upload.js
// Placeholder for image upload middleware (Cloudinary integration)
// This is a basic structure that can be extended with actual Cloudinary API

export const uploadSingle = (fieldName) => {
  // Placeholder for single file upload
  return (req, res, next) => {
    // TODO: Integrate with Cloudinary or another image service
    // For now, just pass through
    next();
  };
};

export const uploadMultiple = (fieldName) => {
  // Placeholder for multiple file uploads
  return (req, res, next) => {
    // TODO: Integrate with Cloudinary or another image service
    // For now, just pass through
    next();
  };
};
