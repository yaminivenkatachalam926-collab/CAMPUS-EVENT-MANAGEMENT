import { Outlet } from 'react-router-dom';
import Navbar from '../components/Navbar';

export default function StudentLayout({ theme, onThemeToggle, addToast }) {
  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-950">
      <Navbar theme={theme} onThemeToggle={onThemeToggle} addToast={addToast} />
      <main className="pt-16">
        <Outlet />
      </main>
    </div>
  );
}
