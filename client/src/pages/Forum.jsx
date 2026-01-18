import { useState, useEffect } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { Link } from 'react-router-dom';
import { getTopics, createTopic, getCategories, createCategory, deleteCategory } from '../store/slices/forumSlice';
import { MessageSquare, User, Clock, ChevronRight, Plus, Trash2, Search, ArrowUpDown } from 'lucide-react';

const Forum = () => {
    const dispatch = useDispatch();
    const { topics, categories } = useSelector((state) => state.forum);
    const { user } = useSelector((state) => state.auth);

    const [showForm, setShowForm] = useState(false);
    const [title, setTitle] = useState('');
    const [description, setDescription] = useState('');
    const [category, setCategory] = useState('');

    const [newCategoryName, setNewCategoryName] = useState('');
    const [searchQuery, setSearchQuery] = useState('');
    const [sortBy, setSortBy] = useState('newest');
    const [selectedCategory, setSelectedCategory] = useState('All');

    useEffect(() => {
        dispatch(getTopics());
        dispatch(getCategories());
    }, [dispatch]);

    useEffect(() => {
        if (categories.length > 0 && !category) {
            setCategory(categories[0].name);
        }
    }, [categories, category]);

    const handleCreateTopic = async (e) => {
        e.preventDefault();
        if (!title.trim() || !category) return;
        await dispatch(createTopic({ title, description, category }));
        setTitle('');
        setDescription('');
        setShowForm(false);
        dispatch(getTopics());
    };

    const handleCreateCategory = async (e) => {
        e.preventDefault();
        if (!newCategoryName.trim()) return;
        await dispatch(createCategory({ name: newCategoryName }));
        setNewCategoryName('');
    };

    const handleDeleteCategory = async (id) => {
        await dispatch(deleteCategory(id));
    };

    const filteredTopics = topics
        .filter(topic => selectedCategory === 'All' || topic.category === selectedCategory)
        .filter(topic =>
            topic.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
            (topic.description && topic.description.toLowerCase().includes(searchQuery.toLowerCase()))
        )
        .sort((a, b) => {
            if (sortBy === 'newest') return new Date(b.createdAt) - new Date(a.createdAt);
            if (sortBy === 'oldest') return new Date(a.createdAt) - new Date(b.createdAt);
            if (sortBy === 'most-active') return b.posts.length - a.posts.length;
            return 0;
        });

    return (
        <main className="animate-fade-in">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
                <div>
                    <h2>Форум сообщества</h2>
                    <p style={{ color: 'var(--text-muted)' }}>Обсуждайте музыку с единомышленниками</p>
                </div>
                {user && (
                    <button className="btn btn-primary" onClick={() => setShowForm(!showForm)}>
                        <Plus size={20} /> {showForm ? 'Отмена' : 'Создать тему'}
                    </button>
                )}
            </div>

            <nav style={{ display: 'flex', gap: '0.5rem', marginBottom: '1.5rem', overflowX: 'auto', paddingBottom: '0.5rem' }}>
                <button
                    onClick={() => setSelectedCategory('All')}
                    style={{
                        padding: '0.5rem 1rem',
                        borderRadius: '2rem',
                        border: 'none',
                        background: selectedCategory === 'All' ? 'var(--primary)' : 'var(--glass)',
                        color: 'white',
                        cursor: 'pointer',
                        whiteSpace: 'nowrap',
                        transition: 'all 0.2s'
                    }}
                >
                    Все
                </button>
                {categories.map(cat => (
                    <button
                        key={cat._id}
                        onClick={() => setSelectedCategory(cat.name)}
                        style={{
                            padding: '0.5rem 1rem',
                            borderRadius: '2rem',
                            border: 'none',
                            background: selectedCategory === cat.name ? 'var(--primary)' : 'var(--glass)',
                            color: 'white',
                            cursor: 'pointer',
                            whiteSpace: 'nowrap',
                            transition: 'all 0.2s'
                        }}
                    >
                        {cat.name}
                    </button>
                ))}
            </nav>

            <div style={{ display: 'flex', gap: '1rem', marginBottom: '2rem', flexWrap: 'wrap' }}>
                <div style={{ flex: 1, position: 'relative', minWidth: '200px' }}>
                    <Search style={{ position: 'absolute', left: '1rem', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} size={18} />
                    <input
                        type="text"
                        placeholder="Поиск обсуждений..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        style={{ width: '100%', background: 'var(--glass)', border: '1px solid var(--glass-border)', borderRadius: '2rem', padding: '0.75rem 0.75rem 0.75rem 3rem', color: 'white' }}
                    />
                </div>
                <div style={{ position: 'relative', minWidth: '180px' }}>
                    <ArrowUpDown style={{ position: 'absolute', left: '1rem', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} size={18} />
                    <select
                        value={sortBy}
                        onChange={(e) => setSortBy(e.target.value)}
                        style={{ width: '100%', background: 'var(--glass)', border: '1px solid var(--glass-border)', borderRadius: '2rem', padding: '0.75rem 0.75rem 0.75rem 3rem', color: 'white', appearance: 'none', cursor: 'pointer' }}
                    >
                        <option value="newest">Сначала новые</option>
                        <option value="oldest">Сначала старые</option>
                        <option value="most-active">Популярные</option>
                    </select>
                </div>
            </div>

            {user?.role === 'admin' && (
                <section className="glass-card" style={{ marginBottom: '2rem' }}>
                    <h3 style={{ fontSize: '1.2rem', marginBottom: '1rem' }}>Управление категориями</h3>
                    <div style={{ display: 'flex', gap: '1rem', marginBottom: '1rem' }}>
                        <input
                            type="text"
                            value={newCategoryName}
                            onChange={(e) => setNewCategoryName(e.target.value)}
                            placeholder="Название новой категории"
                            style={{ flex: 1, background: 'var(--glass)', border: '1px solid var(--glass-border)', borderRadius: '0.5rem', padding: '0.75rem', color: 'white' }}
                        />
                        <button className="btn btn-primary" onClick={handleCreateCategory}>Добавить</button>
                    </div>
                    <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
                        {categories.map((cat) => (
                            <div key={cat._id} style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', background: 'var(--glass)', padding: '0.5rem 1rem', borderRadius: '2rem', border: '1px solid var(--glass-border)' }}>
                                <span>{cat.name}</span>
                                <button onClick={() => handleDeleteCategory(cat._id)} style={{ background: 'none', border: 'none', color: '#ef4444', cursor: 'pointer', display: 'flex' }}>
                                    <Trash2 size={14} />
                                </button>
                            </div>
                        ))}
                    </div>
                </section>
            )}

            {showForm && (
                <section className="glass-card animate-fade-in" style={{ marginBottom: '2rem' }}>
                    <form onSubmit={handleCreateTopic}>
                        <div style={{ marginBottom: '1rem' }}>
                            <label style={{ display: 'block', marginBottom: '0.5rem', color: 'var(--text-muted)' }}>Заголовок темы</label>
                            <input
                                type="text"
                                value={title}
                                onChange={(e) => setTitle(e.target.value)}
                                style={{ width: '100%', background: 'var(--glass)', border: '1px solid var(--glass-border)', borderRadius: '0.5rem', padding: '0.75rem', color: 'white' }}
                                placeholder="О чем вы хотите поговорить?"
                                required
                            />
                        </div>
                        <div style={{ marginBottom: '1rem' }}>
                            <label style={{ display: 'block', marginBottom: '0.5rem', color: 'var(--text-muted)' }}>Описание (необязательно)</label>
                            <textarea
                                value={description}
                                onChange={(e) => setDescription(e.target.value)}
                                style={{ width: '100%', background: 'var(--glass)', border: '1px solid var(--glass-border)', borderRadius: '0.5rem', padding: '0.75rem', color: 'white', minHeight: '100px' }}
                                placeholder="Раскройте тему подробнее..."
                            />
                        </div>
                        <div style={{ marginBottom: '1.5rem' }}>
                            <label style={{ display: 'block', marginBottom: '0.5rem', color: 'var(--text-muted)' }}>Категория</label>
                            <select
                                value={category}
                                onChange={(e) => setCategory(e.target.value)}
                                style={{ width: '100%', background: 'var(--glass)', border: '1px solid var(--glass-border)', borderRadius: '0.5rem', padding: '0.75rem', color: 'white' }}
                                required
                            >
                                <option value="" disabled>Выберите категорию</option>
                                {categories.map((cat) => (
                                    <option key={cat._id} value={cat.name}>{cat.name}</option>
                                ))}
                            </select>
                        </div>
                        <button type="submit" className="btn btn-primary">Опубликовать тему</button>
                    </form>
                </section>
            )}

            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                {filteredTopics.length === 0 ? (
                    <p style={{ textAlign: 'center', color: 'var(--text-muted)', marginTop: '2rem' }}>Темы не найдены.</p>
                ) : (
                    filteredTopics.map(topic => (
                        <Link key={topic._id} to={`/forum/${topic._id}`} style={{ textDecoration: 'none', color: 'inherit' }}>
                            <article className="glass-card forum-topic-card">
                                <div style={{ display: 'flex', gap: '1.5rem', alignItems: 'center' }}>
                                    <div style={{ background: 'var(--primary-glow)', padding: '0.75rem', borderRadius: '0.75rem' }}>
                                        <MessageSquare className="text-primary" size={24} />
                                    </div>
                                    <div>
                                        <h3 style={{ fontSize: '1.1rem', marginBottom: '0.25rem' }}>{topic.title}</h3>
                                        {topic.description && (
                                            <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', marginBottom: '0.5rem', overflow: 'hidden', textOverflow: 'ellipsis', display: '-webkit-box', WebkitLineClamp: '2', WebkitBoxOrient: 'vertical' }}>
                                                {topic.description}
                                            </p>
                                        )}
                                        <div style={{ display: 'flex', gap: '1rem', fontSize: '0.875rem', color: 'var(--text-muted)', flexWrap: 'wrap' }}>
                                            <span style={{ display: 'flex', alignItems: 'center', gap: '0.25rem' }}><User size={14} /> {topic.author.username}</span>
                                            <span style={{ display: 'flex', alignItems: 'center', gap: '0.25rem' }}><Clock size={14} /> {new Date(topic.createdAt).toLocaleDateString()}</span>
                                            <span style={{ background: 'var(--glass)', padding: '0 0.5rem', borderRadius: '1rem', fontSize: '0.75rem' }}>{topic.category}</span>
                                        </div>
                                    </div>
                                </div>
                                <div className="forum-topic-stats">
                                    <div style={{ textAlign: 'right', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                                        <span style={{ fontWeight: 'bold' }}>{topic.posts.length}</span>
                                        <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>ответов</span>
                                    </div>
                                    <ChevronRight size={20} style={{ color: 'var(--text-muted)' }} />
                                </div>
                            </article>
                        </Link>
                    ))
                )}
            </div>
        </main>
    );
};

export default Forum;
