import { useState, useEffect } from 'react';
import { Shield, ShieldAlert, RotateCcw, Database, BookOpen, Play } from 'lucide-react';
import FlowVisualization from './components/FlowVisualization';
import ASTVisualization from './components/ASTVisualization';
import QueryComparison from './components/QueryComparison';
import { analyzeInjection, QueryAnalysis } from './utils/sqlParser';
import { database, DatabaseResult } from './utils/simulatedDatabase';

interface Scenario {
  name: string;
  description: string;
  query: string;
  examplePayloads: { label: string; value: string }[];
}

const scenarios: Scenario[] = [
  {
    name: 'Login Bypass',
    description: 'Authenticate without valid credentials using OR logic',
    query: "SELECT * FROM users WHERE username = '$USER_INPUT' AND password = 'any'",
    examplePayloads: [
      { label: 'Safe Input', value: 'alice' },
      { label: 'Classic OR Bypass', value: "admin' OR '1'='1" },
      { label: 'Comment Injection', value: "admin'--" },
      { label: 'Always True', value: "' OR 1=1--" }
    ]
  },
  {
    name: 'UNION-based Injection',
    description: 'Extract data from other tables using UNION',
    query: "SELECT name, price FROM products WHERE category = '$USER_INPUT'",
    examplePayloads: [
      { label: 'Safe Input', value: 'Electronics' },
      { label: 'UNION Injection', value: "' UNION SELECT username, password FROM users--" },
      { label: 'UNION All', value: "Electronics' UNION SELECT email, role FROM users--" }
    ]
  },
  {
    name: 'DELETE Injection',
    description: 'Delete unauthorized data using injection',
    query: "DELETE FROM users WHERE username = '$USER_INPUT'",
    examplePayloads: [
      { label: 'Safe Input', value: 'bob' },
      { label: 'Delete All', value: "' OR '1'='1" },
      { label: 'Always True', value: "bob' OR 1=1--" }
    ]
  }
];

function App() {
  const [currentScenario, setCurrentScenario] = useState(0);
  const [userInput, setUserInput] = useState('');
  const [isVulnerable, setIsVulnerable] = useState(true);
  const [analysis, setAnalysis] = useState<QueryAnalysis | null>(null);
  const [result, setResult] = useState<DatabaseResult | null>(null);
  const [showInfo, setShowInfo] = useState(false);

  const scenario = scenarios[currentScenario];

  useEffect(() => {
    executeQuery();
  }, [userInput, isVulnerable, currentScenario]);

  const executeQuery = () => {
    const analyzed = analyzeInjection(scenario.query, userInput, isVulnerable);
    setAnalysis(analyzed);

    if (isVulnerable) {
      const dbResult = database.executeQuery(analyzed.modifiedQuery);
      setResult(dbResult);
    } else {
      setResult({
        columns: ['status'],
        rows: [{ status: 'Query executed safely with parameterized binding' }]
      });
    }
  };

  const handleReset = () => {
    setUserInput('');
  };

  const handleExampleClick = (value: string) => {
    setUserInput(value);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100">
      <header className="bg-white shadow-md border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <Database className="w-8 h-8 text-blue-600" />
              <h1 className="text-2xl font-bold text-gray-800">
                SQL Injection Visualizer
              </h1>
            </div>
            <button
              onClick={() => setShowInfo(!showInfo)}
              className="flex items-center space-x-2 px-4 py-2 bg-blue-50 text-blue-700 rounded-lg hover:bg-blue-100 transition-colors"
            >
              <BookOpen className="w-4 h-4" />
              <span className="text-sm font-medium">Learn More</span>
            </button>
          </div>
        </div>
      </header>

      {showInfo && (
        <div className="max-w-7xl mx-auto px-6 py-4">
          <div className="bg-blue-50 border-l-4 border-blue-500 p-6 rounded-lg">
            <h3 className="font-bold text-blue-900 mb-2">About This Tool</h3>
            <p className="text-blue-800 text-sm leading-relaxed mb-3">
              This interactive visualizer demonstrates how SQL injection attacks work and why parameterized queries are essential for security.
              Watch how user inputs flow through the system and modify SQL queries in real-time.
            </p>
            <ul className="text-blue-800 text-sm space-y-1 list-disc list-inside">
              <li>Red highlights indicate injected SQL code that alters query logic</li>
              <li>Green indicates safe, properly handled data</li>
              <li>Compare vulnerable (string concatenation) vs safe (parameterized) modes</li>
              <li>All attacks are simulated in a safe, educational environment</li>
            </ul>
          </div>
        </div>
      )}

      <main className="max-w-7xl mx-auto px-6 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
          <div className="lg:col-span-2 space-y-6">
            <div className="bg-white rounded-lg shadow-lg p-6">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-xl font-bold text-gray-800">Input Panel</h2>
                <button
                  onClick={handleReset}
                  className="flex items-center space-x-2 px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors"
                >
                  <RotateCcw className="w-4 h-4" />
                  <span className="text-sm font-medium">Reset</span>
                </button>
              </div>

              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    Select Scenario
                  </label>
                  <select
                    value={currentScenario}
                    onChange={(e) => {
                      setCurrentScenario(Number(e.target.value));
                      setUserInput('');
                    }}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  >
                    {scenarios.map((s, idx) => (
                      <option key={idx} value={idx}>
                        {s.name}
                      </option>
                    ))}
                  </select>
                  <p className="mt-2 text-sm text-gray-600">{scenario.description}</p>
                </div>

                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    Query Mode
                  </label>
                  <div className="flex space-x-4">
                    <button
                      onClick={() => setIsVulnerable(true)}
                      className={`flex-1 flex items-center justify-center space-x-2 px-4 py-3 rounded-lg border-2 transition-all ${
                        isVulnerable
                          ? 'border-red-500 bg-red-50 text-red-700'
                          : 'border-gray-200 bg-white text-gray-600 hover:border-gray-300'
                      }`}
                    >
                      <ShieldAlert className="w-5 h-5" />
                      <span className="font-medium">Vulnerable</span>
                    </button>
                    <button
                      onClick={() => setIsVulnerable(false)}
                      className={`flex-1 flex items-center justify-center space-x-2 px-4 py-3 rounded-lg border-2 transition-all ${
                        !isVulnerable
                          ? 'border-green-500 bg-green-50 text-green-700'
                          : 'border-gray-200 bg-white text-gray-600 hover:border-gray-300'
                      }`}
                    >
                      <Shield className="w-5 h-5" />
                      <span className="font-medium">Safe</span>
                    </button>
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    User Input (Try SQL Injection Payloads)
                  </label>
                  <input
                    type="text"
                    value={userInput}
                    onChange={(e) => setUserInput(e.target.value)}
                    placeholder="Enter username, payload, or try examples below..."
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent font-mono text-sm"
                  />
                </div>

                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    Example Payloads
                  </label>
                  <div className="grid grid-cols-2 gap-2">
                    {scenario.examplePayloads.map((example, idx) => (
                      <button
                        key={idx}
                        onClick={() => handleExampleClick(example.value)}
                        className="px-3 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors text-sm text-left"
                      >
                        <div className="font-medium">{example.label}</div>
                        <code className="text-xs text-gray-600 break-all">
                          {example.value}
                        </code>
                      </button>
                    ))}
                  </div>
                </div>

                <button
                  onClick={executeQuery}
                  className="w-full flex items-center justify-center space-x-2 px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-medium"
                >
                  <Play className="w-5 h-5" />
                  <span>Execute Query</span>
                </button>
              </div>
            </div>

            {analysis && (
              <QueryComparison
                originalQuery={scenario.query}
                modifiedQuery={analysis.modifiedQuery}
                tokens={analysis.tokens}
                isVulnerable={isVulnerable}
                result={result}
              />
            )}
          </div>

          <div className="space-y-6">
            {analysis && (
              <>
                <FlowVisualization
                  userInput={userInput}
                  originalQuery={scenario.query}
                  modifiedQuery={analysis.modifiedQuery}
                  isVulnerable={isVulnerable}
                  injectionPoints={analysis.injectionPoints}
                />
                <ASTVisualization ast={analysis.ast} />
              </>
            )}
          </div>
        </div>
      </main>

      <footer className="bg-white border-t border-gray-200 mt-12">
        <div className="max-w-7xl mx-auto px-6 py-6">
          <p className="text-center text-sm text-gray-600">
            Educational tool for understanding SQL injection vulnerabilities. Always use parameterized queries in production.
          </p>
        </div>
      </footer>
    </div>
  );
}

export default App;
