import React, { useState, useEffect } from 'react';

import { useDispatch, useSelector } from 'react-redux';
import { getPopularTracks } from '../store/slices/musicSlice';
import { getNews, createNewsAction, deleteNewsAction, setPage } from '../store/slices/newsSlice';
import { createPortal } from 'react-dom';
import { Music, TrendingUp, Sparkles, Plus, X, Trash2, ChevronLeft, ChevronRight, MessageSquare, Star } from 'lucide-react';
import TrackDetailsModal from '../components/TrackDetailsModal';
import Pagination from '../components/common/Pagination';

const Home = () => {
    const dispatch = useDispatch();
    const { user } = useSelector((state) => state.auth);
    const { popularTracks, loading: tracksLoading } = useSelector((state) => state.music);

    const { news, page, pages, loading: newsLoading } = useSelector((state) => state.news);

    const [selectedTrack, setSelectedTrack] = useState(null);

    const [selectedNews, setSelectedNews] = useState(null);
    const [isCreatingNews, setIsCreatingNews] = useState(false);

    const [newNewsTitle, setNewNewsTitle] = useState('');
    const [newNewsContent, setNewNewsContent] = useState('');
    const [newsImage, setNewsImage] = useState(null);

    useEffect(() => {
        dispatch(getNews(page));
    }, [page, dispatch]);

    useEffect(() => {
        dispatch(getPopularTracks());
    }, [dispatch]);

    const fetchPopularTracks = () => {
        dispatch(getPopularTracks());
    };

    const fetchNews = () => {
        dispatch(getNews(page));
    };


    const handleCreateNews = async (e) => {
        e.preventDefault();
        const formData = new FormData();
        formData.append('title', newNewsTitle);
        formData.append('content', newNewsContent);
        if (newsImage) {
            formData.append('image', newsImage);
        }

        const result = await dispatch(createNewsAction(formData));
        if (createNewsAction.fulfilled.match(result)) {
            setIsCreatingNews(false);
            setNewNewsTitle('');
            setNewNewsContent('');
            setNewsImage(null);
            fetchNews();
        } else {
            console.error(result.payload || 'Ошибка создания новости');
        }
    };

    const handleDeleteNews = async (e, id) => {
        e.stopPropagation();
        const result = await dispatch(deleteNewsAction(id));
        if (!deleteNewsAction.fulfilled.match(result)) {
            console.error(result.payload || 'Ошибка удаления новости');
        }
    };

    return (
        <main className="animate-fade-in">
            <section style={{ textAlign: 'center', padding: '4rem 0' }}>
                <h1 style={{ fontSize: '3.5rem', marginBottom: '1rem', background: 'linear-gradient(to right, #ffffff, #888888)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
                    Открой мир музыки
                </h1>
                <p style={{ color: 'var(--text-muted)', fontSize: '1.25rem', maxWidth: '600px', margin: '0 auto 2rem' }}>
                    Общайся, создавай плейлисты и узнавай о лучших концертах на одной платформе.
                </p>
            </section>

            <section style={{ padding: '0 0 4rem' }}>
                <h2 style={{ marginBottom: '2rem', display: 'flex', alignItems: 'center', gap: '1rem' }}>
                    <TrendingUp className="text-primary" /> Популярные треки
                </h2>
                {tracksLoading ? (
                    <p style={{ color: 'var(--text-muted)' }}>Загрузка популярных треков...</p>
                ) : (
                    <div className="custom-scrollbar" style={{ display: 'flex', gap: '1.5rem', overflowX: 'auto', paddingBottom: '1rem' }}>
                        {popularTracks && popularTracks.length > 0 ? popularTracks.slice(0, 10).map((track) => (
                            <article
                                key={track._id}
                                className="glass-card track-card"
                                onClick={() => setSelectedTrack(track)}
                                style={{
                                    minWidth: '220px',
                                    width: '220px',
                                    padding: '1rem',
                                    cursor: 'pointer'
                                }}
                            >
                                <div className="track-img-container" style={{ aspectRatio: '1/1', marginBottom: '0.75rem' }}>
                                    <img loading="lazy" src={track.coverUrl} alt={track.title} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                                    <div className="glass" style={{ position: 'absolute', top: '0.5rem', right: '0.5rem', background: 'rgba(0,0,0,0.6)', padding: '0.2rem 0.5rem', borderRadius: '2rem', display: 'flex', alignItems: 'center', gap: '0.25rem', fontSize: '0.8rem', zIndex: 2 }}>
                                        <Star size={12} fill="#ffffff" color="#ffffff" />
                                        <span>{track.averageRating ? track.averageRating.toFixed(1) : '0.0'}</span>
                                    </div>
                                </div>
                                <h4 style={{ margin: '0 0 0.25rem', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{track.title}</h4>
                                <p style={{ margin: 0, fontSize: '0.85rem', color: 'var(--text-muted)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{track.artist}</p>
                            </article>
                        )) : (
                            <p style={{ color: 'var(--text-muted)' }}>Пока нет популярных треков.</p>
                        )}
                    </div>
                )}
            </section>



            <section style={{ padding: '4rem 0' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
                    <h2>Последние новости</h2>
                    {user?.role === 'admin' && (
                        <button className="btn btn-primary" onClick={() => setIsCreatingNews(true)} style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                            <Plus size={18} /> Добавить новость
                        </button>
                    )}
                </div>

                {newsLoading ? (
                    <p style={{ textAlign: 'center', color: 'var(--text-muted)' }}>Загрузка новостей...</p>
                ) : (
                    <>
                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(350px, 1fr))', gap: '2rem' }}>
                            {news.length > 0 ? news.map((item) => (
                                <article key={item._id} className="glass-card" onClick={() => setSelectedNews(item)} style={{ padding: 0, overflow: 'hidden', cursor: 'pointer', position: 'relative' }}>
                                    {item.image && (
                                        <img loading="lazy" src={item.image} alt={item.title} style={{ width: '100%', height: '180px', objectFit: 'cover' }} />
                                    )}
                                    <div style={{ padding: '1.5rem' }}>
                                        <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                                            {new Date(item.createdAt).toLocaleDateString()}
                                        </span>
                                        <h4 style={{ margin: '0.5rem 0' }}>{item.title}</h4>
                                        <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', marginBottom: '1rem', display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>
                                            {item.content}
                                        </p>
                                        <button className="btn" style={{ padding: '0', color: 'var(--primary)', background: 'transparent' }}>Читать далее →</button>
                                    </div>
                                    {user?.role === 'admin' && (
                                        <button
                                            onClick={(e) => handleDeleteNews(e, item._id)}
                                            style={{ position: 'absolute', top: '1rem', right: '1rem', background: 'rgba(0,0,0,0.5)', border: 'none', color: 'var(--destructive)', borderRadius: '50%', padding: '0.5rem', cursor: 'pointer' }}
                                        >
                                            <Trash2 size={16} />
                                        </button>
                                    )}
                                </article>
                            )) : (
                                <p style={{ color: 'var(--text-muted)' }}>Новостей пока нет.</p>
                            )}
                        </div>

                        {pages > 1 && (
                            <Pagination
                                page={page}
                                pages={pages}
                                onPageChange={(newPage) => dispatch(setPage(newPage))}
                            />
                        )}
                    </>
                )}
            </section>

            {isCreatingNews && createPortal(
                <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.8)', zIndex: 9999, display: 'flex', alignItems: 'center', justifyContent: 'center', backdropFilter: 'blur(8px)' }} onClick={() => setIsCreatingNews(false)}>
                    <div className="glass-card" style={{ width: '600px', maxWidth: '95vw', cursor: 'default' }} onClick={e => e.stopPropagation()}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
                            <h3>Добавить новость</h3>
                            <button onClick={() => setIsCreatingNews(false)} style={{ background: 'none', border: 'none', color: 'white', cursor: 'pointer' }}><X size={24} /></button>
                        </div>
                        <form onSubmit={handleCreateNews} style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                                <label style={{ fontSize: '0.875rem', color: 'var(--text-muted)' }}>Заголовок</label>
                                <input
                                    type="text"
                                    value={newNewsTitle}
                                    onChange={(e) => setNewNewsTitle(e.target.value)}
                                    style={{ background: 'rgba(255,255,255,0.05)', border: '1px solid var(--glass-border)', padding: '0.75rem', borderRadius: '0.5rem', color: 'white' }}
                                    required
                                />
                            </div>
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                                <label style={{ fontSize: '0.875rem', color: 'var(--text-muted)' }}>Содержание</label>
                                <textarea
                                    value={newNewsContent}
                                    onChange={(e) => setNewNewsContent(e.target.value)}
                                    style={{ background: 'rgba(255,255,255,0.05)', border: '1px solid var(--glass-border)', padding: '0.75rem', borderRadius: '0.5rem', color: 'white', minHeight: '200px' }}
                                    required
                                />
                            </div>
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                                <label style={{ fontSize: '0.875rem', color: 'var(--text-muted)' }}>Обложка</label>
                                <input
                                    type="file"
                                    accept="image/*"
                                    onChange={(e) => setNewsImage(e.target.files[0])}
                                    style={{ background: 'rgba(255,255,255,0.05)', border: '1px solid var(--glass-border)', padding: '0.75rem', borderRadius: '0.5rem', color: 'white' }}
                                />
                            </div>
                            <button type="submit" className="btn btn-primary" style={{ marginTop: '1rem' }}>Опубликовать</button>
                        </form>
                    </div>
                </div>,
                document.body
            )}

            {selectedNews && createPortal(
                <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.8)', zIndex: 9999, display: 'flex', alignItems: 'center', justifyContent: 'center', backdropFilter: 'blur(8px)' }} onClick={() => setSelectedNews(null)}>
                    <div className="glass-card" style={{ width: '800px', maxWidth: '95vw', maxHeight: '90vh', overflowY: 'auto', padding: 0, cursor: 'default' }} onClick={e => e.stopPropagation()}>
                        <div style={{ position: 'relative' }}>
                            {selectedNews.image && (
                                <img loading="lazy" src={selectedNews.image} alt={selectedNews.title} style={{ width: '100%', height: '350px', objectFit: 'cover' }} />
                            )}
                            <button
                                onClick={() => setSelectedNews(null)}
                                style={{ position: 'absolute', top: '1.5rem', right: '1.5rem', background: 'rgba(0,0,0,0.5)', border: 'none', color: 'white', borderRadius: '50%', padding: '0.5rem', cursor: 'pointer' }}
                            >
                                <X size={24} />
                            </button>
                        </div>
                        <div style={{ padding: '2.5rem' }}>
                            <div style={{ color: 'var(--primary)', fontSize: '0.875rem', marginBottom: '1rem' }}>
                                {new Date(selectedNews.createdAt).toLocaleDateString('ru-RU', { day: 'numeric', month: 'long', year: 'numeric' })}
                            </div>
                            <h2 style={{ fontSize: '2.5rem', marginBottom: '1.5rem' }}>{selectedNews.title}</h2>
                            <div style={{ color: 'rgba(255,255,255,0.85)', lineHeight: '1.8', fontSize: '1.1rem', whiteSpace: 'pre-wrap' }}>
                                {selectedNews.content}
                            </div>
                        </div>
                    </div>
                </div>,
                document.body
            )}

            {selectedTrack && (
                <TrackDetailsModal
                    track={selectedTrack}
                    onClose={() => setSelectedTrack(null)}
                    onReviewChange={fetchPopularTracks}
                />
            )}
        </main>
    );
};

export default Home;
