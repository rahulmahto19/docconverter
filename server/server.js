const express = require('express');
const cors = require('cors');
const multer = require('multer');
const path = require('path');
const fs = require('fs-extra');
const { spawn } = require('child_process');

const app = express();
const PORT = process.env.PORT || 5000;
const MAX_FILE_SIZE = 100 * 1024 * 1024;

app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

const uploadsDir = path.join(__dirname, 'uploads');
const outputsDir = path.join(__dirname, 'outputs');
fs.ensureDirSync(uploadsDir);
fs.ensureDirSync(outputsDir);

const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, uploadsDir),
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1e9);
    cb(null, uniqueSuffix + path.extname(file.originalname));
  }
});

const upload = multer({
  storage,
  limits: { fileSize: MAX_FILE_SIZE }
});

const convertRoutes = {
  'word-to-pdf': { script: 'word_to_pdf.py', outputExt: '.pdf', allowed: ['.docx'] },
  'pdf-to-word': { script: 'pdf_to_word.py', outputExt: '.docx', allowed: ['.pdf'] },
  'image-to-pdf': { script: 'image_to_pdf.py', outputExt: '.pdf', allowed: ['.jpg', '.jpeg', '.png'] },
  'pdf-to-image': { script: 'pdf_to_image.py', outputExt: '.zip', allowed: ['.pdf'] },
  'excel-to-pdf': { script: 'excel_to_pdf.py', outputExt: '.pdf', allowed: ['.xlsx'] },
  'ppt-to-pdf': { script: 'ppt_to_pdf.py', outputExt: '.pdf', allowed: ['.pptx'] }
};

function validateFileType(fileName, allowedExtensions) {
  const ext = path.extname(fileName).toLowerCase();
  return allowedExtensions.includes(ext);
}

function cleanupFiles(paths) {
  paths.forEach((filePath) => {
    if (filePath) {
      fs.remove(filePath).catch(console.error);
    }
  });
}

function runPythonScript(scriptName, args) {
  return new Promise((resolve, reject) => {
    const pythonProcess = spawn('python', [path.join(__dirname, '../python', scriptName), ...args], {
      stdio: ['ignore', 'pipe', 'pipe']
    });

    let stderr = '';

    pythonProcess.stderr.on('data', (data) => {
      stderr += data.toString();
    });

    pythonProcess.on('close', (code) => {
      if (code === 0) {
        resolve();
      } else {
        reject(new Error(`Python script exited with code ${code}: ${stderr.trim()}`));
      }
    });

    pythonProcess.on('error', reject);
  });
}

async function sendConvertedFile(res, outputPath, cleanupPaths, downloadName) {
  res.download(outputPath, downloadName, (err) => {
    if (err) {
      console.error('Error sending file:', err);
    }
    cleanupFiles(cleanupPaths);
  });
}

app.post('/convert/:tool', upload.single('file'), async (req, res) => {
  try {
    const tool = req.params.tool;
    const route = convertRoutes[tool];
    const file = req.file;

    if (!route) {
      return res.status(404).json({ error: 'Unsupported conversion tool' });
    }

    if (!file) {
      return res.status(400).json({ error: 'No file uploaded' });
    }

    if (!validateFileType(file.originalname, route.allowed)) {
      return res.status(400).json({ error: 'Invalid file format' });
    }

    const outputPath = path.join(outputsDir, `output_${Date.now()}${route.outputExt}`);
    await runPythonScript(route.script, [file.path, outputPath]);
    await sendConvertedFile(res, outputPath, [file.path, outputPath], `converted${route.outputExt}`);
  } catch (error) {
    console.error('Conversion error:', error);
    res.status(500).json({ error: error.message || 'Processing failed' });
  }
});

app.post('/pdf/merge', upload.array('files'), async (req, res) => {
  try {
    const files = req.files;
    if (!files || files.length < 2) {
      return res.status(400).json({ error: 'At least two PDF files are required' });
    }
    const invalid = files.find((file) => !validateFileType(file.originalname, ['.pdf']));
    if (invalid) {
      cleanupFiles(files.map((file) => file.path));
      return res.status(400).json({ error: 'Only .pdf files are allowed for merge' });
    }
    const inputPaths = files.map((file) => file.path);
    const outputPath = path.join(outputsDir, `merged_${Date.now()}.pdf`);
    await runPythonScript('pdf_merge.py', [...inputPaths, outputPath]);
    await sendConvertedFile(res, outputPath, [...inputPaths, outputPath], 'merged.pdf');
  } catch (error) {
    console.error('Merge error:', error);
    res.status(500).json({ error: 'Merge failed' });
  }
});

app.post('/pdf/split', upload.single('file'), async (req, res) => {
  try {
    const file = req.file;
    if (!file) {
      return res.status(400).json({ error: 'No PDF file provided' });
    }
    if (!validateFileType(file.originalname, ['.pdf'])) {
      cleanupFiles([file.path]);
      return res.status(400).json({ error: 'Only .pdf files are allowed for split' });
    }
    const outputPath = path.join(outputsDir, `split_${Date.now()}.zip`);
    await runPythonScript('pdf_split.py', [file.path, outputPath]);
    await sendConvertedFile(res, outputPath, [file.path, outputPath], 'split_pages.zip');
  } catch (error) {
    console.error('Split error:', error);
    res.status(500).json({ error: 'Split failed' });
  }
});

app.post('/pdf/compress', upload.single('file'), async (req, res) => {
  try {
    const file = req.file;
    if (!file) {
      return res.status(400).json({ error: 'No PDF file provided' });
    }
    if (!validateFileType(file.originalname, ['.pdf'])) {
      cleanupFiles([file.path]);
      return res.status(400).json({ error: 'Please upload a valid PDF file' });
    }
    const outputPath = path.join(outputsDir, `compressed_${Date.now()}.pdf`);
    await runPythonScript('pdf_compress.py', [file.path, outputPath]);
    await sendConvertedFile(res, outputPath, [file.path, outputPath], 'compressed.pdf');
  } catch (error) {
    console.error('Compress error:', error);
    res.status(500).json({ error: error.message || 'Processing failed' });
  }
});

app.post('/pdf/rotate', upload.single('file'), async (req, res) => {
  try {
    const file = req.file;
    const degree = req.body.degree || '90';
    if (!file) {
      return res.status(400).json({ error: 'No PDF file provided' });
    }
    if (!validateFileType(file.originalname, ['.pdf'])) {
      cleanupFiles([file.path]);
      return res.status(400).json({ error: 'Please upload a valid PDF file' });
    }
    if (!['90', '180', '270'].includes(degree)) {
      cleanupFiles([file.path]);
      return res.status(400).json({ error: 'Invalid rotation degree' });
    }
    const outputPath = path.join(outputsDir, `rotated_${Date.now()}.pdf`);
    await runPythonScript('pdf_rotate.py', [file.path, outputPath, degree]);
    await sendConvertedFile(res, outputPath, [file.path, outputPath], 'rotated.pdf');
  } catch (error) {
    console.error('Rotate error:', error);
    res.status(500).json({ error: error.message || 'Processing failed' });
  }
});

app.post('/pdf/watermark', upload.fields([{ name: 'file', maxCount: 1 }, { name: 'watermark', maxCount: 1 }]), async (req, res) => {
  try {
    const file = req.files.file?.[0];
    const watermarkFile = req.files.watermark?.[0];
    const watermarkType = req.body.watermarkType || 'text';
    const watermarkText = req.body.watermarkText || '';

    if (!file) {
      return res.status(400).json({ error: 'No PDF file provided' });
    }
    if (!validateFileType(file.originalname, ['.pdf'])) {
      cleanupFiles([file.path, watermarkFile?.path]);
      return res.status(400).json({ error: 'Only .pdf files are allowed for watermark' });
    }
    if (watermarkType === 'image' && !watermarkFile) {
      cleanupFiles([file.path]);
      return res.status(400).json({ error: 'No watermark image provided' });
    }

    const outputPath = path.join(outputsDir, `watermarked_${Date.now()}.pdf`);
    await runPythonScript('pdf_watermark.py', [file.path, outputPath, watermarkType, watermarkText, watermarkFile?.path || '']);
    await sendConvertedFile(res, outputPath, [file.path, outputPath, watermarkFile?.path], 'watermarked.pdf');
  } catch (error) {
    console.error('Watermark error:', error);
    res.status(500).json({ error: 'Watermark failed' });
  }
});

app.post('/pdf/remove-pages', upload.single('file'), async (req, res) => {
  try {
    const file = req.file;
    const pages = req.body.pages || '';
    if (!file) {
      return res.status(400).json({ error: 'No PDF file provided' });
    }
    if (!validateFileType(file.originalname, ['.pdf'])) {
      cleanupFiles([file.path]);
      return res.status(400).json({ error: 'Only .pdf files are allowed for remove pages' });
    }
    if (!pages) {
      cleanupFiles([file.path]);
      return res.status(400).json({ error: 'Please specify pages to remove' });
    }
    const outputPath = path.join(outputsDir, `removed_${Date.now()}.pdf`);
    await runPythonScript('pdf_remove_pages.py', [file.path, outputPath, pages]);
    await sendConvertedFile(res, outputPath, [file.path, outputPath], 'removed_pages.pdf');
  } catch (error) {
    console.error('Remove pages error:', error);
    res.status(500).json({ error: 'Remove pages failed' });
  }
});

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});