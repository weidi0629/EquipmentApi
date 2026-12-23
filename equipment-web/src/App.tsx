import { BrowserRouter, Routes, Route } from 'react-router-dom'
import EquipmentList from './EquipmentList'
import EquipmentDetail from './EquipmentDetail'

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<EquipmentList />} />
        <Route path="/equipment/:id" element={<EquipmentDetail />} />
      </Routes>
    </BrowserRouter>
  )
}

export default App