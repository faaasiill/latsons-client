const CLOUD_NAME = import.meta.env.VITE_CLOUDINARY_CLOUD_NAME;
const UPLOAD_PRESET = import.meta.env.VITE_CLOUDINARY_UPLOAD_PRESET;
const DEFAULT_FOLDER = import.meta.env.VITE_CLOUDINARY_DEFAULT_FOLDER;

export const uploadToCloudinary = async (file, folder = DEFAULT_FOLDER) => {
  try {
    const formData = new FormData();
    formData.append("file", file);
    formData.append("upload_preset", UPLOAD_PRESET);
    formData.append("folder", folder);

    const res = await fetch(
      `https://api.cloudinary.com/v1_1/${CLOUD_NAME}/image/upload`,
      { method: "POST", body: formData }
    );

    if (!res.ok) {
      const errorText = await res.text();
      throw new Error(`Cloudinary error: ${errorText}`);
    }

    const data = await res.json();
    return data.secure_url;
  } catch (err) {
    console.error("Cloudinary upload error:", err);
    throw err;
  }
};

export const uploadMultipleToCloudinary = async (
  files,
  folder = DEFAULT_FOLDER,
  onProgress
) => {
  try {
    const arr = Array.from(files);
    const urls = [];

    for (let i = 0; i < arr.length; i++) {
      const url = await uploadToCloudinary(arr[i], folder);
      urls.push(url);
      if (onProgress) onProgress(i + 1, arr.length);
    }

    return urls;
  } catch (err) {
    console.error("Multiple upload error:", err);
    throw err;
  }
};

export const getPublicIdFromUrl = (url) => {
  try {
    const part = url.split("/").pop();
    return part.split(".")[0];
  } catch {
    return "";
  }
};

export const validateImageFile = (file, maxSizeMB = 5) => {
  const types = ["image/jpeg", "image/jpg", "image/png", "image/webp", "image/gif"];
  if (!types.includes(file.type)) {
    return { valid: false, error: "Invalid file type" };
  }

  const maxSize = maxSizeMB * 1024 * 1024;
  if (file.size > maxSize) {
    return { valid: false, error: `Max size ${maxSizeMB}MB exceeded` };
  }

  return { valid: true, error: "" };
};