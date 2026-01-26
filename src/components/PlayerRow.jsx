import React from 'react';
import PropTypes from 'prop-types';
import './PlayerRow.css';

const PlayerRow = ({ players, currentPlayerId, activePlayerId }) => {
    return (
        <div className="player-row">
            {players.map((player) => (
                <div
                    key={player.id}
                    className={`player-avatar-item ${activePlayerId === player.id ? 'active' : ''}`}
                >
                    {/* Avatar */}
                    <div className="avatar-wrapper">
                        <div className="avatar-circle">
                            {player.avatar || '👤'}
                        </div>
                        {player.online && <div className="online-indicator"></div>}
                    </div>

                    {/* Name */}
                    <div className="player-name">{player.username}</div>

                    {/* Chips */}
                    <div className="player-chips">₮{player.bankroll}</div>
                </div>
            ))}
        </div>
    );
};

PlayerRow.propTypes = {
    players: PropTypes.arrayOf(PropTypes.shape({
        id: PropTypes.string.isRequired,
        username: PropTypes.string.isRequired,
        bankroll: PropTypes.number.isRequired,
        avatar: PropTypes.string,
        online: PropTypes.bool,
    })).isRequired,
    currentPlayerId: PropTypes.string,
    activePlayerId: PropTypes.string,
};

export default PlayerRow;
