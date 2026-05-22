import { useState, useRef } from 'react';

const STORAGE_KEY = 'erp_boleta_config';

const defaultConfig = {
  nombre:       'COMERCIAL "SOLIS"',
  propietario:  'Manuel Marcial Solis Villar',
  descripcion:  'Prendas de vestir para damas, caballeros y niños\nVenta de zapatos, sandalias, mochilas, uniformes,\nprendas de vestir de primera y segundo uso\nPlastiquería, utensilios, mercería, hielo y hospedaje',
  direccion:    'Jr. Atalaya Nº S/N – Ucayali – Atalaya – Tahuania',
  ruc:          '10230206436',
  serie:        '0002',
  telefono:     '',
  logo:         '',   // base64
  pie_nombre:   'Librería Imprenta AMAUTA E.I.R.L.',
  pie_ruc:      '20393185717',
  pie_cel:      '949619486',
  pie_serie:    '0002',
  pie_rango:    '004001 al 005000',
  pie_aut:      '0628549153',
  pie_fecha:    '12/05/2023',
  pie_servicios:'SERVICIOS PRESTADOS EN LA AMAZONIA',
  pie_leyenda:  'Bienes transferidos en la Amazonia para ser consumidas en la misma',
};

export function getBoletaConfig() {
  try {
    const s = localStorage.getItem(STORAGE_KEY);
    return s ? { ...defaultConfig, ...JSON.parse(s) } : { ...defaultConfig };
  } catch { return { ...defaultConfig }; }
}

export default function ConfigBoleta() {
  const [cfg, setCfg]     = useState(getBoletaConfig());
  const [saved, setSaved] = useState(false);
  const logoRef           = useRef();

  const set = (k, v) => setCfg(prev => ({ ...prev, [k]: v }));

  const handleLogo = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 500 * 1024) { alert('La imagen debe pesar menos de 500 KB'); return; }
    const reader = new FileReader();
    reader.onload = (ev) => set('logo', ev.target.result);
    reader.readAsDataURL(file);
  };

  const handleSave = () => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(cfg));
    setSaved(true);
    setTimeout(() => setSaved(false), 2500);
  };

  return (
    <div className="p-6 max-w-3xl space-y-6">
      <h1 className="text-2xl font-bold text-white">Configuración de Boleta</h1>
      <p className="text-gray-400 text-sm -mt-4">Estos datos aparecen impresos en cada boleta de venta.</p>

      {/* ── IDENTIDAD VISUAL ── */}
      <Section title="Identidad visual">
        <div className="grid grid-cols-2 gap-6">

          {/* Logo */}
          <div>
            <label className="block text-xs text-gray-400 mb-2">Logo del negocio</label>
            <div
              onClick={() => logoRef.current.click()}
              className="relative cursor-pointer border-2 border-dashed border-gray-600 hover:border-orange-500 rounded-xl flex flex-col items-center justify-center transition"
              style={{ height: '120px', background: '#1f2937' }}
            >
              {cfg.logo ? (
                <img src={cfg.logo} alt="logo" className="max-h-full max-w-full object-contain rounded-lg p-2" />
              ) : (
                <div className="text-center">
                  <div className="text-3xl mb-1">🖼️</div>
                  <p className="text-gray-400 text-xs">Clic para subir imagen</p>
                  <p className="text-gray-600 text-xs">PNG, JPG — máx. 500 KB</p>
                </div>
              )}
            </div>
            <input ref={logoRef} type="file" accept="image/*" onChange={handleLogo} className="hidden" />
            {cfg.logo && (
              <button onClick={() => set('logo', '')}
                className="mt-2 text-xs text-red-400 hover:text-red-300 transition">
                ✕ Quitar logo
              </button>
            )}
          </div>

          {/* Preview encabezado */}
          <div>
            <label className="block text-xs text-gray-400 mb-2">Vista previa del encabezado</label>
            <div style={{ background:'white', padding:'10px 12px', borderRadius:'8px',
              fontFamily:'Arial,sans-serif', border:'1px solid #ccc', height:'120px',
              display:'flex', flexDirection:'column', justifyContent:'center' }}>
              <div style={{ borderBottom:'2px solid #1a3a7c', paddingBottom:'6px', display:'flex', gap:'8px', alignItems:'flex-start' }}>
                {cfg.logo ? (
                  <img src={cfg.logo} alt="logo" style={{ width:'60px', height:'54px', objectFit:'contain', flexShrink:0 }} />
                ) : (
                  <div style={{ width:'60px', height:'54px', border:'1px dashed #aaa', display:'flex', alignItems:'center', justifyContent:'center', fontSize:'7px', color:'#aaa', textAlign:'center', flexShrink:0 }}>
                    SIN LOGO
                  </div>
                )}
                <div style={{ flex:1, textAlign:'center' }}>
                  <div style={{ fontSize:'13px', fontWeight:900, color:'#1a3a7c', textTransform:'uppercase', lineHeight:1.1 }}>{cfg.nombre}</div>
                  <div style={{ fontSize:'7px', color:'#333', fontStyle:'italic', margin:'1px 0 2px' }}>De: {cfg.propietario}</div>
                  <div style={{ fontSize:'6.5px', color:'#222', lineHeight:1.4, textTransform:'uppercase' }}>
                    {cfg.descripcion.split('\n').slice(0,2).map((l,i)=><div key={i}>{l}</div>)}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </Section>

      {/* ── DATOS DEL NEGOCIO ── */}
      <Section title="Datos del negocio">
        <Field label="Nombre del negocio *">
          <input value={cfg.nombre} onChange={e => set('nombre', e.target.value)} className="inp" placeholder='COMERCIAL "SOLIS"' />
        </Field>
        <Field label="Propietario">
          <input value={cfg.propietario} onChange={e => set('propietario', e.target.value)} className="inp" placeholder="Manuel Marcial Solis Villar" />
        </Field>
        <div className="grid grid-cols-2 gap-4">
          <Field label="RUC *">
            <input value={cfg.ruc} onChange={e => set('ruc', e.target.value)} className="inp" maxLength={11} />
          </Field>
          <Field label="Serie de boleta">
            <input value={cfg.serie} onChange={e => set('serie', e.target.value)} className="inp" placeholder="0002" />
          </Field>
        </div>
        <Field label="Dirección">
          <input value={cfg.direccion} onChange={e => set('direccion', e.target.value)} className="inp" />
        </Field>
        <Field label="Teléfono / Celular">
          <input value={cfg.telefono} onChange={e => set('telefono', e.target.value)} className="inp" placeholder="949619486" />
        </Field>
        <Field label="Descripción del negocio (cada línea = una línea en la boleta)">
          <textarea value={cfg.descripcion} onChange={e => set('descripcion', e.target.value)}
            rows={4} className="inp resize-none" />
        </Field>
      </Section>

      {/* ── PIE ── */}
      <Section title="Pie de página — Datos de la imprenta">
        <div className="grid grid-cols-2 gap-4">
          <Field label="Nombre imprenta">
            <input value={cfg.pie_nombre} onChange={e => set('pie_nombre', e.target.value)} className="inp" />
          </Field>
          <Field label="RUC imprenta">
            <input value={cfg.pie_ruc} onChange={e => set('pie_ruc', e.target.value)} className="inp" />
          </Field>
          <Field label="Celular imprenta">
            <input value={cfg.pie_cel} onChange={e => set('pie_cel', e.target.value)} className="inp" />
          </Field>
          <Field label="Serie talonario">
            <input value={cfg.pie_serie} onChange={e => set('pie_serie', e.target.value)} className="inp" />
          </Field>
          <Field label="Rango correlativo">
            <input value={cfg.pie_rango} onChange={e => set('pie_rango', e.target.value)} className="inp" />
          </Field>
          <Field label="Autorización SUNAT">
            <input value={cfg.pie_aut} onChange={e => set('pie_aut', e.target.value)} className="inp" />
          </Field>
          <Field label="Fecha de impresión">
            <input value={cfg.pie_fecha} onChange={e => set('pie_fecha', e.target.value)} className="inp" />
          </Field>
          <Field label="Texto servicios (derecha)">
            <input value={cfg.pie_servicios} onChange={e => set('pie_servicios', e.target.value)} className="inp" />
          </Field>
        </div>
        <Field label="Leyenda inferior">
          <input value={cfg.pie_leyenda} onChange={e => set('pie_leyenda', e.target.value)} className="inp" />
        </Field>
      </Section>

      <div className="flex items-center gap-4">
        <button onClick={handleSave}
          className="bg-orange-500 hover:bg-orange-600 text-white px-6 py-2.5 rounded-lg font-semibold transition">
          Guardar configuración
        </button>
        {saved && <span className="text-green-400 text-sm">✓ Guardado correctamente</span>}
      </div>

      <style>{`.inp{width:100%;background:#374151;color:white;border-radius:8px;padding:8px 12px;outline:none;font-size:13px;border:1px solid #4B5563;}.inp:focus{border-color:#f97316;}`}</style>
    </div>
  );
}

function Section({ title, children }) {
  return (
    <div className="bg-gray-800 rounded-xl p-5 space-y-4">
      <h2 className="text-white font-semibold border-b border-gray-700 pb-3">{title}</h2>
      {children}
    </div>
  );
}
function Field({ label, children }) {
  return (
    <div>
      <label className="block text-xs text-gray-400 mb-1">{label}</label>
      {children}
    </div>
  );
}