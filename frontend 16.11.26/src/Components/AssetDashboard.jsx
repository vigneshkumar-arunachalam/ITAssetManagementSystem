import React, { useState, useEffect } from 'react';
import axios from 'axios';
import API_URLS from '../config/api';
import { 
  BarChart, Bar, XAxis, YAxis, Tooltip as RechartsTooltip, ResponsiveContainer, 
  PieChart, Pie, Cell, Legend 
} from 'recharts';
import { Box, Server, User, Filter, RefreshCw } from 'lucide-react';

export default function AssetDashboard() {
  const [filters, setFilters] = useState({
    assetTypeID: '', locationId: '', departmentId: '', assetstatusId: '',
    assetconditionId: '', vendorId: '', usageType: ''
  });

  const [lookups, setLookups] = useState({
    assetTypes: [], locations: [], departments: [], statuses: [], conditions: [], vendors: [], usageTypes: []
  });
  const [metrics, setMetrics] = useState(null);
  const [loading, setLoading] = useState(true);

  // 1. Fetch Dropdown Data
  useEffect(() => {
    const fetchLookups = async () => {
      try {
       // const res = await axios.get('http://localhost:5173/ASSETAPI/api/assets/dashboard/lookups');
      const res = await axios.get(API_URLS.dashboardLookups);
        setLookups(res.data.data);
      } catch (error) {
        console.error("Error fetching lookups:", error);
      }
    };
    fetchLookups();
  }, []);

  // 2. Fetch Dashboard Metrics
  useEffect(() => {
    const fetchMetrics = async () => {
      setLoading(true);
      try {
        const queryParams = new URLSearchParams(
          Object.entries(filters).filter(([_, v]) => v !== '')
        ).toString();

       // const res = await axios.get(`http://localhost:5173/ASSETAPI/api/assets/dashboard/metrics?${queryParams}`);
        const res = await axios.get(`${API_URLS.dashboardMetrics}?${queryParams}`);
        setMetrics(res.data.data);
      } catch (error) {
        console.error("Error fetching metrics:", error);
      } finally {
        setLoading(false);
      }
    };
    
    const timeoutId = setTimeout(fetchMetrics, 300);
    return () => clearTimeout(timeoutId);
  }, [filters]);

  const handleFilterChange = (e) => {
    setFilters({ ...filters, [e.target.name]: e.target.value });
  };

  const clearFilters = () => {
    setFilters({ assetTypeID: '', locationId: '', departmentId: '', assetstatusId: '', assetconditionId: '', vendorId: '', usageType: '' });
  };

  // 3. Map IDs to Names (The bulletproof way)
  const formatChartData = (dataArray, lookupArray, lookupKeyName) => {
    if (!dataArray || !lookupArray) return [];
    
    return dataArray.map(item => {
      // Match string to string (e.g., "138" === "138")
      const lookupItem = lookupArray.find(l => String(l.id) === String(item[lookupKeyName]));
      
      let displayName = `ID: ${item[lookupKeyName]}`; // Fallback if deleted from DB
      
      if (lookupItem) {
        // Automatically finds whatever the string column is named
        displayName = lookupItem.name 
                   || lookupItem.locationName 
                   || lookupItem.assetTypeName 
                   || lookupItem.deptName 
                   || lookupItem.assetstatusName
                   || lookupItem.assetconditionName
                   || lookupItem.vendorName
                   || 'Unknown';
      }
      
      return {
        name: displayName, 
        count: parseInt(item.count)
      };
    }).sort((a, b) => b.count - a.count);
  };

  // Prepare Chart Data
  const statusChartData = formatChartData(metrics?.charts.byStatus, lookups.statuses, 'assetstatusId');
  const locationChartData = formatChartData(metrics?.charts.byLocation, lookups.locations, 'locationId');
  const typeChartData = formatChartData(metrics?.charts.byAssetType, lookups.assetTypes, 'assetTypeID');

  const COLORS = ['#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#06b6d4'];

  if (!metrics && loading) return (
    <div className="flex h-screen items-center justify-center bg-gray-50">
      <RefreshCw className="h-8 w-8 animate-spin text-blue-600" />
    </div>
  );

  return (
    <div className="min-h-screen bg-gray-50 p-4 md:p-8 font-sans">
      <div className="mx-auto space-y-6">
        {/* .max-w-7xl remove in css of dashboard */}
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-gray-900 tracking-tight">Asset Dashboard</h1>
          </div>
          <button onClick={clearFilters} className="flex items-center gap-2 text-sm font-medium text-gray-600 hover:text-blue-600 transition-colors bg-white px-4 py-2 rounded-lg border border-gray-200 shadow-sm">
            <Filter className="h-4 w-4" /> Reset Filters
          </button>
        </div>

        {/* Filter Bar */}
        <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-100 grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 lg:grid-cols-7 gap-3">
          <select name="assetTypeID" onChange={handleFilterChange} value={filters.assetTypeID} className="w-full bg-gray-50 border border-gray-200 text-gray-700 text-sm rounded-lg focus:ring-blue-500 focus:border-blue-500 block p-2.5 outline-none transition-all">
            <option value="">All Asset Types</option>
            {lookups.assetTypes.map(t => <option key={t.id} value={t.id}>{t.assetTypeName || t.name || t.id}</option>)}
          </select>

          <select name="locationId" onChange={handleFilterChange} value={filters.locationId} className="w-full bg-gray-50 border border-gray-200 text-gray-700 text-sm rounded-lg focus:ring-blue-500 focus:border-blue-500 block p-2.5 outline-none transition-all">
            <option value="">All Locations</option>
            {lookups.locations.map(l => <option key={l.id} value={l.id}>{l.name || l.locationName || l.id}</option>)}
          </select>

          <select name="departmentId" onChange={handleFilterChange} value={filters.departmentId} className="w-full bg-gray-50 border border-gray-200 text-gray-700 text-sm rounded-lg focus:ring-blue-500 focus:border-blue-500 block p-2.5 outline-none transition-all">
            <option value="">All Departments</option>
            {lookups.departments.map(d => <option key={d.id} value={d.id}>{d.deptName || d.name || d.id}</option>)}
          </select>

          <select name="assetstatusId" onChange={handleFilterChange} value={filters.assetstatusId} className="w-full bg-gray-50 border border-gray-200 text-gray-700 text-sm rounded-lg focus:ring-blue-500 focus:border-blue-500 block p-2.5 outline-none transition-all">
            <option value="">All Statuses</option>
            {lookups.statuses.map(s => <option key={s.id} value={s.id}>{s.assetstatusName || s.name || s.id}</option>)}
          </select>

          <select name="assetconditionId" onChange={handleFilterChange} value={filters.assetconditionId} className="w-full bg-gray-50 border border-gray-200 text-gray-700 text-sm rounded-lg focus:ring-blue-500 focus:border-blue-500 block p-2.5 outline-none transition-all">
            <option value="">All Conditions</option>
            {lookups.conditions.map(c => <option key={c.id} value={c.id}>{c.assetconditionName || c.name || c.id}</option>)}
          </select>

          <select name="vendorId" onChange={handleFilterChange} value={filters.vendorId} className="w-full bg-gray-50 border border-gray-200 text-gray-700 text-sm rounded-lg focus:ring-blue-500 focus:border-blue-500 block p-2.5 outline-none transition-all">
            <option value="">All Vendors</option>
            {lookups.vendors.map(v => <option key={v.id} value={v.id}>{v.name || v.vendorName || v.id}</option>)}
          </select>

          <select name="usageType" onChange={handleFilterChange} value={filters.usageType} className="w-full bg-gray-50 border border-gray-200 text-gray-700 text-sm rounded-lg focus:ring-blue-500 focus:border-blue-500 block p-2.5 outline-none transition-all">
            <option value="">All Usage</option>
            <option value="common">Common</option>
            <option value="individual">Individual</option>
          </select>
        </div>

        {/* KPI Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 relative overflow-hidden group hover:shadow-md transition-shadow">
            <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity">
              <Box className="h-16 w-16 text-blue-600" />
            </div>
            <p className="text-sm font-medium text-gray-500 mb-1">Total Assets</p>
            <div className="flex items-baseline gap-2">
              <p className="text-4xl font-extrabold text-gray-900">{metrics?.totals.totalAssets || 0}</p>
              <span className="text-sm font-medium text-green-600 bg-green-50 px-2 py-0.5 rounded-full">Active</span>
            </div>
          </div>

          <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 relative overflow-hidden group hover:shadow-md transition-shadow">
            <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity">
              <Server className="h-16 w-16 text-emerald-600" />
            </div>
            <p className="text-sm font-medium text-gray-500 mb-1">Common Assets</p>
            <p className="text-4xl font-extrabold text-gray-900">{metrics?.totals.common || 0}</p>
          </div>

          <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 relative overflow-hidden group hover:shadow-md transition-shadow">
            <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity">
              <User className="h-16 w-16 text-amber-500" />
            </div>
            <p className="text-sm font-medium text-gray-500 mb-1">Individual Assets</p>
            <p className="text-4xl font-extrabold text-gray-900">{metrics?.totals.individual || 0}</p>
          </div>
        </div>

        {/* Charts Section */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          
          {/* Pie Chart: Status */}
          <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
            <h2 className="text-lg font-bold text-gray-800 mb-6">Assets by Status</h2>
            <div className="h-[300px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie 
                    data={statusChartData} 
                    dataKey="count" 
                    nameKey="name" 
                    cx="50%" cy="50%" 
                    innerRadius={70}
                    outerRadius={100} 
                    paddingAngle={5}
                    label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                  >
                    {statusChartData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <RechartsTooltip contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }} />
                  <Legend verticalAlign="bottom" height={36} iconType="circle" />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Horizontal Bar Chart: Locations */}
          <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
            <h2 className="text-lg font-bold text-gray-800 mb-6">Top Locations</h2>
            <div className="h-[300px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={locationChartData.slice(0, 7)} layout="vertical" margin={{ top: 0, right: 20, left: 10, bottom: 0 }}>
                  <XAxis type="number" hide />
                  <YAxis 
                    dataKey="name" 
                    type="category" 
                    axisLine={false} 
                    tickLine={false} 
                    tick={{ fill: '#6b7280', fontSize: 12 }} 
                    width={120} // Ensures long location names fit
                  />
                  <RechartsTooltip cursor={{ fill: '#f3f4f6' }} contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }} />
                  <Bar dataKey="count" fill="#3b82f6" radius={[0, 4, 4, 0]} barSize={20}>
                    {locationChartData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={index === 0 ? '#2563eb' : '#93c5fd'} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Vertical Bar Chart: Asset Types */}
          <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 lg:col-span-2">
            <h2 className="text-lg font-bold text-gray-800 mb-6">Assets by Type</h2>
            <div className="h-[350px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                {/* Added bottom margin to prevent cut-off labels */}
                <BarChart data={typeChartData} margin={{ bottom: 30 }}>
                  <XAxis 
                    dataKey="name" 
                    axisLine={false} 
                    tickLine={false} 
                    tick={{ fill: '#6b7280', fontSize: 12 }} 
                    dy={10} 
                    angle={-25}          // Angles text so it doesn't overlap
                    textAnchor="end"     // Anchors text to the bottom of the chart
                  />
                  <YAxis axisLine={false} tickLine={false} tick={{ fill: '#6b7280', fontSize: 12 }} />
                  <RechartsTooltip cursor={{ fill: '#f3f4f6' }} contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }} />
                  <Bar dataKey="count" fill="#10b981" radius={[4, 4, 0, 0]} barSize={40} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

        </div>
      </div>
    </div>
  );
}