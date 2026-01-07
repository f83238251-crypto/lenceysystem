import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import type { Quote, QuoteItem } from '@/firebase';
import type { ServiceOrder } from '@/firebase/serviceOrderService';

// Configuración de estilos para el PDF
const COMPANY_INFO = {
  name: 'Lencey System',
  address: 'Calle Principal 123, Ciudad, Estado CP 12345',
  phone: '+1 (555) 123-4567',
  email: 'info@lenceysystem.com',
  rfc: 'LSY123456ABC',
};

/**
 * Genera un PDF de cotización
 */
export const generateQuotePDF = (quote: Quote): void => {
  try {
    const doc = new jsPDF();
    const pageWidth = doc.internal.pageSize.getWidth();
    const pageHeight = doc.internal.pageSize.getHeight();
    let yPos = 10;

    // Encabezado con línea azul
    doc.setFillColor(0, 90, 158); // #005A9E
    doc.rect(0, 0, pageWidth, 2, 'F');

    // Logo placeholder
    doc.setFontSize(20);
    doc.setTextColor(0, 90, 158);
    doc.text('LENCEY', 15, yPos + 8);
    doc.text('SYSTEM', 15, yPos + 15);

    // Información de la empresa (derecha)
    doc.setFontSize(9);
    doc.setTextColor(127, 127, 127);
    const rightX = pageWidth - 60;
    doc.text('Datos Fiscales:', rightX, yPos + 8);
    doc.text(`RFC: ${COMPANY_INFO.rfc}`, rightX, yPos + 13);
    doc.text(`Teléfono: ${COMPANY_INFO.phone}`, rightX, yPos + 18);
    doc.text(`Email: ${COMPANY_INFO.email}`, rightX, yPos + 23);

    yPos += 35;

    // Línea divisoria
    doc.setDrawColor(229, 231, 235);
    doc.line(15, yPos - 5, pageWidth - 15, yPos - 5);

    // Título del documento
    doc.setFontSize(16);
    doc.setTextColor(0, 90, 158);
    doc.text('COTIZACIÓN', 15, yPos);

    yPos += 10;

    // Información de la cotización
    doc.setFontSize(10);
    doc.setTextColor(31, 41, 55);
    doc.text(`Folio: ${quote.id || 'N/A'}`, 15, yPos);
    const formattedDate = quote.createdAt ? new Date(quote.createdAt).toLocaleDateString('es-MX') : 'N/A';
    doc.text(`Fecha: ${formattedDate}`, 15, yPos + 6);
    doc.text(`Vigencia: 30 días`, 15, yPos + 12);

    doc.text(`Cliente: ${quote.customerName || 'N/A'}`, rightX, yPos);
    doc.text(`Estatus: ${quote.status || 'PENDIENTE'}`, rightX, yPos + 6);

    yPos += 22;

    // Tabla de ítems
    const tableData = (quote.items || []).map((item: QuoteItem) => [
      item.productName || 'Producto',
      item.quantity?.toString() || '0',
      `$${(item.unitPrice || 0).toFixed(2)}`,
      `$${(item.total || 0).toFixed(2)}`,
    ]);

    autoTable(doc, {
      startY: yPos,
      head: [['Descripción', 'Cantidad', 'Precio Unit.', 'Total']],
      body: tableData,
      headStyles: {
        fillColor: [0, 90, 158],
        textColor: [255, 255, 255],
        fontSize: 10,
        fontStyle: 'bold',
        halign: 'left',
      },
      bodyStyles: {
        textColor: [31, 41, 55],
        fontSize: 9,
        cellPadding: 3,
      },
      alternateRowStyles: {
        fillColor: [243, 244, 246],
      },
      margin: { left: 15, right: 15 },
      didDrawPage: () => {
        // No hacer nada especial
      },
    });

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const finalY = (doc as any).lastAutoTable.finalY;

    yPos = finalY + 10; // Reemplazado any con un tipo más específico

    // Subtotal, impuesto, total
    const subtotal = quote.subtotal || 0;
    const taxAmount = quote.taxAmount || 0;
    const total = quote.total || 0;

    doc.setFontSize(10);
    doc.setTextColor(31, 41, 55);

    const totalX = pageWidth - 45;
    const labelX = totalX - 40;

    doc.text('Subtotal:', labelX, yPos);
    doc.text(`$${subtotal.toFixed(2)}`, totalX, yPos, { align: 'right' });

    yPos += 6;
    doc.text(`Impuesto (${quote.taxRate || 0}%):`, labelX, yPos);
    doc.text(`$${taxAmount.toFixed(2)}`, totalX, yPos, { align: 'right' });

    yPos += 8;
    doc.setFontSize(12);
    doc.setFont('Arial', 'bold');
    doc.setTextColor(0, 90, 158);
    doc.text('TOTAL:', labelX, yPos);
    doc.text(`$${total.toFixed(2)}`, totalX, yPos, { align: 'right' });

    yPos += 15;

    // Notas
    if (quote.notes) {
      doc.setFontSize(9);
      doc.setTextColor(31, 41, 55);
      doc.setFont('Arial', 'normal');
      doc.text('Observaciones:', 15, yPos);
      yPos += 5;
      const noteLines = doc.splitTextToSize(quote.notes, pageWidth - 30);
      doc.text(noteLines, 15, yPos);
      yPos += noteLines.length * 4 + 5;
    }

    // Espacio para firma
    yPos = Math.max(yPos, pageHeight - 40);
    doc.setDrawColor(229, 231, 235);
    doc.line(15, yPos, 100, yPos);
    doc.setFontSize(8);
    doc.setTextColor(127, 127, 127);
    doc.text('Firma del Cliente', 25, yPos + 4);

    // Pie de página
    doc.setFontSize(7);
    doc.setTextColor(175, 175, 175);
    doc.text(
      `${COMPANY_INFO.address} | ${COMPANY_INFO.phone} | ${COMPANY_INFO.email}`,
      pageWidth / 2,
      pageHeight - 5,
      { align: 'center' }
    );

    // Descargar
    const fileName = `Cotizacion_${quote.id || 'SN'}_${new Date().getTime()}.pdf`;
    doc.save(fileName);
  } catch (error) {
    console.error('Error generando PDF de cotización:', error);
    throw error;
  }
};

/**
 * Genera un PDF de orden de servicio
 */
export const generateServiceOrderPDF = (order: ServiceOrder): void => {
  try {
    const doc = new jsPDF();
    const pageWidth = doc.internal.pageSize.getWidth();
    const pageHeight = doc.internal.pageSize.getHeight();
    let yPos = 10;

    // Encabezado con línea azul
    doc.setFillColor(0, 90, 158); // #005A9E
    doc.rect(0, 0, pageWidth, 2, 'F');

    // Logo placeholder
    doc.setFontSize(20);
    doc.setTextColor(0, 90, 158);
    doc.text('LENCEY', 15, yPos + 8);
    doc.text('SYSTEM', 15, yPos + 15);

    // Información de la empresa (derecha)
    doc.setFontSize(9);
    doc.setTextColor(127, 127, 127);
    const rightX = pageWidth - 60;
    doc.text('Datos Fiscales:', rightX, yPos + 8);
    doc.text(`RFC: ${COMPANY_INFO.rfc}`, rightX, yPos + 13);
    doc.text(`Teléfono: ${COMPANY_INFO.phone}`, rightX, yPos + 18);
    doc.text(`Email: ${COMPANY_INFO.email}`, rightX, yPos + 23);

    yPos += 35;

    // Línea divisoria
    doc.setDrawColor(229, 231, 235);
    doc.line(15, yPos - 5, pageWidth - 15, yPos - 5);

    // Título del documento
    doc.setFontSize(16);
    doc.setTextColor(0, 90, 158);
    doc.text('ORDEN DE SERVICIO', 15, yPos);

    yPos += 10;

    // Información de la orden
    doc.setFontSize(10);
    doc.setTextColor(31, 41, 55);
    doc.text(`ID Orden: ${order.id || 'N/A'}`, 15, yPos);
    doc.text(`Fecha: ${new Date(order.createdAt as any).toLocaleDateString('es-MX')}`, 15, yPos + 6);
    doc.text(`Programada: ${new Date(order.scheduledDate).toLocaleDateString('es-MX')}`, 15, yPos + 12);

    doc.text(`Estado: ${order.status}`, rightX, yPos);
    doc.text(`Técnico: ${order.assignedTechnician}`, rightX, yPos + 6);

    yPos += 22;

    // Información del cliente
    doc.setFont('Arial', 'bold');
    doc.setFontSize(11);
    doc.setTextColor(0, 90, 158);
    doc.text('INFORMACIÓN DEL CLIENTE', 15, yPos);

    yPos += 7;
    doc.setFont('Arial', 'normal');
    doc.setFontSize(10);
    doc.setTextColor(31, 41, 55);
    doc.text(`Cliente: ${order.customerName}`, 15, yPos);
    doc.text(`Dirección: ${order.customerAddress}`, 15, yPos + 6);

    yPos += 18;

    // Tabla de herramientas
    if (order.tools && order.tools.length > 0) {
      doc.setFont('Arial', 'bold');
      doc.setFontSize(11);
      doc.setTextColor(0, 90, 158);
      doc.text('HERRAMIENTAS ASIGNADAS', 15, yPos);

      yPos += 8;

      const toolsData = order.tools.map((tool) => [
        tool.toolName,
        tool.toolType || 'N/A',
        tool.previousStatus || 'DISPONIBLE',
      ]);

      autoTable(doc, {
        startY: yPos,
        head: [['Herramienta', 'Tipo', 'Estado']],
        body: toolsData,
        headStyles: {
          fillColor: [0, 90, 158],
          textColor: [255, 255, 255],
          fontSize: 10,
          fontStyle: 'bold',
        },
        bodyStyles: {
          textColor: [31, 41, 55],
          fontSize: 9,
          cellPadding: 3,
        },
        alternateRowStyles: {
          fillColor: [243, 244, 246],
        },
        margin: { left: 15, right: 15 },
      });

      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const finalY = (doc as any).lastAutoTable.finalY;

      yPos = finalY + 10; // Reemplazado any con un tipo más específico
    }

    // Observaciones
    if (order.notes) {
      doc.setFont('Arial', 'bold');
      doc.setFontSize(11);
      doc.setTextColor(0, 90, 158);
      doc.text('OBSERVACIONES', 15, yPos);

      yPos += 7;
      doc.setFont('Arial', 'normal');
      doc.setFontSize(9);
      doc.setTextColor(31, 41, 55);
      const noteLines = doc.splitTextToSize(order.notes, pageWidth - 30);
      doc.text(noteLines, 15, yPos);
      yPos += noteLines.length * 4 + 5;
    }

    // Espacio para firma
    yPos = Math.max(yPos, pageHeight - 40);
    doc.setDrawColor(229, 231, 235);
    doc.line(15, yPos, 100, yPos);
    doc.setFontSize(8);
    doc.setTextColor(127, 127, 127);
    doc.text('Firma del Cliente', 25, yPos + 4);

    doc.line(pageWidth - 100, yPos, pageWidth - 15, yPos);
    doc.text('Firma del Técnico', pageWidth - 95, yPos + 4);

    // Pie de página
    doc.setFontSize(7);
    doc.setTextColor(175, 175, 175);
    doc.text(
      `${COMPANY_INFO.address} | ${COMPANY_INFO.phone} | ${COMPANY_INFO.email}`,
      pageWidth / 2,
      pageHeight - 5,
      { align: 'center' }
    );

    // Descargar
    const fileName = `Orden_Servicio_${order.id || 'SN'}_${new Date().getTime()}.pdf`;
    doc.save(fileName);
  } catch (error) {
    console.error('Error generando PDF de orden de servicio:', error);
    throw error;
  }
};
