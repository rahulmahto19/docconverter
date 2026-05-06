import sys
from pypdf import PdfReader, PdfWriter

def merge_pdfs(input_paths, output_path):
    try:
        writer = PdfWriter()
        for pdf_path in input_paths:
            reader = PdfReader(pdf_path)
            for page in reader.pages:
                writer.add_page(page)
        with open(output_path, 'wb') as f:
            writer.write(f)
    except Exception as e:
        print(f"Merge failed: {str(e)}", file=sys.stderr)
        sys.exit(1)


if __name__ == '__main__':
    output_path = sys.argv[-1]
    input_paths = sys.argv[1:-1]
    merge_pdfs(input_paths, output_path)