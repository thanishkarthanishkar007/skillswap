import React, { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import api from '../utils/api';
import { isMockMode, mockGetSkills } from '../utils/mockData';
import { MdSearch, MdFilterList, MdStar } from 'react-icons/md';
import './Marketplace.css';

const CATEGORIES = ['All','Technology','Design','Music','Cooking','Education','Fitness','Language','Arts & Crafts','Business','Other'];
const CATEGORY_EMOJIS = {
  Technology:'💻',Design:'🎨',Music:'🎵',Cooking:'🍳',Education:'📚',
  Fitness:'💪',Language:'🌐','Arts & Crafts':'🎭',Business:'💼',Other:'🔮'
};
const SORT_OPTIONS = [
  { value: '-createdAt', label: 'Newest' },
  { value: '-rating', label: 'Highest Rated' },
  { value: 'timeCreditsPerHour', label: 'Lowest Credits' },
  { value: '-timeCreditsPerHour', label: 'Highest Credits' },
];

const getSkillsFromMock = (filters) => {
  return mockGetSkills({ search: filters.search, category: filters.category, sort: filters.sort, page: filters.page, limit: 12 });
};

export default function Marketplace() {
  const [skills, setSkills] = useState([]);
  const [loading, setLoading] = useState(true);
  const [total, setTotal] = useState(0);
  const [pages, setPages] = useState(1);
  const [filters, setFilters] = useState({ search: '', category: '', sort: '-createdAt', page: 1 });
  const [searchInput, setSearchInput] = useState('');

  const fetchSkills = useCallback(async () => {
    setLoading(true);
    try {
      if (isMockMode()) {
        const r = getSkillsFromMock(filters);
        setSkills(r.skills); setTotal(r.total); setPages(r.pages);
        return;
      }
      const params = new URLSearchParams({
        page: filters.page, limit: 12, sort: filters.sort,
        ...(filters.category && filters.category !== 'All' && { category: filters.category }),
        ...(filters.search && { search: filters.search })
      });
      const res = await api.get(`/skills?${params}`);
      setSkills(res.data.skills); setTotal(res.data.total); setPages(res.data.pages);
    } catch {
      const r = getSkillsFromMock(filters);
      setSkills(r.skills); setTotal(r.total); setPages(r.pages);
    } finally {
      setLoading(false);
    }
  }, [filters]);

  useEffect(() => { fetchSkills(); }, [fetchSkills]);

  const handleSearch = (e) => { e.preventDefault(); setFilters(p => ({ ...p, search: searchInput, page: 1 })); };
  const setCategory = (cat) => setFilters(p => ({ ...p, category: cat === 'All' ? '' : cat, page: 1 }));

  return (
    <div className="marketplace">
      <div className="page-header">
        <h1>Skill Marketplace</h1>
        <p>Discover skills offered by community members. Use time credits to book sessions.</p>
      </div>

      <div className="market-bar">
        <form className="search-form" onSubmit={handleSearch}>
          <MdSearch className="search-icon" />
          <input type="text" placeholder="Search skills..." className="search-input"
            value={searchInput} onChange={e => setSearchInput(e.target.value)} />
          <button type="submit" className="btn btn-primary btn-sm">Search</button>
        </form>
        <div className="sort-wrap">
          <MdFilterList />
          <select className="form-select" value={filters.sort}
            onChange={e => setFilters(p => ({ ...p, sort: e.target.value, page: 1 }))}>
            {SORT_OPTIONS.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
          </select>
        </div>
      </div>

      <div className="category-pills">
        {CATEGORIES.map(cat => (
          <button key={cat}
            className={`cat-pill ${(filters.category === cat || (!filters.category && cat === 'All')) ? 'active' : ''}`}
            onClick={() => setCategory(cat)}>
            {cat !== 'All' && (CATEGORY_EMOJIS[cat] || '🔮')} {cat}
          </button>
        ))}
      </div>

      <div className="results-info">
        {loading ? 'Loading...' : `${total} skill${total !== 1 ? 's' : ''} found`}
      </div>

      {loading ? (
        <div className="loading-center"><div className="spinner" /></div>
      ) : skills.length === 0 ? (
        <div className="empty-state">
          <div className="empty-icon">🔍</div><h3>No skills found</h3>
          <p>Try different search terms or browse all categories</p>
          <button className="btn btn-primary" style={{marginTop:12}}
            onClick={() => { setFilters({search:'',category:'',sort:'-createdAt',page:1}); setSearchInput(''); }}>
            Clear Filters
          </button>
        </div>
      ) : (
        <div className="skills-grid">
          {skills.map(skill => <SkillCard key={skill._id} skill={skill} />)}
        </div>
      )}

      {pages > 1 && (
        <div className="pagination">
          {Array.from({ length: pages }, (_, i) => i + 1).map(p => (
            <button key={p} className={`page-btn ${filters.page === p ? 'active' : ''}`}
              onClick={() => setFilters(f => ({ ...f, page: p }))}>{p}</button>
          ))}
        </div>
      )}
    </div>
  );
}

function SkillCard({ skill }) {
  const avgRating = skill.totalRatings > 0 ? (skill.rating / skill.totalRatings).toFixed(1) : null;
  const emoji = CATEGORY_EMOJIS[skill.category] || '🔮';
  return (
    <Link to={`/skills/${skill._id}`} className="skill-card card card-hover">
      <div className="skill-card-header">
        <div className="skill-emoji-wrap">{emoji}</div>
        <span className="credit-chip">⏰ {skill.timeCreditsPerHour}/hr</span>
      </div>
      <div className="card-body">
        <div className="skill-category-tag">{skill.category}</div>
        <h3 className="skill-title">{skill.title}</h3>
        <p className="skill-desc">{skill.description?.slice(0,100)}{skill.description?.length > 100 ? '...' : ''}</p>
        <hr className="divider" style={{margin:'12px 0'}} />
        <div className="skill-footer">
          <div className="provider-info">
            <div className="provider-avatar">
              {skill.provider?.avatar
                ? <img src={skill.provider.avatar} alt={skill.provider?.name} />
                : <span>{skill.provider?.name?.[0]?.toUpperCase() || '?'}</span>}
            </div>
            <span className="provider-name">{skill.provider?.name}</span>
          </div>
          <div className="skill-rating">
            {avgRating ? <><MdStar className="star-icon" /><span>{avgRating}</span></>
              : <span className="text-muted text-sm">New</span>}
          </div>
        </div>
        {skill.tags?.length > 0 && (
          <div className="skill-tags-row">
            {skill.tags.slice(0,3).map(t => <span key={t} className="badge badge-gray">{t}</span>)}
          </div>
        )}
      </div>
    </Link>
  );
}
