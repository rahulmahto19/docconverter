import sys
from pypdf import PdfReader, PdfWriter


def parse_pages(pages_string):
    pages = set()
    for part in pages_string.split(','):
        part = part.strip()
        if not part:
            continue
        if '-' in part:
            start, end = part.split('-', 1)
            pages.update(range(int(start) - 1, int(end)))
        else:
            pages.add(int(part) - 1)
    return pages


def remove_pages(input_path, output_path, pages_string):
    try:
        remove_set = parse_pages(pages_string)
        reader = PdfReader(input_path)
        writer = PdfWriter()

        for idx, page in enumerate(reader.pages):
            if idx in remove_set:
                continue
            writer.add_page(page)

        with open(output_path, 'wb') as f:
            writer.write(f)
    except Exception as e:
        print(f"Remove pages failed: {str(e)}", file=sys.stderr)
        sys.exit(1)


if __name__ == '__main__':
    input_path = sys.argv[1]
    output_path = sys.argv[2]
    pages_string = sys.argv[3] if len(sys.argv) > 3 else ''
    remove_pages(input_path, output_path, pages_string)