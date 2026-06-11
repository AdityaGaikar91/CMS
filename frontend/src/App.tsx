import { BrowserRouter, Routes, Route } from 'react-router-dom';
import EditorPage from './pages/EditorPage';

function Placeholder({ label }: { label: string }) {
  return <div className="p-8 text-xl font-sans text-center">{label} — coming soon</div>;
}

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Placeholder label="Home" />} />
        <Route path="/login" element={<Placeholder label="Login" />} />
        <Route path="/dashboard" element={<Placeholder label="Dashboard" />} />
        <Route path="/editor" element={<EditorPage />} />
        <Route path="/editor/:id" element={<EditorPage />} />
        <Route path="/blog" element={<Placeholder label="Blog" />} />
        <Route path="/blog/:slug" element={<Placeholder label="Blog Post" />} />
      </Routes>
    </BrowserRouter>
  );
}
