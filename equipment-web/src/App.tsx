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

  function handleLogout() {
  // 空 1：把 token 状态清成空字符串
  setToken('')
  // 空 2：把 localStorage 里那份也删掉（方法叫 removeItem，键还是 'token'）
  localStorage.removeItem('token')
  }

  async function handleAdd() {
  const res = await fetch(API_URL, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      // 空 1：授权头。键是 Authorization，值是 'Bearer ' 加上 token
      'Authorization': `Bearer ${token}`

    },
    body: JSON.stringify({ name: 'Test-Machine', status: 'Normal' }),
  })

  if (!res.ok) {
    alert('添加失败，状态码 ' + res.status)
    return
  }

  const created = await res.json()
  // 空 2：把 created 加进 equipments 列表的最后
  setEquipments([...equipments, created])
  }

  if (loading) return <p>加载中……</p>

  return (
    <div style={{ padding: 24 }}>
      <h1>Equipment Dashboard</h1>
      {token ? (
          <p>
            已登录 ✓ <button onClick={handleLogout}>退出</button>
            <button onClick={handleAdd}>加一台测试设备</button>
          </p>

        ) : (
          <Login onLogin={handleLogin} />
      )}
      <ul>
        {equipments.map((e) => (
          <EquipmentRow key={e.id} id={e.id} name={e.name} status={e.status} />
        ))}
      </ul>
    </div>
  )
}

export default App