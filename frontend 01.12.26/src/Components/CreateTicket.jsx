import { useState, useEffect } from 'react';
import axios from 'axios';
import API_URLS from '../config/api';
const INITIAL_HARDWAREISSUE = [
  [
    'RAM Issue','SSD Issue','Motherboard Issue','Power Supply Issue','Display Issue','Keyboard Issue','Mouse Issue','Battery Issue','Other'
    
  ]
  
];
export default function CreateTicket({ onCancel, onSuccess }) {
  const [config, setConfig] = useState(null);
  const [error, setError] = useState('');
  const [form, setForm] = useState({ 
    issueType: '', assetType: '', assetId: '', 
    issueProblem: '', otherDescription: '', additionalRemarks: '', 
    assignedToEmployeeId: '' 
  });

  const [search, setSearch] = useState('');
  const [assets, setAssets] = useState([]);

  // Load configuration on page load
  useEffect(() => {
    axios.get(`${API_URLS.tickets}/config`)
      .then(res => setConfig(res.data))
      
      .catch(requestError => {
        setError(requestError.response?.data?.message || 'Unable to load ticket options.');
      });
  }, []);
console.log('setConfig', setConfig);
  // Asset Autocomplete search
  useEffect(() => {
    if (search.length > 1) {
      let active = true;
      axios.get(`${API_URLS.assets}/search`, { params: { q: search } })
        .then(res => {
          if (active) setAssets(res.data);
        })
        .catch(requestError => {
          if (active) {
            setError(requestError.response?.data?.message || 'Unable to search assets.');
          }
        });
      return () => { active = false; };
    }
  }, [search]);

  const currentIssue = config?.issueTypes.find(i => i.value === form.issueType);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    try {
      await axios.post(API_URLS.tickets, {
        ...form,
      }, {
        headers: {
          Authorization: `Bearer ${localStorage.getItem('token') || ''}`,
        },
      });
      onSuccess();
    } catch (requestError) {
      setError(requestError.response?.data?.message || 'Unable to create ticket.');
    }
  };

  return (
    <div className="p-6 max-w-2xl bg-white shadow rounded">
      <h2 className="text-xl font-bold mb-4">Create Ticket</h2>
      {error && <p role="alert" className="mb-4 text-red-600">{error}</p>}
      
      {!config && !error && <p>Loading...</p>}
      {config && (
        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          
          {/* Label 1 */}
          <div>
            <label>Issue Type *</label>
            <select required className="border p-2 w-full"
              value={form.issueType}
              onChange={(e) => {
                const issue = config.issueTypes.find(i => i.value === e.target.value);
                setForm({ ...form, issueType: e.target.value, assetType: '', assignedToEmployeeId: issue?.assignees[0]?.id || '' });
              }}>
              <option value="">Select Issue...</option>
              {config.issueTypes.map(i => <option key={i.value} value={i.value}>{i.label}</option>)}
            </select>
          </div>

          {/* Label 2 */}
          {currentIssue && (
            <div>
              <label>Asset Type *</label>
              <select required className="border p-2 w-full" value={form.assetType}
                onChange={(e) => setForm({ ...form, assetType: e.target.value })}>
                <option value="">Select Type...</option>
                {currentIssue.subtypes.map(s => <option key={s} value={s}>{s}</option>)}
              </select>
            </div>
          )}

          {/* Label 3 Autocomplete */}
          <div className="relative">
            <label>Asset ID (Search)</label>
            <input className="border p-2 w-full" placeholder="e.g. IAP-002"
              value={search} onChange={(e) => {
                setSearch(e.target.value);
                setForm({ ...form, assetId: e.target.value });
                if (e.target.value.length < 2) setAssets([]);
              }} />
            
            {assets.length > 0 && (
              <ul className="absolute bg-white border w-full z-10 shadow">
                {assets.map(a => (
                  <li key={a.id} className="p-2 hover:bg-gray-100 cursor-pointer"
                    onClick={() => { setSearch(a.assetID); setForm({ ...form, assetId: a.assetID }); setAssets([]); }}>
                    {a.assetID} - {a.brand} {a.model}
                  </li>
                ))}
              </ul>
            )}
          </div>

          {/* Label 4 */}
          <div>
            <label>Specific Problem</label>
            <input className="border p-2 w-full" value={form.issueProblem} placeholder="e.g. RAM issue"
              onChange={(e) => setForm({ ...form, issueProblem: e.target.value })} />
          </div>

          {/* Label 5 */}
          <div>
            <label>Others</label>
            <input className="border p-2 w-full" value={form.otherDescription}
              onChange={(e) => setForm({ ...form, otherDescription: e.target.value })} />
          </div>

          {/* Label 6 */}
          <div>
            <label>Additional Remarks</label>
            <textarea className="border p-2 w-full" value={form.additionalRemarks}
              onChange={(e) => setForm({ ...form, additionalRemarks: e.target.value })} />
          </div>

          {/* Auto-Assignee Selection */}
          {currentIssue && (
            <div className="bg-blue-50 p-3 rounded">
              <label className="font-bold text-blue-800">Auto-Assign To:</label>
              <select className="border p-2 w-full mt-1" required value={form.assignedToEmployeeId}
                onChange={(e) => setForm({ ...form, assignedToEmployeeId: e.target.value })}>
                {currentIssue.assignees.map(emp => <option key={emp.id} value={emp.id}>{emp.name}</option>)}
              </select>
            </div>
          )}

          <div className="flex gap-4 mt-4">
            <button type="submit" className="bg-blue-600 text-white px-4 py-2 rounded">Submit</button>
            <button type="button" onClick={onCancel} className="bg-gray-300 px-4 py-2 rounded">Cancel</button>
          </div>
        </form>
      )}
      {!config && error && (
        <button type="button" onClick={onCancel} className="bg-gray-300 px-4 py-2 rounded">
          Back
        </button>
      )}
    </div>
  );
}