import { useNavigate } from 'react-router-dom';
import AssetForm from './AssetForm';
import { useAssets } from '../context/AssetContext';

const emptyAsset = {
  assetId: '',
  assetType: '',
  serialNumber: '',
  poNumber: '',
  brand: '',
  model: '',
  warrantyPeriod: '',
  warrantyStatus: '',
  manufacturingDate: '',
  installationDate: '',
  installedBy: '',
  unitPrice: '',
  gstValue: '',
  totalCost: '',
  assetStatus: '',
  assetCondition: '',
  status: '',
  invoiceCode: '',
};

export default function AddAssetPage() {
  const navigate = useNavigate();
  const { addAsset } = useAssets();

  const handleSave = (asset) => {
    addAsset(asset);
    navigate('/assetdetails');
  };

  return (
    <div style={styles.page}>
      <AssetForm
        initialData={emptyAsset}
        onSave={handleSave}
        onCancel={() => navigate('/assetdetails')}
        isEdit={false}
      />
    </div>
  );
}

const styles = {
  page: {
    padding: '24px',
    flex: 1,
  },
};
