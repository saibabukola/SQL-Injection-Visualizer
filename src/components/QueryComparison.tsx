import { SQLToken } from '../utils/sqlParser';
import { DatabaseResult } from '../utils/simulatedDatabase';
import { CheckCircle, XCircle } from 'lucide-react';

interface QueryComparisonProps {
  originalQuery: string;
  modifiedQuery: string;
  tokens: SQLToken[];
  isVulnerable: boolean;
  result: DatabaseResult | null;
}

export default function QueryComparison({
  originalQuery,
  modifiedQuery,
  tokens,
  isVulnerable,
  result
}: QueryComparisonProps) {
  return (
    <div className="space-y-6">
      <div className="bg-white rounded-lg shadow-lg p-6">
        <h2 className="text-xl font-bold mb-4 text-gray-800">Query Comparison</h2>

        <div className="space-y-4">
          <div>
            <div className="flex items-center mb-2">
              <CheckCircle className="w-5 h-5 text-green-500 mr-2" />
              <h3 className="font-semibold text-gray-700">Original Safe Query</h3>
            </div>
            <div className="bg-green-50 border-l-4 border-green-500 p-4 rounded">
              <code className="text-sm font-mono text-gray-800 break-all">
                {originalQuery}
              </code>
            </div>
          </div>

          <div>
            <div className="flex items-center mb-2">
              {isVulnerable && tokens.some(t => t.injected) ? (
                <XCircle className="w-5 h-5 text-red-500 mr-2" />
              ) : (
                <CheckCircle className="w-5 h-5 text-green-500 mr-2" />
              )}
              <h3 className="font-semibold text-gray-700">
                {isVulnerable ? 'Modified Vulnerable Query' : 'Modified Safe Query'}
              </h3>
            </div>
            <div
              className={`border-l-4 p-4 rounded ${
                isVulnerable && tokens.some(t => t.injected)
                  ? 'bg-red-50 border-red-500'
                  : 'bg-green-50 border-green-500'
              }`}
            >
              <code className="text-sm font-mono break-all">
                {tokens.map((token, idx) => (
                  <span
                    key={idx}
                    className={
                      token.injected
                        ? 'bg-red-300 text-red-900 font-bold px-1 rounded'
                        : token.type === 'keyword'
                        ? 'text-blue-600 font-semibold'
                        : token.type === 'string'
                        ? 'text-green-600'
                        : 'text-gray-800'
                    }
                  >
                    {token.value}
                  </span>
                ))}
              </code>
            </div>
          </div>
        </div>
      </div>

      {result && (
        <div className="bg-white rounded-lg shadow-lg p-6">
          <h2 className="text-xl font-bold mb-4 text-gray-800">Database Result</h2>

          {result.error && (
            <div className="mb-4 p-4 bg-red-50 border-l-4 border-red-500 rounded">
              <p className="text-red-800 font-semibold">{result.error}</p>
            </div>
          )}

          {result.rows.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="min-w-full border border-gray-300 rounded-lg">
                <thead className="bg-gray-100">
                  <tr>
                    {result.columns.map((col, idx) => (
                      <th
                        key={idx}
                        className="px-4 py-2 text-left text-sm font-semibold text-gray-700 border-b"
                      >
                        {col}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {result.rows.map((row, idx) => (
                    <tr
                      key={idx}
                      className={idx % 2 === 0 ? 'bg-white' : 'bg-gray-50'}
                    >
                      {result.columns.map((col, colIdx) => (
                        <td
                          key={colIdx}
                          className="px-4 py-2 text-sm text-gray-800 border-b"
                        >
                          {String(row[col])}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
              {result.affected !== undefined && (
                <p className="mt-2 text-sm text-gray-600">
                  {result.affected} row(s) affected
                </p>
              )}
            </div>
          ) : (
            <p className="text-gray-600">No results returned</p>
          )}
        </div>
      )}
    </div>
  );
}
