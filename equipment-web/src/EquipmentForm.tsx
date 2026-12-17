import { useState } from 'react'

type Props = {
  onAdd: (name: string) => void
}

export default function EquipmentForm({ onAdd }: Props) {
  const [newName, setNewName] = useState('')

  const handleSubmit = () => {
    // TODO 1: 空名字守卫，就是你第 9 课写过的那两行（trim 判空、alert、return）
    if (newName.trim() === '') {
      alert('请先输入设备名')
      return
    }
    // TODO 2: 调用 onAdd，把 newName 递上去
    onAdd(newName.trim())
    // TODO 3: 把输入框清空（你第 9 课也写过）
    setNewName('')
  }


  return (
    <p>
      <input
        placeholder="新设备名"
        value={newName}
        onChange={(e) => setNewName(e.target.value)}
      />
      <button onClick={handleSubmit}>添加设备</button>
    </p>
  )
}