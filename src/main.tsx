import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.tsx'
import { Canvas } from '@react-three/fiber'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <Canvas camera={{ position: [10, 4, 0] }}>
      <color args={['#ffffff']} attach="background" />
      <App />
    </Canvas>
  </StrictMode>
)
