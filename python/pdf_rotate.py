import sys
from pypdf import PdfReader, PdfWriter


def rotate_pdf(input_path, output_path, degree):
    try:
        reader = PdfReader(input_path)
        writer = PdfWriter()
        degree = int(degree)

        for page in reader.pages:
            if degree == 90:
                page.rotate(90)
            elif degree == 180:
                page.rotate(180)
            elif degree == 270:
                page.rotate(270)
            else:
                raise ValueError('Unsupported rotation angle')
            writer.add_page(page)

        with open(output_path, 'wb') as f:
            writer.write(f)
    except Exception as e:
        print(f"Rotation failed: {str(e)}", file=sys.stderr)
        sys.exit(1)


if __name__ == '__main__':
    input_path = sys.argv[1]
    output_path = sys.argv[2]
    degree = sys.argv[3]
    rotate_pdf(input_path, output_path, degree)