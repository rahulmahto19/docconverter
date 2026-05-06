import sys
import pikepdf


def compress_pdf(input_path, output_path):
    try:
        with pikepdf.open(input_path) as pdf:
            # Save with compression enabled
            pdf.save(output_path, compress_streams=True)
    except Exception as e:
        print(f"Compression failed: {str(e)}", file=sys.stderr)
        sys.exit(1)


if __name__ == '__main__':
    input_path = sys.argv[1]
    output_path = sys.argv[2]
    compress_pdf(input_path, output_path)