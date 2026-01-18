import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';

import { useDispatch, useSelector } from 'react-redux';
import { getEventById, registerForEvent, createEventReview, deleteEventReview } from '../store/slices/eventSlice';
import { Calendar as CalendarIcon, MapPin, Users, ArrowLeft, MessageSquare, Trash2 } from 'lucide-react';

const EventDetails = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const dispatch = useDispatch();
    const { currentEvent: event, loading, error } = useSelector((state) => state.events);
    const { user } = useSelector((state) => state.auth);

    const [reviewData, setReviewData] = useState({ rating: 5, comment: '' });
    const [showReviewForm, setShowReviewForm] = useState(false);

    useEffect(() => {
        dispatch(getEventById(id));
    }, [dispatch, id]);

    const handleRegister = async () => {
        const result = await dispatch(registerForEvent(id));
        if (!registerForEvent.fulfilled.match(result)) {
            console.error(result.payload || 'Ошибка регистрации');
        }
    };

    const handleDeleteReview = async (reviewId) => {
        const result = await dispatch(deleteEventReview({ eventId: id, reviewId }));
        if (!deleteEventReview.fulfilled.match(result)) {
            console.error(result.payload || 'Ошибка удаления отзыва');
        }
    };

    const handleAddReview = async (e) => {
        e.preventDefault();
        const result = await dispatch(createEventReview({ eventId: id, rating: reviewData.rating, comment: reviewData.comment }));
        if (createEventReview.fulfilled.match(result)) {
            setReviewData({ rating: 5, comment: '' });
            setShowReviewForm(false);
            dispatch(getEventById(id));
        } else {
            console.error(result.payload || 'Ошибка добавления отзыва');
        }
    };

    if (loading) return <div>Загрузка...</div>;
    if (error) return <div>Ошибка: {error}</div>;
    if (!event) return <div>Событие не найдено</div>;

    return (
        <div className="animate-fade-in">
            <button
                onClick={() => navigate('/events')}
                style={{ background: 'none', border: 'none', color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1.5rem', cursor: 'pointer' }}
            >
                <ArrowLeft size={18} /> Назад к списку
            </button>

            <div className="glass-card">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '2rem' }}>
                    <div>
                        <div style={{ background: 'rgba(255,255,255,0.1)', color: 'white', border: '1px solid var(--glass-border)', padding: '0.25rem 0.75rem', borderRadius: '1rem', display: 'inline-block', fontSize: '0.875rem', fontWeight: 'bold', marginBottom: '1rem' }}>
                            {new Date(event.date).toLocaleDateString('ru-RU', { month: 'long', day: 'numeric', year: 'numeric', hour: '2-digit', minute: '2-digit' })}
                        </div>
                        <h1 style={{ fontSize: '2rem', marginBottom: '1rem' }}>{event.title}</h1>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', color: 'var(--text-muted)' }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                                <MapPin size={18} className="text-primary" />
                                <span>{event.location}</span>
                            </div>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                                <CalendarIcon size={18} className="text-secondary" />
                                <span>{event.venue}</span>
                            </div>
                        </div>
                    </div>

                    <div style={{ textAlign: 'center' }}>
                        <div style={{ background: 'var(--glass)', padding: '1rem', borderRadius: '1rem', marginBottom: '1rem' }}>
                            <Users size={24} style={{ display: 'block', margin: '0 auto 0.5rem' }} />
                            <span style={{ fontSize: '1.25rem', fontWeight: 'bold' }}>{event.attendees.length}</span>
                            <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>участников</div>
                        </div>

                        {user ? (
                            <button
                                className="btn btn-primary"
                                style={{ width: '100%' }}
                                onClick={handleRegister}
                            >
                                {event.attendees.includes(user._id) ? 'Вы идете' : 'Пойти'}
                            </button>
                        ) : (
                            <div style={{ fontSize: '0.875rem', color: 'var(--text-muted)' }}>Войдите для регистрации</div>
                        )}
                    </div>
                </div>

                <div style={{ marginBottom: '3rem' }}>
                    <h3 style={{ marginBottom: '1rem' }}>О событии</h3>
                    <p style={{ color: 'var(--text-muted)', lineHeight: '1.6' }}>{event.description}</p>
                </div>

                <div style={{ borderTop: '1px solid var(--glass-border)', paddingTop: '2rem' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
                        <h3 style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                            <MessageSquare size={24} /> Отзывы и обсуждение ({event.reviews?.length || 0})
                        </h3>
                        {user && !event.reviews?.find(r => r && r.user === user._id) && (
                            <button
                                onClick={() => setShowReviewForm(!showReviewForm)}
                                className="btn btn-primary"
                                style={{ fontSize: '0.875rem', padding: '0.5rem 1rem' }}
                            >
                                {showReviewForm ? 'Отмена' : 'Написать отзыв'}
                            </button>
                        )}
                    </div>

                    {showReviewForm && (
                        <form onSubmit={handleAddReview} style={{ marginBottom: '2rem', background: 'var(--glass)', padding: '1.5rem', borderRadius: '1rem', border: '1px solid var(--glass-border)' }}>
                            <div style={{ marginBottom: '1rem' }}>
                                <label style={{ display: 'block', marginBottom: '0.5rem', color: 'var(--text-muted)' }}>Оценка</label>
                                <select
                                    value={reviewData.rating}
                                    onChange={(e) => setReviewData({ ...reviewData, rating: e.target.value })}
                                    style={{ width: '100%', background: 'rgba(0,0,0,0.3)', color: 'white', border: '1px solid var(--glass-border)', padding: '0.75rem', borderRadius: '0.5rem' }}
                                >
                                    <option value="5">5 - Отлично</option>
                                    <option value="4">4 - Хорошо</option>
                                    <option value="3">3 - Нормально</option>
                                    <option value="2">2 - Плохо</option>
                                    <option value="1">1 - Ужасно</option>
                                </select>
                            </div>
                            <div style={{ marginBottom: '1rem' }}>
                                <label style={{ display: 'block', marginBottom: '0.5rem', color: 'var(--text-muted)' }}>Комментарий</label>
                                <textarea
                                    placeholder="Поделитесь своими впечатлениями..."
                                    value={reviewData.comment}
                                    onChange={(e) => setReviewData({ ...reviewData, comment: e.target.value })}
                                    style={{ width: '100%', background: 'rgba(0,0,0,0.3)', color: 'white', border: '1px solid var(--glass-border)', padding: '0.75rem', borderRadius: '0.5rem', minHeight: '100px' }}
                                    required
                                />
                            </div>
                            <button type="submit" className="btn btn-primary">Отправить отзыв</button>
                        </form>
                    )}

                    <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                        {event.reviews?.length > 0 ? (
                            event.reviews.filter(r => r).map((review, idx) => (
                                <div key={idx} className="glass-card" style={{ padding: '1.5rem' }}>
                                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
                                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                                            <span style={{ fontWeight: 'bold', color: 'var(--secondary)' }}>{review.user?.username || 'Пользователь'}</span>
                                            {(user?.role === 'admin' || user?._id === review.user?._id) && (
                                                <button
                                                    onClick={(e) => { e.stopPropagation(); handleDeleteReview(review._id); }}
                                                    style={{ background: 'none', border: 'none', color: '#ef4444', cursor: 'pointer', padding: '0.25rem', display: 'flex', alignItems: 'center' }}
                                                    title="Удалить отзыв"
                                                >
                                                    <Trash2 size={14} />
                                                </button>
                                            )}
                                        </div>
                                        <div style={{ color: 'white', display: 'flex', alignItems: 'center', gap: '0.25rem' }}>{'★'.repeat(review.rating)}</div>
                                    </div>
                                    <p style={{ color: 'var(--text-muted)' }}>{review.content}</p>
                                </div>
                            ))
                        ) : (
                            <p style={{ textAlign: 'center', color: 'var(--text-muted)', padding: '2rem' }}>Пока никто не оставил отзыв. Будьте первым!</p>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default EventDetails;
