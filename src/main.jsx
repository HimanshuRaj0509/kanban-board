import React from 'react';
import ReactDOM from 'react-dom/client';
import { createBrowserRouter, RouterProvider } from 'react-router-dom';
import App from './App.jsx';
import './index.css';
import { TaskProvider } from './context/TaskContext';


import HomePage from './pages/HomePage';
import BreakdownPage from './pages/BreakdownPage';
import PomodoroPage from './pages/PomodoroPage';

const router = createBrowserRouter([
  {
    path: '/',
    element: <App />,   
    children: [
      { index: true, element: <HomePage /> },
      { path: 'breakdown', element: <BreakdownPage /> },
      { path: 'pomodoro', element: <PomodoroPage /> },
    ],
  },
]);

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <TaskProvider> 
      <RouterProvider router={router} />
    </TaskProvider>
  </React.StrictMode>
);