import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { API_URLS } from '../config/api';
import cacplLogo from '../assets/cacpl_logo.jpg';
import './AssetTakeoverForm.css';   // print styles live here
import { showAlert } from '../utils/swalService';

export default function AssetHandoverForm() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [asset, setAsset] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      try {
        const res = await axios.get(`${API_URLS.assets}/${id}`);
        if (res.data.success) setAsset(res.data.data);
      } catch (err) {
        console.error('Failed to load asset:', err);
        showAlert.warning('Failed to load asset');
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [id]);

  if (loading) return <div style={{ padding: 40 }}>Loading…</div>;
  if (!asset) return <div style={{ padding: 40 }}>Asset not found</div>;

  const employee = asset.assignedEmployee || {};
  const designation = employee.designation?.designationName || '—';

  return (
    <div className="handover-page">
      {/* Print / Back toolbar — hidden on print */}
      <div className="handover-toolbar no-print">
        <button onClick={() => navigate(-1)} className="btn-secondary">
          ← Back
        </button>
        <button onClick={() => window.print()} className="btn-primary">
          🖨️ Print / Save as PDF
        </button>
      </div>

      {/* ---------- The actual form ---------- */}
      <div className="handover-sheet">
        {/* Header row: logo | title */}
        <table className="form-header">
          <tbody>
            <tr>
              <td className="logo-cell">
             
                <img src={cacplLogo} alt="LCC" className="logo" />
              </td>
              <td className="title-cell">ASSET TAKE OVER FORM</td>
            </tr>
          </tbody>
        </table>

        {/* Meta block */}
        <div className="meta-block">
          <p className="doc-no">LCC/IT/2</p>
          <p><strong>Employee Name:</strong> {employee.employeeName || '—'}</p>
          <p><strong>Employee Number:</strong> {employee.employeeCode || '—'}</p>
          <p><strong>Department:</strong> {asset.department?.deptName || '—'}</p>
          <p><strong>Designation:</strong> {designation}</p>
          <p><strong>Location:</strong> {asset.location?.locationName || '—'}</p>
          <p className="caption">
            List of Company Owned Assets that were used with this position:
          </p>
        </div>

        {/* Asset details table */}
        <table className="asset-table">
          <thead>
            <tr>
              <th style={{ width: '8%' }}>Sl.</th>
              <th style={{ width: '32%' }}>DESCRIPTION</th>
              <th style={{ width: '50%' }}>DETAILS</th>
              <th style={{ width: '10%' }}>QTY</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>1</td>
              <td>Asset Type</td>
              <td>{asset.assetType?.assetTypeName || '—'}</td>
              <td>1</td>
            </tr>
            <tr>
              <td>2</td>
              <td>Make</td>
              <td>{asset.brand || '—'}</td>
              <td>1</td>
            </tr>
            <tr>
              <td>3</td>
              <td>Model</td>
              <td>{asset.model || '—'}</td>
              <td>1</td>
            </tr>
            <tr>
              <td>4</td>
              <td>Serial No</td>
              <td>{asset.serialNumber || '—'}</td>
              <td>1</td>
            </tr>
            <tr>
              <td>5</td>
              <td>Configuration</td>
              <td>
                <div><strong>Details from Asset:</strong></div>
                <div className="config-line">
                  {asset.processor && <>Processor: {asset.processor}, </>}
                  {asset.RAM && <>RAM: {asset.RAM}, </>}
                  {asset.HDD && <>HDD: {asset.HDD}, </>}
                  {asset.storage && <>SSD: {asset.storage}, </>}
                  {asset.OS && <>OS: {asset.OS}</>}
                </div>
                <div className="manual-label"></div>
              </td>
              <td>1</td>
            </tr>
            <tr>
              <td>6</td>
              <td>Accessories</td>
              <td></td>
              <td></td>
            </tr>
          </tbody>
        </table>

        {/* Signature row */}
        <div className="signatures">
          <div className="sig-col">
            <p>Date Received: {new Date().toLocaleDateString('en-GB')}</p>
            {/* <p className="sig-label">Signature with Date</p> */}
          </div>
          <div className="sig-col">
            <p className="sig-blank">&nbsp;</p>
            <p className="sig-label">Signature with Date</p>
          </div>
        </div>

        <div className="signatures">
          <div className="sig-col">
            <p className="sig-label">Assets Verified By:</p>
          </div>
          <div className="sig-col2">
            <p className="sig-label">IT Head Signature</p>
          </div>
        </div>
      </div>
    </div>
  );
}