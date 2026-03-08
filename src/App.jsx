import { useState, useCallback, useRef, useEffect } from 'react';
import { htmlToGutenberg, initBlocks } from './converter';
import './App.css';

const SAMPLE_HTML = `<h1>Welcome to My Blog Post</h1>
<p>This is a <strong>rich text</strong> paragraph with <em>italic</em> and <a href="https://example.com">links</a>.</p>
<h2>A Subheading</h2>
<p>Another paragraph of content below the subheading.</p>
<ul>
  <li>First item</li>
  <li>Second item</li>
  <li>Third item</li>
</ul>
<h3>Code Example</h3>
<pre><code>const greeting = "Hello, World!";
console.log(greeting);</code></pre>
<blockquote><p>This is a meaningful quote from someone important.</p></blockquote>
<img src="https://picsum.photos/800/400" alt="A sample image" />
<hr />
<ol>
  <li>Step one</li>
  <li>Step two</li>
  <li>Step three</li>
</ol>
<table>
  <thead>
    <tr><th>Name</th><th>Role</th></tr>
  </thead>
  <tbody>
    <tr><td>Alice</td><td>Developer</td></tr>
    <tr><td>Bob</td><td>Designer</td></tr>
  </tbody>
</table>
<p>Final paragraph with some <mark>highlighted text</mark> to wrap things up.</p>`;

export default function App() {
  const [htmlInput, setHtmlInput] = useState(SAMPLE_HTML);
  const [gutenbergOutput, setGutenbergOutput] = useState('');
  const [error, setError] = useState(null);
  const [ready, setReady] = useState(false);
  const [converting, setConverting] = useState(false);
  const [copied, setCopied] = useState(false);
  const [fullWidth, setFullWidth] = useState(true);
  const outputRef = useRef(null);

  useEffect(() => {
    try {
      initBlocks();
      setReady(true);
    } catch (err) {
      setError(`Failed to initialize WordPress blocks: ${err.message}`);
    }
  }, []);

  const convert = useCallback(() => {
    if (!htmlInput.trim()) {
      setGutenbergOutput('');
      setError(null);
      return;
    }
    setConverting(true);
    setError(null);
    try {
      const result = htmlToGutenberg(htmlInput, { fullWidth });
      setGutenbergOutput(result);
    } catch (err) {
      setError(`Conversion failed: ${err.message}`);
      setGutenbergOutput('');
    } finally {
      setConverting(false);
    }
  }, [htmlInput, fullWidth]);

  const copyToClipboard = useCallback(async () => {
    if (!gutenbergOutput) return;
    try {
      await navigator.clipboard.writeText(gutenbergOutput);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      const textarea = document.createElement('textarea');
      textarea.value = gutenbergOutput;
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand('copy');
      document.body.removeChild(textarea);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  }, [gutenbergOutput]);

  const loadSample = useCallback(() => {
    setHtmlInput(SAMPLE_HTML);
  }, []);

  const clearAll = useCallback(() => {
    setHtmlInput('');
    setGutenbergOutput('');
    setError(null);
  }, []);

  return (
    <div className="app">
      <header className="app-header">
        <h1>HTML → Gutenberg</h1>
        <p className="subtitle">
          Convert raw HTML to WordPress Gutenberg block markup using WordPress's own <code>rawHandler</code>
        </p>
        <div className="status-badge" data-ready={ready}>
          {ready ? 'Core blocks registered' : 'Initializing...'}
        </div>
      </header>

      <main className="converter-layout">
        <section className="panel input-panel">
          <div className="panel-header">
            <h2>HTML Input</h2>
            <div className="panel-actions">
              <button onClick={loadSample} className="btn btn-secondary">
                Load Sample
              </button>
              <button onClick={clearAll} className="btn btn-secondary">
                Clear
              </button>
            </div>
          </div>
          <textarea
            className="code-textarea"
            value={htmlInput}
            onChange={(e) => setHtmlInput(e.target.value)}
            placeholder="Paste your HTML here..."
            spellCheck={false}
          />
        </section>

        <div className="convert-action">
          <label className="toggle-option">
            <input
              type="checkbox"
              checked={fullWidth}
              onChange={(e) => setFullWidth(e.target.checked)}
            />
            <span className="toggle-label">Full-width group wrapper</span>
          </label>
          <button
            onClick={convert}
            disabled={!ready || converting || !htmlInput.trim()}
            className="btn btn-primary btn-convert"
          >
            {converting ? 'Converting...' : 'Convert →'}
          </button>
        </div>

        <section className="panel output-panel">
          <div className="panel-header">
            <h2>Gutenberg Output</h2>
            <div className="panel-actions">
              {gutenbergOutput && (
                <button onClick={copyToClipboard} className="btn btn-secondary">
                  {copied ? 'Copied!' : 'Copy'}
                </button>
              )}
            </div>
          </div>
          <textarea
            ref={outputRef}
            className="code-textarea"
            value={gutenbergOutput}
            readOnly
            placeholder="Gutenberg block markup will appear here..."
            spellCheck={false}
          />
        </section>
      </main>

      {error && (
        <div className="error-bar">
          <strong>Error:</strong> {error}
        </div>
      )}
    </div>
  );
}
