import { Link, NavLink } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import { logout } from '../store/slices/authSlice';
import { Music, User, LogOut, MessageSquare, Calendar, Home, Menu, X } from 'lucide-react';
import { useState } from 'react';

const Header = () => {
    const { user } = useSelector((state) => state.auth);
    const dispatch = useDispatch();
    const [isMenuOpen, setIsMenuOpen] = useState(false);

    const handleLogout = () => {
        dispatch(logout());
        setIsMenuOpen(false);
    };

    const toggleMenu = () => setIsMenuOpen(!isMenuOpen);
    const closeMenu = () => setIsMenuOpen(false);

    return (
        <header className="header-main">
            <div className="container" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <Link to="/" onClick={closeMenu} style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', textDecoration: 'none', color: 'inherit', zIndex: 1002 }}>
                    <div style={{ background: 'white', color: 'black', padding: '0.4rem', borderRadius: '0.5rem', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                        <Music size={24} />
                    </div>
                    <span style={{ fontSize: '1.4rem', fontWeight: '700', letterSpacing: '-0.5px' }}>
                        Музыкальный<span style={{ color: 'var(--text-muted)' }}>Портал</span>
                    </span>
                </Link>

                <nav className="desktop-only" style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
                    <NavLink to="/" className="nav-link"><Home size={18} /> Главная</NavLink>
                    <NavLink to="/tracks" className="nav-link"><Music size={18} /> Треки</NavLink>
                    <NavLink to="/forum" className="nav-link"><MessageSquare size={18} /> Форум</NavLink>
                    <NavLink to="/events" className="nav-link"><Calendar size={18} /> События</NavLink>
                </nav>

                <div className="desktop-only" style={{ display: 'flex', gap: '0.75rem', alignItems: 'center' }}>
                    {user ? (
                        <>
                            <Link to="/profile" className="nav-link" style={{ background: 'rgba(255,255,255,0.05)', color: 'white' }}>
                                <User size={18} /> {user.username}
                            </Link>
                            <button onClick={handleLogout} className="btn" style={{ padding: '0.5rem', background: 'transparent', color: 'var(--text-muted)' }}>
                                <LogOut size={20} />
                            </button>
                        </>
                    ) : (
                        <Link to="/login" className="btn btn-primary" style={{ padding: '0.5rem 1.25rem' }}>Войти</Link>
                    )}
                </div>

                <button
                    className="mobile-only"
                    onClick={toggleMenu}
                    style={{ background: 'none', border: 'none', color: 'white', cursor: 'pointer', zIndex: 1002 }}
                >
                    {isMenuOpen ? <X size={28} /> : <Menu size={28} />}
                </button>

                <div
                    style={{
                        position: 'fixed',
                        inset: 0,
                        background: 'var(--bg-darker)',
                        zIndex: 1001,
                        display: 'flex',
                        flexDirection: 'column',
                        justifyContent: 'center',
                        alignItems: 'center',
                        gap: '2rem',
                        transition: 'transform 0.3s ease-in-out',
                        transform: isMenuOpen ? 'translateX(0)' : 'translateX(100%)',
                        padding: '2rem'
                    }}
                >
                    <nav style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem', alignItems: 'center', width: '100%' }}>
                        <NavLink to="/" onClick={closeMenu} className="nav-link" style={{ fontSize: '1.5rem' }}>Главная</NavLink>
                        <NavLink to="/tracks" onClick={closeMenu} className="nav-link" style={{ fontSize: '1.5rem' }}>Треки</NavLink>
                        <NavLink to="/forum" onClick={closeMenu} className="nav-link" style={{ fontSize: '1.5rem' }}>Форум</NavLink>
                        <NavLink to="/events" onClick={closeMenu} className="nav-link" style={{ fontSize: '1.5rem' }}>События</NavLink>
                    </nav>

                    <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', alignItems: 'center', width: '100%', marginTop: '2rem', borderTop: '1px solid var(--glass-border)', paddingTop: '2rem' }}>
                        {user ? (
                            <>
                                <Link to="/profile" onClick={closeMenu} className="nav-link" style={{ background: 'rgba(255,255,255,0.05)', color: 'white', fontSize: '1.25rem', padding: '1rem 2rem' }}>
                                    <User size={24} /> {user.username}
                                </Link>
                                <button onClick={handleLogout} className="btn" style={{ padding: '1rem', background: 'transparent', color: 'var(--destructive)', fontSize: '1.25rem' }}>
                                    <LogOut size={24} /> Выйти
                                </button>
                            </>
                        ) : (
                            <Link to="/login" onClick={closeMenu} className="btn btn-primary" style={{ padding: '1rem 3rem', fontSize: '1.25rem' }}>Войти</Link>
                        )}
                    </div>
                </div>
            </div>
        </header>
    );
};

export default Header;
