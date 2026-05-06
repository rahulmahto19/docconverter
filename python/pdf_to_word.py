import sys
from pdf2docx import Converter


def pdf_to_word(input_path, output_path):
    cv = Converter(input_path)
    cv.convert(output_path, start=0, end=None)
    cv.close()


if __name__ == '__main__':
    input_path = sys.argv[1]
    output_path = sys.argv[2]
    pdf_to_word(input_path, output_path)