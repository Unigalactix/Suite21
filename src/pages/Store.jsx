import React, { useState, useEffect } from 'react';
import { useUser } from '../context/UserContext';
import { soundManager } from '../engine/SoundManager';
import './Store.css';

const ALL_TASKS = [
    { id: 1, q: "What beats a Flush?", a: ["Full House", "Straight", "Two Pair"], correct: 0, reward: 50 },
    { id: 2, q: "Blackjack pays...", a: ["1:1", "3:2", "2:1"], correct: 1, reward: 50 },
    { id: 3, q: "Dealer hits on soft...", a: ["15", "16", "17"], correct: 2, reward: 50 },
    { id: 4, q: "Best starting hand?", a: ["A-A", "K-K", "A-K"], correct: 0, reward: 50 },
    { id: 5, q: "Standard deck has... cards", a: ["50", "52", "54"], correct: 1, reward: 50 },
    { id: 6, q: "What is a 'double down'?", a: ["Hit twice", "Double bet + 1 card", "Split pair"], correct: 1, reward: 50 },
];

const Store = () => {
    const { updateBankroll } = useUser();
    const [completedToday, setCompletedToday] = useState([]);
    const [dailyTasks, setDailyTasks] = useState([]);
    const [nextRefresh, setNextRefresh] = useState(null);

    useEffect(() => {
        loadDailyTasks();
        const interval = setInterval(checkRefresh, 60000); // Check every minute
        return () => clearInterval(interval);
    }, []);

    const loadDailyTasks = () => {
        const stored = localStorage.getItem('suite21_store_data');
        const now = Date.now();

        if (stored) {
            const data = JSON.parse(stored);
            const resetTime = data.resetTime;

            // Check if 24 hours have passed
            if (now >= resetTime) {
                // Reset: Pick new random tasks
                resetDailyTasks();
            } else {
                // Use existing tasks
                setDailyTasks(data.tasks);
                setCompletedToday(data.completed || []);
                setNextRefresh(resetTime);
            }
        } else {
            // First time: Initialize
            resetDailyTasks();
        }
    };

    const resetDailyTasks = () => {
        // Pick 3 random tasks from the pool
        const shuffled = [...ALL_TASKS].sort(() => Math.random() - 0.5);
        const selected = shuffled.slice(0, 3);

        const now = Date.now();
        const resetTime = now + 24 * 60 * 60 * 1000; // 24 hours from now

        const storeData = {
            tasks: selected,
            completed: [],
            resetTime: resetTime
        };

        localStorage.setItem('suite21_store_data', JSON.stringify(storeData));
        setDailyTasks(selected);
        setCompletedToday([]);
        setNextRefresh(resetTime);
    };

    const checkRefresh = () => {
        if (nextRefresh && Date.now() >= nextRefresh) {
            resetDailyTasks();
        }
    };

    const handleAnswer = (taskId, idx, correctIdx, reward) => {
        if (completedToday.includes(taskId)) return;

        if (idx === correctIdx) {
            soundManager.playWin();
            updateBankroll(reward);

            const newCompleted = [...completedToday, taskId];
            setCompletedToday(newCompleted);

            // Update localStorage
            const stored = JSON.parse(localStorage.getItem('suite21_store_data'));
            stored.completed = newCompleted;
            localStorage.setItem('suite21_store_data', JSON.stringify(stored));

            alert(`Correct! +₮${reward}`);
        } else {
            soundManager.playBust();
            alert("Wrong! Try again tomorrow.");
        }
    };

    const getTimeRemaining = () => {
        if (!nextRefresh) return '';
        const remaining = nextRefresh - Date.now();
        const hours = Math.floor(remaining / (1000 * 60 * 60));
        const minutes = Math.floor((remaining % (1000 * 60 * 60)) / (1000 * 60));
        return `${hours}h ${minutes}m`;
    };

    return (
        <div className="store-container">
            <header>
                <h1>Token Store</h1>
                <p>Complete daily trivia to earn tokens</p>
                {nextRefresh && (
                    <div className="refresh-timer">
                        🔄 Resets in {getTimeRemaining()}
                    </div>
                )}
            </header>

            <div className="tasks-list">
                {dailyTasks.map(task => {
                    const isCompleted = completedToday.includes(task.id);
                    return (
                        <div key={task.id} className={`task-card ${isCompleted ? 'done' : ''}`}>
                            <div className="task-header">
                                <span>DAILY TRIVIA</span>
                                <span className="reward-badge">+₮{task.reward}</span>
                            </div>
                            <h3>{task.q}</h3>
                            <div className="options-grid">
                                {task.a.map((opt, i) => (
                                    <button
                                        key={i}
                                        disabled={isCompleted}
                                        onClick={() => handleAnswer(task.id, i, task.correct, task.reward)}
                                        className={isCompleted && i === task.correct ? 'correct' : ''}
                                    >
                                        {opt} {isCompleted && i === task.correct && '✓'}
                                    </button>
                                ))}
                            </div>
                            {isCompleted && <div className="completed-badge">✓ Completed</div>}
                        </div>
                    );
                })}
            </div>

            <div className="iap-section">
                <h3>Buy Tokens (Simulated)</h3>
                <div className="iap-grid">
                    <button className="iap-btn" onClick={() => updateBankroll(1000)}>
                        <div className="amount">₮1,000</div>
                        <div className="price">$0.99</div>
                    </button>
                    <button className="iap-btn" onClick={() => updateBankroll(5000)}>
                        <div className="amount">₮5,000</div>
                        <div className="price">$4.99</div>
                    </button>
                    <button className="iap-btn" onClick={() => updateBankroll(10000)}>
                        <div className="amount">₮10,000</div>
                        <div className="price">$9.99</div>
                    </button>
                </div>
            </div>
        </div>
    );
};

export default Store;
