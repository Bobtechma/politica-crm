import { createRequire } from 'module';
const require = createRequire(import.meta.url);
const ExcelJS = require('exceljs');
const PdfPrinter = require('pdfmake');

interface Column {
  header: string;
  key: string;
  width?: number;
}

export const exportService = {
  /**
   * Generates an Excel buffer from data and columns
   */
  async generateExcel(data: any[], columns: Column[], entityName: string): Promise<Buffer> {
    const workbook = new ExcelJS.Workbook();
    workbook.creator = 'CRM Político';
    workbook.created = new Date();

    const worksheet = workbook.addWorksheet(entityName);

    worksheet.columns = columns.map(col => ({
      header: col.header,
      key: col.key,
      width: col.width || 20
    }));

    // Header styling
    worksheet.getRow(1).font = { bold: true, color: { argb: 'FFFFFFFF' } };
    worksheet.getRow(1).fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF1a365d' } }; // Navy blue
    worksheet.getRow(1).alignment = { vertical: 'middle', horizontal: 'center' };

    data.forEach(item => {
      worksheet.addRow(item);
    });

    const buffer = await workbook.xlsx.writeBuffer();
    return Buffer.from(buffer);
  },

  /**
   * Generates a PDF buffer from data and columns
   */
  async generatePdf(data: any[], columns: Column[], entityTitle: string): Promise<Buffer> {
    const fonts = {
      Helvetica: {
        normal: 'Helvetica',
        bold: 'Helvetica-Bold',
        italics: 'Helvetica-Oblique',
        bolditalics: 'Helvetica-BoldOblique'
      }
    };

    const printer = new PdfPrinter(fonts);

    const body: any[][] = [];
    
    // Add header row
    body.push(
      columns.map(col => ({
        text: col.header,
        style: 'tableHeader'
      }))
    );

    // Add data rows
    data.forEach(item => {
      const row = columns.map(col => item[col.key] ? String(item[col.key]) : '-');
      body.push(row);
    });

    const docDefinition: any = {
      defaultStyle: {
        font: 'Helvetica',
        fontSize: 10
      },
      pageOrientation: 'landscape',
      pageMargins: [40, 60, 40, 40],
      header: {
        margin: [40, 20, 40, 10],
        columns: [
          {
            text: 'CRM Político - Sistema de Gestão',
            style: 'headerTitle',
            alignment: 'left'
          },
          {
            text: `Relatório: ${entityTitle}`,
            style: 'headerTitle',
            alignment: 'right'
          }
        ]
      },
      footer: function (currentPage: number, pageCount: number) {
        return {
          margin: [40, 10, 40, 0],
          columns: [
            { text: `Gerado em: ${new Date().toLocaleString('pt-BR')}`, fontSize: 8, alignment: 'left', color: '#666666' },
            { text: `Página ${currentPage} de ${pageCount}`, fontSize: 8, alignment: 'right', color: '#666666' }
          ]
        };
      },
      content: [
        {
          text: `Relatório Consolidado - ${entityTitle}`,
          style: 'pageTitle'
        },
        {
          style: 'tableExample',
          table: {
            headerRows: 1,
            widths: columns.map(c => c.width ? c.width : '*'),
            body: body
          },
          layout: 'lightHorizontalLines'
        }
      ],
      styles: {
        tableHeader: {
          bold: true,
          fontSize: 11,
          color: 'white',
          fillColor: '#1a365d',
          alignment: 'center'
        },
        headerTitle: {
          fontSize: 12,
          bold: true,
          color: '#1a365d'
        },
        pageTitle: {
          fontSize: 16,
          bold: true,
          margin: [0, 0, 0, 20],
          color: '#1a365d'
        },
        tableExample: {
          margin: [0, 5, 0, 15]
        }
      }
    };

    return new Promise((resolve, reject) => {
      try {
        const pdfDoc = printer.createPdfKitDocument(docDefinition);
        const chunks: Buffer[] = [];
        pdfDoc.on('data', (chunk: Buffer) => chunks.push(chunk));
        pdfDoc.on('end', () => resolve(Buffer.concat(chunks)));
        pdfDoc.end();
      } catch (error) {
        reject(error);
      }
    });
  }
};
