import { useState } from 'react';
import { AlertCircle, Database, FileCode, Search, Terminal } from 'lucide-react';

interface FlowNode {
  id: string;
  label: string;
  content: string;
  icon: React.ReactNode;
  color: string;
  tooltip: string;
}

interface FlowVisualizationProps {
  userInput: string;
  originalQuery: string;
  modifiedQuery: string;
  isVulnerable: boolean;
  injectionPoints: string[];
}

export default function FlowVisualization({
  userInput,
  originalQuery,
  modifiedQuery,
  isVulnerable,
  injectionPoints
}: FlowVisualizationProps) {
  const [hoveredNode, setHoveredNode] = useState<string | null>(null);

  const nodes: FlowNode[] = [
    {
      id: 'input',
      label: 'User Input',
      content: userInput || '(empty)',
      icon: <Terminal className="w-5 h-5" />,
      color: injectionPoints.length > 0 ? 'bg-red-500' : 'bg-blue-500',
      tooltip: 'The data entered by the user. This could contain malicious SQL code.'
    },
    {
      id: 'builder',
      label: 'Query Builder',
      content: isVulnerable ? 'String Concatenation' : 'Parameterized Query',
      icon: <FileCode className="w-5 h-5" />,
      color: isVulnerable ? 'bg-orange-500' : 'bg-green-500',
      tooltip: isVulnerable
        ? 'VULNERABLE: Query built using string concatenation. User input is directly inserted into SQL.'
        : 'SAFE: Query uses parameterized queries. User input is treated as data, not code.'
    },
    {
      id: 'parser',
      label: 'SQL Parser',
      content: 'Analyzing Query',
      icon: <Search className="w-5 h-5" />,
      color: injectionPoints.length > 0 ? 'bg-red-500' : 'bg-blue-500',
      tooltip: 'The SQL parser analyzes the query structure. In vulnerable mode, it may find unexpected SQL commands.'
    },
    {
      id: 'query',
      label: 'Modified Query',
      content: modifiedQuery,
      icon: <Database className="w-5 h-5" />,
      color: injectionPoints.length > 0 ? 'bg-red-500' : 'bg-green-500',
      tooltip: 'The final SQL query that will be executed. Compare with the original to see changes.'
    },
    {
      id: 'result',
      label: 'Database Result',
      content: injectionPoints.length > 0 ? 'COMPROMISED' : 'Safe',
      icon: <Database className="w-5 h-5" />,
      color: injectionPoints.length > 0 ? 'bg-red-500' : 'bg-green-500',
      tooltip: 'The result returned from the database. Injected queries may return unauthorized data.'
    }
  ];

  return (
    <div className="bg-white rounded-lg shadow-lg p-6">
      <h2 className="text-xl font-bold mb-6 text-gray-800">Query Flow Visualization</h2>

      {injectionPoints.length > 0 && (
        <div className="mb-6 p-4 bg-red-50 border-l-4 border-red-500 rounded">
          <div className="flex items-start">
            <AlertCircle className="w-5 h-5 text-red-500 mt-0.5 mr-3 flex-shrink-0" />
            <div>
              <p className="font-semibold text-red-800 mb-2">Injection Detected!</p>
              <ul className="text-sm text-red-700 space-y-1">
                {injectionPoints.map((point, idx) => (
                  <li key={idx}>• {point}</li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      )}

      <div className="relative">
        <svg width="100%" height="500" className="overflow-visible">
          {nodes.map((node, idx) => {
            const x = 50;
            const y = 50 + idx * 100;
            const isHovered = hoveredNode === node.id;

            return (
              <g key={node.id}>
                {idx < nodes.length - 1 && (
                  <line
                    x1={x + 150}
                    y1={y + 35}
                    x2={x + 150}
                    y2={y + 100}
                    stroke={injectionPoints.length > 0 ? "#ef4444" : "#3b82f6"}
                    strokeWidth="3"
                    markerEnd="url(#arrowhead)"
                    className="transition-all duration-300"
                    style={{
                      strokeDasharray: injectionPoints.length > 0 ? "5,5" : "none",
                      animation: 'dash 1s linear infinite'
                    }}
                  />
                )}

                <g
                  onMouseEnter={() => setHoveredNode(node.id)}
                  onMouseLeave={() => setHoveredNode(null)}
                  className="cursor-pointer"
                  style={{
                    transform: isHovered ? 'scale(1.05)' : 'scale(1)',
                    transformOrigin: `${x + 150}px ${y + 35}px`,
                    transition: 'transform 0.2s ease'
                  }}
                >
                  <rect
                    x={x}
                    y={y}
                    width="300"
                    height="70"
                    rx="8"
                    fill="white"
                    stroke={injectionPoints.length > 0 && idx > 0 ? "#ef4444" : "#e5e7eb"}
                    strokeWidth="2"
                    className="transition-all duration-200"
                    style={{
                      filter: isHovered ? 'drop-shadow(0 4px 6px rgba(0,0,0,0.1))' : 'none'
                    }}
                  />

                  <circle
                    cx={x + 30}
                    cy={y + 35}
                    r="20"
                    className={node.color}
                    opacity="0.9"
                  />

                  <foreignObject x={x + 10} y={y + 15} width="40" height="40">
                    <div className="flex items-center justify-center h-full text-white">
                      {node.icon}
                    </div>
                  </foreignObject>

                  <text
                    x={x + 60}
                    y={y + 25}
                    className="font-semibold text-gray-800"
                    fontSize="14"
                  >
                    {node.label}
                  </text>

                  <text
                    x={x + 60}
                    y={y + 45}
                    className="text-gray-600"
                    fontSize="12"
                  >
                    {node.content.length > 35 ? node.content.substring(0, 35) + '...' : node.content}
                  </text>
                </g>

                {isHovered && (
                  <foreignObject x={x + 320} y={y} width="250" height="100">
                    <div className="bg-gray-900 text-white text-xs p-3 rounded-lg shadow-xl">
                      {node.tooltip}
                    </div>
                  </foreignObject>
                )}
              </g>
            );
          })}

          <defs>
            <marker
              id="arrowhead"
              markerWidth="10"
              markerHeight="10"
              refX="9"
              refY="3"
              orient="auto"
            >
              <polygon
                points="0 0, 10 3, 0 6"
                fill={injectionPoints.length > 0 ? "#ef4444" : "#3b82f6"}
              />
            </marker>
          </defs>
        </svg>

        <style>{`
          @keyframes dash {
            to {
              stroke-dashoffset: -10;
            }
          }
        `}</style>
      </div>
    </div>
  );
}
