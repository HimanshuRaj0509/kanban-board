import React, { useState, useMemo } from 'react';
import { useTasks } from '../context/TaskContext';

// Loading spinner UI
const LoadingSpinner = () => (
  <div className="flex justify-center items-center p-8">
    <div className="animate-spin rounded-full h-16 w-16 border-t-4 border-b-4 border-blue-500"></div>
  </div>
);

// Error message display
const ErrorDisplay = ({ message }) => (
  <div className="bg-red-900/50 border border-red-700 text-red-200 px-4 py-3 rounded-lg" role="alert">
    <strong className="font-bold">Error: </strong>
    <span className="block sm:inline">{message}</span>
  </div>
);

const BreakdownPage = () => {
  const { board } = useTasks();
  const [selectedTaskId, setSelectedTaskId] = useState(null);
  const [breakdownSteps, setBreakdownSteps] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);

  // List of active tasks (from "To Do" and "In Progress")
  const activeTasks = useMemo(() => {
    const todoColumn = board.columns['column-1'];
    const inProgressColumn = board.columns['column-2'];

    const todoTaskIds = todoColumn ? todoColumn.taskIds : [];
    const inProgressTaskIds = inProgressColumn ? inProgressColumn.taskIds : [];

    const activeTaskIds = [...todoTaskIds, ...inProgressTaskIds];
    return activeTaskIds.map(id => board.tasks[id]).filter(Boolean);
  }, [board]);

  const getTaskBreakdown = async (taskContent) => {
    setIsLoading(true);
    setError(null);
    setBreakdownSteps([]);

    const apiKey = import.meta.env.VITE_GEMINI_API_KEY;
    if (!apiKey) {
      setError("API Key is missing. Please add VITE_GEMINI_API_KEY to your .env.local file.");
      setIsLoading(false);
      return;
    }

    const apiUrl = `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash-latest:generateContent?key=${apiKey}`;

    const prompt = `Break down the following task into a list of 3 to 5 simple, actionable sub-tasks. Provide the response as a valid JSON array of strings, and nothing else.

    Task: "${taskContent}"`;

    const payload = {
      contents: [{
        parts: [{
          text: prompt
        }]
      }],
      generationConfig: {
        responseMimeType: "application/json",
      }
    };

    try {
      const response = await fetch(apiUrl, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(payload),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error.message || `API request failed with status ${response.status}`);
      }

      const data = await response.json();

      if (!data.candidates || !data.candidates[0].content.parts[0].text) {
        throw new Error("Invalid response structure from API.");
      }

      const responseText = data.candidates[0].content.parts[0].text;
      const stepsArray = JSON.parse(responseText);
      setBreakdownSteps(stepsArray);

    } catch (err) {
      console.error("API call failed:", err);
      setError(err.message || "An unknown error occurred. Check the console for details.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleTaskClick = (task) => {
    if (task.id === selectedTaskId) return;
    setSelectedTaskId(task.id);
    getTaskBreakdown(task.content);
  };

  const selectedTask = board.tasks[selectedTaskId];

  return (
    <div className="flex flex-col md:flex-row h-[calc(100vh-64px)]">
      {/* Left panel: Task list */}
      <div className="w-full md:w-1/3 lg:w-1/4 bg-gray-800/50 p-4 overflow-y-auto border-r border-gray-700">
        <h2 className="text-2xl font-bold mb-4 text-white">Active Tasks</h2>
        <ul>
          {activeTasks.length > 0 ? (
            activeTasks.map(task => (
              <li
                key={task.id}
                onClick={() => handleTaskClick(task)}
                className={`p-3 mb-2 rounded-lg cursor-pointer transition-colors duration-200 ${
                  selectedTaskId === task.id
                    ? 'bg-blue-600 text-white shadow-lg'
                    : 'bg-gray-700 hover:bg-gray-600'
                }`}
              >
                {task.content}
              </li>
            ))
          ) : (
            <p className="text-gray-400">No tasks in 'To Do' or 'In Progress'.</p>
          )}
        </ul>
      </div>

      {/* Right panel: Breakdown display */}
      <div className="w-full md:w-2/3 lg:w-3/4 p-6 md:p-8 overflow-y-auto">
        {!selectedTask ? (
          <div className="flex justify-center items-center h-full">
            <p className="text-xl text-gray-400">Select a task to see its breakdown</p>
          </div>
        ) : (
          <div>
            <h2 className="text-3xl font-bold text-white mb-2">Task: <span className="text-blue-400">{selectedTask.content}</span></h2>
            <p className="text-gray-400 mb-6">Here are the suggested steps to complete your task:</p>

            {isLoading && <LoadingSpinner />}
            {error && <ErrorDisplay message={error} />}

            {!isLoading && !error && (
              <ul className="space-y-3">
                {breakdownSteps.map((step, index) => (
                  <li key={index} className="flex items-start bg-gray-800 p-4 rounded-lg border border-gray-700 animate-fade-in" style={{animationDelay: `${index * 100}ms`}}>
                    <div className="bg-blue-600 text-white rounded-full h-8 w-8 flex-shrink-0 flex items-center justify-center font-bold mr-4">
                      {index + 1}
                    </div>
                    <p className="text-gray-200 pt-1">{step}</p>
                  </li>
                ))}
              </ul>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default BreakdownPage;
