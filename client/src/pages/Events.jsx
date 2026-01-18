import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { getEvents, registerForEvent, createEvent, deleteEvent } from '../store/slices/eventSlice';
import { Calendar as CalendarIcon, MapPin, Users, Trash2 } from 'lucide-react';

const Events = () => {
    const navigate = useNavigate();
    const dispatch = useDispatch();
    const { events } = useSelector((state) => state.events);
    const { user } = useSelector((state) => state.auth);
    const [formData, setFormData] = useState({
        title: '',
        description: '',
        date: '',
        location: '',
        venue: ''
    });

    const [showForm, setShowForm] = useState(false);

    useEffect(() => {
        dispatch(getEvents());
    }, [dispatch]);

    const handleRegister = async (e, id) => {
        e.stopPropagation();
        const result = await dispatch(registerForEvent(id));
        if (!registerForEvent.fulfilled.match(result)) {
            console.error(result.payload || 'Ошибка регистрации');
        }
    };

    const handleDelete = async (e, id) => {
        e.stopPropagation();
        const result = await dispatch(deleteEvent(id));
        if (!deleteEvent.fulfilled.match(result)) {
            console.error(result.payload || 'Ошибка удаления');
        }
    };

    const handleCreate = async (e) => {
        e.preventDefault();
        const result = await dispatch(createEvent(formData));
        if (createEvent.fulfilled.match(result)) {
            setFormData({ title: '', description: '', date: '', location: '', venue: '' });
            setShowForm(false);
        } else {
            console.error(result.payload || 'Ошибка создания события');
        }
    };

    return (
        <main className="animate-fade-in">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
                <h2 style={{ marginBottom: 0 }}>Календарь музыкальных событий</h2>
                {user?.role === 'admin' && (
                    <button className="btn btn-primary" onClick={() => setShowForm(!showForm)}>
                        {showForm ? 'Отмена' : 'Создать событие'}
                    </button>
                )}
            </div>

            {showForm && (
                <section className="glass-card animate-fade-in" style={{ marginBottom: '2rem' }}>
                    <form onSubmit={handleCreate} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                        <input
                            type="text"
                            placeholder="Название события"
                            value={formData.title}
                            onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                            style={{ background: 'var(--glass)', border: '1px solid var(--glass-border)', padding: '0.75rem', borderRadius: '0.5rem', color: 'white' }}
                            required
                        />
                        <textarea
                            placeholder="Описание"
                            value={formData.description}
                            onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                            style={{ background: 'var(--glass)', border: '1px solid var(--glass-border)', padding: '0.75rem', borderRadius: '0.5rem', color: 'white', minHeight: '100px' }}
                            required
                        />
                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                            <input
                                type="datetime-local"
                                value={formData.date}
                                onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                                style={{ background: 'var(--glass)', border: '1px solid var(--glass-border)', padding: '0.75rem', borderRadius: '0.5rem', color: 'white' }}
                                required
                            />
                            <input
                                type="text"
                                placeholder="Место проведения (Город)"
                                value={formData.location}
                                onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                                style={{ background: 'var(--glass)', border: '1px solid var(--glass-border)', padding: '0.75rem', borderRadius: '0.5rem', color: 'white' }}
                                required
                            />
                        </div>
                        <input
                            type="text"
                            placeholder="Площадка (Venue)"
                            value={formData.venue}
                            onChange={(e) => setFormData({ ...formData, venue: e.target.value })}
                            style={{ background: 'var(--glass)', border: '1px solid var(--glass-border)', padding: '0.75rem', borderRadius: '0.5rem', color: 'white' }}
                            required
                        />
                        <button type="submit" className="btn btn-primary">Опубликовать</button>
                    </form>
                </section>
            )}

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: '2rem' }}>
                {events.map(event => (
                    <article
                        key={event._id}
                        className="glass-card hover:bg-white/5 transition-all cursor-pointer"
                        style={{ position: 'relative' }}
                        onClick={() => navigate(`/events/${event._id}`)}
                    >
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '1.5rem' }}>
                            <div>
                                <div style={{ background: 'var(--primary-glow)', color: 'var(--primary)', padding: '0.25rem 0.75rem', borderRadius: '1rem', display: 'inline-block', fontSize: '0.75rem', fontWeight: 'bold', marginBottom: '0.5rem' }}>
                                    {new Date(event.date).toLocaleDateString('ru-RU', { month: 'long', day: 'numeric', year: 'numeric', hour: '2-digit', minute: '2-digit' })}
                                </div>
                                <h3 style={{ fontSize: '1.25rem' }}>{event.title}</h3>
                            </div>
                            <div style={{ background: 'var(--glass)', padding: '0.5rem', borderRadius: '0.5rem', textAlign: 'center' }}>
                                <Users size={18} style={{ display: 'block', margin: '0 auto 0.25rem' }} />
                                <span style={{ fontSize: '0.75rem', fontWeight: 'bold' }}>{event.attendees.length}</span>
                            </div>
                        </div>

                        <p style={{ color: 'var(--text-muted)', fontSize: '0.875rem', marginBottom: '1.5rem' }}>{event.description}</p>

                        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', marginBottom: '1.5rem' }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.875rem', color: 'var(--text-muted)' }}>
                                <MapPin size={16} className="text-primary" />
                                <span>{event.location}</span>
                            </div>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.875rem', color: 'var(--text-muted)' }}>
                                <CalendarIcon size={16} className="text-secondary" />
                                <span>{event.venue}</span>
                            </div>
                        </div>

                        {user ? (
                            <button
                                className="btn btn-primary"
                                style={{ width: '100%' }}
                                onClick={(e) => handleRegister(e, event._id)}
                            >
                                {event.attendees.includes(user._id) ? 'Вы зарегистрированы' : 'Регистрация'}
                            </button>
                        ) : (
                            <div style={{ textAlign: 'center', fontSize: '0.875rem', color: 'var(--text-muted)' }}>Войдите для регистрации</div>
                        )}

                        {user?.role === 'admin' && (
                            <button
                                onClick={(e) => handleDelete(e, event._id)}
                                style={{
                                    position: 'absolute',
                                    top: '1rem',
                                    right: '1rem',
                                    background: 'rgba(239, 68, 68, 0.1)',
                                    border: '1px solid rgba(239, 68, 68, 0.2)',
                                    color: '#ef4444',
                                    borderRadius: '0.5rem',
                                    padding: '0.5rem',
                                    cursor: 'pointer',
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    zIndex: 10,
                                    transition: 'all 0.2s ease'
                                }}
                                title="Удалить событие"
                            >
                                <Trash2 size={20} />
                            </button>
                        )}


                    </article>
                ))}
            </div>
        </main>
    );
};

export default Events;
