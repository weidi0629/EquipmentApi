import { useEffect, useState } from 'react'
import EquipmentRow from './EquipmentRow'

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

  useEffect(() => {
    fetch(API_URL)
      .then((res) => res.json())
      .then((data) => {
        setEquipments(data)
        setLoading(false)
      })
  }, [])

  if (loading) return <p>加载中……</p>

  return (
    <div style={{ padding: 24 }}>
      <h1>Equipment Dashboard</h1>
      <ul>
        {equipments.map((e) => (
          <EquipmentRow key={e.id} id={e.id} name={e.name} status={e.status} />
        ))}
      </ul>
    </div>
  )
}

export default App