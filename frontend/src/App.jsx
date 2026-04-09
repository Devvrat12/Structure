import { useState, useCallback } from 'react';
import Editor from './components/Editor';
import TreePreview from './components/TreePreview';
import Header from './components/Header';
import { parseLocal, generateZipLocal } from './utils/localParser';

const API = import.meta.env.VITE_API_URL || 'http://localhost:3001';

export default function App() {
  const [input, setInput] = useState('');
  const [format, setFormat] = useState('json');
  const [items, setItems] = useState([]);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [downloading, setDownloading] = useState(false);
  const [parsed, setParsed] = useState(false);

  const handleParse = useCallback(async () => {
    if (!input.trim()) { setError('Paste a project structure first'); return; }
    setError(''); setLoading(true);
    try {
      let result;
      try {
        const res = await fetch(`${API}/parse`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ input, format }),
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error);
        result = data.items;
      } catch (networkErr) {
        // fallback to local parsing if API unreachable
        result = parseLocal(input, format);
      }
      setItems(result);
      setParsed(true);
    } catch (e) {
      setError(e.message);
      setItems([]);
      setParsed(false);
    } finally {
      setLoading(false);
    }
  }, [input, format]);

  const handleDownload = useCallback(async () => {
    if (!items.length) return;
    setDownloading(true);
    try {
      let blob;
      try {
        const res = await fetch(`${API}/generate`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ items }),
        });
        if (!res.ok) throw new Error('API error');
        blob = await res.blob();
      } catch {
        blob = await generateZipLocal(items);
      }
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = (items[0]?.path.split('/')[0] || 'project') + '.zip';
      a.click();
      URL.revokeObjectURL(url);
    } catch (e) {
      setError('Download failed: ' + e.message);
    } finally {
      setDownloading(false);
    }
  }, [items]);

  return (
    <div className="app-root">
      <Header />
      <main className="main-grid">
        <Editor
          input={input}
          setInput={setInput}
          format={format}
          setFormat={setFormat}
          onParse={handleParse}
          loading={loading}
          error={error}
        />
        <TreePreview
          items={items}
          parsed={parsed}
          onDownload={handleDownload}
          downloading={downloading}
        />
      </main>
    </div>
  );
}
