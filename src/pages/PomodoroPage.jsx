import React, { useState, useEffect } from 'react';
import { Play, Pause, RotateCcw } from 'lucide-react';

const PomodoroPage = () => {
    // Default durations in minutes
    const WORK_MINS = 25;
    const BREAK_MINS = 5;
    const LONG_BREAK_MINS = 30;

    // mode can be: 'work', 'break', 'longBreak'
    const [mode, setMode] = useState('work');
    const [time, setTime] = useState(WORK_MINS * 60);
    const [isActive, setIsActive] = useState(false);

    // Handles ticking down the timer and switching modes automatically
    useEffect(() => {
        let interval = null;

        if (isActive && time > 0) {
            interval = setInterval(() => {
                setTime(prevTime => prevTime - 1);
            }, 1000);
        } else if (time === 0) {
            setIsActive(false);

            // Simple auto-switch: work → break, break → work
            if (mode === 'work') {
                setMode('break');
                setTime(BREAK_MINS * 60);
            } else {
                setMode('work');
                setTime(WORK_MINS * 60);
            }
        }

        return () => clearInterval(interval);
    }, [isActive, time, mode]);

    // Play/pause toggle
    const toggleTimer = () => {
        setIsActive(!isActive);
    };

    // Reset to the start of the current mode
    const resetTimer = () => {
        setIsActive(false);
        switch (mode) {
            case 'work':
                setTime(WORK_MINS * 60);
                break;
            case 'break':
                setTime(BREAK_MINS * 60);
                break;
            case 'longBreak':
                setTime(LONG_BREAK_MINS * 60);
                break;
            default:
                setTime(WORK_MINS * 60);
        }
    };

    // Switches to a new mode manually
    const selectMode = (newMode, newTime) => {
        setIsActive(false);
        setMode(newMode);
        setTime(newTime * 60);
    };

    // Converts seconds into MM:SS format
    const formatTime = (seconds) => {
        const mins = Math.floor(seconds / 60);
        const secs = seconds % 60;
        return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
    };
    
    // Progress circle math
    const totalDuration = (mode === 'work' ? WORK_MINS : (mode === 'longBreak' ? LONG_BREAK_MINS : BREAK_MINS)) * 60;
    const progress = (totalDuration - time) / totalDuration;
    const circumference = 2 * Math.PI * 140; // Circle radius is 140
    const strokeDashoffset = circumference * (1 - progress);

    return (
        <div 
            className="relative h-[calc(100vh-64px)] w-full flex flex-col justify-center items-center bg-cover bg-center"
            style={{ backgroundImage: "url('https://i.pinimg.com/736x/68/fe/98/68fe984b7e7f1d8afd7b910b484d056a.jpg')" }}
        >
            {/* Dark overlay so text shows up better */}
            <div className="absolute inset-0 bg-black/50"></div>

            {/* Main box */}
            <div className="relative z-10 flex flex-col items-center p-8 bg-gray-900/70 backdrop-blur-md rounded-2xl shadow-2xl border border-gray-700/50">
                
                {/* Mode buttons */}
                <div className="flex space-x-2 md:space-x-4 mb-8">
                    <button 
                        onClick={() => selectMode('work', WORK_MINS)} 
                        className={`px-4 py-2 rounded-lg font-semibold transition ${mode === 'work' ? 'bg-blue-600 text-white' : 'bg-gray-700 hover:bg-gray-600'}`}
                    >
                        Pomodoro
                    </button>
                    <button 
                        onClick={() => selectMode('break', BREAK_MINS)} 
                        className={`px-4 py-2 rounded-lg font-semibold transition ${mode === 'break' ? 'bg-blue-600 text-white' : 'bg-gray-700 hover:bg-gray-600'}`}
                    >
                        Short Break
                    </button>
                    <button 
                        onClick={() => selectMode('longBreak', LONG_BREAK_MINS)} 
                        className={`px-4 py-2 rounded-lg font-semibold transition ${mode === 'longBreak' ? 'bg-blue-600 text-white' : 'bg-gray-700 hover:bg-gray-600'}`}
                    >
                        Long Break
                    </button>
                </div>

                {/* Timer circle */}
                <div className="relative w-80 h-80 flex justify-center items-center">
                    <svg className="absolute w-full h-full transform -rotate-90">
                        <circle cx="50%" cy="50%" r="140" stroke="rgba(255, 255, 255, 0.1)" strokeWidth="15" fill="transparent" />
                        <circle
                            cx="50%"
                            cy="50%"
                            r="140"
                            stroke="#4299E1"
                            strokeWidth="15"
                            fill="transparent"
                            strokeDasharray={circumference}
                            strokeDashoffset={strokeDashoffset}
                            strokeLinecap="round"
                            className="transition-all duration-1000 ease-linear"
                        />
                    </svg>
                    <span className="text-6xl font-bold text-white tracking-wider">{formatTime(time)}</span>
                </div>

                {/* Control buttons */}
                <div className="flex items-center space-x-8 mt-8">
                    <button 
                        onClick={resetTimer} 
                        className="p-4 bg-gray-700 hover:bg-gray-600 rounded-full transition-transform transform hover:scale-110"
                    >
                        <RotateCcw size={28} />
                    </button>
                    <button 
                        onClick={toggleTimer} 
                        className="p-5 bg-blue-600 hover:bg-blue-700 rounded-full text-white shadow-lg transition-transform transform hover:scale-110"
                    >
                        {isActive ? <Pause size={40} /> : <Play size={40} className="ml-1" />}
                    </button>
                </div>
            </div>
        </div>
    );
};

export default PomodoroPage;
