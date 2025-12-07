export interface SQLToken {
  type: 'keyword' | 'identifier' | 'string' | 'operator' | 'injected' | 'whitespace';
  value: string;
  injected: boolean;
}

export interface QueryAnalysis {
  tokens: SQLToken[];
  isVulnerable: boolean;
  injectionPoints: string[];
  originalQuery: string;
  modifiedQuery: string;
  ast: ASTNode;
}

export interface ASTNode {
  type: string;
  value?: string;
  children?: ASTNode[];
  injected?: boolean;
}

export function tokenizeSQL(query: string): SQLToken[] {
  const tokens: SQLToken[] = [];
  const keywords = ['SELECT', 'FROM', 'WHERE', 'AND', 'OR', 'INSERT', 'UPDATE', 'DELETE', 'UNION', 'DROP', 'TABLE', 'INTO', 'VALUES', 'SET'];

  let i = 0;
  while (i < query.length) {
    if (/\s/.test(query[i])) {
      let ws = '';
      while (i < query.length && /\s/.test(query[i])) {
        ws += query[i];
        i++;
      }
      tokens.push({ type: 'whitespace', value: ws, injected: false });
    } else if (query[i] === "'" || query[i] === '"') {
      const quote = query[i];
      let str = quote;
      i++;
      while (i < query.length && query[i] !== quote) {
        str += query[i];
        i++;
      }
      if (i < query.length) {
        str += query[i];
        i++;
      }
      tokens.push({ type: 'string', value: str, injected: false });
    } else if (/[=<>!]/.test(query[i])) {
      let op = query[i];
      i++;
      if (i < query.length && /[=<>]/.test(query[i])) {
        op += query[i];
        i++;
      }
      tokens.push({ type: 'operator', value: op, injected: false });
    } else if (/[(),;*]/.test(query[i])) {
      tokens.push({ type: 'operator', value: query[i], injected: false });
      i++;
    } else {
      let word = '';
      while (i < query.length && /[a-zA-Z0-9_.]/.test(query[i])) {
        word += query[i];
        i++;
      }
      const upperWord = word.toUpperCase();
      if (keywords.includes(upperWord)) {
        tokens.push({ type: 'keyword', value: word, injected: false });
      } else {
        tokens.push({ type: 'identifier', value: word, injected: false });
      }
    }
  }

  return tokens;
}

export function analyzeInjection(originalQuery: string, userInput: string, isVulnerable: boolean): QueryAnalysis {
  let modifiedQuery: string;
  const injectionPoints: string[] = [];

  if (isVulnerable) {
    modifiedQuery = originalQuery.replace('$USER_INPUT', userInput);

    if (userInput.includes("'") || userInput.includes('"')) {
      injectionPoints.push('String delimiter escape detected');
    }
    if (/\bOR\b/i.test(userInput)) {
      injectionPoints.push('Logic manipulation (OR) detected');
    }
    if (/\bUNION\b/i.test(userInput)) {
      injectionPoints.push('UNION-based injection detected');
    }
    if (/\bDROP\b/i.test(userInput)) {
      injectionPoints.push('Destructive command detected');
    }
    if (/--/.test(userInput)) {
      injectionPoints.push('Comment injection detected');
    }
  } else {
    modifiedQuery = originalQuery.replace('$USER_INPUT', '?');
  }

  const tokens = tokenizeSQL(modifiedQuery);

  if (isVulnerable && userInput !== '') {
    const inputStart = modifiedQuery.indexOf(userInput);
    if (inputStart !== -1) {
      markInjectedTokens(tokens, modifiedQuery, inputStart, inputStart + userInput.length);
    }
  }

  const ast = buildAST(tokens);

  return {
    tokens,
    isVulnerable,
    injectionPoints,
    originalQuery,
    modifiedQuery,
    ast,
  };
}

function markInjectedTokens(tokens: SQLToken[], query: string, start: number, end: number) {
  let pos = 0;
  for (const token of tokens) {
    const tokenEnd = pos + token.value.length;
    if (tokenEnd > start && pos < end) {
      token.injected = true;
      if (token.type === 'keyword' || token.type === 'operator') {
        token.type = 'injected';
      }
    }
    pos = tokenEnd;
  }
}

export function buildAST(tokens: SQLToken[]): ASTNode {
  const root: ASTNode = { type: 'root', children: [] };
  let current: ASTNode | null = null;

  for (const token of tokens) {
    if (token.type === 'whitespace') continue;

    const upperValue = token.value.toUpperCase();

    if (upperValue === 'SELECT') {
      current = { type: 'SELECT', children: [], injected: token.injected };
      root.children!.push(current);
    } else if (upperValue === 'FROM') {
      current = { type: 'FROM', children: [], injected: token.injected };
      root.children!.push(current);
    } else if (upperValue === 'WHERE') {
      current = { type: 'WHERE', children: [], injected: token.injected };
      root.children!.push(current);
    } else if (upperValue === 'UNION') {
      current = { type: 'UNION', children: [], injected: token.injected };
      root.children!.push(current);
    } else if (current) {
      current.children!.push({
        type: token.type,
        value: token.value,
        injected: token.injected
      });
    } else {
      root.children!.push({
        type: token.type,
        value: token.value,
        injected: token.injected
      });
    }
  }

  return root;
}
