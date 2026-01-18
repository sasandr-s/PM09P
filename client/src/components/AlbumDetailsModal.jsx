import React, { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { useDispatch, useSelector } from 'react-redux';
import { X, Disc, Plus, Trash2, MessageSquare, Star, ListMusic } from 'lucide-react';
import { getAlbumById, addAlbumReview, deleteAlbumReview, addTrackToAlbum, removeTrackFromAlbum } from '../store/slices/musicSlice';
import api from '../api/axiosConfig';

const AlbumDetailsModal = ({ album, onClose, onUpdate }) => {
    const dispatch = useDispatch();
    const { user } = useSelector((state) => state.auth);
    const { currentAlbum, loading } = useSelector((state) => state.music);

    const [isAddingTrackToAlbum, setIsAddingTrackToAlbum] = useState(false);
    const [addTrackSearch, setAddTrackSearch] = useState('');
    const [allAvailableTracks, setAllAvailableTracks] = useState([]);

    const [albumRating, setAlbumRating] = useState(5);
    const [albumComment, setAlbumComment] = useState('');

    const displayAlbum = currentAlbum || album;

    useEffect(() => {
        if (album?._id) {
            dispatch(getAlbumById(album._id));
        }
    }, [dispatch, album]);

    useEffect(() => {
        const fetchAllTracksForAdding = async () => {
            try {
                const response = await api.get(`/music/tracks?keyword=${addTrackSearch}`);
                const data = response.data;
                const currentFn = displayAlbum?.tracks || [];
                const currentTrackIds = currentFn.map(t => t._id);
                const filtered = data.tracks.filter(t => !currentTrackIds.includes(t._id));
                setAllAvailableTracks(filtered);
            } catch (err) {
                console.error('Error fetching tracks for search', err);
            }
        };

        if (isAddingTrackToAlbum) {
            fetchAllTracksForAdding();
        }
    }, [addTrackSearch, isAddingTrackToAlbum, displayAlbum]);

    const handleAddAlbumReview = async (e) => {
        e.preventDefault();
        const result = await dispatch(addAlbumReview({ albumId: displayAlbum._id, rating: albumRating, comment: albumComment }));
        if (addAlbumReview.fulfilled.match(result)) {
            setAlbumRating(5);
            setAlbumComment('');
            dispatch(getAlbumById(displayAlbum._id));
            if (onUpdate) onUpdate();
        } else {
            console.error(result.payload || 'Ошибка добавления отзыва');
        }
    };

    const handleDeleteAlbumReview = async (reviewId) => {
        const result = await dispatch(deleteAlbumReview({ albumId: displayAlbum._id, reviewId }));
        if (deleteAlbumReview.fulfilled.match(result)) {
            dispatch(getAlbumById(displayAlbum._id));
            if (onUpdate) onUpdate();
        } else {
            console.error(result.payload || 'Ошибка удаления отзыва');
        }
    };

    const handleAddTrackToAlbumModal = async (trackId) => {
        const result = await dispatch(addTrackToAlbum({ albumId: displayAlbum._id, trackId }));
        if (addTrackToAlbum.fulfilled.match(result)) {
            dispatch(getAlbumById(displayAlbum._id));
            if (onUpdate) onUpdate();
        } else {
            console.error(result.payload || 'Ошибка добавления трека в альбом');
        }
    };

    const handleRemoveTrackFromAlbum = async (trackId) => {
        const result = await dispatch(removeTrackFromAlbum({ albumId: displayAlbum._id, trackId }));
        if (removeTrackFromAlbum.fulfilled.match(result)) {
            dispatch(getAlbumById(displayAlbum._id));
            if (onUpdate) onUpdate();
        } else {
            console.error(result.payload || 'Ошибка удаления трека из альбома');
        }
    };

    return createPortal(
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.95)', zIndex: 9999, display: 'flex', alignItems: 'center', justifyContent: 'center' }} onClick={onClose}>
            <div className="glass-card" style={{ width: '800px', maxWidth: '95vw', maxHeight: '90vh', overflowY: 'auto', padding: '0', cursor: 'default', background: 'var(--bg-dark)' }} onClick={(e) => e.stopPropagation()}>
                <div style={{ position: 'relative', height: '300px' }}>
                    {displayAlbum.coverUrl ? (
                        <img src={displayAlbum.coverUrl} alt={displayAlbum.title} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                    ) : (
                        <div style={{ width: '100%', height: '100%', background: 'rgba(255,255,255,0.05)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                            <Disc size={64} color="var(--text-muted)" />
                        </div>
                    )}
                    <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(to top, rgba(0,0,0,0.9), transparent)' }} />
                    <button
                        onClick={onClose}
                        style={{ position: 'absolute', top: '1rem', right: '1rem', background: 'rgba(0,0,0,0.5)', border: 'none', color: 'white', borderRadius: '50%', padding: '0.5rem', cursor: 'pointer', zIndex: 10 }}
                    >
                        <X size={24} />
                    </button>
                    <div style={{ position: 'absolute', bottom: '2rem', left: '2rem' }}>
                        <h1 style={{ fontSize: '2.5rem', marginBottom: '0.5rem' }}>{displayAlbum.title}</h1>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', color: 'var(--text-muted)' }}>
                            <span style={{ fontSize: '1.25rem', color: 'white' }}>{displayAlbum.artist}</span>
                            <span>•</span>
                            <span>{displayAlbum.genre || 'Album'}</span>
                        </div>
                    </div>
                </div>

                <div style={{ padding: '2rem' }}>
                    {displayAlbum.description && (
                        <p style={{ color: 'rgba(255,255,255,0.85)', lineHeight: '1.6', fontSize: '1.1rem', marginBottom: '2rem', whiteSpace: 'pre-wrap' }}>
                            {displayAlbum.description}
                        </p>
                    )}
                    <div style={{ marginBottom: '3rem' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
                            <h3 style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                                <ListMusic size={20} /> Треки ({displayAlbum.tracks?.length || 0})
                            </h3>
                            {user?.role === 'admin' && (
                                <button
                                    onClick={() => setIsAddingTrackToAlbum(!isAddingTrackToAlbum)}
                                    className="btn btn-primary"
                                    style={{ borderRadius: '50%', width: '32px', height: '32px', padding: 0, display: 'flex', alignItems: 'center', justifyContent: 'center' }}
                                    title={isAddingTrackToAlbum ? "Закрыть поиск" : "Добавить трек"}
                                >
                                    {isAddingTrackToAlbum ? <X size={18} /> : <Plus size={18} />}
                                </button>
                            )}
                        </div>

                        {isAddingTrackToAlbum && user?.role === 'admin' && (
                            <div style={{ background: 'rgba(255,255,255,0.05)', padding: '1.5rem', borderRadius: '1rem', marginBottom: '1.5rem', border: '1px solid var(--glass-border)' }}>
                                <input
                                    type="text"
                                    placeholder="Поиск треков для добавления..."
                                    value={addTrackSearch}
                                    onChange={(e) => setAddTrackSearch(e.target.value)}
                                    style={{ width: '100%', background: 'rgba(0,0,0,0.3)', border: '1px solid var(--glass-border)', padding: '0.75rem', borderRadius: '0.5rem', color: 'white', marginBottom: '1rem' }}
                                />
                                <div className="custom-scrollbar" style={{ maxHeight: '200px', overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                                    {allAvailableTracks.length > 0 ? allAvailableTracks.map(track => (
                                        <div key={track._id} style={{ display: 'flex', alignItems: 'center', gap: '1rem', padding: '0.75rem', background: 'rgba(255,255,255,0.03)', borderRadius: '0.5rem' }}>
                                            <div style={{ width: '40px', height: '40px', borderRadius: '4px', overflow: 'hidden' }}>
                                                <img src={track.coverUrl} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                                            </div>
                                            <div style={{ flex: 1 }}>
                                                <div style={{ fontWeight: 'bold' }}>{track.title}</div>
                                                <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>{track.artist}</div>
                                            </div>
                                            <button
                                                onClick={() => handleAddTrackToAlbumModal(track._id)}
                                                className="btn btn-primary"
                                                style={{ padding: '0.4rem 0.8rem', fontSize: '0.8rem' }}
                                            >
                                                Добавить
                                            </button>
                                        </div>
                                    )) : (
                                        <p style={{ textAlign: 'center', fontSize: '0.9rem', color: 'var(--text-muted)', padding: '1rem' }}>Треки не найдены</p>
                                    )}
                                </div>
                            </div>
                        )}

                        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                            {displayAlbum.tracks?.length > 0 ? displayAlbum.tracks.map((track, i) => (
                                <div
                                    key={track._id}
                                    style={{ display: 'flex', alignItems: 'center', gap: '1rem', padding: '1rem', background: 'rgba(255,255,255,0.03)', borderRadius: '0.5rem', transition: 'background 0.2s' }}
                                >
                                    <span style={{ color: 'var(--text-muted)', width: '24px', textAlign: 'center' }}>{i + 1}</span>
                                    <div style={{ width: '48px', height: '48px', borderRadius: '4px', overflow: 'hidden', flexShrink: 0 }}>
                                        {track.coverUrl ? (
                                            <img src={track.coverUrl} alt={track.title} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                                        ) : (
                                            <div style={{ width: '100%', height: '100%', background: 'rgba(255,255,255,0.05)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                                                <Disc size={20} color="var(--text-muted)" />
                                            </div>
                                        )}
                                    </div>
                                    <div style={{ flex: 1 }}>
                                        <div style={{ fontWeight: 'bold', fontSize: '1.05rem' }}>{track.title}</div>
                                        <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>{track.artist}</div>
                                    </div>

                                    {user?.role === 'admin' && (
                                        <button
                                            onClick={(e) => {
                                                e.stopPropagation();
                                                handleRemoveTrackFromAlbum(track._id);
                                            }}
                                            style={{ background: 'none', border: 'none', color: '#ef4444', cursor: 'pointer', padding: '0.5rem', opacity: 0.6, transition: '0.2s' }}
                                            onMouseEnter={(e) => e.currentTarget.style.opacity = 1}
                                            onMouseLeave={(e) => e.currentTarget.style.opacity = 0.6}
                                            title="Удалить из альбома"
                                        >
                                            <Trash2 size={18} />
                                        </button>
                                    )}
                                </div>
                            )) : (
                                <p style={{ color: 'var(--text-muted)', textAlign: 'center', padding: '2rem', background: 'rgba(255,255,255,0.02)', borderRadius: '1rem' }}>
                                    В этом альбоме пока нет треков.
                                </p>
                            )}
                        </div>
                    </div>

                    <h3 style={{ marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                        <MessageSquare size={20} /> Отзывы и оценки ({displayAlbum.reviews?.length || 0})
                    </h3>

                    {user && (
                        <form onSubmit={handleAddAlbumReview} style={{ background: 'rgba(255,255,255,0.05)', padding: '1.5rem', borderRadius: '1rem', marginBottom: '2rem' }}>
                            <h5 style={{ marginBottom: '1rem' }}>Оставить отзыв</h5>
                            <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '1rem' }}>
                                {[1, 2, 3, 4, 5].map((star) => (
                                    <button
                                        key={star}
                                        type="button"
                                        onClick={() => setAlbumRating(star)}
                                        style={{ background: 'none', border: 'none', cursor: 'pointer', color: star <= albumRating ? 'white' : '#4b5563' }}
                                    >
                                        <Star fill={star <= albumRating ? 'white' : 'none'} size={24} />
                                    </button>
                                ))}
                            </div>
                            <textarea
                                value={albumComment}
                                onChange={(e) => setAlbumComment(e.target.value)}
                                placeholder="Напишите ваш отзыв об альбоме..."
                                style={{ width: '100%', background: 'rgba(0,0,0,0.3)', border: '1px solid var(--glass-border)', borderRadius: '0.5rem', padding: '0.75rem', color: 'white', minHeight: '80px', marginBottom: '1rem' }}
                                required
                            />
                            <button type="submit" className="btn btn-primary">Отправить</button>
                        </form>
                    )}

                    <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                        {loading ? (
                            <p style={{ color: 'var(--text-muted)', textAlign: 'center', padding: '1rem' }}>Загрузка отзывов...</p>
                        ) : displayAlbum.reviews && displayAlbum.reviews.length > 0 ? (
                            displayAlbum.reviews.map((review, idx) => (
                                <div key={idx} style={{ background: 'rgba(255,255,255,0.03)', padding: '1rem', borderRadius: '0.5rem', position: 'relative' }}>
                                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
                                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                                            <div style={{ width: '32px', height: '32px', borderRadius: '50%', background: 'var(--primary)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.9rem', color: 'black', fontWeight: 'bold' }}>
                                                {review.user?.username?.[0]?.toUpperCase()}
                                            </div>
                                            <span style={{ fontWeight: 'bold' }}>{review.user?.username || 'Пользователь'}</span>
                                            {(user?.role === 'admin' || user?._id === review.user?._id) && (
                                                <button
                                                    onClick={() => handleDeleteAlbumReview(review._id)}
                                                    style={{ background: 'none', border: 'none', color: '#ef4444', cursor: 'pointer', padding: '0.25rem', display: 'flex', alignItems: 'center' }}
                                                    title="Удалить отзыв"
                                                >
                                                    <Trash2 size={14} />
                                                </button>
                                            )}
                                        </div>
                                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                                            <div style={{ color: 'white', fontSize: '0.9rem' }}>{'★'.repeat(review.rating)}</div>
                                            <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                                                {new Date(review.createdAt).toLocaleDateString()}
                                            </span>
                                        </div>
                                    </div>
                                    <p style={{ color: 'rgba(255,255,255,0.8)', fontSize: '0.95rem', marginLeft: '2.75rem' }}>{review.comment || review.content}</p>
                                </div>
                            ))
                        ) : (
                            <p style={{ color: 'var(--text-muted)', textAlign: 'center', padding: '1rem' }}>Нет отзывов. Будьте первыми!</p>
                        )}
                    </div>
                </div>
            </div>
        </div>,
        document.body
    );
};

export default AlbumDetailsModal;
