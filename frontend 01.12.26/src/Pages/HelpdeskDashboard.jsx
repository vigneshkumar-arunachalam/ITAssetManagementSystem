import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import API_URLS from '../config/api';

export default function HelpdeskDashboard() {
  const [dashboardData, setDashboardData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    const fetchDashboard = async () => {
      setLoading(true);
      try {
       
        const res = await axios.get(API_URLS.getSLADashboard);
        setDashboardData(res.data?.data || null);
      } catch (err) {
        setError(err.response?.data?.message || 'Failed to load dashboard data.');
      } finally {
        setLoading(false);
      }
    };

    fetchDashboard();
  }, []);

  if (loading) {
    return <div className="p-6 text-sm text-gray-500">Loading Helpdesk Dashboard...</div>;
  }

  if (error) {
    return <div className="p-6 text-sm text-red-600">{error}</div>;
  }

  if (!dashboardData) return null;

  const { kpi, statusBreakdown, categoryBreakdown, engineerWorkload } = dashboardData;

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      {/* Header Bar */}
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4 rounded-lg bg-white p-4 shadow-sm">
        <div>
          <h1 className="text-xl font-bold text-gray-800">IT Helpdesk & SLA Dashboard</h1>
          <p className="text-xs text-gray-500">Real-time SLA performance, category split & engineer workload</p>
        </div>

        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => navigate('/ithelpdesk')}
            className="rounded-md border border-gray-300 bg-white px-4 py-1.5 text-sm font-medium text-gray-700 hover:bg-gray-50"
          >
            View Ticket List
          </button>
          <button
            type="button"
            onClick={() => navigate('/ithelpdesk/new')}
            className="rounded-md bg-blue-600 px-4 py-1.5 text-sm font-medium text-white hover:bg-blue-700"
          >
            + Add Ticket
          </button>
        </div>
      </div>

      {/* 1. Top KPI Summary Cards */}
      <div className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
        <div className="rounded-lg border bg-white p-4 shadow-sm">
          <p className="text-xs font-semibold uppercase text-gray-500">Total Tickets</p>
          <p className="mt-2 text-3xl font-bold text-gray-800">{kpi.total}</p>
        </div>

        <div className="rounded-lg border bg-white p-4 shadow-sm">
          <p className="text-xs font-semibold uppercase text-gray-500">KPI: Open</p>
          <p className="mt-2 text-3xl font-bold text-blue-600">{kpi.open}</p>
        </div>

        <div className="rounded-lg border bg-white p-4 shadow-sm">
          <p className="text-xs font-semibold uppercase text-gray-500">KPI: On-Time</p>
          <p className="mt-2 text-3xl font-bold text-green-600">{kpi.onTime}</p>
        </div>

        <div className="rounded-lg border bg-white p-4 shadow-sm">
          <p className="text-xs font-semibold uppercase text-gray-500">KPI: Delayed</p>
          <p className="mt-2 text-3xl font-bold text-red-600">{kpi.delayed}</p>
        </div>

        <div className="rounded-lg border bg-white p-4 shadow-sm">
          <p className="text-xs font-semibold uppercase text-gray-500">SLA Compliance</p>
          <p className="mt-2 text-3xl font-bold text-emerald-600">{kpi.slaComplianceRate}%</p>
        </div>
      </div>

      {/* 2. Middle Row: Category Breakdown & Ticket Status Breakdown */}
           {/* 2. Middle Row: Category, Status & KPI Status Breakdowns */}
      <div className="mb-6 grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Card 1: Category Breakdown */}
        <div className="rounded-lg border bg-white p-5 shadow-sm">
          <h2 className="mb-4 text-sm font-bold uppercase text-gray-700">Tickets by Category</h2>
          <div className="space-y-4">
            {categoryBreakdown.map((cat) => {
              const pct = kpi.total > 0 ? Math.round((cat.count / kpi.total) * 100) : 0;
              return (
                <div key={cat.categoryId}>
                  <div className="mb-1 flex justify-between text-sm">
                    <span className="font-medium text-gray-700">{cat.categoryName}</span>
                    <span className="text-gray-600">
                      {cat.count} ({pct}%)
                    </span>
                  </div>
                  <div className="h-2.5 w-full overflow-hidden rounded-full bg-gray-100">
                    <div
                      className="h-2.5 rounded-full bg-blue-600"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Card 2: Status Breakdown */}
        <div className="rounded-lg border bg-white p-5 shadow-sm">
          <h2 className="mb-4 text-sm font-bold uppercase text-gray-700">Tickets by Status</h2>
          <div className="space-y-4">
            {statusBreakdown.map((st) => {
              const pct = kpi.total > 0 ? Math.round((st.count / kpi.total) * 100) : 0;
              return (
                <div key={st.label}>
                  <div className="mb-1 flex justify-between text-sm">
                    <span className="font-medium text-gray-700">{st.label}</span>
                    <span className="text-gray-600">
                      {st.count} ({pct}%)
                    </span>
                  </div>
                  <div className="h-2.5 w-full overflow-hidden rounded-full bg-gray-100">
                    <div
                      className={`h-2.5 rounded-full ${st.color}`}
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Card 3: KPI Status Breakdown */}
        <div className="rounded-lg border bg-white p-5 shadow-sm">
          <h2 className="mb-4 text-sm font-bold uppercase text-gray-700">Tickets by KPI Status</h2>
          <div className="space-y-4">
            {[
              { label: 'Open', count: kpi.open, color: 'bg-blue-500' },
              { label: 'On-Time', count: kpi.onTime, color: 'bg-green-500' },
              { label: 'Delayed', count: kpi.delayed, color: 'bg-red-500' },
            ].map((item) => {
              const pct = kpi.total > 0 ? Math.round((item.count / kpi.total) * 100) : 0;
              return (
                <div key={item.label}>
                  <div className="mb-1 flex justify-between text-sm">
                    <span className="font-medium text-gray-700">{item.label}</span>
                    <span className="text-gray-600">
                      {item.count} ({pct}%)
                    </span>
                  </div>
                  <div className="h-2.5 w-full overflow-hidden rounded-full bg-gray-100">
                    <div
                      className={`h-2.5 rounded-full ${item.color}`}
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>


      {/* 3. Bottom Row: IT Engineer Workload Table */}
      <div className="overflow-hidden rounded-lg border bg-white shadow-sm">
        <div className="border-b px-5 py-4">
          <h2 className="text-sm font-bold uppercase text-gray-700">IT Engineer Workload</h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left text-sm">
            <thead>
              <tr className="border-b bg-gray-50 text-xs font-semibold uppercase text-gray-600">
                <th className="px-5 py-3">Engineer Name</th>
                <th className="px-5 py-3">Employee Code</th>
                <th className="px-5 py-3">Total Assigned</th>
                <th className="px-5 py-3">Active (Open / In Progress)</th>
                <th className="px-5 py-3">Completed (Resolved / Closed)</th>
                <th className="px-5 py-3">Delayed (SLA Breached)</th>
              </tr>
            </thead>
            <tbody className="divide-y text-gray-700">
              {engineerWorkload.length === 0 ? (
                <tr>
                  <td colSpan="6" className="py-6 text-center text-gray-400">
                    No engineer assignments yet.
                  </td>
                </tr>
              ) : (
                engineerWorkload.map((eng) => (
                  <tr key={eng.employeeId} className="hover:bg-gray-50">
                    <td className="px-5 py-3 font-medium text-gray-800">{eng.employeeName}</td>
                    <td className="px-5 py-3 text-gray-500">{eng.employeeCode}</td>
                    <td className="px-5 py-3 font-semibold">{eng.totalAssigned}</td>
                    <td className="px-5 py-3 text-blue-600">{eng.activeCount}</td>
                    <td className="px-5 py-3 text-green-600">{eng.completedCount}</td>
                    <td className="px-5 py-3">
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${
                          eng.delayedCount > 0
                            ? 'bg-red-100 text-red-700'
                            : 'bg-gray-100 text-gray-600'
                        }`}
                      >
                        {eng.delayedCount}
                      </span>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
