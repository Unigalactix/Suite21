import React, { useState } from 'react';
import { useUser } from '../context/UserContext';
import { soundManager } from '../engine/SoundManager';
import './Store.css';

const TASKS = [
    { id: 1, q: "What beats a Flush?", a: ["Full House", "Straight", "Two Pair"], correct: 0, reward: 50 },
    { id: 2, q: "Blackjack pays...", a: ["1:1", "3:2", "2:1"], correct: 1, reward: 50 },
    { id: 3, q: "Dealer hits on soft...", a: ["15", "16", "17"], correct: 2, reward: 50 },
];

const Store = () => {
    const { updateBankroll } = useUser();
    const [completed, setCompleted] = useState([]);

    const handleAnswer = (taskId, idx, correctIdx, reward) => {
        if (completed.includes(taskId)) return;

        if (idx === correctIdx) {
            soundManager.playWin();
            updateBankroll(reward);
            setCompleted([...completed, taskId]);
            alert(`Correct! +₮${reward}`);
        } else {
            soundManager.playBust();
            alert("Wrong! Try again later.");
        }
    };

    return (
        <div className="store-container">
            <header>
                <h1>Token Store</h1>
                <p>Complete tasks to refill your stash.</p>
            </header>

            <div className="tasks-list">
                {TASKS.map(task => (
                    <div key={task.id} className={`task-card ${completed.includes(task.id) ? 'done' : ''}`}>
                        <div className="task-header">
                            <span>POKER TRIVIA</span>
                            <span className="reward-badge">+₮{task.reward}</span>
                        </div>
                        <h3>{task.q}</h3>
                        <div className="options-grid">
                            {task.a.map((opt, i) => (
                                <button
                                    key={i}
                                    disabled={completed.includes(task.id)}
                                    onClick={() => handleAnswer(task.id, i, task.correct, task.reward)}
                                >
                                    {opt}
                                </button>
                            ))}
                        </div>
                    </div>
                ))}
            </div>

            <div className="iap-section">
                <h3>Buy Allocations (Simulated)</h3>
                <div className="iap-grid">
                    <button className="iap-btn" onClick={() => updateBankroll(1000)}>
                        <div className="amount">₮1,000</div>
                        <div className="price">$0.99</div>
                    </button>
                    <button className="iap-btn" onClick={() => updateBankroll(5000)}>
                        <div className="amount">₮5,000</div>
                        <div className="price">$4.99</div>
                    </button>
                </div>
            </div>
        </div>
    );
};

export default Store;
