import React, { useRef, useState } from "react";
import ImageUploader from "./ImageUploader";

const BgRemove = () => {
  const uploaderRef = useRef();
  const [originalPreview, setOriginalPreview] = useState(null);
  const [bgRemovedPreview, setBgRemovedPreview] = useState(null);
  const [status, setStatus] = useState("");
  const [background, setBackground] = useState("transparent");

  const handleUploadAndRemoveBG = async () => {
    if (!uploaderRef.current) {
      setStatus("ImageUploader not available");
      return;
    }

    try {
      setStatus("Processing image...");
      const { size, contentType, base64Data } = await uploaderRef.current.uploadImage();

      setStatus("Uploading to server...");
      const uploadRes = await fetch("http://localhost:5000/api/upload-lightx", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ size, contentType, base64Data }),
      });
      const uploadData = await uploadRes.json();

      if (!uploadData.imageUrl) {
        throw new Error(uploadData.error || "Failed to get image URL from server");
      }

      setOriginalPreview(uploadData.imageUrl);
      setStatus("Removing background...");

      const removeRes = await fetch("http://localhost:5000/bg/remove-bg", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ imageUrl: uploadData.imageUrl, background }),
      });
      const removeData = await removeRes.json();

      if (!removeData.output) throw new Error(removeData.error || "Background removal failed");

      setBgRemovedPreview(removeData.output);
      setStatus("Background removed successfully!");
    } catch (err) {
      setStatus(err.message || err.toString());
    }
  };

  return (
    <div style={{ width: 350, margin: "auto", padding: 20 }}>
      <ImageUploader ref={uploaderRef} />
      <input
        type="text"
        placeholder="Background color or URL"
        value={background}
        onChange={(e) => setBackground(e.target.value)}
        style={{ marginTop: 10, width: "100%" }}
      />
      <button onClick={handleUploadAndRemoveBG} style={{ marginTop: 10, width: "100%" }}>
        Upload & Remove BG
      </button>

      {originalPreview && (
        <div>
          <h4>Original Image:</h4>
          <img src={originalPreview} alt="Original" style={{ width: "100%", marginTop: 5, borderRadius: 10 }} />
        </div>
      )}

      {bgRemovedPreview && (
        <div>
          <h4>Background Removed:</h4>
          <img src={bgRemovedPreview} alt="BG Removed" style={{ width: "100%", marginTop: 5, borderRadius: 10 }} />
        </div>
      )}

      <p style={{ marginTop: 10 }}>{status}</p>
    </div>
  );
};

export default BgRemove;
