import { useState } from 'react';
import './App.css';

export default function App() {
  const [city, setCity] = useState('Melbourne');
  const [weather, setWeather] = useState(null);
  const [source, setSource] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  async function handleSearch(e) {
    e.preventDefault();
    const trimmed = city.trim();
    if (!trimmed) {
      setError('Please enter a city name.');
      return;
    }

    setLoading(true);
    setError('');

    try {
      const response = await fetch(`/api/weather/${encodeURIComponent(trimmed)}`);
      const payload = await response.json();

      if (!response.ok) {
        throw new Error(payload.message || 'Failed to fetch weather data');
      }

      setSource(payload.source);
      setWeather(payload.data);
    } catch (err) {
      setWeather(null);
      setSource('');
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <main style={{ maxWidth: '480px', margin: '3rem auto', fontFamily: 'system-ui, sans-serif' }}>
      <h1>Weather Forecast</h1>

      <form onSubmit={handleSearch} style={{ display: 'flex', gap: '0.5rem', marginBottom: '1.5rem' }}>
        <input
          type="text"
          value={city}
          onChange={(e) => setCity(e.target.value)}
          placeholder="Enter city (e.g. Melbourne)"
          style={{ flex: 1, padding: '0.5rem', fontSize: '1rem' }}
        />
        <button type="submit" disabled={loading} style={{ padding: '0.5rem 1rem', fontSize: '1rem' }}>
          {loading ? 'Loading...' : 'Search'}
        </button>
      </form>

      {error && (
        <div style={{ padding: '0.75rem', background: '#fee2e2', color: '#991b1b', borderRadius: '6px' }}>
          {error}
        </div>
      )}

      {weather && (
        <section style={{ padding: '1rem', border: '1px solid #e5e7eb', borderRadius: '8px' }}>
          <p style={{ fontSize: '0.85rem', color: '#6b7280', marginTop: 0 }}>
            Source: <strong>{source}</strong>
          </p>
          <pre style={{ margin: 0, whiteSpace: 'pre-wrap' }}>
            {JSON.stringify(weather, null, 2)}
          </pre>
        </section>
      )}
    </main>
  );
}
