/**
 * Static SQL validation script for supabase/migrations/, seed.sql, and tests/.
 * Checks structural hygiene WITHOUT connecting to any live database or Supabase project.
 */

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const repoRoot = path.resolve(__dirname, '..', '..');
const supabaseRoot = path.join(repoRoot, 'supabase');

const EXPECTED_TABLES = [
  'roles',
  'profiles',
  'categories',
  'products',
  'product_images',
  'materials',
  'material_colors',
  'material_images',
  'product_materials',
  'customer_projects',
  'project_images',
  'testimonials',
  'enquiries',
  'visualizer_models',
  'site_settings',
];

const EXPECTED_BUCKETS = [
  'product-images',
  'material-textures',
  'customer-projects',
  'sofa-3d-models',
  'brand-assets',
];

const sqlFiles = [
  'migrations/20261226000001_initial_schema.sql',
  'migrations/20261226000002_indexes_and_constraints.sql',
  'migrations/20261226000003_rls_enable_and_policies.sql',
  'migrations/20261226000004_storage_policies.sql',
  'migrations/20261226000005_harden_default_functions.sql',
  'seed.sql',
  'tests/schema_and_rls_tests.sql',
];

const errors = [];
const warnings = [];
const contents = new Map();

function checkBalancedSyntax(fileLabel, sql) {
  let inSingleQuote = false;
  let inLineComment = false;
  let inBlockComment = false;
  let dollarTag = null;
  let parenDepth = 0;

  for (let i = 0; i < sql.length; i++) {
    const ch = sql[i];
    const next = sql[i + 1];

    if (inLineComment) {
      if (ch === '\n') inLineComment = false;
      continue;
    }
    if (inBlockComment) {
      if (ch === '*' && next === '/') {
        inBlockComment = false;
        i++;
      }
      continue;
    }
    if (dollarTag !== null) {
      if (sql.startsWith(dollarTag, i)) {
        i += dollarTag.length - 1;
        dollarTag = null;
      }
      continue;
    }
    if (inSingleQuote) {
      if (ch === "'" && next === "'") {
        i++;
      } else if (ch === "'") {
        inSingleQuote = false;
      }
      continue;
    }

    if (ch === '-' && next === '-') {
      inLineComment = true;
      i++;
      continue;
    }
    if (ch === '/' && next === '*') {
      inBlockComment = true;
      i++;
      continue;
    }
    if (ch === '$') {
      const m = /^\$[a-zA-Z0-9_]*\$/.exec(sql.slice(i));
      if (m) {
        dollarTag = m[0];
        i += m[0].length - 1;
        continue;
      }
    }
    if (ch === "'") {
      inSingleQuote = true;
      continue;
    }
    if (ch === '(') parenDepth++;
    if (ch === ')') {
      parenDepth--;
      if (parenDepth < 0) {
        errors.push(`${fileLabel}: Unmatched closing parenthesis near char ${i}`);
        return;
      }
    }
  }

  if (inSingleQuote) errors.push(`${fileLabel}: Unterminated single-quoted string`);
  if (inBlockComment) errors.push(`${fileLabel}: Unterminated block comment`);
  if (dollarTag !== null) errors.push(`${fileLabel}: Unterminated dollar-quoted block (${dollarTag})`);
  if (parenDepth !== 0) errors.push(`${fileLabel}: Unbalanced parentheses (depth=${parenDepth})`);
}

function stripSqlComments(sql) {
  return sql.replace(/\/\*[\s\S]*?\*\//g, '').replace(/--[^\n]*/g, '');
}

for (const rel of sqlFiles) {
  const fullPath = path.join(supabaseRoot, rel);
  if (!fs.existsSync(fullPath)) {
    errors.push(`Missing required SQL file: supabase/${rel}`);
    continue;
  }
  const sql = fs.readFileSync(fullPath, 'utf8');
  contents.set(rel, sql);
  checkBalancedSyntax(rel, sql);

  if (/(eyJ[A-Za-z0-9_-]{20,}|sb_secret_[A-Za-z0-9]{10,}|postgres:\/\/[^'"<\s]+:[^'"<\s]+@)/i.test(sql)) {
    errors.push(`${rel}: Potential hardcoded secret/token/credential detected`);
  }
}

const schemaSql = stripSqlComments(contents.get('migrations/20261226000001_initial_schema.sql') ?? '');
const indexSql = stripSqlComments(contents.get('migrations/20261226000002_indexes_and_constraints.sql') ?? '');
const rlsSql = stripSqlComments(contents.get('migrations/20261226000003_rls_enable_and_policies.sql') ?? '');
const storageSql = stripSqlComments(contents.get('migrations/20261226000004_storage_policies.sql') ?? '');
const seedSql = stripSqlComments(contents.get('seed.sql') ?? '');

const createdTables = new Set();
for (const m of schemaSql.matchAll(/CREATE\s+TABLE\s+public\.([a-z0-9_]+)/gi)) {
  createdTables.add(m[1]);
}
for (const tbl of EXPECTED_TABLES) {
  if (!createdTables.has(tbl)) {
    errors.push(`initial_schema: Missing CREATE TABLE public.${tbl}`);
  }
}

for (const m of schemaSql.matchAll(/REFERENCES\s+public\.([a-z0-9_]+)\s*\(/gi)) {
  if (!createdTables.has(m[1])) {
    errors.push(`initial_schema: Foreign key references unknown table public.${m[1]}`);
  }
}

for (const m of indexSql.matchAll(/\bON\s+public\.([a-z0-9_]+)/gi)) {
  if (!createdTables.has(m[1])) {
    errors.push(`indexes: Index targets unknown table public.${m[1]}`);
  }
}

for (const tbl of EXPECTED_TABLES) {
  const re = new RegExp(`ALTER\\s+TABLE\\s+public\\.${tbl}\\s+ENABLE\\s+ROW\\s+LEVEL\\s+SECURITY`, 'i');
  if (!re.test(rlsSql)) {
    errors.push(`rls: Missing ENABLE ROW LEVEL SECURITY for public.${tbl}`);
  }
}

if (/USING\s*\(\s*true\s*\)|WITH\s+CHECK\s*\(\s*true\s*\)/i.test(rlsSql + '\n' + storageSql)) {
  errors.push('RLS/Storage policies contain overly permissive USING (true) or WITH CHECK (true)');
}

if (/ON\s+public\.enquiries\s+FOR\s+\w+\s+TO\s+[^;]*\banon\b/i.test(rlsSql)) {
  errors.push('rls: enquiries must NOT grant direct policy access to anon');
}

for (const bucket of EXPECTED_BUCKETS) {
  if (!storageSql.includes(`'${bucket}'`)) {
    errors.push(`storage: Missing planned storage bucket '${bucket}'`);
  }
}

if (!/\bBEGIN\s*;/i.test(seedSql) || !/\bCOMMIT\s*;/i.test(seedSql)) {
  warnings.push('seed.sql: Expected explicit BEGIN; ... COMMIT; transaction wrapper');
}
if (/INSERT\s+INTO\s+public\.(testimonials|enquiries)\b/i.test(seedSql)) {
  errors.push('seed.sql: Must not seed fake testimonials or fake customer enquiries');
}

for (const forbidden of ['cart', 'carts', 'checkout', 'orders', 'payments', 'invoices']) {
  if (createdTables.has(forbidden)) {
    errors.push(`initial_schema: Forbidden e-commerce table detected: ${forbidden}`);
  }
}

console.log('Static SQL Validation Report');
console.log('----------------------------');
console.log(`Files checked : ${sqlFiles.length}`);
console.log(`Tables found  : ${createdTables.size} / ${EXPECTED_TABLES.length}`);
console.log(`Buckets found : ${EXPECTED_BUCKETS.filter((b) => storageSql.includes(`'${b}'`)).length} / ${EXPECTED_BUCKETS.length}`);
console.log(`Warnings      : ${warnings.length}`);
console.log(`Errors        : ${errors.length}`);

for (const w of warnings) console.warn(`WARN: ${w}`);
for (const e of errors) console.error(`ERROR: ${e}`);

if (errors.length > 0) {
  process.exit(1);
}
console.log('RESULT: STATIC SQL VALIDATION PASSED');
