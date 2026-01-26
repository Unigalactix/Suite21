import React from 'react';
import './HelpModal.css';

const HelpModal = ({ onClose }) => {
    return (
        <div className="help-modal-overlay" onClick={onClose}>
            <div className="help-modal" onClick={(e) => e.stopPropagation()}>
                <button className="close-btn" onClick={onClose}>×</button>

                <h2>♠️ Blackjack Rules</h2>

                <div className="help-section">
                    <h3>Objective</h3>
                    <p>Beat the dealer by getting as close to 21 as possible without going over.</p>
                </div>

                <div className="help-section">
                    <h3>Card Values</h3>
                    <ul>
                        <li><strong>Number cards:</strong> Face value (2-10)</li>
                        <li><strong>Face cards:</strong> Worth 10 (J, Q, K)</li>
                        <li><strong>Aces:</strong> Worth 1 or 11 (your choice)</li>
                    </ul>
                </div>

                <div className="help-section">
                    <h3>How to Play</h3>
                    <ol>
                        <li>Place your bet using chips</li>
                        <li>You and the dealer each get 2 cards</li>
                        <li>One dealer card is face-down (hidden)</li>
                        <li>Choose to HIT (take another card) or STAND (keep your hand)</li>
                        <li>Dealer reveals hidden card and plays by fixed rules</li>
                    </ol>
                </div>

                <div className="help-section">
                    <h3>Dealer Rules</h3>
                    <p>Dealer must hit on 16 or less, and stand on 17 or more.</p>
                </div>

                <div className="help-section">
                    <h3>Winning</h3>
                    <ul>
                        <li><strong>Blackjack:</strong> Ace + 10-value card (pays 3:2)</li>
                        <li><strong>Win:</strong> Higher total than dealer without busting (pays 1:1)</li>
                        <li><strong>Push:</strong> Same total as dealer (bet returned)</li>
                        <li><strong>Lose:</strong> Lower total or you bust (lose bet)</li>
                    </ul>
                </div>

                <div className="help-section">
                    <h3>Actions</h3>
                    <ul>
                        <li><strong>HIT:</strong> Take another card</li>
                        <li><strong>STAND:</strong> Keep your current hand</li>
                        <li><strong>DOUBLE (coming soon):</strong> Double your bet and take one final card</li>
                        <li><strong>SPLIT (coming soon):</strong> Split pairs into separate hands</li>
                    </ul>
                </div>

                <div className="help-tips">
                    <h3>💡 Tips</h3>
                    <p>• Always stand on 17 or higher</p>
                    <p>• Hit on 11 or lower</p>
                    <p>• Watch your accuracy rating for optimal strategy feedback</p>
                </div>
            </div>
        </div>
    );
};

export default HelpModal;
