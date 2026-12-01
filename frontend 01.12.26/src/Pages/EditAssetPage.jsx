import { useNavigate, useParams } from 'react-router-dom';
import AssetForm from './AssetForm';
import { useAssets } from '../context/AssetContext';

export default function EditAssetPage() {
  const navigate = useNavigate();
  const { assetId } = useParams();
  const { assets, updateAsset } = useAssets();

  const asset = assets.find((item) => item.assetId === decodeURIComponent(assetId));

  if (!asset) {
    return (
      <div style={styles.page}>
        <h1>Asset not found</h1>
        <button style={styles.backButton} onClick={() => navigate('/assetdetails')}>
          Back to Asset List
        </button>
      </div>
    );
  }

  const handleSave = (updatedAsset) => {
    updateAsset(updatedAsset);
    navigate('/assetdetails');
  };

  return (
    <div style={styles.page}>
      <AssetForm
        initialData={asset}
        onSave={handleSave}
        onCancel={() => navigate('/assetdetails')}
        isEdit={true}
      />
    </div>
  );
}

const styles = {
  page: {
    padding: '24px',
    flex: 1,
  },
  backButton: {
    marginTop: '16px',
    padding: '10px 16px',
    borderRadius: '10px',
    border: '1px solid #cbd5e1',
    backgroundColor: '#ffffff',
    cursor: 'pointer',
  },
};
