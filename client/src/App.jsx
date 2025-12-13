import { useState } from 'react'
import ImageUploader from './components/ImageUploader.jsx'
import BgRemove from './components/bgRemove.jsx'
import CleanupPicture from './components/CleanupPicture.jsx'
import './App.css'

function App() {
  const [count, setCount] = useState(0)

  return (
    <>
    {/* <ImageUploader /> */}

    <h3>BG remove Component</h3>

    <BgRemove />

    {/* <h3>Cleanup Picture Component</h3>

    <CleanupPicture />   */}
    
    </>
  )
}

export default App
