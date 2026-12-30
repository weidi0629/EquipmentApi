import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import ReactMarkdown from 'react-markdown'

type LogEntry = {
    id: number
    message: string
    level: string
    createdAt: string
}

type EquipmentDetailData = {
    id: number
    name: string
    status: string | null
    lastError: string | null
    logs: LogEntry[]
}

const API_URL = import.meta.env.VITE_API_URL + '/Equipment'

function EquipmentDetail() {
    // 空 1：从网址里掏出 id。提示：useParams() 返回一个对象，
    // 用大括号把 id 解出来，写成 const { ??? } = useParams()
    const { id } = useParams()

    const [equipment, setEquipment] = useState<EquipmentDetailData | null>(null)
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState('')
    const [logs, setLogs] = useState<LogEntry[]>([])
    const [summary, setSummary] = useState('')
    const [summaryLoading, setSummaryLoading] = useState(false)
    const token = localStorage.getItem('token') ?? ''
    const [editName, setEditName] = useState('')
    const [saved, setSaved] = useState(false)


    useEffect(() => {
        async function load() {
            try {
                // 空 2：拼 fetch 的地址。提示：跟你 handleDelete 里删的那行一个拼法，
                // 就是 API_URL 后面加上斜杠和 id（模板字符串）
                const res = await fetch(`${API_URL}/${id}`)

                if (res.status === 404) {
                    setError('设备不存在')
                    return
                }
                if (!res.ok) throw new Error('HTTP ' + res.status)

                const data = await res.json()
                setEquipment(data)
                // 设定 editName 为 data.name，这样一开始输入框里就有设备名了
                setEditName(data.name)
                // 额外：顺便把日志也拿过来
                const logsRes = await fetch(`${API_URL}/${id}/logs`)
                if (logsRes.ok) {
                    const logsData = await logsRes.json()
                    setLogs(logsData)
                }
            } catch {
                setError('加载失败，可能是服务器在启动，请稍后刷新重试')
            } finally {
                setLoading(false)
            }
        }
        load()
        // 空 3：依赖数组里要放谁？提示：网址里的 id 变了，这一页要重新去拿数据
    }, [id])

    async function loadSummary() {
        setSummaryLoading(true)
        try {
            const response = await fetch(`${API_URL}/${id}/fault-summary`)
            if (!response.ok) {
                throw new Error('load summary failed')
            }
            const data = await response.json()
            setSummary(data.summary)
        } catch {
            setSummary('摘要加载失败，请稍后再试。')
        } finally {
            setSummaryLoading(false)
        }
    }

    async function handleSave() {
        const res = await fetch(`${API_URL}/${id}`, {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`
            },
            body: JSON.stringify({ name: editName, status: equipment?.status ?? 'Normal' })
        })

        if (res.status === 401) {
            localStorage.removeItem('token')
            alert('登录已过期，请回列表页重新登录')
            window.location.href = '/'
            return
        }

        if (res.ok) {
            setSaved(true)
            setEquipment({ ...equipment!, name: editName })
        }
    }


    if (loading) return <p>加载中……</p>
    if (error) return <p style={{ color: 'red' }}>{error}</p>
    if (!equipment) return null

    return (
        <div style={{ padding: 24 }}>
            {/* 空 4：返回链接的地址。提示：列表页的地址就是根路径，一个斜杠 */}
            <Link to="/">← 返回列表</Link>
            <h1>{equipment.name}</h1>
            <p>状态：{equipment.status ?? '未知'}</p>
            {equipment.lastError && <p>最近错误：{equipment.lastError}</p>}
            <h2>日志</h2>
            {logs.length === 0 ? (
                <p>暂无日志</p>
            ) : (
                <ul>
                    {logs.map((log) => (
                        <li key={log.id}>
                            [{log.level}] {log.message}（{new Date(log.createdAt).toLocaleString()}）
                        </li>
                    ))}
                </ul>
            )}
            {token ? (
                <div>
                    <input value={editName} onChange={e => setEditName(e.target.value)} />
                    <button onClick={handleSave}>保存修改</button>
                    {saved && <span> 已保存 ✓</span>}
                </div>
            ) : (
                <p>登录后可修改（请回列表页登录）</p>
            )}
            <button onClick={loadSummary} disabled={summaryLoading}>
                {summaryLoading ? '生成中…' : '查看 AI 摘要'}
            </button>
            {summary && (
                <div style={{ textAlign: 'left' }}>
                    <ReactMarkdown>{summary}</ReactMarkdown>
                </div>
            )}
        </div>
    )
}

export default EquipmentDetail