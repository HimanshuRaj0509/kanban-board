import React, { useState } from 'react';
import {
  DndContext,
  closestCorners,
  PointerSensor,
  useSensor,
  useSensors,
  useDroppable,
  DragOverlay
} from '@dnd-kit/core';
import {
  SortableContext,
  arrayMove,
  verticalListSortingStrategy,
  useSortable
} from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { useTasks } from '../context/TaskContext';

// Task Card
const Task = ({ task, columnId }) => {
  const { moveTaskToDone } = useTasks();

  const handleCheckboxChange = (e) => {
    e.stopPropagation();
    if (e.target.checked) moveTaskToDone(task.id, columnId);
  };

  return (
    <div className="bg-gray-700 p-3 rounded-md mb-3 shadow-lg border border-gray-600 hover:border-blue-500 transition-colors duration-200 cursor-grab active:cursor-grabbing">
      <div className="flex justify-between items-center">
        <p className="text-gray-200 break-words">{task.content}</p>
        {columnId !== 'column-3' && (
          <input
            type="checkbox"
            className="form-checkbox h-5 w-5 bg-gray-800 border-gray-500 rounded text-green-500 focus:ring-green-500 cursor-pointer flex-shrink-0 ml-2"
            onChange={handleCheckboxChange}
            onClick={(e) => e.stopPropagation()}
          />
        )}
      </div>
    </div>
  );
};

// Sortable Wrapper for Task
const SortableTask = ({ task, columnId }) => {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({ id: task.id });

  return (
    <div
      ref={setNodeRef}
      style={{
        transform: CSS.Transform.toString(transform),
        transition,
        opacity: isDragging ? 0.3 : 1
      }}
      {...attributes}
      {...listeners}
    >
      <Task task={task} columnId={columnId} />
    </div>
  );
};

// Column
const Column = ({ column, tasks, onAddTaskClick }) => {
  const { setNodeRef } = useDroppable({ id: column.id });

  return (
    <div className="m-2 p-4 bg-gray-800/80 backdrop-blur-sm rounded-xl w-full md:w-80 lg:w-96 flex-shrink-0 flex flex-col shadow-2xl border border-gray-700/50">
      <h3 className="font-bold text-xl mb-4 text-white tracking-wide flex-shrink-0">{column.title}</h3>

      {column.id === 'column-1' && (
        <button
          onClick={onAddTaskClick}
          className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold p-2 rounded-md mb-4 transition-transform transform hover:scale-105 flex-shrink-0"
        >
          + Add New Task
        </button>
      )}

      <div ref={setNodeRef} className="flex-grow min-h-[200px] rounded-lg">
        <SortableContext items={tasks.map((t) => t.id)} strategy={verticalListSortingStrategy}>
          {tasks.map((task) => (
            <SortableTask key={task.id} task={task} columnId={column.id} />
          ))}
        </SortableContext>
      </div>
    </div>
  );
};

// Add Task Modal
const AddTaskModal = ({ isOpen, onClose, onAddTask }) => {
  const [taskContent, setTaskContent] = useState('');
  if (!isOpen) return null;

  const handleSubmit = (e) => {
    e.preventDefault();
    if (taskContent.trim()) {
      onAddTask(taskContent);
      setTaskContent('');
      onClose();
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-70 flex justify-center items-center z-50" onClick={onClose}>
      <div
        className="bg-gray-800 p-6 rounded-lg shadow-xl w-11/12 md:w-1/3 border border-gray-600"
        onClick={(e) => e.stopPropagation()}
      >
        <h2 className="text-2xl font-bold mb-4 text-white">Add a New Task</h2>
        <form onSubmit={handleSubmit}>
          <textarea
            autoFocus
            className="w-full p-2 rounded bg-gray-700 text-white border border-gray-600 focus:ring-2 focus:ring-blue-500 focus:outline-none"
            rows="3"
            placeholder="What needs to be done?"
            value={taskContent}
            onChange={(e) => setTaskContent(e.target.value)}
          />
          <div className="mt-4 flex justify-end space-x-3">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded bg-gray-600 hover:bg-gray-500 font-semibold"
            >
              Cancel
            </button>
            <button type="submit" className="px-4 py-2 rounded bg-blue-600 hover:bg-blue-500 font-semibold">
              Add Task
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

// Main Component
const HomePage = () => {
  const { board, setBoard, addTask } = useTasks();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [activeTask, setActiveTask] = useState(null);

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: { distance: 8 }
    })
  );

  const findContainer = (id) => {
    if (board.columns[id]) return id;
    return Object.keys(board.columns).find((key) => board.columns[key].taskIds.includes(id));
  };

  const handleDragStart = (event) => {
    const { active } = event;
    setActiveTask(board.tasks[active.id]);
  };

  const handleDragOver = (event) => {
    const { active, over } = event;
    if (!over || active.id === over.id) return;

    const activeContainer = findContainer(active.id);
    const overContainer = findContainer(over.id);
    if (!activeContainer || !overContainer || activeContainer === overContainer) return;

    setBoard((prev) => {
      const sourceColumn = prev.columns[activeContainer];
      const destColumn = prev.columns[overContainer];
      const sourceTaskIds = [...sourceColumn.taskIds];
      const destTaskIds = [...destColumn.taskIds];

      const [movedTask] = sourceTaskIds.splice(sourceTaskIds.indexOf(active.id), 1);
      const overIsTask = destColumn.taskIds.includes(over.id);
      const overIndex = overIsTask ? destTaskIds.indexOf(over.id) : destTaskIds.length;
      destTaskIds.splice(overIndex, 0, movedTask);

      return {
        ...prev,
        columns: {
          ...prev.columns,
          [activeContainer]: { ...sourceColumn, taskIds: sourceTaskIds },
          [overContainer]: { ...destColumn, taskIds: destTaskIds }
        }
      };
    });
  };

  const handleDragEnd = (event) => {
    const { active, over } = event;
    setActiveTask(null);
    if (!over) return;

    const activeContainer = findContainer(active.id);
    const overContainer = findContainer(over.id);
    if (activeContainer !== overContainer) return;

    const column = board.columns[activeContainer];
    const oldIndex = column.taskIds.indexOf(active.id);
    const newIndex = column.taskIds.indexOf(over.id);
    if (oldIndex !== newIndex) {
      setBoard((prev) => ({
        ...prev,
        columns: {
          ...prev.columns,
          [activeContainer]: {
            ...column,
            taskIds: arrayMove(column.taskIds, oldIndex, newIndex)
          }
        }
      }));
    }
  };

  const handleAddTask = (content) => {
    addTask(content, 'column-1');
  };

  return (
    <>
      <AddTaskModal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} onAddTask={handleAddTask} />
      <div className="flex flex-col md:flex-row p-4 space-y-4 md:space-y-0 md:space-x-4 overflow-x-auto min-h-[calc(100vh-64px)]">
        <DndContext
          sensors={sensors}
          collisionDetection={closestCorners}
          onDragStart={handleDragStart}
          onDragOver={handleDragOver}
          onDragEnd={handleDragEnd}
        >
          {board.columnOrder.map((columnId) => {
            const column = board.columns[columnId];
            const tasks = column.taskIds.map((taskId) => board.tasks[taskId]);
            return (
              <Column
                key={column.id}
                column={column}
                tasks={tasks}
                onAddTaskClick={() => setIsModalOpen(true)}
              />
            );
          })}
          <DragOverlay>
            {activeTask ? <Task task={activeTask} columnId={findContainer(activeTask.id)} /> : null}
          </DragOverlay>
        </DndContext>
      </div>
    </>
  );
};

export default HomePage;
