import React, { useState } from "react";
import axios from "axios";


const CleanupPicture = () => {
const [imageFile, setImageFile] = useState(null);
const [maskFile, setMaskFile] = useState(null);
const [status, setStatus] = useState("");
const [result, setResult] = useState(null);


const handleSubmit = async () => {
if (!imageFile || !maskFile) {
setStatus("Please select image and mask");
return;
}


try {
setStatus("Uploading and processing...");


const formData = new FormData();
formData.append("image", imageFile);
formData.append("mask", maskFile);


const res = await axios.post(
"http://localhost:5000/clean/cleanup-picture",
formData,
{ headers: { "Content-Type": "multipart/form-data" } }
);


setResult(res.data.output);
setStatus("Cleanup successful");
} catch (err) {
setStatus("Cleanup failed");
console.error(err);
}
};


return (
<div className="p-4 max-w-md mx-auto">
<h2 className="text-xl font-bold mb-3">Cleanup Picture</h2>


<input type="file" accept="image/*" onChange={e => setImageFile(e.target.files[0])} />
<p className="text-sm mt-1">Upload original image</p>


<input type="file" accept="image/*" onChange={e => setMaskFile(e.target.files[0])} className="mt-3" />
<p className="text-sm">Upload mask image (white = remove)</p>


<button onClick={handleSubmit} className="mt-4 bg-blue-600 text-white px-4 py-2 rounded">
Start Cleanup
</button>


<p className="mt-3">{status}</p>


{result && (
<img src={result} alt="Result" className="mt-4 rounded" />
)}
</div>
);
};


export default CleanupPicture;