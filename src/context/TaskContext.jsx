import React, { createContext, useState, useContext } from 'react';

// --- Default board state ---
// This is what the app looks like when it first loads.
// A couple of example tasks are in "To Do" so the board isn't empty.
const initialData = {
  tasks: {
    'task-1': { id: 'task-1', content: 'Welcome! Drag this task' },
    'task-2': { id: 'task-2', content: 'Click the checkbox to move me to Done' },
  },
  columns: {
    'column-1': { id: 'column-1', title: 'To Do', taskIds: ['task-1', 'task-2'] },
    'column-2': { id: 'column-2', title: 'In Progress', taskIds: [] },
    'column-3': { id: 'column-3', title: 'Done', taskIds: [] },
  },
  columnOrder: ['column-1', 'column-2', 'column-3'],
};

// Create a context so we can share state without drilling props everywhere
const TaskContext = createContext();

// Custom hook so we can just do `useTasks()` instead of writing useContext every time
export const useTasks = () => useContext(TaskContext);

// Main provider component – this is where the board's brain lives
export const TaskProvider = ({ children }) => {
  const [board, setBoard] = useState(initialData);

  // Add a new task to a specific column
  const addTask = (content, columnId) => {
    setBoard(prevBoard => {
      // Generate a unique ID (crypto is built into modern browsers)
      const newTaskId = crypto.randomUUID();
      const newTask = { id: newTaskId, content };

      // Add it to the tasks list
      const newTasks = { ...prevBoard.tasks, [newTaskId]: newTask };

      // And also to the right column
      const column = prevBoard.columns[columnId];
      const newTaskIds = [...column.taskIds, newTaskId];

      const newColumn = { ...column, taskIds: newTaskIds };

      return {
        ...prevBoard,
        tasks: newTasks,
        columns: {
          ...prevBoard.columns,
          [columnId]: newColumn,
        },
      };
    });
  };

  // Move a task straight to the "Done" column (used by the checkbox)
  const moveTaskToDone = (taskId, sourceColumnId) => {
    setBoard(prevBoard => {
      // If it’s already in Done, nothing to do
      if (sourceColumnId === 'column-3') return prevBoard;

      const sourceColumn = prevBoard.columns[sourceColumnId];
      const doneColumn = prevBoard.columns['column-3'];

      // Remove task from its current column
      const newSourceTaskIds = sourceColumn.taskIds.filter(id => id !== taskId);
      // And append it to the end of Done
      const newDoneTaskIds = [...doneColumn.taskIds, taskId];

      return {
        ...prevBoard,
        columns: {
          ...prevBoard.columns,
          [sourceColumnId]: { ...sourceColumn, taskIds: newSourceTaskIds },
          ['column-3']: { ...doneColumn, taskIds: newDoneTaskIds },
        },
      };
    });
  };

  // Everything the rest of the app needs from this provider
  const value = {
    board,       // The whole board state
    setBoard,    // Needed for drag-and-drop
    addTask,     // Add a task from the modal
    moveTaskToDone, // Mark a task as done via checkbox
  };

  return (
    <TaskContext.Provider value={value}>
      {children}
    </TaskContext.Provider>
  );
};
