import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { employeeService } from '../services/employeeService';
import { Plus, Search, Edit } from 'lucide-react';
import toast from 'react-hot-toast';

const STATUS_BADGE = {
  active: 'bg-green-100 text-green-700',
  on_leave: 'bg-yellow-100 text-yellow-700',
  resigned: 'bg-gray-100 text-gray-600',
  terminated: 'bg-red-100 text-red-600',
};

export default function Employees() {
  const [employees, setEmployees] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  useEffect(() => {
    employeeService.getAll().then((r) => setEmployees(r.data.data || [])).catch(() => toast.error('Failed to load employees')).finally(() => setLoading(false));
  }, []);

  const filtered = employees.filter((e) => {
    const name = e.user?.name || e.employeeId || '';
    return name.toLowerCase().includes(search.toLowerCase()) || e.department.toLowerCase().includes(search.toLowerCase());
  });

  const fmt = (n) => `₹${Number(n || 0).toLocaleString('en-IN')}`;

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-gray-800">Employees</h1>
        <Link to="/employees/new" className="flex items-center gap-2 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 text-sm">
          <Plus size={16} /> Add Employee
        </Link>
      </div>

      <div className="bg-white rounded-xl shadow-sm p-4 mb-5">
        <div className="flex items-center gap-2 bg-gray-100 rounded-lg px-3 py-2 w-80">
          <Search size={16} className="text-gray-400" />
          <input type="text" placeholder="Search employees..." value={search} onChange={(e) => setSearch(e.target.value)} className="bg-transparent border-none outline-none text-sm w-full" />
        </div>
      </div>

      <div className="bg-white rounded-xl shadow-sm overflow-hidden">
        {loading ? (
          <div className="flex justify-center py-16"><div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div></div>
        ) : filtered.length === 0 ? (
          <p className="text-center text-gray-400 py-16">No employees found</p>
        ) : (
          <table className="w-full text-sm">
            <thead className="bg-gray-50 text-gray-600">
              <tr>
                <th className="px-4 py-3 text-left">Emp ID</th>
                <th className="px-4 py-3 text-left">Name</th>
                <th className="px-4 py-3 text-left">Department</th>
                <th className="px-4 py-3 text-left">Designation</th>
                <th className="px-4 py-3 text-left">Join Date</th>
                <th className="px-4 py-3 text-right">Salary</th>
                <th className="px-4 py-3 text-center">Status</th>
                <th className="px-4 py-3 text-center">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {filtered.map((e) => (
                <tr key={e._id} className="hover:bg-gray-50">
                  <td className="px-4 py-3 font-mono text-xs">{e.employeeId}</td>
                  <td className="px-4 py-3 font-medium">{e.user?.name || '-'}</td>
                  <td className="px-4 py-3">{e.department}</td>
                  <td className="px-4 py-3">{e.designation}</td>
                  <td className="px-4 py-3">{new Date(e.joinDate).toLocaleDateString('en-IN')}</td>
                  <td className="px-4 py-3 text-right">{fmt(e.salary)}</td>
                  <td className="px-4 py-3 text-center">
                    <span className={`text-xs px-2 py-1 rounded capitalize ${STATUS_BADGE[e.status] || ''}`}>
                      {e.status?.replace('_', ' ')}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-center">
                    <Link to={`/employees/${e._id}`} className="text-blue-600 hover:text-blue-800"><Edit size={16} /></Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
