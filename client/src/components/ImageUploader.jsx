import React, { useState, forwardRef, useImperativeHandle } from "react";

const ImageUploader = forwardRef((props, ref) => {
  const [preview, setPreview] = useState(null);
  const [status, setStatus] = useState("");
  const [fileData, setFileData] = useState(null);

  const validateFile = (file) => {
    if (!file) return "No file selected";
    if (!["image/jpeg", "image/png"].includes(file.type))
      return "Only JPEG or PNG images are allowed";
    if (file.size > 5 * 1024 * 1024) return "Image size must be ≤ 5 MB";
    return null;
  };

  const processFile = (file) =>
    new Promise((resolve, reject) => {
      const img = new Image();
      img.onload = () => {
        if (img.width < 512 || img.height < 512) {
          reject("Image dimensions must be at least 512x512");
        } else {
          resolve(file);
        }
      };
      img.onerror = () => reject("Failed to load image");
      img.src = URL.createObjectURL(file);
    });

  useImperativeHandle(ref, () => ({
    uploadImage: async () => {
      const fileInput = document.getElementById("fileInput");
      const file = fileInput.files[0];
      const error = validateFile(file);
      if (error) throw new Error(error);

      setStatus("Validating image...");
      await processFile(file);

      setStatus("Reading image...");
      const reader = new FileReader();
      const base64Data = await new Promise((resolve, reject) => {
        reader.onload = () => resolve(reader.result.split(",")[1]);
        reader.onerror = () => reject("Failed to read file");
        reader.readAsDataURL(file);
      });

      setPreview(URL.createObjectURL(file));
      setFileData({ file, base64Data });

      // Return file data for backend upload
      return { size: file.size, contentType: file.type, base64Data };
    },
  }));

  return (
    <div style={{ width: 320, padding: 20, margin: "auto" }}>
      <h3>Upload Image</h3>
      <input id="fileInput" type="file" accept="image/*" />
      <p style={{ marginTop: 10 }}>{status}</p>
      {preview && (
        <img
          src={preview}
          alt="Preview"
          style={{ width: "100%", marginTop: 15, borderRadius: 10 }}
        />
      )}
    </div>
  );
});

export default ImageUploader;
