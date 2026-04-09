import { EXAMPLES } from '../utils/examples';

const FORMATS = ['json', 'yaml', 'text'];

export default function Editor({ input, setInput, format, setFormat, onParse, loading, error }) {
  return (
    <section className="panel editor-panel">
      <div className="panel-head">
        <span className="panel-label">Structure input</span>
        <div className="fmt-tabs">
          {FORMATS.map(f => (
            <button
              key={f}
              className={`fmt-tab ${format === f ? 'active' : ''}`}
              onClick={() => setFormat(f)}
            >
              {f.toUpperCase()}
            </button>
          ))}
        </div>
      </div>

      <textarea
        className="editor-area"
        value={input}
        onChange={e => setInput(e.target.value)}
        placeholder={`Paste your project structure in ${format.toUpperCase()} format…`}
        spellCheck={false}
      />

      <div className="panel-foot">
        <button className="btn btn-ghost" onClick={() => setInput(EXAMPLES[format])}>
          Load example
        </button>
        <button className="btn btn-primary" onClick={onParse} disabled={loading}>
          {loading ? 'Parsing…' : 'Parse structure ↗'}
        </button>
        {error && <span className="error-msg">{error}</span>}
      </div>
    </section>
  );
}
