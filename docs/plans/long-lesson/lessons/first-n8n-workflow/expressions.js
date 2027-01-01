// The film's expressions, run. n8n adds toTitleCase itself.
String.prototype.toTitleCase = function () { return this.toLowerCase().replace(/(^|\s)\S/g, c => c.toUpperCase()) }
const rows = [{ n: '  tom reed ', p: '7700 900123', c: 'sat' }, { n: 'Mia Long', p: '', c: 'IELTS' }, { n: 'ANNA BELL', p: '+44 7700 900456', c: 'SAT' }, { n: 'Anna Bell', p: '07700900456', c: 'SAT' }]
for (const r of rows) { const phone = r.p ? '+44' + String(r.p).replace(/\D/g, '').slice(-10) : ''; console.log({ name: r.n.trim().toTitleCase(), phone, course: r.c.trim(), 'is SAT': r.c === 'SAT', 'ignore case': r.c.toLowerCase() === 'sat' }) }
console.log(['7700 900123', '+44 7700 900123', '07700900123'].map(p => '+44' + p.replace(/\D/g, '').slice(-10)))
