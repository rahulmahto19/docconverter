import React, { useState } from 'react';
import UploadBox from './components/UploadBox';
import ToolCards from './components/ToolCards';
import FilePreview from './components/FilePreview';
import ProgressBar from './components/ProgressBar';

const toolConfig = {
  'word-to-pdf': { label: 'Word to PDF', accept: ['.docx'], multiple: false, endpoint: '/convert/word-to-pdf', downloadName: 'converted.pdf' },
  'pdf-to-word': { label: 'PDF to Word', accept: ['.pdf'], multiple: false, endpoint: '/convert/pdf-to-word', downloadName: 'converted.docx' },
  'image-to-pdf': { label: 'Image to PDF', accept: ['.jpg', '.jpeg', '.png'], multiple: false, endpoint: '/convert/image-to-pdf', downloadName: 'converted.pdf' },
  'pdf-to-image': { label: 'PDF to Image', accept: ['.pdf'], multiple: false, endpoint: '/convert/pdf-to-image', downloadName: 'converted_images.zip' },
  'excel-to-pdf': { label: 'Excel to PDF', accept: ['.xlsx'], multiple: false, endpoint: '/convert/excel-to-pdf', downloadName: 'converted.pdf' },
  'ppt-to-pdf': { label: 'PowerPoint to PDF', accept: ['.pptx'], multiple: false, endpoint: '/convert/ppt-to-pdf', downloadName: 'converted.pdf' },
  'pdf-merge': { label: 'Merge PDFs', accept: ['.pdf'], multiple: true, endpoint: '/pdf/merge', downloadName: 'merged.pdf' },
  'pdf-split': { label: 'Split PDF', accept: ['.pdf'], multiple: false, endpoint: '/pdf/split', downloadName: 'split_pages.zip' },
  'pdf-compress': { label: 'Compress PDF', accept: ['.pdf'], multiple: false, endpoint: '/pdf/compress', downloadName: 'compressed.pdf' },
  'pdf-rotate': { label: 'Rotate PDF', accept: ['.pdf'], multiple: false, endpoint: '/pdf/rotate', downloadName: 'rotated.pdf' },
  'pdf-watermark': { label: 'Add Watermark', accept: ['.pdf'], multiple: false, endpoint: '/pdf/watermark', downloadName: 'watermarked.pdf' },
  'pdf-remove-pages': { label: 'Remove Pages', accept: ['.pdf'], multiple: false, endpoint: '/pdf/remove-pages', downloadName: 'removed_pages.pdf' }
};

const maxFileSize = 100 * 1024 * 1024;

function App() {
  const [selectedFiles, setSelectedFiles] = useState([]);
  const [conversionType, setConversionType] = useState('');
  const [isConverting, setIsConverting] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [rotateDegree, setRotateDegree] = useState('90');
  const [splitPages, setSplitPages] = useState('');
  const [removePages, setRemovePages] = useState('');
  const [watermarkType, setWatermarkType] = useState('text');
  const [watermarkText, setWatermarkText] = useState('');
  const [watermarkImage, setWatermarkImage] = useState(null);

  const currentConfig = toolConfig[conversionType] || null;

  const formatExtensions = (extensions) => extensions.join(', ');

  const validateFiles = (files, tool) => {
    const config = toolConfig[tool];
    if (!config) return { valid: false, message: 'Please select a valid tool first' };

    if (!config.multiple && files.length > 1) {
      return { valid: false, message: 'Only one file allowed for this operation' };
    }

    const invalid = files.find((file) => {
      const ext = `.${file.name.split('.').pop().toLowerCase()}`;
      return !config.accept.includes(ext);
    });

    if (invalid) {
      return { valid: false, message: `Only ${formatExtensions(config.accept)} files are allowed` };
    }

    const tooLarge = files.find((file) => file.size > maxFileSize);
    if (tooLarge) {
      return { valid: false, message: `${tooLarge.name} is too large. Max size is 100MB.` };
    }

    return { valid: true, message: '' };
  };

  const handleFileSelect = (files) => {
    setError('');
    setSuccess('');
    const selected = Array.from(files);

    if (!conversionType) {
      setSelectedFiles(selected);
      return;
    }

    const validation = validateFiles(selected, conversionType);
    if (!validation.valid) {
      setError(validation.message);
      return;
    }

    setSelectedFiles(selected);
  };

  const handleRemoveFile = (index) => {
    setSelectedFiles((current) => current.filter((_, i) => i !== index));
  };

  const handleToolSelect = (type) => {
    setConversionType(type);
    setError('');
    setSuccess('');
    setRotateDegree('90');
    setSplitPages('');
    setRemovePages('');
    setWatermarkText('');
    setWatermarkImage(null);

    if (selectedFiles.length > 0) {
      const validation = validateFiles(selectedFiles, type);
      if (!validation.valid) {
        setError(validation.message);
      }
    }
  };

  const validateBeforeSubmit = () => {
    if (!conversionType) {
      setError('Please select a conversion tool first');
      return false;
    }
    if (selectedFiles.length === 0) {
      setError('Please upload at least one file');
      return false;
    }
    const validation = validateFiles(selectedFiles, conversionType);
    if (!validation.valid) {
      setError(validation.message);
      return false;
    }
    if (conversionType === 'pdf-watermark' && watermarkType === 'image' && !watermarkImage) {
      setError('Please upload a watermark image');
      return false;
    }
    if (conversionType === 'pdf-remove-pages' && !removePages.trim()) {
      setError('Please specify pages to remove');
      return false;
    }
    return true;
  };

  const getApiEndpoint = () => {
    if (!currentConfig) return '';
    return `http://localhost:5000${currentConfig.endpoint}`;
  };

  const getAcceptString = () => {
    if (!currentConfig) {
      return '.docx,.pdf,.jpg,.jpeg,.png,.xlsx,.pptx';
    }
    return currentConfig.accept.join(',');
  };

  const getDownloadFilename = () => {
    return currentConfig ? currentConfig.downloadName : 'converted_file';
  };

  const handleConvert = async () => {
    setError('');
    setSuccess('');

    if (!validateBeforeSubmit()) {
      return;
    }

    setIsConverting(true);
    const formData = new FormData();

    if (conversionType === 'pdf-merge') {
      selectedFiles.forEach((file) => formData.append('files', file));
    } else {
      formData.append('file', selectedFiles[0]);
    }

    if (conversionType === 'pdf-rotate') {
      formData.append('degree', rotateDegree);
    }
    if (conversionType === 'pdf-split') {
      formData.append('pages', splitPages);
    }
    if (conversionType === 'pdf-remove-pages') {
      formData.append('pages', removePages);
    }
    if (conversionType === 'pdf-watermark') {
      formData.append('watermarkType', watermarkType);
      if (watermarkType === 'text') {
        formData.append('watermarkText', watermarkText);
      } else {
        formData.append('watermark', watermarkImage);
      }
    }

    try {
      const response = await fetch(getApiEndpoint(), {
        method: 'POST',
        body: formData
      });

      if (!response.ok) {
        if (response.status === 404) {
          setError('Feature not implemented yet');
          return;
        }
        const body = await response.json().catch(() => null);
        setError(body?.error || 'Conversion failed');
        return;
      }

      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = getDownloadFilename();
      document.body.appendChild(a);
      a.click();
      a.remove();
      window.URL.revokeObjectURL(url);

      setSuccess('File converted successfully ✅');
    } catch (err) {
      console.error(err);
      setError('Conversion failed');
    } finally {
      setIsConverting(false);
    }
  };

  const renderToolOptions = () => {
    if (conversionType === 'pdf-rotate') {
      return (
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-3">Rotation Angle</label>
          <select
            value={rotateDegree}
            onChange={(e) => setRotateDegree(e.target.value)}
            className="w-full border border-gray-300 rounded-lg px-4 py-3 focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200"
          >
            <option value="90">90° Clockwise</option>
            <option value="180">180° (Upside Down)</option>
            <option value="270">270° Counter-clockwise</option>
          </select>
        </div>
      );
    }

    if (conversionType === 'pdf-split') {
      return (
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-3">Page Range (Optional)</label>
          <input
            value={splitPages}
            onChange={(e) => setSplitPages(e.target.value)}
            placeholder="e.g. 1-2,4 or leave blank for all pages"
            className="w-full border border-gray-300 rounded-lg px-4 py-3 focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200"
          />
          <p className="text-xs text-gray-500 mt-2">
            Leave blank to split every page into a separate file, or specify ranges like "1-3,5"
          </p>
        </div>
      );
    }

    if (conversionType === 'pdf-remove-pages') {
      return (
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-3">Pages to Remove</label>
          <input
            value={removePages}
            onChange={(e) => setRemovePages(e.target.value)}
            placeholder="e.g. 2,4-5,8"
            className="w-full border border-gray-300 rounded-lg px-4 py-3 focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200"
          />
          <p className="text-xs text-gray-500 mt-2">
            Specify page numbers or ranges separated by commas (e.g., "2,4-6")
          </p>
        </div>
      );
    }

    if (conversionType === 'pdf-watermark') {
      return (
        <div className="space-y-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-4">Watermark Type</label>
            <div className="flex gap-6">
              <label className="flex items-center cursor-pointer">
                <input
                  type="radio"
                  name="watermarkType"
                  value="text"
                  checked={watermarkType === 'text'}
                  onChange={() => setWatermarkType('text')}
                  className="mr-3 text-blue-600 focus:ring-blue-500"
                />
                <span className="text-gray-700">Text Watermark</span>
              </label>
              <label className="flex items-center cursor-pointer">
                <input
                  type="radio"
                  name="watermarkType"
                  value="image"
                  checked={watermarkType === 'image'}
                  onChange={() => setWatermarkType('image')}
                  className="mr-3 text-blue-600 focus:ring-blue-500"
                />
                <span className="text-gray-700">Image Watermark</span>
              </label>
            </div>
          </div>
          {watermarkType === 'text' ? (
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-3">Watermark Text</label>
              <input
                value={watermarkText}
                onChange={(e) => setWatermarkText(e.target.value)}
                placeholder="Enter your watermark text"
                className="w-full border border-gray-300 rounded-lg px-4 py-3 focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200"
              />
            </div>
          ) : (
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-3">Watermark Image</label>
              <input
                type="file"
                accept=".jpg,.jpeg,.png"
                onChange={(e) => setWatermarkImage(e.target.files[0] || null)}
                className="w-full border border-gray-300 rounded-lg px-4 py-3 focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200 file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-sm file:font-medium file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100"
              />
              {watermarkImage && (
                <p className="text-sm text-green-600 mt-2 flex items-center">
                  <span className="mr-2">✅</span>
                  Selected: {watermarkImage.name}
                </p>
              )}
            </div>
          )}
        </div>
      );
    }

    return null;
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-indigo-50 py-8">
      <div className="container mx-auto px-4 max-w-7xl">
        <div className="text-center mb-12">
          <h1 className="text-5xl font-bold bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent mb-4">
            DocConverter
          </h1>
          <p className="text-lg text-gray-600 max-w-2xl mx-auto">
            Professional document conversion tools. Convert, merge, split, and optimize your files with ease.
          </p>
        </div>

        {error && (
          <div className="bg-red-50 border-l-4 border-red-500 text-red-700 px-6 py-4 rounded-lg mb-6 shadow-sm animate-fade-in">
            <div className="flex items-center">
              <span className="text-red-500 mr-3">⚠️</span>
              {error}
            </div>
          </div>
        )}

        {success && (
          <div className="bg-green-50 border-l-4 border-green-500 text-green-700 px-6 py-4 rounded-lg mb-6 shadow-sm animate-fade-in">
            <div className="flex items-center">
              <span className="text-green-500 mr-3">✅</span>
              {success}
            </div>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
          <div className="space-y-6">
            <div className="bg-white rounded-xl shadow-lg p-6">
              <h2 className="text-xl font-semibold text-gray-800 mb-4">Upload Files</h2>
              <UploadBox onFileSelect={handleFileSelect} accept={getAcceptString()} />
            </div>
            {selectedFiles.length > 0 && (
              <div className="bg-white rounded-xl shadow-lg p-6 animate-slide-up">
                <FilePreview files={selectedFiles} onRemoveFile={handleRemoveFile} />
              </div>
            )}
          </div>

          <div className="space-y-6">
            <div className="bg-white rounded-xl shadow-lg p-6">
              <h2 className="text-xl font-semibold text-gray-800 mb-4">Choose Tool</h2>
              <ToolCards onToolSelect={handleToolSelect} selectedTool={conversionType} />
            </div>

            {renderToolOptions() && (
              <div className="bg-white rounded-xl shadow-lg p-6 animate-slide-up">
                <h3 className="text-lg font-semibold text-gray-800 mb-4">Options</h3>
                {renderToolOptions()}
              </div>
            )}

            <div className="bg-white rounded-xl shadow-lg p-6">
              <button
                onClick={handleConvert}
                disabled={!conversionType || selectedFiles.length === 0 || isConverting || (conversionType === 'pdf-watermark' && watermarkType === 'image' && !watermarkImage)}
                className="w-full bg-gradient-to-r from-blue-500 to-indigo-600 text-white py-3 px-6 rounded-lg font-semibold text-lg hover:from-blue-600 hover:to-indigo-700 disabled:from-gray-400 disabled:to-gray-500 disabled:cursor-not-allowed transition-all duration-200 transform hover:scale-105 disabled:transform-none shadow-lg hover:shadow-xl"
              >
                {isConverting ? (
                  <div className="flex items-center justify-center">
                    <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white mr-2"></div>
                    Processing...
                  </div>
                ) : (
                  'Convert Files'
                )}
              </button>
              {isConverting && <ProgressBar />}
            </div>
          </div>
        </div>
      </div>

      <footer className="mt-16 py-8 border-t border-gray-200">
        <div className="container mx-auto px-4 text-center">
          <p className="text-gray-600">
            DocConverter - Professional Document Conversion Tools
          </p>
          <p className="text-sm text-gray-500 mt-2">
            Secure file processing • Fast conversions • Multiple formats supported
          </p>
        </div>
      </footer>
    </div>
  );
}

export default App;
