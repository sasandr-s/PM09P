import { useState, useEffect } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { X, Music, Plus } from 'lucide-react';
import { fetchPlaylists, createPlaylist, addTrackToPlaylist, addTrackToAlbum, getAlbums } from '../store/slices/musicSlice';

const PlaylistModal = ({ trackId, onClose }) => {
    const dispatch = useDispatch();
    const { user } = useSelector((state) => state.auth);
    const { playlists, albums, loadingPlaylists: loading } = useSelector((state) => state.music);
    const [newPlaylistTitle, setNewPlaylistTitle] = useState('');
    const [showCreate, setShowCreate] = useState(false);

    useEffect(() => {
        if (user) {
            dispatch(fetchPlaylists());
            if (user.role === 'admin') {
                dispatch(getAlbums());
            }
        }
    }, [user, dispatch]);

    const handleCreatePlaylist = async (e) => {
        e.preventDefault();
        const result = await dispatch(createPlaylist(newPlaylistTitle));
        if (createPlaylist.fulfilled.match(result)) {
            setNewPlaylistTitle('');
            setShowCreate(false);
            dispatch(fetchPlaylists());
        } else {
            console.error(result.payload || 'Failed to create playlist');
        }
    };

    const handleAddToPlaylist = async (playlistId) => {
        const result = await dispatch(addTrackToPlaylist({ playlistId, trackId }));
        if (addTrackToPlaylist.fulfilled.match(result)) {
            onClose();
        } else {
            console.error(result.payload || 'Failed to add track');
        }
    };

    const handleAddToAlbum = async (albumId) => {
        const result = await dispatch(addTrackToAlbum({ albumId, trackId }));
        if (addTrackToAlbum.fulfilled.match(result)) {
            onClose();
        } else {
            console.error(result.payload || 'Failed to add track');
        }
    };

    if (!user) return null;

    return (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.95)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000 }}>
            <div className="glass-card" style={{ width: '400px', padding: '0', overflow: 'hidden', background: 'var(--bg-dark)' }}>
                <div style={{ padding: '1.5rem', borderBottom: '1px solid var(--glass-border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <h3 style={{ margin: 0 }}>Добавить в плейлист</h3>
                    <button onClick={onClose} style={{ background: 'none', border: 'none', color: 'var(--text-muted)', cursor: 'pointer' }}><X size={20} /></button>
                </div>

                <div style={{ padding: '1.5rem', maxHeight: '500px', overflowY: 'auto' }}>
                    {loading ? (
                        <p style={{ textAlign: 'center', color: 'var(--text-muted)' }}>Загрузка...</p>
                    ) : (
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                            <div>
                                <h5 style={{ color: 'var(--text-muted)', marginBottom: '0.5rem' }}>Мои плейлисты</h5>
                                {playlists.length > 0 ? (
                                    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                                        {playlists.map(p => (
                                            <button
                                                key={p._id}
                                                onClick={() => handleAddToPlaylist(p._id)}
                                                style={{ display: 'flex', alignItems: 'center', gap: '1rem', padding: '0.75rem', background: 'rgba(255,255,255,0.05)', border: 'none', borderRadius: '0.5rem', color: 'white', cursor: 'pointer', textAlign: 'left', width: '100%' }}
                                                className="hover:bg-white/10"
                                            >
                                                <div style={{ width: '32px', height: '32px', background: 'var(--primary)', borderRadius: '4px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                                                    <Music size={16} />
                                                </div>
                                                <div>
                                                    <div style={{ fontWeight: 'bold', fontSize: '0.9rem' }}>{p.title}</div>
                                                    <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{p.tracks.length} треков</div>
                                                </div>
                                            </button>
                                        ))}
                                    </div>
                                ) : (
                                    <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', paddingLeft: '0.5rem' }}>Нет плейлистов</p>
                                )}
                            </div>

                            {user.role === 'admin' && (
                                <div>
                                    <h5 style={{ color: 'var(--text-muted)', marginBottom: '0.5rem', marginTop: '1rem' }}>Альбомы</h5>
                                    {albums.length > 0 ? (
                                        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                                            {albums.map(a => (
                                                <button
                                                    key={a._id}
                                                    onClick={() => handleAddToAlbum(a._id)}
                                                    style={{ display: 'flex', alignItems: 'center', gap: '1rem', padding: '0.75rem', background: 'rgba(255,255,255,0.05)', border: 'none', borderRadius: '0.5rem', color: 'white', cursor: 'pointer', textAlign: 'left', width: '100%' }}
                                                    className="hover:bg-white/10"
                                                >
                                                    <div style={{ width: '32px', height: '32px', background: '#ec4899', borderRadius: '4px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                                                        <Music size={16} />
                                                    </div>
                                                    <div>
                                                        <div style={{ fontWeight: 'bold', fontSize: '0.9rem' }}>{a.title}</div>
                                                        <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{a.artist} • {a.tracks.length} треков</div>
                                                    </div>
                                                </button>
                                            ))}
                                        </div>
                                    ) : (
                                        <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', paddingLeft: '0.5rem' }}>Нет альбомов</p>
                                    )}
                                </div>
                            )}
                        </div>
                    )}
                </div>

                <div style={{ padding: '1.5rem', borderTop: '1px solid var(--glass-border)' }}>
                    {showCreate ? (
                        <form onSubmit={handleCreatePlaylist} style={{ display: 'flex', gap: '0.5rem' }}>
                            <input
                                type="text"
                                placeholder="Название плейлиста"
                                value={newPlaylistTitle}
                                onChange={(e) => setNewPlaylistTitle(e.target.value)}
                                style={{ flex: 1, background: 'rgba(0,0,0,0.3)', border: '1px solid var(--glass-border)', borderRadius: '0.5rem', padding: '0.5rem', color: 'white' }}
                                autoFocus
                                required
                            />
                            <button type="submit" className="btn btn-primary" style={{ padding: '0.5rem' }}><Plus size={20} /></button>
                        </form>
                    ) : (
                        <button
                            onClick={() => setShowCreate(true)}
                            className="btn"
                            style={{ width: '100%', background: 'rgba(255,255,255,0.1)', color: 'white' }}
                        >
                            <Plus size={16} style={{ marginRight: '0.5rem' }} /> Создать новый плейлист
                        </button>
                    )}
                </div>
            </div>
        </div>
    );
};

export default PlaylistModal;
