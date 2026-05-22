import { useRef } from 'react';
import { getBoletaConfig } from '../pages/ConfigBoleta';

function numeroALetras(num) {
  const n = Math.floor(num);
  const dec = Math.round((num - n) * 100);
  const u = ['','UNO','DOS','TRES','CUATRO','CINCO','SEIS','SIETE','OCHO','NUEVE',
    'DIEZ','ONCE','DOCE','TRECE','CATORCE','QUINCE','DIECISEIS','DIECISIETE','DIECIOCHO','DIECINUEVE'];
  const d = ['','','VEINTE','TREINTA','CUARENTA','CINCUENTA','SESENTA','SETENTA','OCHENTA','NOVENTA'];
  const c = ['','CIENTO','DOSCIENTOS','TRESCIENTOS','CUATROCIENTOS','QUINIENTOS',
    'SEISCIENTOS','SETECIENTOS','OCHOCIENTOS','NOVECIENTOS'];
  if (n === 0) return `CERO CON ${String(dec).padStart(2,'0')}/100 SOLES`;
  if (n === 100) return `CIEN CON ${String(dec).padStart(2,'0')}/100 SOLES`;
  let r = '';
  if (n >= 1000) { const m = Math.floor(n/1000); r += m===1?'MIL ':`${u[m]||''} MIL `; }
  const resto = n % 1000;
  if (resto >= 100) r += c[Math.floor(resto/100)] + ' ';
  const r2 = resto % 100;
  if (r2>0 && r2<20) r += u[r2];
  else if (r2>=20) { r += d[Math.floor(r2/10)]; if (r2%10>0) r += ' Y '+u[r2%10]; }
  return `${r.trim()} CON ${String(dec).padStart(2,'0')}/100 SOLES`;
}

export default function TicketImpresion({ venta, onClose }) {
  const cfg = getBoletaConfig();
  const printRef = useRef();

  const f2   = (n) => Number(n ?? 0).toFixed(2);
  const fecha = venta?.fechaVenta
    ? new Date(venta.fechaVenta).toLocaleDateString('es-PE',{day:'2-digit',month:'2-digit',year:'numeric'})
    : new Date().toLocaleDateString('es-PE',{day:'2-digit',month:'2-digit',year:'numeric'});
  const numBoleta = venta?.numeroVenta
    ? venta.numeroVenta.replace(/[^0-9]/g,'').padStart(6,'0')
    : '______';
  const detalles = venta?.detalles ?? [];
  const filas = [...detalles];
  while (filas.length < 12) filas.push(null);
  const total = Number(venta?.total ?? 0);

  const handlePrint = () => {
    const w = window.open('', '_blank', 'width=640,height=900');
    w.document.write(`<!DOCTYPE html><html><head>
<meta charset="utf-8">
<title>Boleta ${venta?.numeroVenta ?? ''}</title>
<style>
*{margin:0;padding:0;box-sizing:border-box;}
body{font-family:Arial,sans-serif;background:white;}
.boleta{width:15cm;min-height:21cm;padding:0.55cm 0.65cm;display:flex;flex-direction:column;}
.enc{display:flex;gap:10px;align-items:flex-start;border-bottom:2px solid #1a3a7c;padding-bottom:7px;margin-bottom:7px;}
.logo{width:200px;height:160px;object-fit:contain;flex-shrink:0;}
.de{flex:1;text-align:center;}
.dn{font-size:19px;font-weight:900;color:#1a3a7c;letter-spacing:1px;text-transform:uppercase;line-height:1.1;}
.dp{font-size:8.5px;color:#333;margin:2px 0 3px;font-style:italic;}
.dd{font-size:8px;color:#222;line-height:1.55;text-transform:uppercase;}
.dir{font-size:8px;color:#222;margin-top:3px;font-weight:bold;}
.bruc{display:flex;align-items:stretch;gap:8px;margin-bottom:7px;}
.rb{border:2px solid #1a3a7c;padding:4px 8px;text-align:center;flex-shrink:0;}
.rl{font-size:8px;color:#1a3a7c;font-weight:bold;}
.rn{font-size:12px;font-weight:900;color:#1a3a7c;letter-spacing:1px;}
.rt{font-size:9px;font-weight:900;color:#1a3a7c;border-top:1.5px solid #1a3a7c;margin-top:3px;padding-top:2px;}
.nu{display:flex;flex-direction:column;align-items:center;justify-content:center;flex:1;gap:3px;}
.ns{font-size:12px;font-weight:bold;color:#1a3a7c;}
.nl{font-size:11px;color:#cc0000;font-weight:bold;}
.nv{font-size:20px;font-weight:900;color:#cc0000;letter-spacing:2px;}
.cli{border:1px solid #1a3a7c;padding:5px 7px;margin-bottom:7px;font-size:9.5px;}
.fr{display:flex;align-items:baseline;margin-bottom:4px;gap:3px;}
.fr:last-child{margin-bottom:0;}
.fl{font-weight:bold;color:#1a3a7c;white-space:nowrap;font-size:9.5px;min-width:50px;}
.fv{border-bottom:1px solid #666;flex:1;min-height:13px;font-size:9.5px;padding:0 2px;}
.rfd{display:flex;gap:10px;}
.rfd .fr{flex:1;}
table{width:100%;border-collapse:collapse;font-size:9.5px;margin-bottom:5px;}
th{background:#1a3a7c;color:white;padding:4px 3px;text-align:center;font-size:9.5px;font-weight:bold;border:1px solid #1a3a7c;}
th.td,td.td{text-align:left;padding-left:5px;}
td{border:1px solid #aaa;padding:3px;height:19px;vertical-align:middle;font-size:9.5px;}
.tc{width:1.3cm;text-align:center;}
.tp,.ti{width:1.9cm;text-align:right;padding-right:3px;}
tr:nth-child(even) td{background:#f7f9ff;}
.bt{border:1px solid #1a3a7c;margin-top:3px;}
.sf{display:flex;align-items:baseline;padding:4px 7px;border-bottom:1px solid #aaa;gap:5px;font-size:9.5px;}
.sl{font-weight:bold;color:#1a3a7c;min-width:28px;}
.sv{border-bottom:1px solid #666;flex:1;min-height:13px;font-size:9.5px;font-style:italic;}
.tf{display:flex;align-items:center;justify-content:space-between;padding:4px 7px;}
.ce{display:flex;gap:20px;font-size:10px;font-weight:bold;color:#cc0000;}
.tm{display:flex;align-items:center;gap:6px;font-size:10px;font-weight:bold;color:#1a3a7c;}
.tb{border:2px solid #1a3a7c;min-width:2.3cm;height:22px;display:inline-flex;align-items:center;justify-content:flex-end;padding:0 5px;font-size:13px;font-weight:900;color:#000;}
.pie{margin-top:6px;border-top:1px solid #aaa;padding-top:5px;display:flex;justify-content:space-between;font-size:7px;color:#444;}
.pd{text-align:right;line-height:1.6;}
.pi{line-height:1.6;}
.ley{text-align:center;font-size:7px;color:#1a3a7c;font-weight:bold;margin-top:5px;text-transform:uppercase;}
@media print{@page{size:15cm 21cm;margin:0;}body{margin:0;}.boleta{width:15cm;min-height:21cm;}}
</style></head><body><div class="boleta">
<div class="enc">
  ${cfg.logo
  ? `<img src="${cfg.logo}" style="width:200px;height:160px;object-fit:contain;flex-shrink:0;" />`
  : `<div style="width:90px;height:80px;flex-shrink:0;"></div>`
}
  <div class="de">
    <div class="dn">${cfg.nombre}</div>
    <div class="dp">De: ${cfg.propietario}</div>
    <div class="dd">${cfg.descripcion.split('\n').join('<br>')}</div>
    <div class="dir">${cfg.direccion}</div>
  </div>
</div>
<div class="bruc">
  <div class="rb">
    <div class="rl">R.U.C.</div>
    <div class="rn">${cfg.ruc}</div>
    <div class="rt">BOLETA DE VENTA</div>
  </div>
  <div class="nu">
    <div class="ns">Serie: ${cfg.serie}</div>
    <div class="nl">N&ordm;</div>
    <div class="nv">${numBoleta}</div>
  </div>
</div>
<div class="cli">
  <div class="rfd">
    <div class="fr"><span class="fl">Fecha:</span><span class="fv">${fecha}</span></div>
    <div class="fr"><span class="fl" style="min-width:28px">DNI:</span><span class="fv">${venta?.cliente?.dni ?? ''}</span></div>
  </div>
  <div class="fr"><span class="fl">Sr(es):</span><span class="fv">${venta?.cliente?.nombre ?? 'CONSUMIDOR FINAL'}</span></div>
  <div class="fr"><span class="fl">Direcc.:</span><span class="fv">${venta?.cliente?.direccion ?? ''}</span></div>
</div>
<table>
  <thead><tr>
    <th class="tc">CANT.</th><th class="td">DESCRIPCI&Oacute;N</th>
    <th class="tp">P. UNIT.</th><th class="ti">IMPORTE</th>
  </tr></thead>
  <tbody>
    ${filas.map((f,i) => `<tr>
      <td class="tc">${f?f.cantidad:''}</td>
      <td class="td">${f?(f.producto?.nombre??f.descripcion??'CONSUMO'):''}</td>
      <td class="tp">${f?f2(f.precioUnitario):''}</td>
      <td class="ti">${f?f2(f.subtotal??f.cantidad*f.precioUnitario):''}</td>
    </tr>`).join('')}
  </tbody>
</table>
<div class="bt">
  <div class="sf">
    <span class="sl">SON:</span>
    <span class="sv">${numeroALetras(total)}</span>
    <span style="font-weight:bold;font-size:9.5px;color:#1a3a7c;white-space:nowrap">SOLES</span>
  </div>
  <div class="tf">
    <div class="ce"><span>CANCELADO</span><span>EMISOR</span></div>
    <div class="tm">TOTAL S/ <div class="tb">${f2(total)}</div></div>
  </div>
</div>
<div class="pie">
  <div class="pi">
    <strong>${cfg.pie_nombre}</strong><br>
    R.U.C. ${cfg.pie_ruc} &ndash; Cel.: ${cfg.pie_cel}<br>
    Serie ${cfg.pie_serie} &ndash; ${cfg.pie_rango}<br>
    Aut. SUNAT: ${cfg.pie_aut}<br>
    Fecha Impresión: ${cfg.pie_fecha}
  </div>
  <div class="pd">
    <strong>${cfg.pie_servicios.replace('\n','<br>')}</strong><br><br>
    <strong>S.E.U.O.</strong>
  </div>
</div>
<div class="ley">${cfg.pie_leyenda}</div>
</div></body></html>`);
    w.document.close();
    w.focus();
    setTimeout(() => { w.print(); w.close(); }, 450);
  };

  return (
    <div className="fixed inset-0 bg-black/75 flex items-center justify-center z-50 p-4 overflow-y-auto">
      <div className="bg-gray-900 rounded-xl shadow-2xl flex flex-col items-center gap-4 p-5 w-full max-w-lg">

        <div className="flex items-center justify-between w-full">
          <h3 className="text-white font-semibold text-lg">Vista previa — Boleta</h3>
          <div className="flex gap-3">
            <button onClick={onClose}
              className="px-4 py-2 rounded-lg border border-gray-600 text-gray-400 hover:text-white text-sm transition">
              Cerrar
            </button>
            <button onClick={handlePrint}
              className="bg-orange-500 hover:bg-orange-600 text-white px-5 py-2 rounded-lg font-semibold text-sm transition">
              🖨️ Imprimir boleta
            </button>
          </div>
        </div>

        {/* Preview visual */}
        <div style={{ width:'100%', overflowX:'auto', overflowY:'auto', maxHeight:'70vh' }}>
          <div ref={printRef} style={{
            transform:'scale(0.68)', transformOrigin:'top left',
            width:'567px', minHeight:'793px',
            background:'white', border:'1.5px solid #ccc',
            padding:'21px 25px', fontFamily:'Arial,sans-serif',
            color:'#000', display:'flex', flexDirection:'column', gap:0
          }}>
            {/* ENCABEZADO */}
            <div style={{display:'flex',gap:'10px',alignItems:'flex-start',borderBottom:'2px solid #1a3a7c',paddingBottom:'7px',marginBottom:'7px'}}>
              {cfg.logo ? (
                <img src={cfg.logo} alt="logo" style={{width:'200px',height:'160px',objectFit:'contain',flexShrink:0}} />
              ) : (
                <div style={{width:'90px',height:'80px',border:'1.5px dashed #9ca3af',display:'flex',alignItems:'center',justifyContent:'center',fontSize:'8px',color:'#9ca3af',textAlign:'center',flexShrink:0,lineHeight:1.3,padding:'3px',borderRadius:'4px'}}>
                  LOGO
                </div>
              )}
              <div style={{flex:1,textAlign:'center'}}>
                <div style={{fontSize:'19px',fontWeight:900,color:'#1a3a7c',letterSpacing:'1px',textTransform:'uppercase',lineHeight:1.1}}>{cfg.nombre}</div>
                <div style={{fontSize:'8.5px',color:'#333',margin:'2px 0 3px',fontStyle:'italic'}}>De: {cfg.propietario}</div>
                <div style={{fontSize:'8px',color:'#222',lineHeight:1.55,textTransform:'uppercase'}}>
                  {cfg.descripcion.split('\n').map((l,i)=><div key={i}>{l}</div>)}
                </div>
                <div style={{fontSize:'8px',color:'#222',marginTop:'3px',fontWeight:'bold'}}>{cfg.direccion}</div>
              </div>
            </div>

            {/* RUC + SERIE */}
            <div style={{display:'flex',alignItems:'stretch',gap:'8px',marginBottom:'7px'}}>
              <div style={{border:'2px solid #1a3a7c',padding:'4px 8px',textAlign:'center',flexShrink:0}}>
                <div style={{fontSize:'8px',color:'#1a3a7c',fontWeight:'bold'}}>R.U.C.</div>
                <div style={{fontSize:'12px',fontWeight:900,color:'#1a3a7c',letterSpacing:'1px'}}>{cfg.ruc}</div>
                <div style={{fontSize:'9px',fontWeight:900,color:'#1a3a7c',borderTop:'1.5px solid #1a3a7c',marginTop:'3px',paddingTop:'2px'}}>BOLETA DE VENTA</div>
              </div>
              <div style={{display:'flex',flexDirection:'column',alignItems:'center',justifyContent:'center',flex:1,gap:'3px'}}>
                <div style={{fontSize:'12px',fontWeight:'bold',color:'#1a3a7c'}}>Serie: {cfg.serie}</div>
                <div style={{fontSize:'11px',color:'#cc0000',fontWeight:'bold'}}>Nº</div>
                <div style={{fontSize:'20px',fontWeight:900,color:'#cc0000',letterSpacing:'2px'}}>{numBoleta}</div>
              </div>
            </div>

            {/* CLIENTE */}
            <div style={{border:'1px solid #1a3a7c',padding:'5px 7px',marginBottom:'7px',fontSize:'9.5px'}}>
              <div style={{display:'flex',gap:'10px'}}>
                <div style={{display:'flex',alignItems:'baseline',gap:'3px',flex:1,marginBottom:'4px'}}>
                  <span style={{fontWeight:'bold',color:'#1a3a7c',whiteSpace:'nowrap',minWidth:'50px',fontSize:'9.5px'}}>Fecha:</span>
                  <span style={{borderBottom:'1px solid #666',flex:1,minHeight:'13px',padding:'0 2px',fontSize:'9.5px'}}>{fecha}</span>
                </div>
                <div style={{display:'flex',alignItems:'baseline',gap:'3px',flex:1,marginBottom:'4px'}}>
                  <span style={{fontWeight:'bold',color:'#1a3a7c',whiteSpace:'nowrap',minWidth:'28px',fontSize:'9.5px'}}>DNI:</span>
                  <span style={{borderBottom:'1px solid #666',flex:1,minHeight:'13px',padding:'0 2px',fontSize:'9.5px'}}>{venta?.cliente?.dni??''}</span>
                </div>
              </div>
              <div style={{display:'flex',alignItems:'baseline',gap:'3px',marginBottom:'4px'}}>
                <span style={{fontWeight:'bold',color:'#1a3a7c',whiteSpace:'nowrap',minWidth:'50px',fontSize:'9.5px'}}>Sr(es):</span>
                <span style={{borderBottom:'1px solid #666',flex:1,minHeight:'13px',padding:'0 2px',fontSize:'9.5px'}}>{venta?.cliente?.nombre??'CONSUMIDOR FINAL'}</span>
              </div>
              <div style={{display:'flex',alignItems:'baseline',gap:'3px'}}>
                <span style={{fontWeight:'bold',color:'#1a3a7c',whiteSpace:'nowrap',minWidth:'50px',fontSize:'9.5px'}}>Direcc.:</span>
                <span style={{borderBottom:'1px solid #666',flex:1,minHeight:'13px',padding:'0 2px',fontSize:'9.5px'}}>{venta?.cliente?.direccion??''}</span>
              </div>
            </div>

            {/* TABLA */}
            <table style={{width:'100%',borderCollapse:'collapse',fontSize:'9.5px',marginBottom:'5px'}}>
              <thead>
                <tr>
                  <th style={{background:'#1a3a7c',color:'white',padding:'4px 3px',textAlign:'center',border:'1px solid #1a3a7c',width:'1.3cm'}}>CANT.</th>
                  <th style={{background:'#1a3a7c',color:'white',padding:'4px 5px',textAlign:'left',border:'1px solid #1a3a7c'}}>DESCRIPCIÓN</th>
                  <th style={{background:'#1a3a7c',color:'white',padding:'4px 3px',textAlign:'right',border:'1px solid #1a3a7c',width:'1.9cm'}}>P. UNIT.</th>
                  <th style={{background:'#1a3a7c',color:'white',padding:'4px 3px',textAlign:'right',border:'1px solid #1a3a7c',width:'1.9cm'}}>IMPORTE</th>
                </tr>
              </thead>
              <tbody>
                {filas.map((f,i)=>(
                  <tr key={i} style={{background:i%2===1?'#f7f9ff':'white'}}>
                    <td style={{border:'1px solid #aaa',padding:'3px',height:'19px',textAlign:'center',fontSize:'9.5px'}}>{f?f.cantidad:''}</td>
                    <td style={{border:'1px solid #aaa',padding:'3px 5px',height:'19px',fontSize:'9.5px'}}>{f?(f.producto?.nombre??f.descripcion??'CONSUMO'):''}</td>
                    <td style={{border:'1px solid #aaa',padding:'3px',height:'19px',textAlign:'right',fontSize:'9.5px'}}>{f?f2(f.precioUnitario):''}</td>
                    <td style={{border:'1px solid #aaa',padding:'3px',height:'19px',textAlign:'right',fontSize:'9.5px'}}>{f?f2(f.subtotal??f.cantidad*f.precioUnitario):''}</td>
                  </tr>
                ))}
              </tbody>
            </table>

            {/* TOTALES */}
            <div style={{border:'1px solid #1a3a7c',marginTop:'3px'}}>
              <div style={{display:'flex',alignItems:'baseline',padding:'4px 7px',borderBottom:'1px solid #aaa',gap:'5px',fontSize:'9.5px'}}>
                <span style={{fontWeight:'bold',color:'#1a3a7c',minWidth:'28px'}}>SON:</span>
                <span style={{borderBottom:'1px solid #666',flex:1,minHeight:'13px',fontSize:'9.5px',fontStyle:'italic'}}>{numeroALetras(total)}</span>
                <span style={{fontWeight:'bold',fontSize:'9.5px',color:'#1a3a7c',whiteSpace:'nowrap'}}>SOLES</span>
              </div>
              <div style={{display:'flex',alignItems:'center',justifyContent:'space-between',padding:'4px 7px'}}>
                <div style={{display:'flex',gap:'20px',fontSize:'10px',fontWeight:'bold',color:'#cc0000'}}>
                  <span>CANCELADO</span><span>EMISOR</span>
                </div>
                <div style={{display:'flex',alignItems:'center',gap:'6px',fontSize:'10px',fontWeight:'bold',color:'#1a3a7c'}}>
                  TOTAL S/
                  <div style={{border:'2px solid #1a3a7c',minWidth:'2.3cm',height:'22px',display:'inline-flex',alignItems:'center',justifyContent:'flex-end',padding:'0 5px',fontSize:'13px',fontWeight:900,color:'#000'}}>
                    {f2(total)}
                  </div>
                </div>
              </div>
            </div>

            {/* PIE */}
            <div style={{marginTop:'6px',borderTop:'1px solid #aaa',paddingTop:'5px',display:'flex',justifyContent:'space-between',fontSize:'7px',color:'#444'}}>
              <div style={{lineHeight:1.6}}>
                <strong>{cfg.pie_nombre}</strong><br/>
                R.U.C. {cfg.pie_ruc} – Cel.: {cfg.pie_cel}<br/>
                Serie {cfg.pie_serie} – {cfg.pie_rango}<br/>
                Aut. SUNAT: {cfg.pie_aut}<br/>
                Fecha Impresión: {cfg.pie_fecha}
              </div>
              <div style={{textAlign:'right',lineHeight:1.6}}>
                <strong>{cfg.pie_servicios}</strong><br/><br/>
                <strong>S.E.U.O.</strong>
              </div>
            </div>
            <div style={{textAlign:'center',fontSize:'7px',color:'#1a3a7c',fontWeight:'bold',marginTop:'5px',textTransform:'uppercase'}}>
              {cfg.pie_leyenda}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}