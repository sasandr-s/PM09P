import { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { Play, Plus, Search, MessageSquare, Star, X, Disc, Trash2 } from 'lucide-react';
import { useSelector, useDispatch } from 'react-redux';
import { getTracks, getAlbums, createAlbum, deleteAlbum, createTrackAction, deleteTrackAction } from '../store/slices/musicSlice';
import PlaylistModal from '../components/PlaylistModal';
import TrackDetailsModal from '../components/TrackDetailsModal';
import AlbumDetailsModal from '../components/AlbumDetailsModal';
import Pagination from '../components/common/Pagination';
import api from '../api/axiosConfig';

const Tracks = () => {
    const dispatch = useDispatch();
    const { user } = useSelector((state) => state.auth);
    const { tracks, albums, pages: reduxPages } = useSelector((state) => state.music);

    const [search, setSearch] = useState('');
    const [page, setPage] = useState(1);

    const [isCreatingAlbum, setIsCreatingAlbum] = useState(false);
    const [newAlbumData, setNewAlbumData] = useState({ title: '', artist: '', genre: 'Pop', description: '' });
    const [albumCover, setAlbumCover] = useState(null);
    const [selectedAlbum, setSelectedAlbum] = useState(null);

    const [playlistPage, setPlaylistPage] = useState(1);
    const playlistItemsPerPage = 4;

    const [showUploadModal, setShowUploadModal] = useState(false);
    const [newTrackData, setNewTrackData] = useState({ title: '', artist: '', genre: 'Pop' });
    const [coverFile, setCoverFile] = useState(null);

    const [selectedTrack, setSelectedTrack] = useState(null);
    const [playlistTrackId, setPlaylistTrackId] = useState(null);

    useEffect(() => {
        dispatch(getTracks({ keyword: search, pageNumber: page }));
        dispatch(getAlbums());
    }, [dispatch, page, search]);

    useEffect(() => {
        if (selectedTrack) {
            document.body.style.overflow = 'hidden';
        } else {
            document.body.style.overflow = 'unset';
        }
        return () => {
            document.body.style.overflow = 'unset';
        };
    }, [selectedTrack]);

    const handleCreateAlbum = async (e) => {
        e.preventDefault();
        const formData = new FormData();
        formData.append('title', newAlbumData.title);
        formData.append('artist', newAlbumData.artist);
        formData.append('genre', newAlbumData.genre);
        formData.append('description', newAlbumData.description);
        if (albumCover) {
            formData.append('coverImage', albumCover);
        }

        const result = await dispatch(createAlbum(formData));
        if (createAlbum.fulfilled.match(result)) {
            setIsCreatingAlbum(false);
            setNewAlbumData({ title: '', artist: '', genre: 'Pop', description: '' });
            setAlbumCover(null);
            dispatch(getAlbums());
        } else {
            console.error(result.payload || 'Ошибка создания альбома');
        }
    };

    const handleDeleteAlbum = async (albumId) => {
        const result = await dispatch(deleteAlbum(albumId));
        if (deleteAlbum.fulfilled.match(result)) {
        } else {
            console.error(result.payload || 'Ошибка удаления альбома');
        }
    };

    const handleDeleteTrack = async (trackId) => {
        const result = await dispatch(deleteTrackAction(trackId));
        if (!deleteTrackAction.fulfilled.match(result)) {
            console.error(result.payload || 'Ошибка удаления трека');
        }
    };

    const handleUploadTrack = async (e) => {
        e.preventDefault();
        const formData = new FormData();
        formData.append('title', newTrackData.title);
        formData.append('artist', newTrackData.artist);
        formData.append('genre', newTrackData.genre);
        if (coverFile) {
            formData.append('coverImage', coverFile);
        }

        const result = await dispatch(createTrackAction(formData));
        if (createTrackAction.fulfilled.match(result)) {
            setShowUploadModal(false);
            setNewTrackData({ title: '', artist: '', genre: 'Pop' });
            setCoverFile(null);
            dispatch(getTracks({ keyword: search, pageNumber: page }));
        } else {
            console.error(result.payload || 'Ошибка загрузки трека');
        }
    };

    return (
        <main className="animate-fade-in" style={{ position: 'relative' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                    <h2>Треки</h2>
                    {user?.role === 'admin' && (
                        <button className="btn btn-primary" onClick={() => setShowUploadModal(true)} style={{ padding: '0.4rem 0.8rem', fontSize: '0.85rem' }}>
                            <Plus size={16} /> Добавить трек
                        </button>
                    )}
                </div>
                <div style={{ position: 'relative', width: '300px' }}>
                    <Search style={{ position: 'absolute', left: '1rem', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} size={18} />
                    <input
                        type="text"
                        placeholder="Поиск треков..."
                        value={search}
                        onChange={(e) => { setSearch(e.target.value); setPage(1); }}
                        style={{ width: '100%', background: 'var(--glass)', border: '1px solid var(--glass-border)', borderRadius: '2rem', padding: '0.6rem 1rem 0.6rem 2.8rem', color: 'white' }}
                    />
                </div>
            </div>
            <section style={{ marginBottom: '4rem' }}>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(240px, 1fr))', gap: '2rem' }}>
                    {tracks.map(track => (
                        <article key={track._id} className="glass-card track-card" onClick={() => setSelectedTrack(track)} style={{ padding: '0.75rem', position: 'relative', cursor: 'pointer' }}>
                            {user?.role === 'admin' && (
                                <button
                                    onClick={(e) => { e.stopPropagation(); handleDeleteTrack(track._id); }}
                                    style={{ position: 'absolute', top: '0.5rem', right: '0.5rem', zIndex: 10, background: 'rgba(0,0,0,0.5)', border: 'none', borderRadius: '50%', padding: '0.25rem', cursor: 'pointer', color: 'var(--destructive)' }}
                                >
                                    <Trash2 size={16} />
                                </button>
                            )}
                            <div className="track-img-container" style={{ borderRadius: '0.5rem', marginBottom: '1rem', aspectRatio: '1/1' }}>
                                <img loading="lazy" src={track.coverUrl} alt={track.title} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                            </div>
                            <h4 style={{ marginBottom: '0.25rem' }}>{track.title}</h4>
                            <p style={{ color: 'var(--text-muted)', fontSize: '0.875rem', marginBottom: '1rem' }}>{track.artist}</p>
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '0.25rem', color: 'white', fontSize: '0.875rem' }}>
                                    <Star size={16} fill="white" />
                                    <span>{track.ratings?.length ? (track.ratings.reduce((acc, curr) => acc + curr.score, 0) / track.ratings.length).toFixed(1) : 'New'}</span>
                                </div>
                                <div style={{ display: 'flex', gap: '0.5rem' }}>
                                    <button className="btn" style={{ padding: '0.4rem', background: 'transparent' }} onClick={() => setSelectedTrack(track)}><MessageSquare size={20} /></button>
                                    <button className="btn" style={{ padding: '0.4rem', background: 'transparent' }} onClick={() => setPlaylistTrackId(track._id)}><Plus size={20} /></button>
                                </div>
                            </div>
                        </article>
                    ))}
                </div>
                {reduxPages > 1 && (
                    <div style={{ display: 'flex', justifyContent: 'center', marginTop: '2rem' }}>
                        <Pagination page={page} pages={reduxPages} onPageChange={setPage} />
                    </div>
                )}
            </section>

            <section style={{ marginTop: '4rem', marginBottom: '2rem' }}>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1.5rem' }}>
                    <h3>Альбомы</h3>
                    {user?.role === 'admin' && (
                        <button className="btn btn-primary" onClick={() => setIsCreatingAlbum(true)} style={{ padding: '0.4rem 0.8rem', fontSize: '0.85rem' }}>
                            <Plus size={16} /> Создать альбом
                        </button>
                    )}
                </div>

                {isCreatingAlbum && (
                    <form onSubmit={handleCreateAlbum} style={{ marginBottom: '2rem', background: 'var(--glass)', padding: '1.5rem', borderRadius: '1rem', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                            <input
                                type="text"
                                placeholder="Название альбома"
                                value={newAlbumData.title}
                                onChange={(e) => setNewAlbumData({ ...newAlbumData, title: e.target.value })}
                                style={{ background: 'rgba(255,255,255,0.1)', border: '1px solid var(--glass-border)', padding: '0.75rem', borderRadius: '0.5rem', color: 'white' }}
                                required
                            />
                            <input
                                type="text"
                                placeholder="Исполнитель/Автор"
                                value={newAlbumData.artist}
                                onChange={(e) => setNewAlbumData({ ...newAlbumData, artist: e.target.value })}
                                style={{ background: 'rgba(255,255,255,0.1)', border: '1px solid var(--glass-border)', padding: '0.75rem', borderRadius: '0.5rem', color: 'white' }}
                                required
                            />
                        </div>
                        <input
                            type="text"
                            placeholder="Описание"
                            value={newAlbumData.description}
                            onChange={(e) => setNewAlbumData({ ...newAlbumData, description: e.target.value })}
                            style={{ background: 'rgba(255,255,255,0.1)', border: '1px solid var(--glass-border)', padding: '0.75rem', borderRadius: '0.5rem', color: 'white' }}
                        />
                        <input
                            type="text"
                            placeholder="Жанр"
                            value={newAlbumData.genre}
                            onChange={(e) => setNewAlbumData({ ...newAlbumData, genre: e.target.value })}
                            style={{ background: 'rgba(255,255,255,0.1)', border: '1px solid var(--glass-border)', padding: '0.75rem', borderRadius: '0.5rem', color: 'white' }}
                            required
                        />
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                            <label style={{ color: 'var(--text-muted)', fontSize: '0.875rem' }}>Обложка альбома</label>
                            <input
                                type="file"
                                accept="image/*"
                                onChange={(e) => setAlbumCover(e.target.files[0])}
                                style={{ background: 'rgba(255,255,255,0.1)', border: '1px solid var(--glass-border)', padding: '0.75rem', borderRadius: '0.5rem', color: 'white' }}
                            />
                        </div>
                        <div style={{ display: 'flex', gap: '1rem', marginTop: '1rem' }}>
                            <button type="submit" className="btn btn-primary">Создать</button>
                            <button type="button" className="btn" onClick={() => setIsCreatingAlbum(false)}>Отмена</button>
                        </div>
                    </form>
                )}

                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', gap: '1.5rem', marginBottom: '2rem' }}>
                    {albums.slice((playlistPage - 1) * playlistItemsPerPage, playlistPage * playlistItemsPerPage).map(album => (
                        <article key={album._id} className="glass-card" onClick={() => setSelectedAlbum(album)} style={{ padding: '1rem', position: 'relative', cursor: 'pointer' }}>
                            <div style={{ aspectRatio: '1/1', background: 'rgba(255,255,255,0.1)', borderRadius: '0.5rem', marginBottom: '1rem', overflow: 'hidden', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                                {album.coverUrl ? (
                                    <img loading="lazy" src={album.coverUrl} alt={album.title} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                                ) : (
                                    <Disc size={40} color="var(--text-muted)" />
                                )}
                            </div>
                            <h4 style={{ marginBottom: '0.25rem' }}>{album.title}</h4>
                            <p style={{ color: 'var(--text-muted)', fontSize: '0.875rem' }}>{album.artist}</p>
                            <p style={{ color: 'var(--text-muted)', fontSize: '0.75rem', marginTop: '0.25rem' }}>{album.tracks?.length || 0} треков</p>

                            {user?.role === 'admin' && (
                                <button
                                    onClick={(e) => {
                                        e.stopPropagation();
                                        handleDeleteAlbum(album._id);
                                    }}
                                    style={{ position: 'absolute', top: '0.5rem', right: '0.5rem', background: 'rgba(0,0,0,0.5)', border: 'none', color: 'var(--destructive)', borderRadius: '50%', padding: '0.25rem', cursor: 'pointer', zIndex: 100 }}
                                >
                                    <Trash2 size={14} />
                                </button>
                            )}
                        </article>
                    ))}
                </div>

                {albums.length > playlistItemsPerPage && (
                    <div style={{ display: 'flex', justifyContent: 'center' }}>
                        <Pagination
                            page={playlistPage}
                            pages={Math.ceil(albums.length / playlistItemsPerPage)}
                            onPageChange={setPlaylistPage}
                        />
                    </div>
                )}
            </section>

            {selectedTrack && (
                <TrackDetailsModal
                    track={selectedTrack}
                    onClose={() => setSelectedTrack(null)}
                    onReviewChange={() => {
                        dispatch(getTracks({ keyword: search, pageNumber: page }));
                    }}
                />
            )}

            {playlistTrackId && (
                <PlaylistModal trackId={playlistTrackId} onClose={() => setPlaylistTrackId(null)} />
            )}

            {showUploadModal && createPortal(
                <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.95)', zIndex: 9999, display: 'flex', alignItems: 'center', justifyContent: 'center' }} onClick={() => setShowUploadModal(false)}>
                    <div className="glass-card" style={{ width: '500px', maxWidth: '95vw', maxHeight: '90vh', overflowY: 'auto', cursor: 'default', background: 'var(--bg-dark)' }} onClick={(e) => e.stopPropagation()}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
                            <h3>Добавить трек</h3>
                            <button onClick={() => setShowUploadModal(false)} style={{ background: 'none', border: 'none', color: 'white', cursor: 'pointer' }}><X size={24} /></button>
                        </div>
                        <form onSubmit={handleUploadTrack} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                            <input
                                type="text"
                                placeholder="Название трека"
                                value={newTrackData.title}
                                onChange={(e) => setNewTrackData({ ...newTrackData, title: e.target.value })}
                                style={{ background: 'rgba(255,255,255,0.05)', border: '1px solid var(--glass-border)', padding: '0.75rem', borderRadius: '0.5rem', color: 'white' }}
                                required
                            />
                            <input
                                type="text"
                                placeholder="Исполнитель"
                                value={newTrackData.artist}
                                onChange={(e) => setNewTrackData({ ...newTrackData, artist: e.target.value })}
                                style={{ background: 'rgba(255,255,255,0.05)', border: '1px solid var(--glass-border)', padding: '0.75rem', borderRadius: '0.5rem', color: 'white' }}
                                required
                            />
                            <input
                                type="text"
                                placeholder="Жанр"
                                value={newTrackData.genre}
                                onChange={(e) => setNewTrackData({ ...newTrackData, genre: e.target.value })}
                                style={{ background: 'rgba(255,255,255,0.05)', border: '1px solid var(--glass-border)', padding: '0.75rem', borderRadius: '0.5rem', color: 'white' }}
                                required
                            />

                            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                                <label style={{ color: 'var(--text-muted)', fontSize: '0.875rem' }}>Обложка трека</label>
                                <input
                                    type="file"
                                    accept="image/*"
                                    onChange={(e) => setCoverFile(e.target.files[0])}
                                    style={{ background: 'rgba(255,255,255,0.05)', border: '1px solid var(--glass-border)', padding: '0.75rem', borderRadius: '0.5rem', color: 'white' }}
                                    required
                                />
                            </div>
                            <button type="submit" className="btn btn-primary" style={{ marginTop: '1rem' }}>Загрузить</button>
                        </form>
                    </div>
                </div >,
                document.body
            )}

            {selectedAlbum && (
                <AlbumDetailsModal
                    album={selectedAlbum}
                    onClose={() => setSelectedAlbum(null)}
                    onUpdate={() => dispatch(getAlbums())}
                />
            )}
        </main>
    );
};

export default Tracks;
