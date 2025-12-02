const CLOUDINARY_CLOUD_NAME = 'dnpx4tpeo';
const CLOUDINARY_UPLOAD_PRESET = "latsons_products"; // Ensure this is an UNSIGNED preset in your dashboard

/**
 * Upload image to Cloudinary
 * @param {File} file - Image file to upload
 * @param {string} folder - Optional folder name in Cloudinary
 * @returns {Promise<string>} - Cloudinary URL
 */
export const uploadToCloudinary = async (file, folder = 'latsons') => {
  try {
    const formData = new FormData();
    formData.append('file', file);
    formData.append('upload_preset', CLOUDINARY_UPLOAD_PRESET);
    formData.append('folder', folder);
    // Removed: formData.append('cloud_name', CLOUDINARY_CLOUD_NAME); // Unnecessary, already in URL

    const response = await fetch(
      `https://api.cloudinary.com/v1_1/${CLOUDINARY_CLOUD_NAME}/image/upload`,
      {
        method: 'POST',
        body: formData,
      }
    );

    if (!response.ok) {
      // Log full details for debugging
      const errorText = await response.text();
      console.error('Cloudinary Error Details:', {
        status: response.status,
        statusText: response.statusText,
        body: errorText
      });
      throw new Error(`Upload failed: ${response.status} - ${errorText}`);
    }

    const data = await response.json();
    return data.secure_url;
  } catch (error) {
    console.error('cloudinary upload error:', error);
    throw error;
  }
};

/**
 * Upload multiple images to Cloudinary
 * @param {FileList|Array} files - Array of image files
 * @param {string} folder - Optional folder name
 * @param {Function} onProgress - Progress callback (current, total)
 * @returns {Promise<Array<string>>} - Array of Cloudinary URLs
 */
export const uploadMultipleToCloudinary = async (files, folder = 'latsons', onProgress) => {
  try {
    const fileArray = Array.from(files);
    const urls = [];

    for (let i = 0; i < fileArray.length; i++) {
      const url = await uploadToCloudinary(fileArray[i], folder);
      urls.push(url);
      
      if (onProgress) {
        onProgress(i + 1, fileArray.length);
      }
    }

    return urls;
  } catch (error) {
    console.error('multiple upload error:', error);
    throw error;
  }
};

/**
 * Delete image from Cloudinary (requires server-side implementation)
 * Note: Direct deletion from client is not secure. Implement server endpoint.
 * @param {string} publicId - Cloudinary public ID
 * @returns {Promise<void>}
 */
export const deleteFromCloudinary = async (publicId) => {
  // This should be implemented on your backend
  console.warn('delete operation should be implemented on backend');
  throw new Error('not implemented - use backend endpoint');
};

/**
 * Extract public ID from Cloudinary URL
 * @param {string} url - Cloudinary URL
 * @returns {string} - Public ID
 */
export const getPublicIdFromUrl = (url) => {
  try {
    const parts = url.split('/');
    const lastPart = parts[parts.length - 1];
    const publicId = lastPart.split('.')[0];
    return publicId;
  } catch (error) {
    console.error('failed to extract public id:', error);
    return '';
  }
};

/**
 * Validate image file
 * @param {File} file - File to validate
 * @param {number} maxSize - Max size in MB (default: 5MB)
 * @returns {Object} - { valid: boolean, error: string }
 */
export const validateImageFile = (file, maxSize = 5) => {
  const validTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp', 'image/gif'];
  
  if (!validTypes.includes(file.type)) {
    return {
      valid: false,
      error: 'invalid file type. only jpeg, png, webp, gif allowed',
    };
  }

  const maxBytes = maxSize * 1024 * 1024;
  if (file.size > maxBytes) {
    return {
      valid: false,
      error: `file too large. max size: ${maxSize}mb`,
    };
  }

  return { valid: true, error: '' };
};