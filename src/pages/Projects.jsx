import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { projectService } from '../services/projectService';
import { Plus, Search, Users, Calendar } from 'lucide-react';
import toast from 'react-hot-toast';

const STATUS_BADGE = {
  planning: 'bg-blue-100 text-blue-700',
  active: 'bg-green-100 text-green-700',
  on_hold: 'bg-yellow-100 text-yellow-700',
  completed: 'bg-gray-100 text-gray-600',
  cancelled: 'bg-red-100 text-red-600',
};
const PRIORITY_BADGE = {
  low: 'bg-gray-100 text-gray-600',
  medium: 'bg-blue-100 text-blue-700',
  high: 'bg-orange-100 text-orange-700',
  critical: 'bg-red-100 text-red-700',
};

export default function Projects() {
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');

  useEffect(() => {
    const fetch = async () => {
      try {
        const params = {};
        if (statusFilter) params.status = statusFilter;
        const { data } = await projectService.getAll(params);
        setProjects(data.data || []);
      } catch {
        toast.error('Failed to load projects');
      } finally {
        setLoading(false);
      }
    };
    fetch();
  }, [statusFilter]);

  const filtered = projects.filter((p) => p.name.toLowerCase().includes(search.toLowerCase()));

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-gray-800">Projects</h1>
        <Link to="/projects/new" className="flex items-center gap-2 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 text-sm">
          <Plus size={16} /> New Project
        </Link>
      </div>

      <div className="bg-white rounded-xl shadow-sm p-4 mb-5 flex flex-wrap gap-3 items-center">
        <div className="flex items-center gap-2 bg-gray-100 rounded-lg px-3 py-2">
          <Search size={16} className="text-gray-400" />
          <input type="text" placeholder="Search projects..." value={search} onChange={(e) => setSearch(e.target.value)} className="bg-transparent border-none outline-none text-sm w-48" />
        </div>
        <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} className="border border-gray-300 rounded-lg px-3 py-2 text-sm">
          <option value="">All Status</option>
          <option value="planning">Planning</option>
          <option value="active">Active</option>
          <option value="on_hold">On Hold</option>
          <option value="completed">Completed</option>
          <option value="cancelled">Cancelled</option>
        </select>
      </div>

      {loading ? (
        <div className="flex justify-center py-16"><div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div></div>
      ) : filtered.length === 0 ? (
        <p className="text-center text-gray-400 py-16">No projects found</p>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {filtered.map((p) => (
            <Link key={p._id} to={`/projects/${p._id}`} className="bg-white rounded-xl shadow-sm p-5 hover:shadow-md transition-shadow">
              <div className="flex items-start justify-between mb-3">
                <h3 className="font-semibold text-gray-800">{p.name}</h3>
                <span className={`text-xs px-2 py-1 rounded capitalize ${STATUS_BADGE[p.status] || ''}`}>
                  {p.status?.replace('_', ' ')}
                </span>
              </div>
              <p className="text-sm text-gray-500 mb-3">{p.client?.companyName || 'No client'}</p>
              <div className="flex items-center gap-4 text-xs text-gray-400">
                <span className={`px-2 py-0.5 rounded ${PRIORITY_BADGE[p.priority] || ''}`}>{p.priority}</span>
                <span className="flex items-center gap-1"><Users size={12} /> {p.teamMembers?.length || 0}</span>
                <span className="flex items-center gap-1"><Calendar size={12} /> {p.startDate ? new Date(p.startDate).toLocaleDateString('en-IN') : '-'}</span>
              </div>
              {p.budget > 0 && <p className="text-sm font-medium text-gray-600 mt-3">Budget: ₹{Number(p.budget).toLocaleString('en-IN')}</p>}
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
