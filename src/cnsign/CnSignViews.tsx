import { useMemo } from 'react';
import { useQueueStore } from '../store/queueStore';
import { CnSignTag } from './CnSignTag';
import { CN_SHEET, cnScale } from './config';
import { queueToCnData, type CnSignData } from './data';
import { useCnSettings, useCnStore } from './store';

/* ย่อป้ายทั้งแผ่นลงให้ดูบนจอ (วาดเป็น มม. จริงแล้ว scale) */
export function CnScaled({ data, scale }: { data: CnSignData; scale: number }) {
  const settings = useCnSettings();
  const k = cnScale(settings.size);
  const w = (data.orient === 'portrait' ? CN_SHEET.short : CN_SHEET.long) * k;
  const h = (data.orient === 'portrait' ? CN_SHEET.long : CN_SHEET.short) * k;
  return (
    <div className="cn-prev" style={{ width: `${w * scale}mm`, height: `${h * scale}mm` }}>
      <div className="cn-prev-inner" style={{ transform: `scale(${scale})` }}>
        <div className={k === 1 ? undefined : 'cn-half'} style={k === 1 ? undefined : { zoom: k }}>
          <CnSignTag data={data} settings={settings} />
        </div>
      </div>
    </div>
  );
}

/* พรีวิวป้ายจีน A4 ใน Workspace — ไม่ถูกพิมพ์ตอนกดพิมพ์ป้ายปกติ */
export function CnPreview() {
  const queue = useQueueStore((s) => s.queue);
  const config = useQueueStore((s) => s.config);
  const settings = useCnSettings();
  const list = useMemo(() => queueToCnData(queue, settings, config), [queue, settings, config]);
  if (!list.length) return null;
  return (
    <div id="cn-area">
      <div className="flip-area-title">ป้ายจีน A4 · พิมพ์จากเมนู "ป้ายจีน A4" ด้านซ้าย</div>
      <div className="cn-area-row">
        {list.map((d, i) => (
          <div key={i} className="cn-area-item">
            <CnScaled data={d} scale={0.34} />
            <span className="flip-cap">
              {d.style === 'strip' ? 'แถบตั้ง' : 'แผ่นป้ายบน'} · {settings.size === 'half' ? 'ครึ่ง A4' : 'A4'} {d.orient === 'portrait' ? 'แนวตั้ง' : 'แนวนอน'} × {d.qty} แผ่น
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

/* แผ่นพิมพ์ A4 (ซ่อนบนจอ แสดงเฉพาะ body.print-cnsign) — 1 ป้าย = 1 หน้า (ครึ่ง A4 = 2 ป้าย/หน้า), PrintQty = จำนวนซ้ำ */
export function CnSheets() {
  const job = useCnStore((s) => s.job);
  const settings = useCnSettings();
  if (!job) return <div id="cn-sheets" />;
  const pages = job.items.flatMap((d) => Array.from({ length: d.qty }, () => d));
  const s = job.settings ?? settings;
  const o = job.orient === 'portrait' ? 'p' : 'l';
  if (s.size === 'half') {
    const pairs = Array.from({ length: Math.ceil(pages.length / 2) }, (_, i) => pages.slice(i * 2, i * 2 + 2));
    return (
      <div id="cn-sheets">
        {pairs.map((pair, i) => (
          <div key={i} className={`cn-sheet cn-sheet-${o} cn-sheet-half`}>
            {pair.map((d, j) => (
              <div key={j} className="cn-half">
                <CnSignTag data={d} settings={s} />
              </div>
            ))}
          </div>
        ))}
      </div>
    );
  }
  return (
    <div id="cn-sheets">
      {pages.map((d, i) => (
        <div key={i} className={`cn-sheet cn-sheet-${o}`}>
          <CnSignTag data={d} settings={s} />
        </div>
      ))}
    </div>
  );
}
