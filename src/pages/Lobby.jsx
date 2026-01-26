import React from 'react';
import { Link } from 'react-router-dom';
import './Lobby.css';

const TableCard = ({ title, minBet, players }) => (
    <Link to={`/table/${minBet}`} className="table-card">
        <div className="table-info">
            <h3>{title}</h3>
            <div className="table-meta">Min ₮{minBet} • {players} Playing</div>
        </div>
        <div className="join-arrow">→</div>
    </Link>
);

const Lobby = () => {
    return (
        <div className="lobby-container">
            <header className="lobby-header">
                <h1>Live Tables</h1>
                <p>Select your stakes</p>
            </header>

            <div className="tables-grid">
                <TableCard title="Rookie Table" minBet={5} players={128} />
                <TableCard title="High Rollers" minBet={25} players={42} />
                <TableCard title="Whale Lounge" minBet={100} players={8} />
                <TableCard title="VIP Suite" minBet={500} players={2} />
            </div>
        </div>
    );
};

export default Lobby;
