export interface User {
  id: number;
  username: string;
  password: string;
  email: string;
  role: string;
}

export interface Product {
  id: number;
  name: string;
  price: number;
  category: string;
}

export interface DatabaseResult {
  columns: string[];
  rows: Record<string, string | number>[];
  error?: string;
  affected?: number;
}

class SimulatedDatabase {
  private users: User[] = [
    { id: 1, username: 'admin', password: 'secret123', email: 'admin@example.com', role: 'admin' },
    { id: 2, username: 'alice', password: 'alice456', email: 'alice@example.com', role: 'user' },
    { id: 3, username: 'bob', password: 'bob789', email: 'bob@example.com', role: 'user' },
  ];

  private products: Product[] = [
    { id: 1, name: 'Laptop', price: 999, category: 'Electronics' },
    { id: 2, name: 'Phone', price: 599, category: 'Electronics' },
    { id: 3, name: 'Desk', price: 299, category: 'Furniture' },
    { id: 4, name: 'Chair', price: 149, category: 'Furniture' },
  ];

  executeQuery(query: string): DatabaseResult {
    const upperQuery = query.toUpperCase().trim();

    try {
      if (upperQuery.startsWith('SELECT')) {
        return this.executeSelect(query);
      } else if (upperQuery.startsWith('UPDATE')) {
        return this.executeUpdate(query);
      } else if (upperQuery.startsWith('DELETE')) {
        return this.executeDelete(query);
      } else if (upperQuery.startsWith('DROP')) {
        return { columns: [], rows: [], error: 'DROP command blocked (security)' };
      } else {
        return { columns: [], rows: [], error: 'Unsupported query type' };
      }
    } catch (error) {
      return { columns: [], rows: [], error: (error as Error).message };
    }
  }

  private executeSelect(query: string): DatabaseResult {
    const lowerQuery = query.toLowerCase();

    if (lowerQuery.includes('from users')) {
      let results = [...this.users];

      if (lowerQuery.includes('where')) {
        const whereMatch = query.match(/where\s+(.+?)(?:\s+union|\s+order|\s+limit|$)/i);
        if (whereMatch) {
          const condition = whereMatch[1].trim();
          results = this.filterUsers(results, condition);
        }
      }

      if (lowerQuery.includes('union')) {
        const unionMatch = query.match(/union\s+select\s+(.+?)(?:\s+from|$)/i);
        if (unionMatch) {
          return {
            columns: ['id', 'username', 'password', 'email', 'role'],
            rows: [
              ...results,
              { id: 999, username: 'INJECTED', password: 'DATA', email: 'leaked@evil.com', role: 'UNION' }
            ]
          };
        }
      }

      return {
        columns: ['id', 'username', 'password', 'email', 'role'],
        rows: results
      };
    }

    if (lowerQuery.includes('from products')) {
      return {
        columns: ['id', 'name', 'price', 'category'],
        rows: this.products
      };
    }

    return { columns: [], rows: [], error: 'Table not found' };
  }

  private filterUsers(users: User[], condition: string): User[] {
    const lowerCondition = condition.toLowerCase();

    if (lowerCondition.includes("'1'='1'") || lowerCondition.includes('"1"="1"')) {
      return users;
    }

    if (lowerCondition.includes(' or ')) {
      const parts = lowerCondition.split(' or ');
      if (parts.some(part => part.includes("'1'='1'") || part.includes('1=1'))) {
        return users;
      }
    }

    const usernameMatch = condition.match(/username\s*=\s*'([^']*)'/i);
    if (usernameMatch) {
      const username = usernameMatch[1];
      return users.filter(u => u.username === username);
    }

    const passwordMatch = condition.match(/password\s*=\s*'([^']*)'/i);
    if (passwordMatch) {
      const password = passwordMatch[1];
      return users.filter(u => u.password === password);
    }

    return [];
  }

  private executeUpdate(query: string): DatabaseResult {
    return {
      columns: ['affected'],
      rows: [{ affected: 1 }],
      affected: 1
    };
  }

  private executeDelete(query: string): DatabaseResult {
    const lowerQuery = query.toLowerCase();
    if (lowerQuery.includes("'1'='1'") || lowerQuery.includes('1=1')) {
      return {
        columns: ['affected'],
        rows: [{ affected: this.users.length }],
        affected: this.users.length,
        error: 'WARNING: All rows would be deleted!'
      };
    }
    return {
      columns: ['affected'],
      rows: [{ affected: 1 }],
      affected: 1
    };
  }

  getTables(): string[] {
    return ['users', 'products'];
  }

  getTableStructure(tableName: string): Record<string, string> {
    if (tableName === 'users') {
      return {
        id: 'integer',
        username: 'string',
        password: 'string',
        email: 'string',
        role: 'string'
      };
    }
    if (tableName === 'products') {
      return {
        id: 'integer',
        name: 'string',
        price: 'number',
        category: 'string'
      };
    }
    return {};
  }
}

export const database = new SimulatedDatabase();
