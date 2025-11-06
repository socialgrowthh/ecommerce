// ============================================
// Script de exportación a PDF con PDFKit
// ============================================

const PDFDocument = require('pdfkit');
const fs = require('fs');
const path = require('path');

console.log('🚀 Iniciando generación de PDF...');

// Cargar datos
const dataPath = path.join(__dirname, '../src/data.json');
const data = JSON.parse(fs.readFileSync(dataPath, 'utf8'));

// Crear carpeta dist si no existe
const distDir = path.join(__dirname, '../dist');
if (!fs.existsSync(distDir)) {
  fs.mkdirSync(distDir, { recursive: true });
}

// Nombre del archivo PDF
const pdfPath = path.join(distDir, `AE2_BusinessCanvas_Rawside_${data.meta.grupo}.pdf`);

// Crear documento PDF
const doc = new PDFDocument({
  size: 'A4',
  margins: {
    top: 50,
    bottom: 50,
    left: 50,
    right: 50
  }
});

// Stream del archivo
doc.pipe(fs.createWriteStream(pdfPath));

// Colores
const colors = {
  bg: '#0D0D0D',
  text: '#FFFFFF',
  accent: '#A6FF00',
  gray1: '#1A1A1A',
  gray2: '#2A2A2A',
  gray3: '#3A3A3A'
};

// Funciones auxiliares
function addSection(title, number) {
  doc.fillColor(colors.accent)
     .fontSize(12)
     .text(`${number}`, { continued: false });
  doc.moveDown(0.3);
  doc.fillColor(colors.text)
     .fontSize(20)
     .font('Helvetica-Bold')
     .text(title.toUpperCase());
  doc.moveDown(1);
}

function addParagraph(text) {
  doc.fillColor('#E0E0E0')
     .fontSize(10)
     .font('Helvetica')
     .text(text, { align: 'justify' });
  doc.moveDown(1);
}

function addBulletList(items) {
  items.forEach(item => {
    doc.fillColor(colors.accent)
       .fontSize(10)
       .text('▸ ', { continued: true })
       .fillColor('#CCCCCC')
       .font('Helvetica')
       .text(item);
    doc.moveDown(0.5);
  });
}

function addCanvasBlock(title, items) {
  doc.fontSize(11)
     .fillColor(colors.accent)
     .font('Helvetica-Bold')
     .text(title.toUpperCase());
  doc.moveDown(0.5);
  addBulletList(items);
  doc.moveDown(0.5);
}

// ================== PORTADA ==================
doc.fillColor(colors.text)
   .fontSize(24)
   .font('Helvetica-Bold')
   .text('PLAN DE NEGOCIO', { align: 'center' });
doc.moveDown(0.5);

doc.fontSize(48)
   .fillColor(colors.accent)
   .text('RAWSIDE', { align: 'center' });
doc.moveDown(3);

doc.fontSize(12)
   .fillColor(colors.text)
   .font('Helvetica')
   .text(`Módulo: ${data.meta.modulo}`, { align: 'center' });
doc.text(data.meta.curso, { align: 'center' });
doc.text(`Grupo: ${data.meta.grupo}`, { align: 'center' });
doc.moveDown(1);

data.meta.integrantes.forEach(nombre => {
  doc.text(nombre, { align: 'center' });
});
doc.moveDown(1);
doc.text(`Fecha de entrega: ${data.meta.fecha}`, { align: 'center' });

// ================== INTRODUCCIÓN ==================
doc.addPage();
addSection(data.introduccion.titulo, '01');
addParagraph(data.introduccion.contenido);

// ================== BUSINESS MODEL CANVAS ==================
doc.addPage();
addSection('Business Model Canvas', '02');

// Los 9 bloques
const canvasBlocks = [
  { title: 'Propuesta de Valor', data: data.canvas.propuestaValor },
  { title: 'Segmentos de Clientes', data: data.canvas.segmentosClientes },
  { title: 'Canales', data: data.canvas.canales },
  { title: 'Relaciones con Clientes', data: data.canvas.relacionesClientes },
  { title: 'Fuentes de Ingresos', data: data.canvas.fuentesIngresos },
  { title: 'Recursos Clave', data: data.canvas.recursosClave },
  { title: 'Actividades Clave', data: data.canvas.actividadesClave },
  { title: 'Socios Clave', data: data.canvas.sociosClave },
  { title: 'Estructura de Costes', data: data.canvas.estructuraCostes }
];

canvasBlocks.forEach((block, index) => {
  // Control de páginas para evitar cortes
  if (doc.y > 650) {
    doc.addPage();
  }
  addCanvasBlock(block.title, block.data.items);
});

// ================== BENCHMARKING ==================
doc.addPage();
addSection(data.benchmarking.titulo, '03');
addParagraph(data.benchmarking.intro);

// Tabla de competidores
doc.fontSize(12)
   .fillColor(colors.accent)
   .font('Helvetica-Bold')
   .text('COMPARATIVA DE COMPETIDORES');
doc.moveDown(0.5);

data.benchmarking.competidores.forEach(comp => {
  if (doc.y > 650) {
    doc.addPage();
  }

  doc.fontSize(10)
     .fillColor(colors.text)
     .font('Helvetica-Bold')
     .text(`${comp.marca}`, { underline: true });
  doc.moveDown(0.3);

  doc.fontSize(9)
     .fillColor('#CCCCCC')
     .font('Helvetica');

  doc.text(`Propuesta: ${comp.propuesta}`);
  doc.text(`Precio: ${comp.precio}`);
  doc.text(`Estrategia: ${comp.estrategia}`);
  doc.text(`UX/Checkout: ${comp.ux}`);
  doc.text(`Devoluciones: ${comp.devoluciones}`);
  doc.text(`Envío: ${comp.envio}`);
  doc.text(`Comunidad: ${comp.comunidad}`);
  doc.moveDown(1);
});

// Matriz
doc.addPage();
doc.fontSize(12)
   .fillColor(colors.accent)
   .font('Helvetica-Bold')
   .text(data.benchmarking.matriz.titulo.toUpperCase());
doc.moveDown(1);

// Descripción de la matriz
doc.fontSize(9)
   .fillColor('#CCCCCC')
   .font('Helvetica')
   .text(`Eje X: ${data.benchmarking.matriz.ejeX} (${data.benchmarking.matriz.descripcionX})`);
doc.text(`Eje Y: ${data.benchmarking.matriz.ejeY} (${data.benchmarking.matriz.descripcionY})`);
doc.moveDown(1);

// Posiciones de las marcas en la matriz
doc.fontSize(10)
   .fillColor(colors.text)
   .font('Helvetica-Bold')
   .text('Posiciones:');
doc.moveDown(0.5);

data.benchmarking.matriz.posiciones.forEach(pos => {
  doc.fontSize(9)
     .fillColor('#CCCCCC')
     .font('Helvetica')
     .text(`▸ ${pos.marca}: Diferenciación=${pos.x}/100, Precio medio=${pos.y}€`);
});
doc.moveDown(1);

// Insights
doc.fontSize(9)
   .fillColor('#E0E0E0')
   .font('Helvetica-Oblique')
   .text(data.benchmarking.matriz.insights, { align: 'justify' });
doc.moveDown(2);

// Conclusión
doc.fontSize(12)
   .fillColor(colors.accent)
   .font('Helvetica-Bold')
   .text(data.benchmarking.conclusion.titulo.toUpperCase());
doc.moveDown(0.5);

doc.fontSize(10)
   .fillColor('#E0E0E0')
   .font('Helvetica')
   .text(data.benchmarking.conclusion.contenido, { align: 'justify' });

// Finalizar documento
doc.end();

doc.on('finish', () => {
  console.log(`✅ PDF generado exitosamente: ${pdfPath}`);
  console.log(`📦 Tamaño del archivo: ${(fs.statSync(pdfPath).size / 1024).toFixed(2)} KB`);
});

doc.on('error', (err) => {
  console.error('❌ Error generando PDF:', err);
  process.exit(1);
});
