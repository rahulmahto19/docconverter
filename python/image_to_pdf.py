import sys
from PIL import Image
from reportlab.lib.pagesizes import letter
from reportlab.pdfgen import canvas


def image_to_pdf(input_path, output_path):
    img = Image.open(input_path)
    width, height = letter
    c = canvas.Canvas(output_path, pagesize=letter)
    img_width, img_height = img.size
    ratio = min(width / img_width, height / img_height)
    new_width = img_width * ratio
    new_height = img_height * ratio
    x = (width - new_width) / 2
    y = (height - new_height) / 2
    c.drawImage(input_path, x, y, new_width, new_height)
    c.save()


if __name__ == '__main__':
    input_path = sys.argv[1]
    output_path = sys.argv[2]
    image_to_pdf(input_path, output_path)