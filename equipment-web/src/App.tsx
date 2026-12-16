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
  const [error, setError] = useState('')
  const [token, setToken] = useState(localStorage.getItem('token')??'')
  const [newName, setNewName] = useState('')
  

  useEffect(() => {
  async function load() {
    try {
      const res = await fetch(API_URL)
      if (!res.ok) throw new Error('HTTP ' + res.status)
      const data = await res.json()
      setEquipments(data)
    } catch {
      // 空 1：失败了，把 error 设成这句话
      // '加载失败，可能是服务器在启动，请稍后刷新重试'
      setError('加载失败，可能是服务器在启动，请稍后刷新重试')
    } finally {
      setLoading(false)
     }
    }
  load()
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

    if (newName.trim() === '') {
      alert('请先输入设备名')
      return
    }
    
    const res = await fetch(API_URL, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      // 空 1：授权头。键是 Authorization，值是 'Bearer ' 加上 token
      'Authorization': `Bearer ${token}`

    },
      body: JSON.stringify({ name: newName, status: 'Normal' }),
    })

    if (res.status === 401) {
      alert('登录已过期，请重新登录')
        // 空 3：调用昨天那个清 token 的函数
      handleLogout()
        return
    }

    if (!res.ok) {
      alert('添加失败，状态码 ' + res.status)
      return
    }

    const created = await res.json()
    // 空 2：把 created 加进 equipments 列表的最后
    setEquipments([...equipments, created])
    setNewName('')  
  }

  async function handleDelete(id: number) {
    const res = await fetch(`${API_URL}/${id}`, {
      method: 'DELETE',
      headers: {
        // 空 1：授权头，和 handleAdd 里那行一模一样
      // 空 1：授权头。键是 Authorization，值是 'Bearer ' 加上 token
      'Authorization': `Bearer ${token}`
      },
    })

    if (res.status === 401) {
      alert('登录已过期，请重新登录')
      handleLogout()
      return
    }

    if (!res.ok) {
      alert('删除失败，状态码 ' + res.status)
      return
    }

    // 空 2：把 id 等于这台的从 equipments 里去掉。
    // 提示：用 filter，留下的条件是 e.id !== id
    setEquipments(equipments.filter(e => e.id !== id))
  }

  if (loading) return <p>加载中……</p>

  if (error) return <p style={{ color: 'red' }}>{error}</p>

  return (
    <div style={{ padding: 24 }}>
      <h1>Equipment Dashboard</h1>
      {token ? (
          <p>
            已登录 ✓ <button onClick={handleLogout}>退出</button>
            <input
              placeholder="新设备名"
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
            />
            <button onClick={handleAdd}>加一台测试设备</button>
          </p>

        ) : (
          <Login onLogin={handleLogin} />
      )}
      <ul>
        {equipments.map((e) => (
          <EquipmentRow
            key={e.id}
            id={e.id}
            name={e.name}
            status={e.status}
            canDelete={token !== ''}
            onDelete={handleDelete}
          />
  ))}
      </ul>
    </div>
  )
}

export default App