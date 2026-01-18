import { useState, useEffect } from 'react';
import { useDispatch } from 'react-redux';
import { Check, X, Edit2, Trash2, Music } from 'lucide-react';
import api from '../api/axiosConfig';
import { updatePlaylistTitle, removeTrackFromPlaylist, fetchPlaylists } from '../store/slices/musicSlice';

const PlaylistDetailsModal = ({ playlist, onClose, onUpdate }) => {
    const dispatch = useDispatch();
    const [isEditingTitle, setIsEditingTitle] = useState(false);
    const [title, setTitle] = useState(playlist.title);
    const [tracks, setTracks] = useState(playlist.tracks || []);
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        const fetchPlaylistDetails = async () => {
            try {
                setLoading(true);
                const response = await api.get('/music/playlists/public');
                const data = response.data;
                const currentPlaylist = data.find(p => p._id === playlist._id);
                if (currentPlaylist) {
                    setTracks(currentPlaylist.tracks || []);
                }
            } catch (error) {
                console.error('Error fetching details', error);
            } finally {
                setLoading(false);
            }
        };
        fetchPlaylistDetails();
    }, [playlist]);

    const handleUpdateTitle = async () => {
        const result = await dispatch(updatePlaylistTitle({ playlistId: playlist._id, title }));
        if (updatePlaylistTitle.fulfilled.match(result)) {
            setIsEditingTitle(false);
            dispatch(fetchPlaylists());
            if (onUpdate) onUpdate();
        } else {
            console.error(result.payload || 'Ошибка при обновлении названия');
        }
    };

    const handleRemoveTrack = async (trackId) => {
        const result = await dispatch(removeTrackFromPlaylist({ playlistId: playlist._id, trackId }));
        if (removeTrackFromPlaylist.fulfilled.match(result)) {
            setTracks(tracks.filter(t => t._id !== trackId));
            dispatch(fetchPlaylists());
            if (onUpdate) onUpdate();
        } else {
            console.error(result.payload || 'Ошибка при удалении трека');
        }
    };

    return (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.95)', zIndex: 9999, display: 'flex', alignItems: 'center', justifyContent: 'center' }} onClick={onClose}>
            <div className="glass-card" style={{ width: '600px', maxWidth: '95vw', maxHeight: '80vh', display: 'flex', flexDirection: 'column', padding: '2rem', cursor: 'default', background: 'var(--bg-dark)' }} onClick={(e) => e.stopPropagation()}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
                    <div style={{ flex: 1, display: 'flex', alignItems: 'center', gap: '1rem' }}>
                        {isEditingTitle ? (
                            <div style={{ display: 'flex', gap: '0.5rem', flex: 1 }}>
                                <input
                                    type="text"
                                    value={title}
                                    onChange={(e) => setTitle(e.target.value)}
                                    autoFocus
                                    style={{ flex: 1, background: 'rgba(0,0,0,0.3)', border: '1px solid var(--glass-border)', borderRadius: '0.4rem', padding: '0.5rem', color: 'white' }}
                                />
                                <button onClick={handleUpdateTitle} style={{ background: 'var(--primary)', border: 'none', color: 'white', borderRadius: '0.4rem', padding: '0.5rem', cursor: 'pointer' }}>
                                    <Check size={20} />
                                </button>
                                <button onClick={() => { setIsEditingTitle(false); setTitle(playlist.title); }} style={{ background: 'rgba(255,255,255,0.1)', border: 'none', color: 'white', borderRadius: '0.4rem', padding: '0.5rem', cursor: 'pointer' }}>
                                    <X size={20} />
                                </button>
                            </div>
                        ) : (
                            <>
                                <h2 style={{ margin: 0 }}>{playlist.title}</h2>
                                <button onClick={() => setIsEditingTitle(true)} style={{ background: 'none', border: 'none', color: 'var(--text-muted)', cursor: 'pointer', padding: '0.5rem' }}>
                                    <Edit2 size={18} />
                                </button>
                            </>
                        )}
                    </div>
                    <button onClick={onClose} style={{ background: 'none', border: 'none', color: 'var(--text-muted)', cursor: 'pointer' }}>
                        <X size={24} />
                    </button>
                </div>

                <div className="custom-scrollbar" style={{ flex: 1, overflowY: 'auto' }}>
                    {loading ? (
                        <p style={{ textAlign: 'center', color: 'var(--text-muted)' }}>Загрузка треков...</p>
                    ) : tracks.length > 0 ? (
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                            {tracks.map((track) => (
                                <div key={track._id} style={{ display: 'flex', alignItems: 'center', gap: '1rem', padding: '0.75rem', background: 'rgba(255,255,255,0.03)', borderRadius: '0.5rem' }}>
                                    <img src={track.coverUrl} alt={track.title} style={{ width: '40px', height: '40px', borderRadius: '4px', objectFit: 'cover' }} />
                                    <div style={{ flex: 1 }}>
                                        <div style={{ fontWeight: 'bold', fontSize: '0.9rem' }}>{track.title}</div>
                                        <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{track.artist}</div>
                                    </div>
                                    <button
                                        onClick={() => handleRemoveTrack(track._id)}
                                        style={{ background: 'none', border: 'none', color: '#ef4444', cursor: 'pointer', padding: '0.5rem' }}
                                        title="Удалить из плейлиста"
                                    >
                                        <Trash2 size={18} />
                                    </button>
                                </div>
                            ))}
                        </div>
                    ) : (
                        <div style={{ textAlign: 'center', padding: '2rem', color: 'var(--text-muted)' }}>
                            <Music size={40} style={{ marginBottom: '1rem', opacity: 0.5 }} />
                            <p>В этом плейлисте пока нет треков</p>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default PlaylistDetailsModal;
