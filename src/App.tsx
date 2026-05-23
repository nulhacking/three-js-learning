import { ShaderCanvas } from './components/ShaderCanvas'
import './App.css'

function App() {
  return (
    <div className="app">
      <ShaderCanvas />
      <div className="overlay">
        <h1>Shader Flow</h1>
        <p>Sichqonchani harakatlantiring — 3D torus va plasma effekti</p>
        <span className="hint">Bosib turing — kuchliroq distorsiya</span>
      </div>
    </div>
  )
}

export default App
