import React from 'react';
import { NavLink } from 'react-router-dom';
import { useUser } from '../context/UserContext';
import './NavBar.css';

const NavBar = () => {
    const { user } = useUser();
    if (!user) return null;

    return (
        <nav className="navbar">
            <div className="nav-logo">Suite21</div>
            <div className="nav-links">
                <NavLink to="/" className={({ isActive }) => isActive ? "nav-item active" : "nav-item"}>Lobby</NavLink>
                <NavLink to="/friends" className="nav-item">Friends</NavLink>
                <NavLink to="/rooms" className="nav-item">Rooms</NavLink>
                <NavLink to="/profile" className="nav-item">Stats</NavLink>
                <NavLink to="/store" className="nav-item store-link">Earn ₮</NavLink>
            </div>
            <div className="nav-user">
                <span>{user.avatar || '😎'}</span>
                <span className="balance">₮{user.bankroll}</span>
            </div>
        </nav>
    );
};

export default NavBar;
