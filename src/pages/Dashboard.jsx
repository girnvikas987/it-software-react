import { useState, useEffect } from 'react';
import { dashboardService } from '../services/dashboardService';
import { IndianRupee, FileText, FolderKanban, Clock } from 'lucide-react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
} from 'recharts';

const STATUS_COLORS = {
  paid: '#22c55e',
  unpaid: '#ef4444',
  partial: '#eab308',
  draft: '#9ca3af',
  cancelled: '#dc2626',
};

const STAT_CARDS = [
  { key: 'totalRevenue', label: 'Total Revenue', icon: IndianRupee, color: 'bg-blue-500', prefix: '₹' },
  { key: 'totalPending', label: 'Pending Amount', icon: Clock, color: 'bg-yellow-500', prefix: '₹' },
  { key: 'totalInvoices', label: 'Total Invoices', icon: FileText, color: 'bg-green-500', prefix: '' },
  { key: 'activeProjects', label: 'Active Projects', icon: FolderKanban, color: 'bg-purple-500', prefix: '' },
];

export default function Dashboard() {
  const [summary, setSummary] = useState({
    totalRevenue: 0,
    totalPending: 0,
    totalInvoices: 0,
    activeProjects: 0,
  });
  const [revenueData, setRevenueData] = useState([]);
  const [statusData, setStatusData] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [summaryRes, revenueRes] = await Promise.all([
          dashboardService.getSummary(),
          dashboardService.getRevenueChart().catch(() => ({ data: { data: [] } })),
        ]);
        setSummary(summaryRes.data.data || {});
        setRevenueData(revenueRes.data.data || []);
        if (summaryRes.data.data?.statusCounts) {
          setStatusData(
            summaryRes.data.data.statusCounts.map((s) => ({
              name: s._id,
              value: s.count,
            }))
          );
        }
      } catch {
        // use defaults
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  const fmt = (n) => Number(n || 0).toLocaleString('en-IN');

  return (
    <div>
      <h1 className="text-2xl font-bold text-gray-800 mb-6">Dashboard</h1>

      {/* Stat Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5 mb-8">
        {STAT_CARDS.map((card) => (
          <div key={card.key} className="bg-white rounded-xl shadow-sm p-5 flex items-center gap-4">
            <div className={`${card.color} p-3 rounded-lg text-white`}>
              <card.icon size={24} />
            </div>
            <div>
              <p className="text-sm text-gray-500">{card.label}</p>
              <p className="text-xl font-bold text-gray-800">
                {card.prefix}{fmt(summary[card.key])}
              </p>
            </div>
          </div>
        ))}
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5 mb-8">
        <div className="lg:col-span-2 bg-white rounded-xl shadow-sm p-5">
          <h2 className="text-lg font-semibold text-gray-700 mb-4">Monthly Revenue</h2>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={revenueData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="month" />
              <YAxis />
              <Tooltip formatter={(val) => `₹${Number(val).toLocaleString('en-IN')}`} />
              <Bar dataKey="revenue" fill="#3b82f6" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="bg-white rounded-xl shadow-sm p-5">
          <h2 className="text-lg font-semibold text-gray-700 mb-4">Invoice Status</h2>
          {statusData.length > 0 ? (
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={statusData}
                  cx="50%"
                  cy="50%"
                  outerRadius={100}
                  dataKey="value"
                  label={({ name, value }) => `${name}: ${value}`}
                >
                  {statusData.map((entry, i) => (
                    <Cell key={i} fill={STATUS_COLORS[entry.name] || '#8884d8'} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          ) : (
            <p className="text-gray-400 text-center py-20">No invoice data yet</p>
          )}
        </div>
      </div>
    </div>
  );
}
