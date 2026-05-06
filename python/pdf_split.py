import sys
import os
import zipfile
from pypdf import PdfReader, PdfWriter


def split_pdf(input_path, output_zip):
    try:
        reader = PdfReader(input_path)
        folder = os.path.dirname(output_zip)
        temp_files = []

        for idx, page in enumerate(reader.pages, start=1):
            page_writer = PdfWriter()
            page_writer.add_page(page)
            temp_path = os.path.join(folder, f'page_{idx}.pdf')
            with open(temp_path, 'wb') as f:
                page_writer.write(f)
            temp_files.append(temp_path)

        with zipfile.ZipFile(output_zip, 'w', zipfile.ZIP_DEFLATED) as zipf:
            for temp_file in temp_files:
                zipf.write(temp_file, arcname=os.path.basename(temp_file))

        for temp_file in temp_files:
            os.remove(temp_file)
    except Exception as e:
        print(f"Split failed: {str(e)}", file=sys.stderr)
        sys.exit(1)


if __name__ == '__main__':
    input_path = sys.argv[1]
    output_zip = sys.argv[2]
    split_pdf(input_path, output_zip)