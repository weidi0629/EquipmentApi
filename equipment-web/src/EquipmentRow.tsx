import { useState } from 'react'
import { Link } from 'react-router-dom'

const API_URL =
  'https://equipmentapi-weidi0629-ggdnb6hmezcye7c4.westus3-01.azurewebsites.net/api/Equipment'

type Props = {
  id: number
  name: string
  status: string | null
  logCount: number
  canDelete: boolean
  onDelete: (id: number) => void
  onRename: (id: number, newName: string) => void
}

type LogEntry = {
  id: number
  message: string
  level: string
  createdAt: string
  equipmentId: number
}

function EquipmentRow({ id, name, status, logCount, canDelete, onDelete, onRename }: Props) {
  const [summary, setSummary] = useState('')
  const [loading, setLoading] = useState(false)
  const [logs, setLogs] = useState<LogEntry[]>([])
  const [showLogs, setShowLogs] = useState(false)
  const [logsLoading, setLogsLoading] = useState(false)
  const [editing, setEditing] = useState(false)
  const [editName, setEditName] = useState('')


  function loadSummary() {
    setLoading(true)
    fetch(`${API_URL}/${id}/fault-summary`)
      .then((res) => res.json())
      .then((data) => {
        setSummary(data.summary)
        setLoading(false)
      })
  }

  function toggleLogs() {
    if (showLogs) {
      setShowLogs(false)
      return
    }
    setLogsLoading(true)
    fetch(`${API_URL}/${id}/logs`)
      .then((res) => res.json())
      .then((data) => {
        setLogs(data)
        setLogsLoading(false)
        setShowLogs(true)
      })
  }

  async function saveRename() {
    const token = localStorage.getItem('token') ?? ''
    const res = await fetch(`${API_URL}/${id}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      body: JSON.stringify({ name: editName, status: status ?? 'Normal' })
    })

    if (res.status === 401) {
      localStorage.removeItem('token')
      alert('登录已过期，请回列表页重新登录')
      return
    }

    if (res.ok) {
      onRename(id, editName)
      setEditing(false)
    }
  }


  return (
    <li style={{ marginBottom: 16 }}>
      {editing ? (
        <>
          <input value={editName} onChange={e => setEditName(e.target.value)} />
          <button onClick={saveRename}>保存</button>
          <button onClick={() => setEditing(false)}>取消</button>
        </>
      ) : (
        <>
          <Link to={`/equipment/${id}`}>{name}</Link> — {status}
          {canDelete && (
            <button onClick={() => { setEditing(true); setEditName(name) }}>改名</button>
          )}
        </>
      )}
      <span>（{logCount} 条日志）</span>
      <button onClick={loadSummary} disabled={loading}>
        {loading ? '分析中……' : 'AI 故障分析'}
      </button>{' '}
      <button onClick={toggleLogs} disabled={logsLoading}>
        {logsLoading ? '加载中……' : showLogs ? '收起日志' : '查看日志'}
      </button>
      {canDelete && <button onClick={() => onDelete(id)}>删除</button>}
      {summary && <p style={{ whiteSpace: 'pre-wrap' }}>{summary}</p>}
      {showLogs && (
        <ul>
          {logs.length === 0 ? (
            <li>暂无日志</li>
          ) : (
            logs.map((log) => (
              <li key={log.id}>
                [{log.level}] {log.message} —{' '}
                {new Date(log.createdAt).toLocaleString()}
              </li>
            ))
          )}
        </ul>
      )}
    </li>
  )
}

export default EquipmentRow