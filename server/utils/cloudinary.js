import { v2 as cloudinary } from 'cloudinary';
import streamifier from 'streamifier';
import dotenv from 'dotenv';
dotenv.config();

// Cloudinary Configuration
// The user will need to add CLOUDINARY_URL to their .env
// OR set individual variables. 
// Standard CLOUDINARY_URL format: cloudinary://API_KEY:API_SECRET@CLOUD_NAME
if (process.env.CLOUDINARY_URL) {
  cloudinary.config({
    secure: true
  });
} else if (process.env.CLOUDINARY_CLOUD_NAME) {
  cloudinary.config({
    cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
    api_key: process.env.CLOUDINARY_API_KEY,
    api_secret: process.env.CLOUDINARY_API_SECRET,
    secure: true
  });
}

/**
 * Uploads a buffer to Cloudinary
 * @param {Buffer} buffer - The file buffer from Multer
 * @param {string} folder - The folder name in Cloudinary
 * @returns {Promise<object>} - The Cloudinary upload result
 */
export const uploadToCloudinary = (buffer, folder = 'testimonials') => {
  return new Promise((resolve, reject) => {
    if (!process.env.CLOUDINARY_URL && !process.env.CLOUDINARY_CLOUD_NAME) {
      return reject(new Error('Cloudinary credentials missing in .env'));
    }

    const uploadStream = cloudinary.uploader.upload_stream(
      {
        folder,
        resource_type: 'auto',
      },
      (error, result) => {
        if (error) return reject(error);
        resolve(result);
      }
    );

    streamifier.createReadStream(buffer).pipe(uploadStream);
  });
};

export default cloudinary;
