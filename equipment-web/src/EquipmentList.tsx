import { useEffect, useState } from 'react'
import EquipmentRow from './EquipmentRow'
import EquipmentForm from './EquipmentForm'
import Login from './Login'

type Equipment = {
    id: number
    name: string
    status: string | null
}

type EquipmentStat = {
    id: number
    name: string
    logCount: number
}

const API_URL = import.meta.env.VITE_API_URL + '/Equipment'

function EquipmentList() {
    const [equipments, setEquipments] = useState<Equipment[]>([])
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState('')
    const [token, setToken] = useState(localStorage.getItem('token') ?? '')
    const [searchText, setSearchText] = useState('')
    const [statusFilter, setStatusFilter] = useState('All')
    const [stats, setStats] = useState<EquipmentStat[]>([])

    useEffect(() => {
        async function load() {
            try {
                const url = statusFilter === 'All'
                    ? API_URL
                    : `${API_URL}?status=${statusFilter}`

                const res = await fetch(url)
                if (!res.ok) throw new Error('HTTP ' + res.status)
                const data = await res.json()
                setEquipments(data)
            } catch {
                setError('加载失败，可能是服务器在启动，请稍后刷新重试')
            } finally {
                setLoading(false)
            }
        }
        load()
    }, [statusFilter])

    useEffect(() => {
        fetch(`${API_URL}/stats`)
            .then(res => res.json())
            .then(data => setStats(data))
    }, [])

    function handleLogin(newToken: string) {
        setToken(newToken)
        localStorage.setItem('token', newToken)
    }

    function handleLogout() {
        setToken('')
        localStorage.removeItem('token')
    }

    const handleAdd = async (name: string) => {
        const res = await fetch(API_URL, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`
            },
            body: JSON.stringify({ name: name, status: 'Normal' }),
        })

        if (res.status === 401) {
            alert('登录已过期，请重新登录')
            handleLogout()
            return
        }

        if (!res.ok) {
            alert('添加失败，状态码 ' + res.status)
            return
        }

        const created = await res.json()
        setEquipments([...equipments, created])
    }

    async function handleDelete(id: number) {
        const res = await fetch(`${API_URL}/${id}`, {
            method: 'DELETE',
            headers: {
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

        setEquipments(equipments.filter(e => e.id !== id))
    }

    function handleRename(id: number, newName: string) {
        setEquipments(equipments.map(e => e.id === id ? { ...e, name: newName } : e))
    }


    if (loading) return <p>加载中……</p>

    if (error) return <p style={{ color: 'red' }}>{error}</p>

    const filtered = equipments.filter(e =>
        e.name.toLowerCase().includes(searchText.toLowerCase()))

    return (
        <div style={{ padding: 24 }}>
            <h1>Equipment Dashboard</h1>
            <input
                value={searchText}
                onChange={e => setSearchText(e.target.value)}
                placeholder="搜索设备名"
            />

            <select value={statusFilter} onChange={e => setStatusFilter(e.target.value)}>
                <option value="All">全部</option>
                <option value="Normal">Normal</option>
                <option value="Error">Error</option>
            </select>

            {token ? (
                <p>
                    已登录 ✓ <button onClick={handleLogout}>退出</button>
                    <EquipmentForm onAdd={handleAdd} />
                </p>
            ) : (
                <Login onLogin={handleLogin} />
            )}
            <ul>
                {filtered.map((e) => {
                    const stat = stats.find(s => s.id === e.id)
                    return (
                        <EquipmentRow
                            key={e.id}
                            id={e.id}
                            name={e.name}
                            status={e.status}
                            logCount={stat?.logCount ?? 0}
                            canDelete={token !== ''}
                            onDelete={handleDelete}
                            onRename={handleRename}
                        />
                    )
                })}
            </ul>
        </div>
    )
}

export default EquipmentList