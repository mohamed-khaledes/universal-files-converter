import { ConversionOption } from './types';

export const CONVERSION_OPTIONS: ConversionOption[] = [
  {
    id: 'ts-excel',
    name: 'Translation Files',
    from: ['ts', 'json'],
    to: ['xlsx', 'csv', 'json', 'ts'],
    icon: '🌐',
    color: 'from-blue-500 to-cyan-500',
    description: 'Convert translation files between TypeScript, JSON, Excel, and CSV',
    category: 'Translations'
  },
  {
    id: 'excel-formats',
    name: 'Spreadsheets',
    from: ['xlsx', 'xls', 'csv'],
    to: ['xlsx', 'csv', 'json', 'html'],
    icon: '📊',
    color: 'from-green-500 to-emerald-500',
    description: 'Convert between Excel, CSV, JSON, and HTML tables',
    category: 'Data'
  },
  {
    id: 'document-formats',
    name: 'Documents',
    from: ['docx', 'txt', 'md'],
    to: ['pdf', 'html', 'txt', 'md'],
    icon: '📄',
    color: 'from-purple-500 to-pink-500',
    description: 'Convert Word docs, text, and markdown to various formats',
    category: 'Documents'
  },
  {
    id: 'data-formats',
    name: 'Data Exchange',
    from: ['json', 'yaml', 'xml', 'csv'],
    to: ['json', 'yaml', 'xml', 'csv'],
    icon: '🔄',
    color: 'from-orange-500 to-red-500',
    description: 'Convert between JSON, YAML, XML, and CSV',
    category: 'Data'
  },
  {
    id: 'markdown',
    name: 'Markdown',
    from: ['md'],
    to: ['html', 'pdf', 'docx', 'txt'],
    icon: '✍️',
    color: 'from-indigo-500 to-purple-500',
    description: 'Convert Markdown to HTML, PDF, Word, or plain text',
    category: 'Documents'
  },
  {
    id: 'image-text',
    name: 'Image to Text (OCR)',
    from: ['png', 'jpg', 'jpeg'],
    to: ['txt', 'pdf', 'docx'],
    icon: '🖼️',
    color: 'from-pink-500 to-rose-500',
    description: 'Extract text from images using OCR',
    category: 'Images'
  }
];

export const FILE_EXTENSIONS = {
  // Documents
  pdf: { mime: 'application/pdf', category: 'document' },
  docx: { mime: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document', category: 'document' },
  doc: { mime: 'application/msword', category: 'document' },
  txt: { mime: 'text/plain', category: 'document' },
  md: { mime: 'text/markdown', category: 'document' },
  html: { mime: 'text/html', category: 'document' },
  
  // Spreadsheets
  xlsx: { mime: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet', category: 'spreadsheet' },
  xls: { mime: 'application/vnd.ms-excel', category: 'spreadsheet' },
  csv: { mime: 'text/csv', category: 'spreadsheet' },
  
  // Data
  json: { mime: 'application/json', category: 'data' },
  yaml: { mime: 'application/x-yaml', category: 'data' },
  yml: { mime: 'application/x-yaml', category: 'data' },
  xml: { mime: 'application/xml', category: 'data' },
  
  // Code
  ts: { mime: 'text/typescript', category: 'code' },
  js: { mime: 'application/javascript', category: 'code' },
  
  // Images
  png: { mime: 'image/png', category: 'image' },
  jpg: { mime: 'image/jpeg', category: 'image' },
  jpeg: { mime: 'image/jpeg', category: 'image' },
};
