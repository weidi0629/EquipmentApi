import { useState } from 'react'

function App() {
  const [count, setCount] = useState(0)

  return (
    <div style={{ padding: 24 }}>
      <h1>Equipment Dashboard</h1>
      <p>设备数量：{count}</p>
      <button onClick={() => setCount(count + 1)}>加一台</button>
    </div>
  )
}

export default App