import sys
from openpyxl import load_workbook
from reportlab.lib.pagesizes import letter
from reportlab.pdfgen import canvas

LINE_HEIGHT = 14
MARGIN = 40


def excel_to_pdf(input_path, output_path):
    workbook = load_workbook(input_path, data_only=True)
    c = canvas.Canvas(output_path, pagesize=letter)
    width, height = letter
    c.setFont('Helvetica', 10)
    for sheet in workbook.worksheets:
        y = height - MARGIN
        c.setFont('Helvetica-Bold', 12)
        c.drawString(MARGIN, y, f'Sheet: {sheet.title}')
        y -= LINE_HEIGHT * 2
        c.setFont('Helvetica', 10)
        for row in sheet.iter_rows(values_only=True):
            if y < MARGIN + LINE_HEIGHT:
                c.showPage()
                y = height - MARGIN
                c.setFont('Helvetica', 10)
            row_text = ' | '.join('' if cell is None else str(cell) for cell in row)
            c.drawString(MARGIN, y, row_text[:90])
            y -= LINE_HEIGHT
        c.showPage()
    c.save()


if __name__ == '__main__':
    input_path = sys.argv[1]
    output_path = sys.argv[2]
    excel_to_pdf(input_path, output_path)