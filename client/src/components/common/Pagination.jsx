import React from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';

const Pagination = ({ page, pages, onPageChange }) => {
    if (pages <= 1) return null;

    return (
        <div style={{ display: 'flex', justifyContent: 'center', gap: '1rem', marginTop: '3rem' }}>
            <button
                onClick={() => onPageChange(page - 1)}
                disabled={page === 1}
                style={{ background: 'var(--glass)', border: '1px solid var(--glass-border)', padding: '0.5rem', borderRadius: '50%', color: 'white', opacity: page === 1 ? 0.3 : 1, cursor: page === 1 ? 'default' : 'pointer' }}
            >
                <ChevronLeft size={24} />
            </button>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                {[...Array(pages).keys()].map(x => (
                    <button
                        key={x + 1}
                        onClick={() => onPageChange(x + 1)}
                        style={{
                            width: '40px',
                            height: '40px',
                            borderRadius: '50%',
                            border: '1px solid var(--glass-border)',
                            background: page === x + 1 ? 'var(--primary)' : 'var(--glass)',
                            color: page === x + 1 ? 'black' : 'white',
                            cursor: 'pointer',
                            transition: '0.2s'
                        }}
                    >
                        {x + 1}
                    </button>
                ))}
            </div>
            <button
                onClick={() => onPageChange(page + 1)}
                disabled={page === pages}
                style={{ background: 'var(--glass)', border: '1px solid var(--glass-border)', padding: '0.5rem', borderRadius: '50%', color: 'white', opacity: page === pages ? 0.3 : 1, cursor: page === pages ? 'default' : 'pointer' }}
            >
                <ChevronRight size={24} />
            </button>
        </div>
    );
};

export default Pagination;
