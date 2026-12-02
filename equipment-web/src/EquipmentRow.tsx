import { useState } from 'react'

const API_URL =
  'https://equipmentapi-weidi0629-ggdnb6hmezcye7c4.westus3-01.azurewebsites.net/api/Equipment'

type Props = {
  id: number
  name: string
  status: string | null
}

function EquipmentRow({ id, name, status }: Props) {
  const [summary, setSummary] = useState('')
  const [loading, setLoading] = useState(false)

  function loadSummary() {
    setLoading(true)
    fetch(`${API_URL}/${id}/fault-summary`)
      .then((res) => res.json())
      .then((data) => {
        setSummary(data.summary)
        setLoading(false)
      })
  }

  return (
    <li style={{ marginBottom: 16 }}>
      {name} — {status}{' '}
      <button onClick={loadSummary} disabled={loading}>
        {loading ? '分析中……' : 'AI 故障分析'}
      </button>
      {summary && <p style={{ whiteSpace: 'pre-wrap' }}>{summary}</p>}
    </li>
  )
}

export default EquipmentRow