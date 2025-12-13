import { useState } from 'react'
import ImageUploader from './components/ImageUploader.jsx'
import BgRemove from './components/bgRemove.jsx'
import './App.css'

function App() {
  const [count, setCount] = useState(0)

  return (
    <>
    {/* <ImageUploader /> */}

    <h3>BG remove Component</h3>

    <BgRemove />
    
    </>
  )
}

export default App
