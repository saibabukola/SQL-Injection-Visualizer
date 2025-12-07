import { ASTNode } from '../utils/sqlParser';

interface ASTVisualizationProps {
  ast: ASTNode;
}

export default function ASTVisualization({ ast }: ASTVisualizationProps) {
  const renderNode = (node: ASTNode, depth: number = 0): React.ReactNode => {
    if (!node.children || node.children.length === 0) {
      return (
        <div
          className={`inline-block px-3 py-1 rounded text-sm font-mono ${
            node.injected
              ? 'bg-red-100 text-red-800 border-2 border-red-400'
              : 'bg-gray-100 text-gray-700 border border-gray-300'
          }`}
          style={{
            marginLeft: depth * 20,
            animation: node.injected ? 'pulse 2s ease-in-out infinite' : 'none'
          }}
        >
          {node.value || node.type}
        </div>
      );
    }

    return (
      <div className="mt-2" style={{ marginLeft: depth * 20 }}>
        <div
          className={`inline-block px-3 py-1 rounded font-semibold text-sm ${
            node.injected
              ? 'bg-red-200 text-red-900 border-2 border-red-500'
              : 'bg-blue-100 text-blue-900 border border-blue-300'
          }`}
        >
          {node.type}
        </div>
        <div className="ml-4 mt-2 space-y-2">
          {node.children.map((child, idx) => (
            <div key={idx}>{renderNode(child, depth + 1)}</div>
          ))}
        </div>
      </div>
    );
  };

  return (
    <div className="bg-white rounded-lg shadow-lg p-6">
      <h2 className="text-xl font-bold mb-4 text-gray-800">
        Abstract Syntax Tree (AST)
      </h2>
      <div className="bg-gray-50 p-4 rounded-lg overflow-auto max-h-96">
        {renderNode(ast)}
      </div>

      <div className="mt-4 flex items-center space-x-6 text-sm">
        <div className="flex items-center">
          <div className="w-4 h-4 bg-gray-100 border border-gray-300 rounded mr-2"></div>
          <span className="text-gray-600">Original Query Parts</span>
        </div>
        <div className="flex items-center">
          <div className="w-4 h-4 bg-red-100 border-2 border-red-400 rounded mr-2"></div>
          <span className="text-gray-600">Injected Parts</span>
        </div>
      </div>

      <style>{`
        @keyframes pulse {
          0%, 100% {
            transform: scale(1);
            box-shadow: 0 0 0 0 rgba(239, 68, 68, 0.4);
          }
          50% {
            transform: scale(1.05);
            box-shadow: 0 0 0 10px rgba(239, 68, 68, 0);
          }
        }
      `}</style>
    </div>
  );
}
