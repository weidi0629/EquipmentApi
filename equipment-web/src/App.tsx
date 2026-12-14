import { useEffect, useState } from 'react'
import EquipmentRow from './EquipmentRow'
import Login from './Login'


type Equipment = {
  id: number
  name: string
  status: string | null
}

const API_URL =
  'https://equipmentapi-weidi0629-ggdnb6hmezcye7c4.westus3-01.azurewebsites.net/api/Equipment'

function App() {
  const [equipments, setEquipments] = useState<Equipment[]>([])
  const [loading, setLoading] = useState(true)
  const [token, setToken] = useState(localStorage.getItem('token')??'')
  
  useEffect(() => {
    fetch(API_URL)
      .then((res) => res.json())
      .then((data) => {
        setEquipments(data)
        setLoading(false)
      })
  }, [])

  function handleLogin(newToken: string) {
  setToken(newToken)
  localStorage.setItem('token',newToken)
  }

  if (loading) return <p>加载中……</p>

  return (
    <div style={{ padding: 24 }}>
      <h1>Equipment Dashboard</h1>
      {token ? <p>已登录 ✓</p> : <Login onLogin={handleLogin} />}
      <ul>
        {equipments.map((e) => (
          <EquipmentRow key={e.id} id={e.id} name={e.name} status={e.status} />
        ))}
      </ul>
    </div>
  )
}

export default App