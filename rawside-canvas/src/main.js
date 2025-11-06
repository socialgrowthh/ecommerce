// ============================================
// RAWSIDE Business Canvas – Main Script
// ============================================

// Cargar datos desde data.json
fetch('data.json')
  .then(response => response.json())
  .then(data => {
    // Portada
    document.getElementById('meta-modulo').textContent = `Módulo: ${data.meta.modulo}`;
    document.getElementById('meta-curso').textContent = data.meta.curso;
    document.getElementById('meta-grupo').textContent = `Grupo: ${data.meta.grupo}`;
    document.getElementById('meta-fecha').textContent = `Fecha de entrega: ${data.meta.fecha}`;

    const integrantesHTML = data.meta.integrantes.map(nombre => `<p>${nombre}</p>`).join('');
    document.getElementById('meta-integrantes').innerHTML = integrantesHTML;

    // Introducción
    document.getElementById('intro-titulo').textContent = data.introduccion.titulo;
    document.getElementById('intro-contenido').textContent = data.introduccion.contenido;

    // Business Model Canvas
    const canvasMapping = {
      'block-propuesta': 'propuestaValor',
      'block-segmentos': 'segmentosClientes',
      'block-canales': 'canales',
      'block-relaciones': 'relacionesClientes',
      'block-ingresos': 'fuentesIngresos',
      'block-recursos': 'recursosClave',
      'block-actividades': 'actividadesClave',
      'block-socios': 'sociosClave',
      'block-costes': 'estructuraCostes'
    };

    Object.keys(canvasMapping).forEach(blockId => {
      const blockData = data.canvas[canvasMapping[blockId]];
      const blockElement = document.getElementById(blockId);
      const list = blockElement.querySelector('.block-list');

      blockData.items.forEach(item => {
        const li = document.createElement('li');
        li.textContent = item;
        list.appendChild(li);
      });
    });

    // Benchmarking
    document.getElementById('bench-titulo').textContent = data.benchmarking.titulo;
    document.getElementById('bench-intro').textContent = data.benchmarking.intro;

    // Tabla de competidores
    const tbody = document.getElementById('bench-tbody');
    data.benchmarking.competidores.forEach(comp => {
      const tr = document.createElement('tr');
      tr.innerHTML = `
        <td><strong>${comp.marca}</strong></td>
        <td>${comp.propuesta}</td>
        <td>${comp.precio}</td>
        <td>${comp.estrategia}</td>
        <td>${comp.ux}</td>
        <td>${comp.devoluciones}</td>
        <td>${comp.envio}</td>
        <td>${comp.comunidad}</td>
      `;
      tbody.appendChild(tr);
    });

    // Matriz comparativa
    document.getElementById('matriz-titulo').textContent = data.benchmarking.matriz.titulo;
    document.getElementById('matriz-insights').textContent = data.benchmarking.matriz.insights;
    drawMatriz(data.benchmarking.matriz);

    // Conclusión
    document.getElementById('conclusion-titulo').textContent = data.benchmarking.conclusion.titulo;
    document.getElementById('conclusion-contenido').textContent = data.benchmarking.conclusion.contenido;
  })
  .catch(error => console.error('Error cargando datos:', error));

// Función para dibujar la matriz comparativa
function drawMatriz(matrizData) {
  const canvas = document.getElementById('matriz-canvas');
  const ctx = canvas.getContext('2d');
  const width = canvas.width;
  const height = canvas.height;
  const padding = 80;
  const plotWidth = width - padding * 2;
  const plotHeight = height - padding * 2;

  // Fondo
  ctx.fillStyle = '#1A1A1A';
  ctx.fillRect(0, 0, width, height);

  // Ejes
  ctx.strokeStyle = '#3A3A3A';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(padding, padding);
  ctx.lineTo(padding, height - padding);
  ctx.lineTo(width - padding, height - padding);
  ctx.stroke();

  // Etiquetas de ejes
  ctx.fillStyle = '#FFFFFF';
  ctx.font = 'bold 12px Arial';
  ctx.textAlign = 'center';

  // Eje X
  ctx.fillText(matrizData.ejeX, width / 2, height - 20);
  ctx.font = '10px Arial';
  ctx.fillStyle = '#AAAAAA';
  ctx.fillText(matrizData.descripcionX, width / 2, height - 5);

  // Eje Y
  ctx.save();
  ctx.translate(20, height / 2);
  ctx.rotate(-Math.PI / 2);
  ctx.font = 'bold 12px Arial';
  ctx.fillStyle = '#FFFFFF';
  ctx.fillText(matrizData.ejeY, 0, 0);
  ctx.font = '10px Arial';
  ctx.fillStyle = '#AAAAAA';
  ctx.fillText(matrizData.descripcionY, 0, 15);
  ctx.restore();

  // Líneas de cuadrícula
  ctx.strokeStyle = '#2A2A2A';
  ctx.lineWidth = 1;
  ctx.setLineDash([5, 5]);

  for (let i = 1; i <= 4; i++) {
    // Horizontales
    const y = padding + (plotHeight / 4) * i;
    ctx.beginPath();
    ctx.moveTo(padding, y);
    ctx.lineTo(width - padding, y);
    ctx.stroke();

    // Verticales
    const x = padding + (plotWidth / 4) * i;
    ctx.beginPath();
    ctx.moveTo(x, padding);
    ctx.lineTo(x, height - padding);
    ctx.stroke();
  }

  ctx.setLineDash([]);

  // Dibujar puntos de las marcas
  matrizData.posiciones.forEach(pos => {
    const x = padding + (pos.x / 100) * plotWidth;
    const y = height - padding - (pos.y / 100) * plotHeight;

    // Punto
    ctx.fillStyle = pos.color;
    ctx.beginPath();
    ctx.arc(x, y, 8, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = '#FFFFFF';
    ctx.lineWidth = 2;
    ctx.stroke();

    // Etiqueta
    ctx.fillStyle = '#FFFFFF';
    ctx.font = 'bold 11px Arial';
    ctx.textAlign = 'left';
    ctx.fillText(pos.marca, x + 12, y + 4);
  });

  // Leyenda
  const legendX = width - padding - 150;
  const legendY = padding + 20;

  ctx.fillStyle = '#2A2A2A';
  ctx.fillRect(legendX - 10, legendY - 15, 160, matrizData.posiciones.length * 25 + 20);

  ctx.font = 'bold 10px Arial';
  ctx.fillStyle = '#A6FF00';
  ctx.textAlign = 'left';
  ctx.fillText('LEYENDA', legendX, legendY);

  matrizData.posiciones.forEach((pos, index) => {
    const y = legendY + 20 + index * 25;

    ctx.fillStyle = pos.color;
    ctx.beginPath();
    ctx.arc(legendX + 5, y, 5, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#FFFFFF';
    ctx.font = '10px Arial';
    ctx.fillText(pos.marca, legendX + 15, y + 4);
  });
}
