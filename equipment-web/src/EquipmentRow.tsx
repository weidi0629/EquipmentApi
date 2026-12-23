import { useState } from 'react'
import { Link } from 'react-router-dom'

const API_URL =
  'https://equipmentapi-weidi0629-ggdnb6hmezcye7c4.westus3-01.azurewebsites.net/api/Equipment'

type Props = {
  id: number
  name: string
  status: string | null
  canDelete: boolean
  onDelete: (id: number) => void
}

type LogEntry = {
  id: number
  message: string
  level: string
  createdAt: string
  equipmentId: number
}

function EquipmentRow({ id, name, status, canDelete, onDelete }: Props) {
  const [summary, setSummary] = useState('')
  const [loading, setLoading] = useState(false)
  const [logs, setLogs] = useState<LogEntry[]>([])
  const [showLogs, setShowLogs] = useState(false)
  const [logsLoading, setLogsLoading] = useState(false)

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

  return (
    <li style={{ marginBottom: 16 }}>
      <Link to={`/equipment/${id}`}>{name}</Link> — {status}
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