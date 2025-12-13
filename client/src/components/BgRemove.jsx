import React, { useState } from 'react';
import axios from 'axios';

const BgRemove = () => {
  const [mode, setMode] = useState('url'); // 'url' or 'file'
  const [imageUrl, setImageUrl] = useState('');
  const [imageFile, setImageFile] = useState(null);
  const [background, setBackground] = useState('transparent');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState(null);

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file && file.size <= 5 * 1024 * 1024) { // 5MB limit
      setImageFile(file);
      setError(null);
    } else {
      setError('File size must be under 5MB');
      setImageFile(null);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setResult(null);

    try {
      let fileToUpload = imageFile;

      // If using URL, fetch it as Blob
      if (mode === 'url') {
        if (!imageUrl) {
          setError('Please enter a valid image URL');
          setLoading(false);
          return;
        }
        const response = await fetch(imageUrl);
        const blob = await response.blob();
        fileToUpload = new File([blob], 'image-from-url.png', { type: blob.type });
      }

      const formData = new FormData();
      formData.append('image', fileToUpload);
      formData.append('background', background);

      const res = await axios.post('http://localhost:5000/bg/remove-background', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });

      if (res.data.resultUrl) {
        setResult(res.data.resultUrl);
      } else {
        setError(res.data.error || 'Background removal failed');
      }

    } catch (err) {
      console.error(err);
      setError(err.response?.data?.error || err.message || 'Something went wrong');
    } finally {
      setLoading(false);
    }
  };

  const handleDownload = () => {
    if (!result) return;
    const link = document.createElement('a');
    link.href = result;
    link.download = 'background-removed.png';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleReset = () => {
    setImageFile(null);
    setImageUrl('');
    setResult(null);
    setError(null);
    setBackground('transparent');
  };

  return (
    <div className="bg-remove-container">
      <h1>🎨 Background Remover</h1>

      <div className="mode-selector">
        <button onClick={() => setMode('url')} className={mode === 'url' ? 'active' : ''}>🔗 Use URL</button>
        <button onClick={() => setMode('file')} className={mode === 'file' ? 'active' : ''}>📁 Upload File</button>
      </div>

      <form onSubmit={handleSubmit} className="bg-remove-form">
        {mode === 'url' && (
          <input
            type="url"
            value={imageUrl}
            onChange={(e) => setImageUrl(e.target.value)}
            placeholder="https://example.com/image.jpg"
            disabled={loading}
            required
          />
        )}

        {mode === 'file' && (
          <input
            type="file"
            accept="image/*"
            onChange={handleFileChange}
            disabled={loading}
            required
          />
        )}

        <select value={background} onChange={(e) => setBackground(e.target.value)} disabled={loading}>
          <option value="transparent">Transparent</option>
          <option value="white">White</option>
          <option value="black">Black</option>
          <option value="#f0f0f0">Light Gray</option>
        </select>

        <button type="submit" disabled={loading}>
          {loading ? 'Processing...' : 'Remove Background'}
        </button>
      </form>

      {error && <div className="error-alert">⚠️ {error}</div>}

      {result && (
        <div className="results-section">
          <h2>Result</h2>
          <img src={result} alt="Background Removed" style={{ maxWidth: '100%' }} />
          <div>
            <button onClick={handleDownload}>⬇️ Download</button>
            <button onClick={handleReset}>🗑️ Reset</button>
          </div>
        </div>
      )}
    </div>
  );
};

export default BgRemove;
