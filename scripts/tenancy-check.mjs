import { readFileSync, readdirSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import ts from "typescript";

// Every query on a model with an orgId column must be scoped to one org. A query passes when:
//   - its `where` mentions orgId, or is built elsewhere (a variable or helper result), or
//   - earlier in the same function, a `where`, a raw SQL lock, or a helper call mentions orgId, or
//   - the line above says why it is safe: `// tenancy: <reason>`.

const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

const QUERY_OPS = new Set([
  "findMany", "findFirst", "findFirstOrThrow", "findUnique", "findUniqueOrThrow",
  "count", "aggregate", "groupBy", "update", "updateMany", "delete", "deleteMany", "upsert",
]);
const ORG_ID = /\borgId\b/;
const EXEMPT = /\/\/\s*tenancy:\s*\S/;

function orgScopedModels(schemaPath) {
  const schema = readFileSync(schemaPath, "utf8");
  const models = new Set();
  for (const [, name, body] of schema.matchAll(/^model (\w+) \{([\s\S]*?)^\}/gm)) {
    if (/^\s+orgId\s/m.test(body)) models.add(name[0].toLowerCase() + name.slice(1));
  }
  if (models.size === 0) throw new Error(`No org-scoped models found in ${schemaPath}`);
  return models;
}

function sourceFiles(dir) {
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) return sourceFiles(full);
    return /\.tsx?$/.test(entry.name) ? [full] : [];
  });
}

function mentionsOrgId(node) {
  let found = false;
  const visit = (child) => {
    if (found) return;
    if ((ts.isPropertyAssignment(child) || ts.isShorthandPropertyAssignment(child)) && child.name.getText() === "orgId") {
      found = true;
      return;
    }
    ts.forEachChild(child, visit);
  };
  visit(node);
  return found;
}

/** The outermost function around `node`, so a transaction callback shares its handler's guards. */
function outerFunction(node) {
  let outer = null;
  for (let parent = node.parent; parent; parent = parent.parent) {
    if (ts.isFunctionLike(parent)) outer = parent;
  }
  return outer;
}

/** True when an org-scoped `where`, raw SQL lock, or helper call taking an orgId runs before `pos`. */
function guardedBefore(fn, pos) {
  let guarded = false;
  const visit = (node) => {
    if (guarded || node.getStart() >= pos) return;
    if (ts.isPropertyAssignment(node) && node.name.getText() === "where" && mentionsOrgId(node)) guarded = true;
    else if (ts.isTaggedTemplateExpression(node) && node.template.getText().includes('"orgId"')) guarded = true;
    else if (ts.isCallExpression(node) && node.arguments.some((arg) => ORG_ID.test(arg.getText()))) guarded = true;
    else ts.forEachChild(node, visit);
  };
  visit(fn);
  return guarded;
}

export function findUnscopedQueries(files, models) {
  const hits = [];
  for (const file of files) {
    const text = readFileSync(file, "utf8");
    const lines = text.split(/\r?\n/);
    const source = ts.createSourceFile(file, text, ts.ScriptTarget.Latest, true);
    const visit = (node) => {
      if (ts.isCallExpression(node) && ts.isPropertyAccessExpression(node.expression) && QUERY_OPS.has(node.expression.name.text)) {
        const target = node.expression.expression;
        if (ts.isPropertyAccessExpression(target) && models.has(target.name.text)) {
          const arg = node.arguments[0];
          const where = arg && ts.isObjectLiteralExpression(arg)
            ? arg.properties.find((prop) => prop.name?.getText() === "where")
            : undefined;
          const builtElsewhere = where && !(ts.isPropertyAssignment(where) && ts.isObjectLiteralExpression(where.initializer));
          const { line } = source.getLineAndCharacterOfPosition(node.getStart());
          const scoped = builtElsewhere || (where && mentionsOrgId(where));
          const fn = outerFunction(node);
          const exempt = EXEMPT.test(lines[line - 1] ?? "") || EXEMPT.test(lines[line] ?? "");
          if (!scoped && !exempt && !(fn && guardedBefore(fn, node.getStart()))) {
            hits.push({ file, line: line + 1, query: `${target.name.text}.${node.expression.name.text}` });
          }
        }
      }
      ts.forEachChild(node, visit);
    };
    visit(source);
  }
  return hits;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const models = orgScopedModels(path.join(repoRoot, "prisma", "schema.prisma"));
  const hits = findUnscopedQueries(sourceFiles(path.join(repoRoot, "src")), models);
  for (const hit of hits) {
    console.error(`${path.relative(repoRoot, hit.file)}:${hit.line}: ${hit.query} is not scoped to an org. Filter on orgId, or add "// tenancy: <reason>" above it.`);
  }
  if (hits.length > 0) process.exit(1);
  console.log(`tenancy-check: every query on ${models.size} org-scoped models is scoped`);
}
