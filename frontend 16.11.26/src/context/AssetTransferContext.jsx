import { createContext, useContext, useState, useCallback } from 'react';
import axios from 'axios';
import API_URLS from '../config/api';

const AssetTransferContext = createContext(null);

export function AssetTransferProvider({ children }) {
  const [transfers, setTransfers] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [pagination, setPagination] = useState({ total: 0, page: 1, limit: 10, totalPages: 1 });

const fetchTransfers = useCallback(async (page = 1, limit = 10, search = '', transferType = '') => {
  try {
    setLoading(true);
    setError(null);
    let url = `${API_URLS.assetTransfers}?page=${page}&limit=${limit}`;
    if (search) url += `&search=${encodeURIComponent(search)}`;
    if (transferType) url += `&transferType=${encodeURIComponent(transferType)}`;
    const res = await axios.get(url);
    if (res.data.success) {
      setTransfers(res.data.data || []);
      setPagination(res.data.pagination || { total: 0, page: 1, limit: 10, totalPages: 1 });
    }
  } catch (err) {
    setError(err.response?.data?.message || 'Failed to load');
  } finally {
    setLoading(false);
  }
}, []);

  const addTransfer = async (data) => {
    try {
      const res = await axios.post(API_URLS.assetTransfers, data);
      return { success: true, data: res.data.data };
    } catch (err) {
      return { success: false, error: err.response?.data?.message || 'Failed' };
    }
  };

  const updateTransfer = async (id, data) => {
    try {
      const res = await axios.put(`${API_URLS.assetTransfers}/${id}`, data);
      return { success: true, data: res.data.data };
    } catch (err) {
      return { success: false, error: err.response?.data?.message || 'Failed' };
    }
  };

  const deleteTransfer = async (id) => {
    try {
      await axios.delete(`${API_URLS.assetTransfers}/${id}`);
      await fetchTransfers(pagination.page, pagination.limit);
      return { success: true };
    } catch (err) {
      return { success: false, error: err.response?.data?.message || 'Failed' };
    }
  };

  const getTransferById = async (id) => {
    try {
      const res = await axios.get(`${API_URLS.assetTransfers}/${id}`);
      return { success: true, data: res.data.data };
    } catch (err) {
      return { success: false, error: err.response?.data?.message || 'Failed' };
    }
  };

  return (
    <AssetTransferContext.Provider value={{
      transfers, loading, error, pagination,
      fetchTransfers, addTransfer, updateTransfer, deleteTransfer, getTransferById
    }}>
      {children}
    </AssetTransferContext.Provider>
  );
}

export function useAssetTransfers() {
  const ctx = useContext(AssetTransferContext);
  if (!ctx) throw new Error('useAssetTransfers must be inside AssetTransferProvider');
  return ctx;
}