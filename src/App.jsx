
import { useState, useRef } from 'react';
import './App.css';

const DEFAULT_TIMER = 7; // seconds per word

function parseExcel(file, cb) {
  // Placeholder: Excel parsing logic (future extension)
  // Use SheetJS or similar library
  cb([]);
}

function speakWord(word) {
  if ('speechSynthesis' in window) {
    const utter = new window.SpeechSynthesisUtterance(word);
    utter.rate = 0.8;
    window.speechSynthesis.speak(utter);
  }
}

function App() {
  const [step, setStep] = useState('input'); // input | test | result
  const [words, setWords] = useState([]);
  const [current, setCurrent] = useState(0);
  const [userInputs, setUserInputs] = useState([]);
  const [timer, setTimer] = useState(DEFAULT_TIMER);
  const [config, setConfig] = useState({ timer: DEFAULT_TIMER, randomize: false, allowPause: true, inputSource: 'manual' });
  const [showConfig, setShowConfig] = useState(false);
  const [paused, setPaused] = useState(false);
  const [fileError, setFileError] = useState('');
  const timerRef = useRef();

  // Handle word input
  const [inputText, setInputText] = useState('');

  // Start test
  function startTest() {
    let w = [];
    if (config.inputSource === 'manual') {
      w = inputText.split(/\s|,|\n/).map(s => s.trim()).filter(Boolean);
    } else if (config.inputSource === 'file') {
      // File upload handled separately
      w = words;
    }
    if (config.randomize) w = w.sort(() => Math.random() - 0.5);
    setWords(w);
    setUserInputs(Array(w.length).fill(''));
    setCurrent(0);
    setTimer(config.timer);
    setStep('test');
    setPaused(false);
    setTimeout(() => speakWord(w[0]), 400);
    timerRef.current = setInterval(() => setTimer(t => t - 1), 1000);
  }

  // Handle timer
  if (step === 'test' && timer === 0 && !paused) {
    nextWord();
  }

  function nextWord() {
    if (current < words.length - 1) {
      setCurrent(c => c + 1);
      setTimer(config.timer);
      setTimeout(() => speakWord(words[current + 1]), 400);
    } else {
      clearInterval(timerRef.current);
      setStep('result');
      // Future: Save results to DB here
    }
  }
  function handlePauseResume() {
    if (!paused) {
      setPaused(true);
    } else {
      setPaused(false);
      setTimer(timer => timer > 0 ? timer : config.timer);
    }
  }

  function handleFileChange(e) {
    const file = e.target.files[0];
    if (!file) return;
    setFileError('');
    if (file.name.endsWith('.txt')) {
      const reader = new FileReader();
      reader.onload = ev => {
        setInputText(ev.target.result);
        setConfig(cfg => ({ ...cfg, inputSource: 'manual' }));
      };
      reader.readAsText(file);
    } else if (file.name.endsWith('.xls') || file.name.endsWith('.xlsx')) {
      // Placeholder: Excel parsing (future extension)
      setFileError('Excel import coming soon!');
    } else {
      setFileError('Unsupported file type. Use .txt or .xlsx');
    }
  }

  function handleInput(e) {
    const val = e.target.value;
    setUserInputs(inputs => {
      const arr = [...inputs];
      arr[current] = val;
      return arr;
    });
  }

  function repeatWord() {
    speakWord(words[current]);
  }

  function handleConfigChange(e) {
    const { name, value, type, checked } = e.target;
    setConfig(cfg => ({
      ...cfg,
      [name]: type === 'checkbox' ? checked : Number(value)
    }));
  }

  // Results
  function getResults() {
    return words.map((w, i) => ({
      word: w,
      input: userInputs[i] || '',
      correct: (userInputs[i] || '').trim().toLowerCase() === w.toLowerCase()
    }));
  }

  // UI
  return (
    <div className="spelling-app">
      <h1>Spelling Practice</h1>
      {step === 'input' && (
        <div>
          <div style={{ marginBottom: 10 }}>
            <label>
              <input
                type="radio"
                name="inputSource"
                checked={config.inputSource === 'manual'}
                onChange={() => setConfig(cfg => ({ ...cfg, inputSource: 'manual' }))}
              />
              Enter words manually
            </label>
            <label style={{ marginLeft: 20 }}>
              <input
                type="radio"
                name="inputSource"
                checked={config.inputSource === 'file'}
                onChange={() => setConfig(cfg => ({ ...cfg, inputSource: 'file' }))}
              />
              Upload text/Excel file
            </label>
          </div>
          {config.inputSource === 'manual' ? (
            <textarea
              rows={4}
              placeholder="Enter words (comma, space, or newline separated)"
              value={inputText}
              onChange={e => setInputText(e.target.value)}
              style={{ width: '80%', maxWidth: 400 }}
            />
          ) : (
            <div>
              <input type="file" accept=".txt,.xls,.xlsx" onChange={handleFileChange} />
              {fileError && <div style={{ color: 'red' }}>{fileError}</div>}
            </div>
          )}
          <div style={{ margin: '1em 0' }}>
            <button onClick={() => setShowConfig(s => !s)}>
              {showConfig ? 'Hide' : 'Show'} Options
            </button>
            {showConfig && (
              <div className="config-panel">
                <label>
                  Timer per word (sec):
                  <input
                    type="number"
                    name="timer"
                    min={3}
                    max={30}
                    value={config.timer}
                    onChange={handleConfigChange}
                  />
                </label>
                <label>
                  <input
                    type="checkbox"
                    name="randomize"
                    checked={config.randomize}
                    onChange={handleConfigChange}
                  />
                  Randomize words
                </label>
                <label>
                  <input
                    type="checkbox"
                    name="allowPause"
                    checked={config.allowPause}
                    onChange={handleConfigChange}
                  />
                  Allow pause during test
                </label>
              </div>
            )}
          </div>
          <button disabled={config.inputSource === 'manual' ? !inputText.trim() : !inputText.trim() && words.length === 0} onClick={startTest}>
            Start Test
          </button>
        </div>
      )}

      {step === 'test' && (
        <div className="test-panel">
          <h2>Word {current + 1} of {words.length}</h2>
          <div style={{ fontSize: '2em', margin: '1em 0' }}>
            <button onClick={repeatWord}>🔊 Hear Again</button>
          </div>
          <input
            type="text"
            value={userInputs[current] || ''}
            onChange={handleInput}
            autoFocus
            style={{ fontSize: '1.5em', textAlign: 'center' }}
            onKeyDown={e => e.key === 'Enter' && nextWord()}
          />
          <div style={{ margin: '1em 0' }}>
            <button onClick={nextWord}>Next</button>
            <span style={{ marginLeft: 20 }}>Time left: {timer}s</span>
            {config.allowPause && (
              <button style={{ marginLeft: 20 }} onClick={handlePauseResume}>
                {paused ? 'Resume' : 'Pause'}
              </button>
            )}
          </div>
          {paused && <div style={{ color: 'orange' }}>Paused</div>}
        </div>
      )}

      {step === 'result' && (
        <div className="result-panel">
          <h2>Results</h2>
          <ul style={{ listStyle: 'none', padding: 0 }}>
            {getResults().map((r, i) => (
              <li key={i} style={{ color: r.correct ? 'green' : 'red' }}>
                {r.word} — <b>{r.input}</b> {r.correct ? '✔️' : '❌'}
              </li>
            ))}
          </ul>
          <h3>Score: {getResults().filter(r => r.correct).length} / {words.length}</h3>
          <button onClick={() => { setStep('input'); setInputText(''); }}>Restart</button>
        </div>
      )}
    </div>
  );
}

export default App;
