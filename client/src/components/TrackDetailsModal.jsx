import React, { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { useDispatch, useSelector } from 'react-redux';
import { getTrackById, createTrackReview, deleteTrackReview } from '../store/slices/musicSlice';
import { X, Plus, MessageSquare, Star, Trash2 } from 'lucide-react';
import PlaylistModal from './PlaylistModal';

const TrackDetailsModal = ({ track, onClose, onReviewChange }) => {
    const dispatch = useDispatch();
    const { user } = useSelector((state) => state.auth);
    const { currentTrack: fullTrack, loading } = useSelector((state) => state.music);
    const [reviewRating, setReviewRating] = useState(5);
    const [reviewComment, setReviewComment] = useState('');
    const [playlistTrackId, setPlaylistTrackId] = useState(null);

    useEffect(() => {
        dispatch(getTrackById(track._id));
    }, [dispatch, track._id]);

    const handleAddReview = async (e) => {
        e.preventDefault();
        const result = await dispatch(createTrackReview({
            trackId: track._id,
            rating: reviewRating,
            comment: reviewComment
        }));

        if (createTrackReview.fulfilled.match(result)) {
            setReviewComment('');
            setReviewRating(5);
            dispatch(getTrackById(track._id));
            if (onReviewChange) onReviewChange();
        } else {
            console.error(result.payload || 'Ошибка добавления отзыва');
        }
    };

    const handleDeleteReview = async (reviewId) => {
        const result = await dispatch(deleteTrackReview({
            trackId: track._id,
            reviewId
        }));

        if (deleteTrackReview.fulfilled.match(result)) {
            dispatch(getTrackById(track._id));
            if (onReviewChange) onReviewChange();
        } else {
            console.error(result.payload || 'Ошибка удаления отзыва');
        }
    };

    const displayTrack = fullTrack || track;

    return createPortal(
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.95)', zIndex: 9999, display: 'flex', alignItems: 'center', justifyContent: 'center' }} onClick={onClose}>
            <div className="glass-card" style={{ width: '800px', maxWidth: '95vw', maxHeight: '90vh', overflowY: 'auto', padding: '0', cursor: 'default', background: 'var(--bg-dark)' }} onClick={(e) => e.stopPropagation()}>
                <div style={{ position: 'relative', height: '300px' }}>
                    <img src={displayTrack.coverUrl} alt={displayTrack.title} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                    <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(to top, rgba(0,0,0,0.9), transparent)' }} />
                    <button
                        onClick={onClose}
                        style={{ position: 'absolute', top: '1rem', right: '1rem', background: 'rgba(0,0,0,0.5)', border: 'none', color: 'white', borderRadius: '50%', padding: '0.5rem', cursor: 'pointer' }}
                    >
                        <X size={24} />
                    </button>
                    <div style={{ position: 'absolute', bottom: '2rem', left: '2rem' }}>
                        <h1 style={{ fontSize: '2.5rem', marginBottom: '0.5rem' }}>{displayTrack.title}</h1>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', color: 'var(--text-muted)' }}>
                            <span style={{ fontSize: '1.25rem', color: 'white' }}>{displayTrack.artist}</span>
                            <span>•</span>
                            <span>{displayTrack.genre || 'Pop'}</span>
                        </div>
                    </div>
                </div>

                <div style={{ padding: '2rem' }}>
                    <div style={{ display: 'flex', gap: '1rem', marginBottom: '2rem' }}>
                        <button
                            className="btn btn-primary"
                            style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}
                            onClick={() => setPlaylistTrackId(displayTrack._id)}
                        >
                            <Plus size={20} /> Добавить в плейлист
                        </button>
                    </div>

                    <h3 style={{ marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                        <MessageSquare size={20} /> Отзывы и оценки
                    </h3>

                    {user && (
                        <form onSubmit={handleAddReview} style={{ background: 'rgba(255,255,255,0.05)', padding: '1.5rem', borderRadius: '1rem', marginBottom: '2rem' }}>
                            <h5 style={{ marginBottom: '1rem' }}>Оставить отзыв</h5>
                            <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '1rem' }}>
                                {[1, 2, 3, 4, 5].map((star) => (
                                    <button
                                        key={star}
                                        type="button"
                                        onClick={() => setReviewRating(star)}
                                        style={{ background: 'none', border: 'none', cursor: 'pointer', color: star <= reviewRating ? 'white' : '#4b5563' }}
                                    >
                                        <Star fill={star <= reviewRating ? 'white' : 'none'} size={24} />
                                    </button>
                                ))}
                            </div>
                            <textarea
                                value={reviewComment}
                                onChange={(e) => setReviewComment(e.target.value)}
                                placeholder="Напишите ваш отзыв..."
                                style={{ width: '100%', background: 'rgba(0,0,0,0.3)', border: '1px solid var(--glass-border)', borderRadius: '0.5rem', padding: '0.75rem', color: 'white', minHeight: '80px', marginBottom: '1rem' }}
                                required
                            />
                            <button type="submit" className="btn btn-primary">Отправить</button>
                        </form>
                    )}

                    <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                        {loading ? (
                            <p style={{ color: 'var(--text-muted)', textAlign: 'center', padding: '1rem' }}>Загрузка отзывов...</p>
                        ) : displayTrack.reviews && displayTrack.reviews.length > 0 ? (
                            displayTrack.reviews.map((review, idx) => (
                                <div key={idx} style={{ background: 'rgba(255,255,255,0.03)', padding: '1rem', borderRadius: '0.5rem' }}>
                                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
                                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                                            <span style={{ fontWeight: 'bold' }}>{review.user?.username || 'Пользователь'}</span>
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
                                        <div style={{ color: 'white', fontSize: '0.9rem' }}>{'★'.repeat(review.rating)}</div>
                                    </div>
                                    <p style={{ color: 'var(--text-muted)', fontSize: '0.95rem' }}>{review.content || review.comment}</p>
                                </div>
                            ))
                        ) : (
                            <p style={{ color: 'var(--text-muted)' }}>Пока нет отзывов. Будьте первыми!</p>
                        )}
                    </div>
                </div>
            </div>
            {playlistTrackId && (
                <PlaylistModal trackId={playlistTrackId} onClose={() => setPlaylistTrackId(null)} />
            )}
        </div>,
        document.body
    );
};

export default TrackDetailsModal;
