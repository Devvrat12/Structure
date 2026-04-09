function TreeNode({ item }) {
  const parts = item.path.replace(/\/$/, '').split('/');
  const depth = parts.length - 1;
  const name = parts[parts.length - 1];
  const isFile = item.type === 'file';

  return (
    <div
      className={`tree-node ${isFile ? 'tree-file' : 'tree-folder'}`}
      style={{ paddingLeft: `${depth * 18 + 8}px` }}
    >
      <span className="tree-icon">{isFile ? '◻' : '◈'}</span>
      <span className="tree-name">{name}{!isFile ? '/' : ''}</span>
    </div>
  );
}

export default function TreePreview({ items, parsed, onDownload, downloading }) {
  const files = items.filter(i => i.type === 'file').length;
  const folders = items.filter(i => i.type === 'folder').length;

  return (
    <section className="panel preview-panel">
      <div className="panel-head">
        <span className="panel-label">File tree</span>
        {parsed && (
          <span className="stat-badge">
            {folders} folders · {files} files
          </span>
        )}
      </div>

      <div className="tree-scroll">
        {!parsed ? (
          <div className="empty-state">
            <span className="empty-icon">⬡</span>
            <p>Parse a structure to see the preview</p>
          </div>
        ) : (
          items.map((item, i) => <TreeNode key={i} item={item} />)
        )}
      </div>

      <div className="panel-foot">
        <button
          className="btn btn-success"
          onClick={onDownload}
          disabled={!parsed || downloading}
        >
          {downloading ? 'Generating…' : '↓ Download ZIP'}
        </button>
        {parsed && (
          <span className="hint-text">
            All files will be empty scaffolds
          </span>
        )}
      </div>
    </section>
  );
}
