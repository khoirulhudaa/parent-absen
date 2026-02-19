// Di App.tsx atau main.tsx
import { BrowserRouter, Route, Routes } from 'react-router-dom';
import './App.css';
import LoginPage from './loginPage';
import ParentDashboardPage from './parentPage';


export function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<LoginPage />} />
        <Route path="/riwayat-kehadiran" element={<ParentDashboardPage />} />
      </Routes>
    </BrowserRouter>
  );
}

