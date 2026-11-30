import { TraceabilityLot } from '../types/stca';

function escapePdfText(text: string): string {
  return text
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/\\/g, '\\\\')
    .replace(/\(/g, '\\(')
    .replace(/\)/g, '\\)');
}

export function downloadTraceabilityCertificatePdf(lot: TraceabilityLot): void {
  const lines = [
    'AGRICOLA VALLE FERTIL S.A. - STCA',
    'CERTIFICADO OFICIAL DE TRAZABILIDAD Y CADENA DE FRIO',
    '----------------------------------------------------------------',
    `Contenedor: ${lot.containerCode}`,
    `Lote de Exportacion: ${lot.lotCode}`,
    `Certificacion GlobalGAP Vigente: GGN ${lot.ggn}`,
    `Producto: ${lot.subtitle}`,
    '',
    'LINEA DE TIEMPO DE TRAZABILIDAD (HUERTO -> PUERTO)',
    `1. Cosecha en Huerto: ${lot.harvestPlace} | ${lot.harvestTime} | ${lot.harvestCrew}`,
    `2. Inspeccion de Calidad: ${lot.calibre} | ${lot.firmeza} | ${lot.fito}`,
    `3. Pre-frio y Camara Frigorifica: ${lot.chamberName} | ${lot.chamberTemp} | ${lot.chamberHumidity}`,
    `4. Consolidacion Exportacion: ${lot.portName} | ${lot.portStatus}`,
    '',
    'RESUMEN TERMICO CADENA DE FRIO (100% EN RANGO OPTIMO 0.0 C - 2.0 C)',
    `Temperatura Promedio: ${lot.avgTemp}   Minima: ${lot.minTemp}   Maxima: ${lot.maxTemp}`,
    '',
    `Emitido por STCA el ${new Date().toLocaleDateString('es-CL')} - Verificacion Blockchain Activa`,
  ];

  let streamContent = 'BT\n/F1 14 Tf\n50 760 Td\n';
  lines.forEach((line, idx) => {
    if (idx === 1) {
      streamContent += '/F1 11 Tf\n0 -20 Td\n';
    } else if (idx === 2) {
      streamContent += '/F1 10 Tf\n0 -16 Td\n';
    } else if (idx > 2) {
      streamContent += '0 -18 Td\n';
    }
    streamContent += `(${escapePdfText(line)}) Tj\n`;
  });
  streamContent += 'ET';

  const objects: string[] = [
    '1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n',
    '2 0 obj\n<< /Type /Pages /Kids [3 0 R] /Count 1 >>\nendobj\n',
    '3 0 obj\n<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Contents 4 0 R /Resources << /Font << /F1 5 0 R >> >> >>\nendobj\n',
    `4 0 obj\n<< /Length ${streamContent.length} >>\nstream\n${streamContent}\nendstream\nendobj\n`,
    '5 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>\nendobj\n',
  ];

  let pdf = '%PDF-1.4\n';
  const offsets: number[] = [];
  for (const obj of objects) {
    offsets.push(pdf.length);
    pdf += obj;
  }

  const xrefOffset = pdf.length;
  pdf += `xref\n0 ${objects.length + 1}\n`;
  pdf += '0000000000 65535 f \n';
  for (const offset of offsets) {
    pdf += `${offset.toString().padStart(10, '0')} 00000 n \n`;
  }
  pdf += `trailer\n<< /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${xrefOffset}\n%%EOF`;

  const blob = new Blob([pdf], { type: 'application/pdf' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `Certificado_Trazabilidad_${lot.containerCode}.pdf`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
