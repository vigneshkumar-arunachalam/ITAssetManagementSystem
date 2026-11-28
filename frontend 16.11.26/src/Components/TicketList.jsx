import { useState, useEffect } from 'react';
import axios from 'axios';
import CreateTicket from './CreateTicket';
import API_URLS from '../config/api';

export default function TicketList() {
  const [tickets, setTickets] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadTickets = async () => {
    setLoading(true);
    setError('');
    try {
      const response = await axios.get(API_URLS.tickets);
      setTickets(response.data);
    } catch (requestError) {
      setError(requestError.response?.data?.message || 'Unable to load tickets.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    let active = true;

    axios.get(API_URLS.tickets)
      .then(response => {
        if (active) setTickets(response.data);
      })
      .catch(requestError => {
        if (active) {
          setError(requestError.response?.data?.message || 'Unable to load tickets.');
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => { active = false; };
  }, []);

  if (showForm) {
    return <CreateTicket onCancel={() => setShowForm(false)} onSuccess={() => { setShowForm(false); loadTickets(); }} />;
  }

  return (
    <div className="p-6">
      <div className="flex justify-between mb-4">
        <h2 className="text-xl font-bold">Ticket System</h2>
        <button onClick={() => setShowForm(true)} className="bg-green-600 text-white px-4 py-2 rounded">
          + Raise New Ticket
        </button>
      </div>

      {loading && <p role="status">Loading tickets...</p>}
      {error && <p role="alert" className="text-red-600">{error}</p>}

      <table className="w-full border-collapse border text-left">
        <thead>
          <tr className="bg-gray-100">
            <th className="border p-2">Ticket #</th>
            <th className="border p-2">Requester</th>
            <th className="border p-2">Asset</th>
            <th className="border p-2">Assignee</th>
            <th className="border p-2">Status</th>
          </tr>
        </thead>
        <tbody>
          {!loading && !error && tickets.length === 0 && (
            <tr>
              <td className="border p-2 text-center" colSpan="5">No tickets found.</td>
            </tr>
          )}
          {tickets.map(t => (
            <tr key={t.id}>
              <td className="border p-2 font-bold">{t.ticketNumber}</td>
              <td className="border p-2">{t.Requester?.employeeName} ({t.Location?.locationName})</td>
              <td className="border p-2">{t.assetType} {t.assetId && `(${t.assetId})`}</td>
              <td className="border p-2">{t.Assignee?.employeeName}</td>
              <td className="border p-2 text-blue-600 font-bold">{t.status}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}