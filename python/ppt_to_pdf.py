import sys
from pptx import Presentation
from reportlab.lib.pagesizes import letter
from reportlab.pdfgen import canvas

LINE_HEIGHT = 16
MARGIN = 40


def ppt_to_pdf(input_path, output_path):
    presentation = Presentation(input_path)
    c = canvas.Canvas(output_path, pagesize=letter)
    width, height = letter
    for index, slide in enumerate(presentation.slides, start=1):
        y = height - MARGIN
        c.setFont('Helvetica-Bold', 14)
        c.drawString(MARGIN, y, f'Slide {index}')
        y -= LINE_HEIGHT * 2
        c.setFont('Helvetica', 11)
        for shape in slide.shapes:
            if shape.has_text_frame:
                for paragraph in shape.text_frame.paragraphs:
                    text = paragraph.text.strip()
                    if not text:
                        continue
                    for line in split_text(text, 90):
                        if y < MARGIN + LINE_HEIGHT:
                            c.showPage()
                            y = height - MARGIN
                            c.setFont('Helvetica', 11)
                        c.drawString(MARGIN, y, line)
                        y -= LINE_HEIGHT
        c.showPage()
    c.save()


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


if __name__ == '__main__':
    input_path = sys.argv[1]
    output_path = sys.argv[2]
    ppt_to_pdf(input_path, output_path)