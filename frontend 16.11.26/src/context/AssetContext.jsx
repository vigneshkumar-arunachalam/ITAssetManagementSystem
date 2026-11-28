import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import axios from 'axios';

const AssetContext = createContext(null);
import API_URLS from '../config/api';

const API_BASE_URL = API_URLS.base;
// console.log("🔧 Asset API Base URL:", API_BASE_URL);

export function AssetProvider({ children }) {
  const [assets, setAssets] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [pagination, setPagination] = useState({
    total: 0,
    page: 1,
    limit: 10,
    totalPages: 1
  });

  // ✅ 1. Updated to accept showInactive
  const fetchAssets = useCallback(async (page = 1, limit = 10, search = '', showInactive = false) => {
    try {
      setLoading(true);
      setError(null);
      
      let url = `${API_BASE_URL}/assets?page=${page}&limit=${limit}&showInactive=${showInactive}`;
      if (search) {
        url += `&search=${encodeURIComponent(search)}`;
      }
      
      const response = await axios.get(url);
      
      if (response.data.success) {
        setAssets(response.data.data || []);
        setPagination(response.data.pagination || {
          total: 0,
          page: 1,
          limit: 10,
          totalPages: 1
        });
      }
    } catch (err) {
      console.error('Error fetching assets:', err);
      setError(err.response?.data?.message || 'Failed to fetch assets');
    } finally {
      setLoading(false);
    }
  }, []);

  // Fetch all assets without pagination
  const fetchAllAssets = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      
      // ✅ Append showInactive=true so forms can see scrapped assets if needed
      const response = await axios.get(`${API_BASE_URL}/assets/all?showInactive=true`);
      
      if (response.data.success) {
        setAssets(response.data.data || []);
      }
    } catch (err) {
      console.error('Error fetching all assets:', err);
      setError(err.response?.data?.message || 'Failed to fetch assets');
    } finally {
      setLoading(false);
    }
  }, []);

  // Add new asset
  const addAsset = async (assetData) => {
    try {
      setLoading(true);
      setError(null);
      
      const response = await axios.post(`${API_BASE_URL}/assets`, assetData);
      
      if (response.data.success) {
        await fetchAssets(pagination.page, pagination.limit);
        return { success: true, data: response.data.data };
      }
    } catch (err) {
      console.error('Error adding asset:', err);
      const errorMsg = err.response?.data?.message || 'Failed to add asset';
      setError(errorMsg);
      return { success: false, error: errorMsg };
    } finally {
      setLoading(false);
    }
  };

  // Update asset
  const updateAsset = async (id, assetData) => {
    try {
      setLoading(true);
      setError(null);
      
      const response = await axios.put(`${API_BASE_URL}/assets/${id}`, assetData);
      
      if (response.data.success) {
        await fetchAssets(pagination.page, pagination.limit);
        return { success: true, data: response.data.data };
      }
    } catch (err) {
      console.error('Error updating asset:', err);
      const errorMsg = err.response?.data?.message || 'Failed to update asset';
      setError(errorMsg);
      return { success: false, error: errorMsg };
    } finally {
      setLoading(false);
    }
  };

  // Delete asset
  const deleteAsset = async (id) => {
    try {
      setLoading(true);
      setError(null);
      
      const response = await axios.delete(`${API_BASE_URL}/assets/${id}`);
      
      if (response.data.success) {
        await fetchAssets(pagination.page, pagination.limit);
        return { success: true };
      }
    } catch (err) {
      console.error('Error deleting asset:', err);
      const errorMsg = err.response?.data?.message || 'Failed to delete asset';
      setError(errorMsg);
      return { success: false, error: errorMsg };
    } finally {
      setLoading(false);
    }
  };

  // Bulk delete assets
  const bulkDeleteAssets = async (ids) => {
    try {
      setLoading(true);
      setError(null);
      
      const response = await axios.post(`${API_BASE_URL}/assets/bulk-delete`, { ids });
      
      if (response.data.success) {
        await fetchAssets(pagination.page, pagination.limit);
        return { success: true, deletedCount: response.data.data?.deletedCount || 0 };
      }
    } catch (err) {
      console.error('Error bulk deleting assets:', err);
      const errorMsg = err.response?.data?.message || 'Failed to delete assets';
      setError(errorMsg);
      return { success: false, error: errorMsg };
    } finally {
      setLoading(false);
    }
  };

  // Assign asset to employee
  const assignAsset = async (id, employeecode) => {
    try {
      setLoading(true);
      setError(null);
      
      const response = await axios.post(`${API_BASE_URL}/assets/${id}/assign`, {
        employeecode
      });
      
      if (response.data.success) {
        await fetchAssets(pagination.page, pagination.limit);
        return { success: true, data: response.data.data };
      }
    } catch (err) {
      console.error('Error assigning asset:', err);
      const errorMsg = err.response?.data?.message || 'Failed to assign asset';
      setError(errorMsg);
      return { success: false, error: errorMsg };
    } finally {
      setLoading(false);
    }
  };

  // Unassign asset
  const unassignAsset = async (id) => {
    try {
      setLoading(true);
      setError(null);
      
      const response = await axios.put(`${API_BASE_URL}/assets/${id}/unassign`);
      
      if (response.data.success) {
        await fetchAssets(pagination.page, pagination.limit);
        return { success: true, data: response.data.data };
      }
    } catch (err) {
      console.error('Error unassigning asset:', err);
      const errorMsg = err.response?.data?.message || 'Failed to unassign asset';
      setError(errorMsg);
      return { success: false, error: errorMsg };
    } finally {
      setLoading(false);
    }
  };

  // Get asset by ID
  const getAssetById = async (id) => {
    try {
      setLoading(true);
      setError(null);
      
      const response = await axios.get(`${API_BASE_URL}/assets/${id}`);
      
      if (response.data.success) {
        return { success: true, data: response.data.data };
      }
    } catch (err) {
      console.error('Error fetching asset:', err);
      const errorMsg = err.response?.data?.message || 'Failed to fetch asset';
      setError(errorMsg);
      return { success: false, error: errorMsg };
    } finally {
      setLoading(false);
    }
  };

  // Initial load
  useEffect(() => {
    fetchAssets(1, 10, '', false);
  }, [fetchAssets]);

  const value = {
    assets,
    loading,
    error,
    pagination,
    fetchAssets,
    fetchAllAssets,
    addAsset,
    updateAsset,
    deleteAsset,
    bulkDeleteAssets,
    assignAsset,
    unassignAsset,
    getAssetById,
    setError
  };

  return (
    <AssetContext.Provider value={value}>
      {children}
    </AssetContext.Provider>
  );
}

export function useAssets() {
  const context = useContext(AssetContext);
  if (!context) {
    throw new Error('useAssets must be used within AssetProvider');
  }
  return context;
}