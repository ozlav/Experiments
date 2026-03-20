import { useState, useEffect } from 'react';
import { createRoot } from 'react-dom/client';

function App() {
  const [apiMessage, setApiMessage] = useState('Loading...');

  useEffect(() => {
    fetch('/api/hello')
      .then((res) => res.json())
      .then((data) => setApiMessage(data.message))
      .catch(() => setApiMessage('Failed to reach API'));
  }, []);

  return (
    <div style={{ fontFamily: 'sans-serif', textAlign: 'center', marginTop: '4rem' }}>
      <h1>Hello World</h1>
      <p data-testid="api-message">{apiMessage}</p>
    </div>
  );
}

createRoot(document.getElementById('root')).render(<App />);
