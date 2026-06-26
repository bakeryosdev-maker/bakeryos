import { readFileSync, writeFileSync, readdirSync } from 'fs';
import { join } from 'path';

const migrationsDir = join('packages', 'database', 'src', 'migrations');
const outputFile = join('packages', 'database', 'src', 'schemas', 'supabase.ts');

const TYPE_MAP = {
  'uuid': 'string',
  'text': 'string',
  'boolean': 'boolean',
  'integer': 'number',
  'smallint': 'number',
  'decimal': 'number',
  'decimal(10,2)': 'number',
  'timestampz': 'string',
  'timestamptz': 'string',
  'date': 'string',
  'time': 'string',
  'jsonb': 'Json',
  'json': 'Json',
  'numeric': 'number',
  'real': 'number',
  'double precision': 'number',
  'bigint': 'number',
};

function parseColumns(createSql) {
  const columns = {};
  // Extract column definitions between CREATE TABLE and the closing )
  const lines = createSql.split('\n');
  let inTable = false;
  let tableName = '';

  for (const line of lines) {
    const tableMatch = line.match(/CREATE TABLE\s+(?:\w+\.)?(\w+)\s*\(/);
    if (tableMatch) {
      tableName = tableMatch[1];
      inTable = true;
      continue;
    }
    if (inTable && /^\s*\)/.test(line)) {
      if (tableName && Object.keys(columns).length > 0) {
        break;
      }
      inTable = false;
      continue;
    }
    // Skip constraints, indexes, etc.
    if (inTable && /^\s+(CONSTRAINT|PRIMARY|FOREIGN|UNIQUE|CHECK|INDEX|CREATE|--)/i.test(line)) {
      continue;
    }
    if (inTable) {
      const colMatch = line.match(/^\s+(\w+)\s+([^\s,]+(?:\([^)]*\))?)/);
      if (colMatch && !colMatch[1].startsWith('CONSTRAINT')) {
        const name = colMatch[1];
        const rawType = colMatch[2].toLowerCase().replace(/"/g, '');
        let tsType = TYPE_MAP[rawType];
        if (!tsType) {
          // Check if it's an enum type reference
          if (rawType.includes('_')) {
            tsType = `Database['public']['Enums']['${rawType}']`;
          } else {
            tsType = 'unknown';
          }
        }
        columns[name] = tsType;
      }
    }
  }
  return columns;
}

function extractTables(sql) {
  const tables = {};
  // Split by CREATE TABLE
  const createBlocks = sql.split(/CREATE TABLE\s+(?:IF NOT EXISTS\s+)?(?:\w+\.)?(\w+)\s*\(/);
  for (let i = 1; i < createBlocks.length; i += 2) {
    const name = createBlocks[i];
    const block = createBlocks[i + 1];
    if (name && block) {
      // Find matching closing paren
      let depth = 0;
      let end = -1;
      for (let j = 0; j < block.length; j++) {
        if (block[j] === '(') depth++;
        if (block[j] === ')') {
          depth--;
          if (depth < 0) { end = j; break; }
        }
      }
      if (end > 0) {
        const fullBlock = block.substring(0, end);
        tables[name] = parseColumns(`CREATE TABLE ${name} (${fullBlock})`);
      }
    }
  }
  return tables;
}

function readAllMigrations() {
  const files = readdirSync(migrationsDir).sort();
  let allSql = '';
  for (const file of files) {
    if (file.endsWith('.sql')) {
      allSql += readFileSync(join(migrationsDir, file), 'utf-8') + '\n';
    }
  }
  return allSql;
}

function extractEnumTypes(sql) {
  const enums = {};
  const enumRegex = /CREATE TYPE\s+(\w+)\s+AS\s+ENUM\s*\(([^)]+)\)/g;
  let match;
  while ((match = enumRegex.exec(sql)) !== null) {
    const name = match[1];
    const values = match[2].split(',').map(v => v.trim().replace(/'/g, ''));
    enums[name] = values;
  }
  return enums;
}

function toPascalCase(str) {
  return str.replace(/(?:^|_)(\w)/g, (_, c) => c.toUpperCase());
}

function generateTableType(tableName, columns) {
  const rows = [];
  const inserts = [];
  const updates = [];

  for (const [col, type] of Object.entries(columns)) {
    const optional = col === 'id' || col.endsWith('_at') || col.endsWith('_by') || 
                     col === 'deleted_at' || col.endsWith('_id');
    const tsType = optional ? `${type} | null` : type;
    rows.push(`    ${col}: ${tsType};`);
    inserts.push(`    ${col}${col === 'id' ? '?' : ''}: ${type}${col === 'id' ? ' | null' : ''};`);
    updates.push(`    ${col}?: ${type} | null;`);
  }

  return `  ${toPascalCase(tableName)}: {
    Row: {
${rows.join('\n')}
    };
    Insert: {
${inserts.join('\n')}
    };
    Update: {
${updates.join('\n')}
    };
  };`;
}

const allSql = readAllMigrations();
const tables = extractTables(allSql);
const enums = extractEnumTypes(allSql);

let output = `// Auto-generated from SQL migrations
export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[];

export type Database = {
  public: {
    Tables: {\n`;

for (const [name, cols] of Object.entries(tables)) {
  output += generateTableType(name, cols) + '\n';
}

output += `    };
    Views: {};
    Functions: {};
    Enums: {\n`;

for (const [name, values] of Object.entries(enums)) {
  output += `      ${name}: ${values.map(v => `'${v}'`).join(' | ')};\n`;
}

output += `    };
    CompositeTypes: {};
  };
};
`;

writeFileSync(outputFile, output);
console.log(`Generated types for ${Object.keys(tables).length} tables and ${Object.keys(enums).length} enums`);
console.log(`Output: ${outputFile}`);
