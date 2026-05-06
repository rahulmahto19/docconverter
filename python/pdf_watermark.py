import sys
import os
from reportlab.lib.pagesizes import letter
from reportlab.pdfgen import canvas
from reportlab.lib.utils import ImageReader
from pypdf import PdfReader, PdfWriter


def create_text_watermark(path, text):
    c = canvas.Canvas(path, pagesize=letter)
    width, height = letter
    c.saveState()
    c.translate(width / 2, height / 2)
    c.rotate(45)
    c.setFont('Helvetica-Bold', 36)
    c.setFillGray(0.5, 0.5)
    c.drawCentredString(0, 0, text)
    c.restoreState()
    c.save()


def create_image_watermark(path, image_path):
    c = canvas.Canvas(path, pagesize=letter)
    width, height = letter
    image = ImageReader(image_path)
    img_width, img_height = image.getSize()
    target_width = width * 0.6
    aspect = img_height / img_width
    target_height = target_width * aspect
    x = (width - target_width) / 2
    y = (height - target_height) / 2
    c.saveState()
    c.translate(x, y)
    c.drawImage(image_path, 0, 0, target_width, target_height, mask='auto')
    c.restoreState()
    c.save()


def apply_watermark(input_path, output_path, watermark_type, watermark_text, watermark_image_path=None):
    try:
        watermark_file = os.path.join(os.path.dirname(output_path), 'watermark_temp.pdf')
        try:
            if watermark_type == 'image' and watermark_image_path:
                create_image_watermark(watermark_file, watermark_image_path)
            else:
                create_text_watermark(watermark_file, watermark_text)

            reader = PdfReader(input_path)
            watermark_reader = PdfReader(watermark_file)
            watermark_page = watermark_reader.pages[0]
            writer = PdfWriter()

            for page in reader.pages:
                page.merge_page(watermark_page)
                writer.add_page(page)

            with open(output_path, 'wb') as f:
                writer.write(f)
        finally:
            if os.path.exists(watermark_file):
                os.remove(watermark_file)
    except Exception as e:
        print(f"Watermark failed: {str(e)}", file=sys.stderr)
        sys.exit(1)


if __name__ == '__main__':
    input_path = sys.argv[1]
    output_path = sys.argv[2]
    watermark_type = sys.argv[3]
    watermark_text = sys.argv[4] if len(sys.argv) > 4 else ''
    watermark_image_path = sys.argv[5] if len(sys.argv) > 5 else None
    apply_watermark(input_path, output_path, watermark_type, watermark_text, watermark_image_path)