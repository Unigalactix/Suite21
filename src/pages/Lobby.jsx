import React from 'react';
import { Link } from 'react-router-dom';
import './Lobby.css';

const TableCard = ({ title, minBet }) => (
    <Link to={`/table/${minBet}`} className="table-card">
        <div className="table-info">
            <h3>{title}</h3>
            <div className="table-meta">Min ₮{minBet}</div>
        </div>
        <div className="join-arrow">→</div>
    </Link>
);

const Lobby = () => {
    return (
        <div className="lobby-container">
            <header className="lobby-header">
                <h1>Tables</h1>
            </header>

            <div className="tables-grid">
                <TableCard title="Rookie" minBet={5} />
                <TableCard title="High Rollers" minBet={25} />
                <TableCard title="Whale Lounge" minBet={100} />
                <TableCard title="VIP Suite" minBet={500} />
            </div>
        </div>
    );
};

export default Lobby;
