import { useState, useEffect } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { User, Mail, Settings, ListMusic, History, Save, X, Star, MessageSquare, Edit2, Trash2, Calendar, Disc } from 'lucide-react';
import { updateProfile } from '../store/slices/authSlice';
import { fetchPlaylists, getUserReviews, createPlaylist, deletePlaylistAction } from '../store/slices/musicSlice';
import TrackDetailsModal from '../components/TrackDetailsModal';
import PlaylistDetailsModal from '../components/PlaylistDetailsModal';
import AlbumDetailsModal from '../components/AlbumDetailsModal';
import Pagination from '../components/common/Pagination';

const Profile = () => {
    const dispatch = useDispatch();
    const navigate = useNavigate();
    const { user } = useSelector((state) => state.auth);
    const { playlists, userReviews: reviews, loadingPlaylists, loadingReviews } = useSelector((state) => state.music);

    const [isEditing, setIsEditing] = useState(false);
    const [formData, setFormData] = useState({
        username: '',
        email: '',
        password: '',
        confirmPassword: ''
    });

    const [showCreatePlaylist, setShowCreatePlaylist] = useState(false);
    const [newPlaylistName, setNewPlaylistName] = useState('');

    const [selectedTrack, setSelectedTrack] = useState(null);
    const [selectedAlbum, setSelectedAlbum] = useState(null);
    const [managingPlaylist, setManagingPlaylist] = useState(null);

    const [reviewsPage, setReviewsPage] = useState(1);
    const reviewsPerPage = 5;

    useEffect(() => {
        if (user) {
            setFormData(prev => ({
                ...prev,
                username: user.username,
                email: user.email,
                password: '',
                confirmPassword: ''
            }));
            dispatch(fetchPlaylists());
            dispatch(getUserReviews());
        }
    }, [user, dispatch]);

    const handleCreatePlaylist = async (e) => {
        e.preventDefault();
        const result = await dispatch(createPlaylist(newPlaylistName));
        if (createPlaylist.fulfilled.match(result)) {
            setNewPlaylistName('');
            setShowCreatePlaylist(false);
            dispatch(fetchPlaylists());
        } else {
            console.error(result.payload || 'Ошибка создания плейлиста');
        }
    };

    const handleDeletePlaylist = async (e, playlistId) => {
        e.stopPropagation();
        const result = await dispatch(deletePlaylistAction(playlistId));
        if (!deletePlaylistAction.fulfilled.match(result)) {
            console.error(result.payload || 'Ошибка при удалении плейлиста');
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (formData.password !== formData.confirmPassword) {
            console.error('Пароли не совпадают');
            return;
        }

        const updateData = {
            username: formData.username,
            email: formData.email,
        };
        if (formData.password) {
            updateData.password = formData.password;
        }

        try {
            await dispatch(updateProfile(updateData)).unwrap();
            setIsEditing(false);
        } catch (err) {
            console.error(err || 'Ошибка обновления профиля');
        }
    };

    const handleReviewClick = (review) => {
        if (review.type === 'album') {
            setSelectedAlbum({ _id: review.trackId, title: review.trackTitle, artist: review.trackArtist, coverUrl: review.trackCover });
        } else if (review.type === 'event') {
            navigate(`/events/${review.trackId}`);
        } else {
            setSelectedTrack({ _id: review.trackId, title: review.trackTitle, artist: review.trackArtist, coverUrl: review.trackCover });
        }
    };

    if (!user) return <div style={{ textAlign: 'center', marginTop: '4rem' }}>Пожалуйста, войдите в аккаунт, чтобы просмотреть профиль.</div>;

    return (
        <main className="animate-fade-in">
            <div className="profile-grid">
                <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
                    <section className="glass-card" style={{ textAlign: 'center' }}>
                        <img src={user.avatar} alt={user.username} style={{ width: '120px', height: '120px', borderRadius: '50%', border: '4px solid var(--primary)', marginBottom: '1rem' }} />

                        {isEditing ? (
                            <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                                <input
                                    type="text"
                                    value={formData.username}
                                    onChange={(e) => setFormData({ ...formData, username: e.target.value })}
                                    style={{ background: 'var(--glass)', border: '1px solid var(--glass-border)', padding: '0.5rem', borderRadius: '0.5rem', color: 'white', textAlign: 'center' }}
                                    placeholder="Имя пользователя"
                                    required
                                />
                            </form>
                        ) : (
                            <h3 style={{ fontSize: '1.5rem', marginBottom: '0.25rem' }}>{user.username}</h3>
                        )}

                        <p style={{ color: 'var(--text-muted)', fontSize: '0.875rem', marginBottom: '1.5rem' }}>{user.role === 'admin' ? 'Администратор' : 'Меломан'}</p>

                        <button
                            className="btn btn-primary"
                            style={{ width: '100%', padding: '0.5rem', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem' }}
                            onClick={() => setIsEditing(!isEditing)}
                        >
                            {isEditing ? <><X size={18} /> Отмена</> : <><Settings size={18} /> Редактировать</>}
                        </button>

                        {isEditing && (
                            <button
                                className="btn btn-primary"
                                style={{ width: '100%', padding: '0.5rem', marginTop: '0.5rem', background: 'var(--secondary)', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem' }}
                                onClick={handleSubmit}
                            >
                                <Save size={18} /> Сохранить
                            </button>
                        )}
                    </section>

                    <section className="glass-card">
                        <h4 style={{ marginBottom: '1rem' }}>Информация</h4>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', color: 'var(--text-muted)', fontSize: '0.875rem' }}>
                                <Mail size={16} />
                                {isEditing ? (
                                    <input
                                        type="email"
                                        value={formData.email}
                                        onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                                        style={{ background: 'var(--glass)', border: '1px solid var(--glass-border)', padding: '0.25rem 0.5rem', borderRadius: '0.25rem', color: 'white', flex: 1 }}
                                        required
                                    />
                                ) : (
                                    <span>{user.email}</span>
                                )}
                            </div>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', color: 'var(--text-muted)', fontSize: '0.875rem' }}>
                                <User size={16} /> <span>Участник с {new Date().getFullYear()}</span>
                            </div>

                            {isEditing && (
                                <div style={{ borderTop: '1px solid var(--glass-border)', paddingTop: '1rem', marginTop: '0.5rem' }}>
                                    <h5 style={{ marginBottom: '0.5rem', fontSize: '0.875rem' }}>Смена пароля</h5>
                                    <input
                                        type="password"
                                        placeholder="Новый пароль"
                                        value={formData.password}
                                        onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                                        style={{ width: '100%', background: 'var(--glass)', border: '1px solid var(--glass-border)', padding: '0.5rem', borderRadius: '0.5rem', color: 'white', marginBottom: '0.5rem', fontSize: '0.875rem' }}
                                    />
                                    <input
                                        type="password"
                                        placeholder="Подтвердите пароль"
                                        value={formData.confirmPassword}
                                        onChange={(e) => setFormData({ ...formData, confirmPassword: e.target.value })}
                                        style={{ width: '100%', background: 'var(--glass)', border: '1px solid var(--glass-border)', padding: '0.5rem', borderRadius: '0.5rem', color: 'white', fontSize: '0.875rem' }}
                                    />
                                </div>
                            )}
                        </div>
                    </section>
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
                    <section className="glass-card">
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
                            <h3 style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}><ListMusic size={24} /> Мои плейлисты</h3>
                            <button
                                className="btn btn-primary"
                                style={{ padding: '0.4rem 1rem', fontSize: '0.75rem' }}
                                onClick={() => setShowCreatePlaylist(!showCreatePlaylist)}
                            >
                                {showCreatePlaylist ? 'Отмена' : 'Создать новый'}
                            </button>
                        </div>

                        {showCreatePlaylist && (
                            <form onSubmit={handleCreatePlaylist} style={{ marginBottom: '1.5rem', display: 'flex', gap: '0.5rem' }}>
                                <input
                                    type="text"
                                    placeholder="Название плейлиста"
                                    value={newPlaylistName}
                                    onChange={(e) => setNewPlaylistName(e.target.value)}
                                    style={{ flex: 1, background: 'var(--glass)', border: '1px solid var(--glass-border)', padding: '0.5rem', borderRadius: '0.5rem', color: 'white' }}
                                    required
                                />
                                <button type="submit" className="btn btn-primary">Создать</button>
                            </form>
                        )}

                        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                            {loadingPlaylists ? (
                                <p style={{ textAlign: 'center', color: 'var(--text-muted)' }}>Загрузка...</p>
                            ) : playlists.length > 0 ? (
                                playlists.map(playlist => (
                                    <div
                                        key={playlist._id}
                                        style={{
                                            padding: '1rem',
                                            background: 'rgba(255,255,255,0.03)',
                                            borderRadius: '0.5rem',
                                            display: 'flex',
                                            justifyContent: 'space-between',
                                            alignItems: 'center',
                                            cursor: 'pointer',
                                            transition: 'var(--transition)'
                                        }}
                                        onClick={() => setManagingPlaylist(playlist)}
                                        onMouseEnter={(e) => e.currentTarget.style.background = 'rgba(255,255,255,0.06)'}
                                        onMouseLeave={(e) => e.currentTarget.style.background = 'rgba(255,255,255,0.03)'}
                                    >
                                        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                                            <div style={{ width: '40px', height: '40px', background: 'var(--primary)', borderRadius: '4px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                                                <ListMusic size={20} color="white" />
                                            </div>
                                            <div>
                                                <div style={{ fontWeight: 'bold' }}>{playlist.title}</div>
                                                <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>{playlist.tracks?.length || 0} треков</div>
                                            </div>
                                        </div>
                                        <div style={{ display: 'flex', gap: '0.5rem' }}>
                                            <button
                                                onClick={(e) => { e.stopPropagation(); setManagingPlaylist(playlist); }}
                                                style={{ background: 'none', border: 'none', color: 'var(--text-muted)', cursor: 'pointer', padding: '0.25rem' }}
                                                title="Редактировать"
                                            >
                                                <Edit2 size={18} />
                                            </button>
                                            <button
                                                onClick={(e) => handleDeletePlaylist(e, playlist._id)}
                                                style={{ background: 'none', border: 'none', color: '#ef4444', cursor: 'pointer', padding: '0.25rem' }}
                                                title="Удалить плейлист"
                                            >
                                                <Trash2 size={18} />
                                            </button>
                                        </div>
                                    </div>
                                ))
                            ) : (
                                <div style={{ textAlign: 'center', padding: '2rem', color: 'var(--text-muted)', border: '2px dashed var(--glass-border)', borderRadius: '1rem' }}>
                                    У вас пока нет плейлистов. Начните добавлять треки!
                                </div>
                            )}
                        </div>
                    </section>



                    <section className="glass-card">
                        <h3 style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1.5rem' }}><MessageSquare size={24} /> Мои отзывы и оценки</h3>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                            {loadingReviews ? (
                                <p style={{ color: 'var(--text-muted)' }}>Загрузка...</p>
                            ) : reviews.length > 0 ? (
                                <>
                                    {reviews.slice((reviewsPage - 1) * reviewsPerPage, reviewsPage * reviewsPerPage).map((review, idx) => (
                                        <article
                                            key={idx}
                                            className="glass-card"
                                            style={{ padding: '1rem', background: 'rgba(255,255,255,0.03)', cursor: 'pointer', transition: 'var(--transition)' }}
                                            onClick={() => handleReviewClick(review)}
                                            onMouseEnter={(e) => e.currentTarget.style.background = 'rgba(255,255,255,0.06)'}
                                            onMouseLeave={(e) => e.currentTarget.style.background = 'rgba(255,255,255,0.03)'}
                                        >
                                            <div style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
                                                {review.type === 'event' ? (
                                                    <div style={{ width: '50px', height: '50px', borderRadius: '4px', background: 'rgba(255,255,255,0.05)', border: '1px solid var(--glass-border)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                                                        <Calendar size={24} color="white" />
                                                    </div>
                                                ) : review.trackCover ? (
                                                    <img loading="lazy" src={review.trackCover} alt={review.trackTitle} style={{ width: '50px', height: '50px', borderRadius: '4px', objectFit: 'cover' }} />
                                                ) : (
                                                    <div style={{ width: '50px', height: '50px', borderRadius: '4px', background: 'rgba(255,255,255,0.05)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                                                        <Disc size={24} color="var(--text-muted)" />
                                                    </div>
                                                )}
                                                <div style={{ flex: 1 }}>
                                                    <div style={{ fontWeight: 'bold' }}>{review.trackTitle}</div>
                                                    <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                                                        {review.trackArtist} {review.type === 'album' && '(Альбом)'} {review.type === 'event' && '(Событие)'}
                                                    </div>
                                                </div>
                                                <div style={{ textAlign: 'right' }}>
                                                    <div style={{ color: 'white', display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                                                        <Star size={14} fill="white" />
                                                        <span>{review.rating}</span>
                                                    </div>
                                                    <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>
                                                        {new Date(review.createdAt).toLocaleDateString()}
                                                    </div>
                                                </div>
                                            </div>
                                            {review.comment && (
                                                <p style={{ marginTop: '0.5rem', fontSize: '0.9rem', color: 'rgba(255,255,255,0.8)', fontStyle: 'italic' }}>
                                                    "{review.comment}"
                                                </p>
                                            )}
                                        </article>
                                    ))}

                                    {reviews.length > reviewsPerPage && (
                                        <div style={{ marginTop: '1rem' }}>
                                            <Pagination
                                                page={reviewsPage}
                                                pages={Math.ceil(reviews.length / reviewsPerPage)}
                                                onPageChange={setReviewsPage}
                                            />
                                        </div>
                                    )}
                                </>
                            ) : (
                                <p style={{ color: 'var(--text-muted)', fontSize: '0.875rem' }}>Вы еще не оставили ни одного отзыва.</p>
                            )}
                        </div>
                    </section>
                </div>
            </div>

            {
                selectedTrack && (
                    <TrackDetailsModal
                        track={selectedTrack}
                        onClose={() => setSelectedTrack(null)}
                        onReviewChange={() => dispatch(getUserReviews())}
                    />
                )
            }

            {
                selectedAlbum && (
                    <AlbumDetailsModal
                        album={selectedAlbum}
                        onClose={() => setSelectedAlbum(null)}
                        onUpdate={() => dispatch(getUserReviews())}
                    />
                )
            }

            {
                managingPlaylist && (
                    <PlaylistDetailsModal
                        playlist={managingPlaylist}
                        onClose={() => setManagingPlaylist(null)}
                        onUpdate={() => dispatch(fetchPlaylists())}
                    />
                )
            }
        </main >
    );
};

export default Profile;
