import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import assert from 'node:assert/strict';
import { fileURLToPath } from 'node:url';
// These checks simulate DOM state; they do not render a browser.
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const dataRoot=path.join(root,'demos');
const results=[];
function load(file){
 const html=fs.readFileSync(file,'utf8'),data=JSON.parse(html.match(/<script id="sales-data" type="application\/json">([\s\S]*?)<\/script>/)[1]);
 const js=html.match(/<\/script><script>([\s\S]*?)<\/script>/)[1];
 const elements=new Map();
 class Element{constructor(id){this.id=id;this.textContent=id==='sales-data'?JSON.stringify(data):'';this.value=id==='sort'?'id':'';this.innerHTML='';this.listeners={};this.disabled=false;}addEventListener(name,fn){this.listeners[name]=fn;}click(){this.listeners.click?.();}}
 const document={title:'',getElementById(id){if(!elements.has(id))elements.set(id,new Element(id));return elements.get(id);},createElement(){return new Element('a');}};
 const context=vm.createContext({document,Intl,console,Blob,URL:{createObjectURL:()=>'',revokeObjectURL:()=>{}},setTimeout:()=>0});
 vm.runInContext(js,context,{timeout:3000});
 return {data,document,elements,run:code=>vm.runInContext(code,context,{timeout:3000})};
}
for(const name of ['northstar-advisory','harbor-equipment','cedar-software']){
 const app=load(path.join(dataRoot,name,'index.html')),{data:d,document:doc,run}=app;
 const el=id=>doc.getElementById(id),money=n=>new Intl.NumberFormat('en-US',{style:'currency',currency:d.profile.metric.currency,minimumFractionDigits:2,maximumFractionDigits:2}).format(n/100);
 assert.equal(el('wonAmount').textContent,money(d.report.metrics.won_amount_units));
 assert.equal(el('openCount').textContent,String(d.report.metrics.open));
 assert.equal(el('winRate').textContent,(d.report.metrics.win_rate*100).toFixed(1)+'%');
 assert.ok(el('historyRows').innerHTML.includes('2026-10-31'));
 const history=el('historyRows').innerHTML;
 const firstClosed=d.records.find(r=>r.stage==='won');
 el('period').value=run(`quarter(${JSON.stringify(firstClosed.close_date)})`);el('period').listeners.change();
 const selected=d.records.filter(r=>r.stage==='won'&&run(`quarter(${JSON.stringify(r.close_date)})`)===el('period').value);
 assert.equal(el('wonAmount').textContent,money(selected.reduce((s,r)=>s+r.amount_units,0)));
 assert.equal(el('openCount').textContent,String(d.report.metrics.open));
 assert.equal(el('historyRows').innerHTML,history);
 el('reset').click();el('owner').value='Jordan Lee';el('owner').listeners.change();
 assert.equal(el('wonAmount').textContent,money(d.records.filter(r=>r.owner==='Jordan Lee'&&r.stage==='won').reduce((s,r)=>s+r.amount_units,0)));
 const amount=el('wonAmount').textContent;el('search').value='does-not-exist';el('search').listeners.input();
 assert.equal(el('wonAmount').textContent,amount);assert.equal(el('recordCount').textContent,'0 opportunities');assert.ok(el('detailRows').innerHTML.includes('No opportunities'));
 el('reset').click();el('stage').value='won';el('stage').listeners.change();
 assert.equal(run('currentRows.length'),d.report.metrics.won);
 const csv=run('exportCsv()');assert.ok(csv.includes('amount_definition')&&csv.includes('Fictional demonstration data')&&csv.includes(d.report.selected_file));
 assert.equal(csv.split('\r\n').length,d.report.metrics.won+1);
 assert.equal(run(`csvCell('=1+2')`),'"\'=1+2"');assert.equal(run(`csvCell(' +1+2')`),'"\' +1+2"');
 el('sort').value='amount';el('sort').listeners.change();
 assert.equal(run('currentRows[0].amount_units'),Math.max(...d.records.filter(r=>r.stage==='won').map(r=>r.amount_units)));
 assert.equal(el('region').disabled,name==='cedar-software');
 assert.equal(run(`P.fiscal_year_start_month=4;quarter('2026-04-01')`),'FY2027 Q1');
 assert.equal(run(`quarter('2026-03-31')`),'FY2026 Q4');
 assert.equal(run(`P.fiscal_year_start_month=7;quarter('2026-12-31')`),'FY2027 Q2');
 results.push({business:name,checks:['initial KPIs','fiscal quarter','dimension filter','history unaffected','search empty state','stage selection','sort','CSV provenance','CSV formula escaping','optional dimension'],pass:true});
}
console.log(JSON.stringify({verification:'Node.js VM with DOM stubs; not a browser rendering test',results},null,2));
