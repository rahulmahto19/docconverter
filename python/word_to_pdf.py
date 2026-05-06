import sys
from docx import Document
from reportlab.lib.pagesizes import letter
from reportlab.pdfgen import canvas

LINE_HEIGHT = 14
MARGIN = 40
MAX_WIDTH = 520


def split_text(text, max_chars=90):
    words = text.split(' ')
    lines = []
    current = ''
    for word in words:
        if len(current) + len(word) + 1 > max_chars:
            lines.append(current.strip())
            current = word + ' '
        else:
            current += word + ' '
    if current:
        lines.append(current.strip())
    return lines


def word_to_pdf(input_path, output_path):
    document = Document(input_path)
    pdf = canvas.Canvas(output_path, pagesize=letter)
    width, height = letter
    y = height - MARGIN
    pdf.setFont('Helvetica', 11)

    for para in document.paragraphs:
        if para.text.strip() == '':
            y -= LINE_HEIGHT
        else:
            for line in split_text(para.text, max_chars=95):
                if y < MARGIN + LINE_HEIGHT:
                    pdf.showPage()
                    y = height - MARGIN
                    pdf.setFont('Helvetica', 11)
                pdf.drawString(MARGIN, y, line)
                y -= LINE_HEIGHT
        if y < MARGIN + LINE_HEIGHT:
            pdf.showPage()
            y = height - MARGIN
            pdf.setFont('Helvetica', 11)

    pdf.save()


if __name__ == '__main__':
    input_path = sys.argv[1]
    output_path = sys.argv[2]
    word_to_pdf(input_path, output_path)