import React from 'react';
import { NavLink } from 'react-router-dom';
import { useUser } from '../context/UserContext';
import './NavBar.css';

const Navbar = () => {
    const { user } = useUser();

    return (
        <nav className="navbar">
            <NavLink to="/" className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}>
                <span className="nav-icon icon-home"></span>
                <span>Home</span>
            </NavLink>
            <NavLink to="/rooms" className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}>
                <span className="nav-icon icon-rooms"></span>
                <span>Rooms</span>
            </NavLink>
            <NavLink to="/friends" className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}>
                <span className="nav-icon icon-friends"></span>
                <span>Friends</span>
            </NavLink>
            <NavLink to="/store" className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}>
                <span className="nav-icon icon-shop"></span>
                <span>Shop</span>
            </NavLink>
            <NavLink to="/profile" className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}>
                <span className="nav-icon">{user?.avatar || '👤'}</span>
                <span>Profile</span>
            </NavLink>
        </nav>
    );
};

export default Navbar;
