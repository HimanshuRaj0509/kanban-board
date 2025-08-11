import React from 'react';
import { Outlet, Link } from 'react-router-dom';

function App() {
  return (
    <div className="min-h-screen bg-gray-900 text-white font-sans">
      <nav className="bg-gray-800 p-4">
        <ul className="flex space-x-6">
          <li><Link to="/" className="hover:text-blue-400">Kanban Board</Link></li>
          <li><Link to="/breakdown" className="hover:text-blue-400">Task Breakdown</Link></li>
          <li><Link to="/pomodoro" className="hover:text-blue-400">Pomodoro</Link></li>
        </ul>
      </nav>
      <main>
        <Outlet /> 
      </main>
    </div>
  );
}

export default App;