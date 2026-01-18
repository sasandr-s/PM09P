import { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import { getTopicDetails, createPost, deletePost, deleteTopic } from '../store/slices/forumSlice';
import { MessageSquare, User, Clock, Trash2, Send, Reply, X } from 'lucide-react';

const TopicDetails = () => {
    const { id } = useParams();
    const dispatch = useDispatch();
    const navigate = useNavigate();
    const { currentTopic, posts, loading } = useSelector((state) => state.forum);
    const { user } = useSelector((state) => state.auth);
    const [content, setContent] = useState('');
    const [replyTo, setReplyTo] = useState(null);

    useEffect(() => {
        dispatch(getTopicDetails(id));
    }, [dispatch, id]);

    const handleCreatePost = async (e) => {
        e.preventDefault();
        if (!content.trim()) return;
        await dispatch(createPost({ topicId: id, content, parentPost: replyTo }));
        setContent('');
        setReplyTo(null);
    };

    const handleDeletePost = (postId) => {
        dispatch(deletePost(postId));
    };

    const handleDeleteTopic = async () => {
        const result = await dispatch(deleteTopic(id));
        if (deleteTopic.fulfilled.match(result)) {
            navigate('/forum');
        }
    };

    if (loading && !currentTopic) return <div className="animate-fade-in" style={{ textAlign: 'center', marginTop: '4rem' }}>Загрузка темы...</div>;
    if (!currentTopic) return <div className="animate-fade-in" style={{ textAlign: 'center', marginTop: '4rem' }}>Тема не найдена.</div>;

    return (
        <div className="animate-fade-in">
            <Link to="/forum" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem', textDecoration: 'none', color: 'var(--primary)', marginBottom: '2rem' }}>
                &larr; Назад к форуму
            </Link>

            <div className="glass-card" style={{ marginBottom: '2rem', borderLeft: '4px solid var(--primary)' }}>
                <div style={{ display: 'flex', gap: '1rem', alignItems: 'center', marginBottom: '1rem' }}>
                    <span style={{ background: 'var(--glass)', padding: '0.25rem 0.75rem', borderRadius: '1rem', fontSize: '0.75rem', color: 'var(--primary)' }}>
                        {currentTopic.category}
                    </span>
                    <span style={{ fontSize: '0.875rem', color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                        <Clock size={14} /> {new Date(currentTopic.createdAt).toLocaleDateString()}
                    </span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                    <h1 style={{ fontSize: '2rem', marginBottom: '1rem' }}>{currentTopic.title}</h1>
                    {(user?.role === 'admin' || user?._id === currentTopic.author?._id) && (
                        <button
                            onClick={handleDeleteTopic}
                            className="btn"
                            style={{ background: 'rgba(239, 68, 68, 0.1)', color: '#ef4444', border: '1px solid rgba(239, 68, 68, 0.2)', padding: '0.5rem 1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}
                        >
                            <Trash2 size={18} /> Удалить тему
                        </button>
                    )}
                </div>

                {currentTopic.description && (
                    <div style={{ marginBottom: '1.5rem', lineHeight: '1.6', color: 'var(--text-color)' }}>
                        {currentTopic.description}
                    </div>
                )}

                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'var(--text-muted)' }}>
                    <User size={18} />
                    <span>Автор: <strong>{currentTopic.author?.username}</strong></span>
                </div>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', marginBottom: '3rem' }}>
                <h3 style={{ borderBottom: '1px solid var(--glass-border)', paddingBottom: '0.75rem', marginBottom: '1.5rem' }}>
                    Комментарии ({posts.length})
                </h3>
                {posts.filter(p => !p.parentPost).length === 0 ? (
                    <p style={{ color: 'var(--text-muted)', textAlign: 'center', padding: '2rem' }}>Пока нет ни одного комментария. Станьте первым!</p>
                ) : (
                    posts.filter(p => !p.parentPost).map(post => {
                        const renderPost = (currentPost, depth = 0) => {
                            const replies = posts.filter(p => p.parentPost === currentPost._id || (p.parentPost?._id === currentPost._id));
                            return (
                                <div key={currentPost._id} style={{ marginLeft: depth > 0 ? '2rem' : '0', marginBottom: '1rem' }}>
                                    <div className="glass-card" style={{ position: 'relative', borderLeft: depth > 0 ? '2px solid var(--primary-low)' : 'none' }}>
                                        <div style={{ display: 'flex', gap: '1rem', marginBottom: '1rem' }}>
                                            <img
                                                src={currentPost.author?.avatar || 'https://api.dicebear.com/7.x/avataaars/svg'}
                                                alt={currentPost.author?.username}
                                                style={{ width: '40px', height: '40px', borderRadius: '50%', background: 'var(--glass)' }}
                                            />
                                            <div>
                                                <div style={{ fontWeight: 'bold' }}>{currentPost.author?.username}</div>
                                                <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                                                    {new Date(currentPost.createdAt).toLocaleString()}
                                                </div>
                                            </div>
                                        </div>
                                        <p style={{ lineHeight: '1.6' }}>{currentPost.content}</p>

                                        <div style={{ display: 'flex', gap: '1rem', marginTop: '1rem' }}>
                                            {user && (
                                                <button
                                                    onClick={() => {
                                                        setReplyTo(currentPost._id);
                                                        document.getElementById('reply-form')?.scrollIntoView({ behavior: 'smooth' });
                                                    }}
                                                    style={{ background: 'none', border: 'none', color: 'var(--primary)', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '0.25rem' }}
                                                >
                                                    <Reply size={16} /> Ответить
                                                </button>
                                            )}
                                        </div>

                                        {(user?.role === 'admin' || user?._id === currentPost.author?._id) && (
                                            <button
                                                onClick={() => handleDeletePost(currentPost._id)}
                                                style={{ position: 'absolute', top: '1.5rem', right: '1.5rem', background: 'none', border: 'none', color: '#ef4444', cursor: 'pointer', transition: 'transform 0.2s' }}
                                                className="hover-scale"
                                                title="Удалить комментарий"
                                            >
                                                <Trash2 size={20} />
                                            </button>
                                        )}
                                    </div>
                                    {replies.map(reply => renderPost(reply, depth + 1))}
                                </div>
                            );
                        };
                        return renderPost(post);
                    })
                )}
            </div>

            {user ? (
                <div className="glass-card" id="reply-form">
                    <h4 style={{ marginBottom: '1.5rem' }}>
                        {replyTo ? 'Ответ на комментарий' : 'Оставить комментарий'}
                    </h4>
                    {replyTo && (
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1rem', background: 'var(--primary-glow)', padding: '0.5rem 1rem', borderRadius: '0.5rem' }}>
                            <span style={{ fontSize: '0.9rem' }}>Ответить пользователю</span>
                            <button onClick={() => setReplyTo(null)} style={{ background: 'none', border: 'none', cursor: 'pointer', display: 'flex', alignItems: 'center' }}>
                                <X size={16} />
                            </button>
                        </div>
                    )}
                    <form onSubmit={handleCreatePost}>
                        <textarea
                            value={content}
                            onChange={(e) => setContent(e.target.value)}
                            style={{ width: '100%', background: 'var(--glass)', border: '1px solid var(--glass-border)', borderRadius: '0.5rem', padding: '1rem', color: 'white', minHeight: '120px', marginBottom: '1rem', resize: 'vertical' }}
                            placeholder="Напишите ваш ответ..."
                            required
                        />
                        <button type="submit" className="btn btn-primary" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                            <Send size={18} /> Отправить
                        </button>
                    </form>
                </div>
            ) : (
                <div className="glass-card" style={{ textAlign: 'center', padding: '2rem' }}>
                    <p style={{ color: 'var(--text-muted)', marginBottom: '1rem' }}>Пожалуйста, войдите в аккаунт, чтобы писать на форуме.</p>
                    <Link to="/login" className="btn btn-primary">Войти</Link>
                </div>
            )}
        </div>
    );
};

export default TopicDetails;
