import { useState, useEffect } from 'react';
import { dashboardService } from '../services/dashboardService';
import { FileText, IndianRupee } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts';
import toast from 'react-hot-toast';

export default function Reports() {
  const [gstSummary, setGstSummary] = useState({ totalCgst: 0, totalSgst: 0, totalIgst: 0 });
  const [invoiceReport, setInvoiceReport] = useState([]);
  const [revenueData, setRevenueData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');

  useEffect(() => {
    const fetch = async () => {
      try {
        const [gstRes, revenueRes] = await Promise.all([
          dashboardService.getGSTSummary().catch(() => ({ data: { data: {} } })),
          dashboardService.getRevenueChart().catch(() => ({ data: { data: [] } })),
        ]);
        setGstSummary(gstRes.data.data || {});
        setRevenueData(revenueRes.data.data || []);
      } catch {
        // use defaults
      } finally {
        setLoading(false);
      }
    };
    fetch();
  }, []);

  const generateReport = async () => {
    try {
      const params = {};
      if (startDate) params.startDate = startDate;
      if (endDate) params.endDate = endDate;
      const { data } = await dashboardService.getInvoiceReport(params);
      setInvoiceReport(data.data || []);
    } catch {
      toast.error('Failed to generate report');
    }
  };

  const fmt = (n) => `₹${Number(n || 0).toLocaleString('en-IN')}`;

  if (loading) {
    return <div className="flex justify-center py-16"><div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div></div>;
  }

  return (
    <div>
      <h1 className="text-2xl font-bold text-gray-800 mb-6">Reports</h1>

      {/* GST Summary */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5 mb-8">
        {[
          { label: 'Total CGST', value: gstSummary.totalCgst, color: 'bg-blue-500' },
          { label: 'Total SGST', value: gstSummary.totalSgst, color: 'bg-green-500' },
          { label: 'Total IGST', value: gstSummary.totalIgst, color: 'bg-purple-500' },
        ].map((card) => (
          <div key={card.label} className="bg-white rounded-xl shadow-sm p-5 flex items-center gap-4">
            <div className={`${card.color} p-3 rounded-lg text-white`}><IndianRupee size={24} /></div>
            <div>
              <p className="text-sm text-gray-500">{card.label}</p>
              <p className="text-xl font-bold text-gray-800">{fmt(card.value)}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Revenue Chart */}
      <div className="bg-white rounded-xl shadow-sm p-5 mb-8">
        <h2 className="text-lg font-semibold text-gray-700 mb-4">Revenue Trend</h2>
        <ResponsiveContainer width="100%" height={300}>
          <BarChart data={revenueData}>
            <XAxis dataKey="month" />
            <YAxis />
            <Tooltip formatter={(val) => fmt(val)} />
            <Bar dataKey="revenue" fill="#3b82f6" radius={[4, 4, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>

      {/* Invoice Report */}
      <div className="bg-white rounded-xl shadow-sm p-5">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-semibold text-gray-700 flex items-center gap-2"><FileText size={20} /> Invoice Report</h2>
        </div>
        <div className="flex gap-3 mb-4">
          <input type="date" value={startDate} onChange={(e) => setStartDate(e.target.value)} className="border border-gray-300 rounded-lg px-3 py-2 text-sm" />
          <input type="date" value={endDate} onChange={(e) => setEndDate(e.target.value)} className="border border-gray-300 rounded-lg px-3 py-2 text-sm" />
          <button onClick={generateReport} className="bg-blue-600 text-white px-4 py-2 rounded-lg text-sm hover:bg-blue-700">Generate</button>
        </div>

        {invoiceReport.length > 0 ? (
          <table className="w-full text-sm">
            <thead className="bg-gray-50 text-gray-600">
              <tr>
                <th className="px-4 py-3 text-left">Invoice #</th>
                <th className="px-4 py-3 text-left">Client</th>
                <th className="px-4 py-3 text-left">Type</th>
                <th className="px-4 py-3 text-right">Amount</th>
                <th className="px-4 py-3 text-right">Tax</th>
                <th className="px-4 py-3 text-right">Grand Total</th>
                <th className="px-4 py-3 text-center">Status</th>
                <th className="px-4 py-3 text-left">Date</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {invoiceReport.map((inv) => (
                <tr key={inv._id}>
                  <td className="px-4 py-3">{inv.invoiceNumber}</td>
                  <td className="px-4 py-3">{inv.client?.companyName || '-'}</td>
                  <td className="px-4 py-3 uppercase text-xs">{inv.invoiceType}</td>
                  <td className="px-4 py-3 text-right">{fmt(inv.subTotal)}</td>
                  <td className="px-4 py-3 text-right">{fmt(inv.totalTax)}</td>
                  <td className="px-4 py-3 text-right font-medium">{fmt(inv.grandTotal)}</td>
                  <td className="px-4 py-3 text-center capitalize">{inv.status}</td>
                  <td className="px-4 py-3">{new Date(inv.invoiceDate).toLocaleDateString('en-IN')}</td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : (
          <p className="text-gray-400 text-center py-8">Select date range and click Generate to see report</p>
        )}
      </div>
    </div>
  );
}
