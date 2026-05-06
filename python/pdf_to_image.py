import os
import sys
import zipfile
import fitz  # PyMuPDF


def pdf_to_image(input_path, output_path):
    try:
        doc = fitz.open(input_path)
        if doc.page_count == 0:
            raise ValueError('No pages found in PDF')

        temp_dir = os.path.join(os.path.dirname(output_path), f'temp_images_{int(os.path.getmtime(input_path))}_{os.getpid()}')
        os.makedirs(temp_dir, exist_ok=True)
        image_paths = []

        try:
            for page_num in range(doc.page_count):
                page = doc.load_page(page_num)
                pix = page.get_pixmap(dpi=200)
                page_path = os.path.join(temp_dir, f'page_{page_num + 1}.png')
                pix.save(page_path)
                image_paths.append(page_path)

            with zipfile.ZipFile(output_path, 'w', zipfile.ZIP_DEFLATED) as zipf:
                for image_path in image_paths:
                    zipf.write(image_path, arcname=os.path.basename(image_path))
        finally:
            for image_path in image_paths:
                try:
                    os.remove(image_path)
                except OSError:
                    pass
            try:
                os.rmdir(temp_dir)
            except OSError:
                pass
    except Exception as e:
        print(f"PDF to image conversion failed: {str(e)}", file=sys.stderr)
        sys.exit(1)


if __name__ == '__main__':
    input_path = sys.argv[1]
    output_path = sys.argv[2]
    pdf_to_image(input_path, output_path)