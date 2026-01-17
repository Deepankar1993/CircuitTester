import { useState } from 'react';

function App() {
  const [count, setCount] = useState(0);

  return (
    <div style={{ padding: '2rem', fontFamily: 'sans-serif' }}>
      <h1>Circuit Checker</h1>
      <p>Welcome to the Circuit Checker application!</p>

      <div style={{ marginTop: '2rem' }}>
        <button
          onClick={() => setCount((count) => count + 1)}
          style={{
            padding: '0.5rem 1rem',
            fontSize: '1rem',
            cursor: 'pointer',
            backgroundColor: '#646cff',
            color: 'white',
            border: 'none',
            borderRadius: '4px',
          }}
        >
          Count is {count}
        </button>
        <p style={{ marginTop: '1rem', color: '#888' }}>
          Edit <code>src/App.tsx</code> to get started
        </p>
      </div>
    </div>
  );
}

export default App;
