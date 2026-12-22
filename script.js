const COLORS = ['#d8a0b1','#edc4a7','#a8c8c8','#9d8eb8','#d9c2a4','#c58da1','#b6c7a9','#e6b7a8'];
const DIMENSIONS = [
  ['Self-Acceptance','Mean_Self_Acceptance'],
  ['Positive Relations','Mean_Positive_Relations'],
  ['Autonomy','Mean_Autonomy'],
  ['Environmental Mastery','Mean_Environmental_Mastery'],
  ['Purpose in Life','Mean_Purpose_in_Life'],
  ['Personal Growth','Mean_Personal_Growth']
];
const ITEMS = Array.from({length:18},(_,i)=>`PWB${String(i+1).padStart(2,'0')}`);
let allData=[], filteredData=[], charts={};

const $ = id => document.getElementById(id);
const num = v => Number(v);
const mean = arr => arr.length ? arr.reduce((a,b)=>a+num(b),0)/arr.length : NaN;
const fmt = (v,d=2) => Number.isFinite(v) ? v.toFixed(d).replace('.',',') : '—';
const countBy = (arr,key) => arr.reduce((o,r)=>{const k=String(r[key]??'Tidak diketahui').trim()||'Tidak diketahui';o[k]=(o[k]||0)+1;return o;},{});
const sortedEntries = obj => Object.entries(obj).sort((a,b)=>b[1]-a[1]);
const esc = s => String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const chartBase = {responsive:true,maintainAspectRatio:false,plugins:{legend:{labels:{color:'#806f77',font:{family:'DM Sans',size:10},usePointStyle:true,boxWidth:8,padding:15}},tooltip:{backgroundColor:'#594750',titleFont:{family:'DM Sans'},bodyFont:{family:'DM Sans'},padding:10}},scales:{x:{ticks:{color:'#927f87',font:{family:'DM Sans',size:10}},grid:{display:false},border:{display:false}},y:{ticks:{color:'#927f87',font:{family:'DM Sans',size:10}},grid:{color:'#f1e9ea'},border:{display:false}}}};
function makeChart(id,type,data,options={}){if(charts[id])charts[id].destroy();const ctx=$(id);if(!ctx)return;charts[id]=new Chart(ctx,{type,data,options:{...chartBase,...options}});}

function initFilters(data){
  const fill=(id,values)=>{const el=$(id);[...new Set(values)].filter(Boolean).sort((a,b)=>String(a).localeCompare(String(b),'id')).forEach(v=>{const op=document.createElement('option');op.value=v;op.textContent=v;el.appendChild(op);});};
  fill('facultyFilter',data.map(d=>d.Fakultas_Baru||d['Fakultas/Jurusan']));
  fill('genderFilter',data.map(d=>d['Jenis Kelamin']));
  fill('ageFilter',data.map(d=>String(d.Usia)));
  ['facultyFilter','genderFilter','ageFilter'].forEach(id=>$(id).addEventListener('change',applyFilters));
  $('originSearch').addEventListener('input',applyFilters);
  $('resetFilters').addEventListener('click',()=>{['facultyFilter','genderFilter','ageFilter','originSearch'].forEach(id=>$(id).value='');applyFilters();});
  $('downloadData').addEventListener('click',()=>downloadCSV(filteredData,'data_responden_terpilih.csv'));
  $('downloadItems').addEventListener('click',()=>downloadCSV(makeItemStats(filteredData),'ringkasan_item_pwb.csv'));
  $('downloadAllData').addEventListener('click',()=>downloadCSV(allData,'dataset_pwb_olahan_anonim.csv'));
  $('downloadAllItems').addEventListener('click',()=>downloadCSV(makeItemStats(allData),'ringkasan_item_pwb_seluruh_responden.csv'));
}
function applyFilters(){
  const f=$('facultyFilter').value,g=$('genderFilter').value,a=$('ageFilter').value,o=$('originSearch').value.toLowerCase().trim();
  filteredData=allData.filter(r=>(!f||(r.Fakultas_Baru||r['Fakultas/Jurusan'])===f)&&(!g||r['Jenis Kelamin']===g)&&(!a||String(r.Usia)===a)&&(!o||String(r['Asal Daerah']).toLowerCase().includes(o)));
  render();
}
function render(){
  $('statN').textContent=filteredData.length;
  const pwb=filteredData.map(r=>num(r.Mean_Total_PWB)).filter(Number.isFinite);
  const m=mean(pwb), ages=filteredData.map(r=>num(r.Usia)).filter(Number.isFinite);
  $('statMean').textContent=fmt(m);$('statAge').textContent=fmt(mean(ages),1);
  $('statOrigins').textContent=new Set(filteredData.map(r=>r['Asal Daerah']).filter(Boolean)).size;
  $('bigMean').textContent=fmt(m);
  if($('insightMean')) $('insightMean').textContent=fmt(m);
  $('scoreMarker').style.width=Number.isFinite(m)?`${Math.max(0,Math.min(100,(m-1)/3*100))}%`:'0%';
  renderProfile();renderOverall();renderDimensions();renderItems();renderTables();
}
function renderProfile(){
  const genders=countBy(filteredData,'Jenis Kelamin');
  const genderLabels=Object.keys(genders),genderVals=Object.values(genders);
  makeChart('genderChart','doughnut',{labels:genderLabels,datasets:[{data:genderVals,backgroundColor:COLORS.slice(0,genderVals.length),borderWidth:3,borderColor:'#fffdfb',hoverOffset:6}]},{cutout:'66%',plugins:{legend:{display:false}}});
  $('genderLegend').innerHTML=genderLabels.map((x,i)=>`<span class="legend-item"><i style="background:${COLORS[i%COLORS.length]}"></i>${esc(x)} · ${genderVals[i]}</span>`).join('');
  const ages=countBy(filteredData,'Usia'),ageLabels=Object.keys(ages).sort((a,b)=>num(a)-num(b));
  makeChart('ageChart','bar',{labels:ageLabels,datasets:[{data:ageLabels.map(x=>ages[x]),backgroundColor:'#a8c8c8',borderRadius:7,maxBarThickness:48}]},{plugins:{legend:{display:false}},scales:{x:{...chartBase.scales.x,title:{display:true,text:'Usia (tahun)',color:'#927f87'}},y:{...chartBase.scales.y,beginAtZero:true}}});
  const fac = countBy(filteredData, 'Fakultas_Baru');
  const fe = sortedEntries(fac).reverse();

  const facultyCanvas=$('facultyChart'); if(facultyCanvas) facultyCanvas.parentElement.style.height=Math.max(300,fe.length*31)+'px';
  makeChart(
    'facultyChart',
    'bar',
    {
      labels: fe.map(x => x[0]),
      datasets: [{
        data: fe.map(x => x[1]),
        backgroundColor: '#d8a0b1',
        borderRadius: 6,
        maxBarThickness: 24
      }]
    },
    {
      indexAxis: 'y',
      plugins: {
        legend: { display: false }
      },
      scales: {
        x: {
          ...chartBase.scales.x,
          beginAtZero: true
        },
        y: {
          ...chartBase.scales.y,
          grid: { display: false }
        }
      }
    }
  );
  const origins=countBy(filteredData,'Asal Daerah'),oe=sortedEntries(origins).reverse();
  const originCanvas=$('originChart'); if(originCanvas) originCanvas.parentElement.style.height=Math.max(300,oe.length*27)+'px';
  makeChart('originChart','bar',{labels:oe.map(x=>x[0]),datasets:[{data:oe.map(x=>x[1]),backgroundColor:'#c4b7d8',borderRadius:6,maxBarThickness:22}]},{indexAxis:'y',plugins:{legend:{display:false}},scales:{x:{...chartBase.scales.x,beginAtZero:true},y:{...chartBase.scales.y,grid:{display:false},ticks:{...chartBase.scales.y.ticks,autoSkip:false}}}});
}
function renderOverall(){
  const vals=filteredData.map(r=>num(r.Mean_Total_PWB)).filter(Number.isFinite);
  const bins=[1,1.5,2,2.5,3,3.5,4],labels=['1,00–1,49','1,50–1,99','2,00–2,49','2,50–2,99','3,00–3,49','3,50–4,00'],counts=Array(6).fill(0);
  vals.forEach(v=>{let i=v>=3.5?5:Math.max(0,Math.min(5,Math.floor((v-1)*2)));counts[i]++;});
  makeChart('overallChart','bar',{labels,datasets:[{label:'Jumlah responden',data:counts,backgroundColor:'#d99bb0',borderRadius:7,maxBarThickness:45}]},{plugins:{legend:{display:false}},scales:{x:{...chartBase.scales.x,ticks:{...chartBase.scales.x.ticks,maxRotation:0}},y:{...chartBase.scales.y,beginAtZero:true,ticks:{...chartBase.scales.y.ticks,precision:0}}}});
}
function renderDimensions(){
  const labels=DIMENSIONS.map(x=>x[0]);
  const values=DIMENSIONS.map(x=>mean(filteredData.map(r=>num(r[x[1]])).filter(Number.isFinite)));
  makeChart('dimensionChart','bar',{labels,datasets:[{label:'Rata-rata',data:values,backgroundColor:COLORS.slice(0,6),borderRadius:7,maxBarThickness:55}]},{plugins:{legend:{display:false}},scales:{x:{...chartBase.scales.x,ticks:{...chartBase.scales.x.ticks,maxRotation:0,minRotation:0}},y:{...chartBase.scales.y,min:1,max:4,ticks:{...chartBase.scales.y,stepSize:.5}}}});
  const ordered=values.map((v,i)=>({name:labels[i],value:v})).filter(x=>Number.isFinite(x.value)).sort((a,b)=>b.value-a.value);
  const highest=ordered[0],lowest=ordered[ordered.length-1];
  $('dimensionNotes').innerHTML=values.map((v,i)=>`<div class="dimension-note"><strong>${labels[i]}</strong><span>Mean: ${fmt(v)}</span></div>`).join('');
  if($('dimensionTableBody')){
    $('dimensionTableBody').innerHTML=DIMENSIONS.map(([name,key])=>{
      const vals=filteredData.map(r=>num(r[key])).filter(Number.isFinite).sort((a,b)=>a-b), n=vals.length, avg=mean(vals);
      const median=n?(n%2?vals[(n-1)/2]:(vals[n/2-1]+vals[n/2])/2):NaN;
      const sd=n>1?Math.sqrt(vals.reduce((s,x)=>s+(x-avg)**2,0)/(n-1)):NaN;
      return `<tr><td>${name}</td><td>${fmt(avg)}</td><td>${fmt(median)}</td><td>${fmt(sd)}</td><td>${n?fmt(vals[0]):'—'}</td><td>${n?fmt(vals[n-1]):'—'}</td></tr>`;
    }).join('');
  }
  if($('facultyDimensionTableBody')){
    const groups={};
    filteredData.forEach(r=>{const f=r.Fakultas_Baru||r.Fakultas||'Tidak diketahui';(groups[f]??=[]).push(r);});
    $('facultyDimensionTableBody').innerHTML=Object.entries(groups).sort((a,b)=>a[0].localeCompare(b[0],'id')).map(([faculty,rows])=>{
      const cells=DIMENSIONS.map(([,key])=>fmt(mean(rows.map(r=>num(r[key])).filter(Number.isFinite))));
      return `<tr><td><b>${esc(faculty)}</b></td><td>${rows.length}</td>${cells.map(v=>`<td>${v}</td>`).join('')}</tr>`;
    }).join('')||'<tr><td colspan="8">Tidak ada data yang sesuai dengan filter.</td></tr>';
  }
}
function renderItems(){
  const datasets=[1,2,3,4].map((score,i)=>({label:`Skor ${score}`,data:ITEMS.map(item=>filteredData.filter(r=>num(r[item])===score).length),backgroundColor:COLORS[i],borderWidth:0}));
  makeChart('itemChart','bar',{labels:ITEMS.map(x=>x.replace('PWB','')),datasets},{responsive:true,maintainAspectRatio:false,scales:{x:{stacked:true,...chartBase.scales.x,title:{display:true,text:'Nomor butir',color:'#927f87'}},y:{stacked:true,...chartBase.scales.y,beginAtZero:true,ticks:{...chartBase.scales.y,precision:0}}},plugins:{legend:{display:false}}});
}
function makeItemStats(data){
  return ITEMS.map(item=>{const vals=data.map(r=>num(r[item])).filter(Number.isFinite).sort((a,b)=>a-b);const n=vals.length;const avg=mean(vals);const mid=n? (n%2?vals[(n-1)/2]:(vals[n/2-1]+vals[n/2])/2):NaN;const variance=n>1?vals.reduce((s,v)=>s+(v-avg)**2,0)/(n-1):NaN;return {Butir:item,N:n,Mean:fmt(avg),Median:fmt(mid),SD:fmt(Math.sqrt(variance)),Min:n?Math.min(...vals):'',Max:n?Math.max(...vals):''};});
}
function renderTables(){
  $('itemTableBody').innerHTML=makeItemStats(filteredData).map(r=>`<tr><td><b>${r.Butir}</b></td><td>${r.N}</td><td>${r.Mean}</td><td>${r.Median}</td><td>${r.SD}</td><td>${r.Min}</td><td>${r.Max}</td></tr>`).join('');
  $('respondentTableBody').innerHTML=filteredData.slice(0,100).map(r=>`<tr><td>${esc(r.ID_Responden)}</td><td>${esc(r.Fakultas_Baru||r['Fakultas/Jurusan'])}</td><td>${esc(r.Usia)}</td><td>${esc(r['Jenis Kelamin'])}</td><td>${esc(r['Asal Daerah'])}</td><td>${fmt(num(r.Mean_Total_PWB))}</td></tr>`).join('')||'<tr><td colspan="6">Tidak ada data yang sesuai dengan filter.</td></tr>';
}
function downloadCSV(rows,filename){
  if(!rows.length){alert('Tidak ada data untuk diunduh.');return;}
  const headers=Object.keys(rows[0]);const csv=[headers.join(','),...rows.map(r=>headers.map(h=>{const v=String(r[h]??'');return `"${v.replace(/"/g,'""')}"`;}).join(','))].join('\n');
  const blob=new Blob(['\ufeff'+csv],{type:'text/csv;charset=utf-8;'}),url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download=filename;a.click();URL.revokeObjectURL(url);
}
function loadData(){
  try{
    if(!window.PWB_DATA || !window.PWB_DATA.length) throw new Error('Data belum termuat. Pastikan file data.js berada satu folder dengan index.html.');
    allData=window.PWB_DATA;
    initFilters(allData);filteredData=[...allData];render();$('loadMessage').classList.add('hidden');
  }catch(err){$('loadMessage').textContent='Data belum dapat dimuat: '+err.message;$('loadMessage').classList.remove('hidden');console.error(err);}
}
document.addEventListener('DOMContentLoaded',loadData);
