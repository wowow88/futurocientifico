import fs from 'node:fs/promises';
const result = JSON.parse(await fs.readFile(process.argv[2], 'utf8'));
if (result.error || !result.metadata?.vulnerabilities) throw new Error('npm audit no devolvió resultados válidos');
const counts = result.metadata.vulnerabilities;
console.log('Auditoría npm:', counts);
for (const [name, issue] of Object.entries(result.vulnerabilities || {})) {
  console.log(`${name}: ${issue.severity}`);
}
const summary = Object.entries(counts).map(([name,n])=>`- ${name}: ${n}`).join('\n');
if (process.env.GITHUB_STEP_SUMMARY) await fs.appendFile(process.env.GITHUB_STEP_SUMMARY, `## Escudo · dependencias\n${summary}\n`);
// Línea base posterior a la migración: 0 críticas, 2 altas transitivas del optimizador SVG.
// Avisar por fallo del workflow ante una regresión. No afecta al despliegue diario.
if (counts.critical > 0 || counts.high > 2 || counts.total > 5) {
  throw new Error('Regresión de seguridad: revisar los avisos nuevos');
}
if (counts.high > 0) console.warn('Hay avisos altos pendientes: revisar el informe aunque no haya regresión.');
