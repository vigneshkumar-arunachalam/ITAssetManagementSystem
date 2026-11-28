import { useLocation, useNavigate } from 'react-router-dom';

export default function RepairServicePage() {
  const navigate = useNavigate();
  const location = useLocation();
  const selectedAssetIds = (new URLSearchParams(location.search).get('selected') || '')
    .split(',')
    .filter(Boolean);

  return (
    <div style={styles.page}>
      <div style={styles.card}>
        <h1 style={styles.title}>Repair Service</h1>
        <p style={styles.subtitle}>
          {selectedAssetIds.length > 0
            ? `Selected assets: ${selectedAssetIds.join(', ')}`
            : 'No assets selected.'}
        </p>

        <div style={styles.actions}>
          <button style={styles.primaryButton} onClick={() => navigate('/assetdetails')}>
            Back to Asset List
          </button>
        </div>
      </div>
    </div>
  );
}

const styles = {
  page: {
    padding: '24px',
    flex: 1,
  },
  card: {
    backgroundColor: '#fff',
    borderRadius: '20px',
    boxShadow: '0 10px 20px rgba(15, 23, 42, 0.08)',
    padding: '24px',
    maxWidth: '800px',
  },
  title: {
    margin: '0 0 12px',
    color: '#0f172a',
    fontSize: '28px',
  },
  subtitle: {
    margin: 0,
    color: '#475569',
    lineHeight: 1.6,
    wordBreak: 'break-word',
  },
  actions: {
    marginTop: '24px',
  },
  primaryButton: {
    backgroundColor: '#2563eb',
    color: '#fff',
    border: 'none',
    borderRadius: '10px',
    padding: '10px 18px',
    cursor: 'pointer',
    fontWeight: 600,
  },
};
