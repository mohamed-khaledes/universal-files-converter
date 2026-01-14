import * as XLSX from 'xlsx';
import * as Papa from 'papaparse';
import * as yaml from 'js-yaml';
import { ConversionResult, FlatEntry } from './types';

// ==================== TRANSLATION FILES ====================

export function flattenObject(obj: any, prefix: string = ''): FlatEntry[] {
  const result: FlatEntry[] = [];
  
  for (const key in obj) {
    if (!obj.hasOwnProperty(key)) continue;
    
    const fullKey = prefix ? `${prefix}.${key}` : key;
    const value = obj[key];
    
    if (value && typeof value === 'object' && !Array.isArray(value)) {
      result.push(...flattenObject(value, fullKey));
    } else {
      result.push({ key: fullKey, value: String(value) });
    }
  }
  
  return result;
}

export function unflattenObject(flatData: FlatEntry[]): any {
  const result: any = {};
  
  for (const item of flatData) {
    const keys = item.key.split('.');
    let current = result;
    
    for (let i = 0; i < keys.length - 1; i++) {
      const key = keys[i];
      if (!current[key]) {
        current[key] = {};
      }
      current = current[key];
    }
    
    const lastKey = keys[keys.length - 1];
    current[lastKey] = item.value;
  }
  
  return result;
}

function objectToTsString(obj: any, indent: number = 1): string {
  const indentStr = '  '.repeat(indent);
  const prevIndentStr = '  '.repeat(indent - 1);
  
  let result = '{\n';
  const entries = Object.entries(obj);
  
  for (let i = 0; i < entries.length; i++) {
    const [key, value] = entries[i];
    const isLast = i === entries.length - 1;
    
    const formattedKey = /^[a-zA-Z_$][a-zA-Z0-9_$]*$/.test(key) && !key.includes('-') 
      ? key 
      : `'${key}'`;
    
    if (value && typeof value === 'object') {
      result += `${indentStr}${formattedKey}: ${objectToTsString(value, indent + 1)}`;
    } else {
      const escapedValue = String(value).replace(/'/g, "\\'");
      result += `${indentStr}${formattedKey}: '${escapedValue}'`;
    }
    
    result += isLast ? '\n' : ',\n';
  }
  
  result += `${prevIndentStr}}`;
  return result;
}

// ==================== CONVERSION FUNCTIONS ====================

export async function convertFile(
  buffer: Buffer,
  fromExt: string,
  toExt: string,
  filename: string
): Promise<ConversionResult> {
  try {
    // Translation files (TS/JSON ↔ Excel/CSV)
    if (['ts', 'json'].includes(fromExt) && ['xlsx', 'csv', 'json', 'ts'].includes(toExt)) {
      return convertTranslationFile(buffer, fromExt, toExt, filename);
    }
    
    // Spreadsheet conversions
    if (['xlsx', 'xls', 'csv'].includes(fromExt) && ['xlsx', 'csv', 'json', 'html', 'ts'].includes(toExt)) {
      return convertSpreadsheet(buffer, fromExt, toExt, filename);
    }
    
    // Data format conversions (JSON/YAML/XML/CSV)
    if (['json', 'yaml', 'yml', 'xml', 'csv'].includes(fromExt) && ['json', 'yaml', 'xml', 'csv'].includes(toExt)) {
      return convertDataFormat(buffer, fromExt, toExt, filename);
    }
    
    // Markdown conversions
    if (fromExt === 'md' && ['html', 'txt'].includes(toExt)) {
      return convertMarkdown(buffer, toExt, filename);
    }
    
    throw new Error(`Conversion from ${fromExt} to ${toExt} is not supported yet`);
    
  } catch (error: any) {
    return {
      success: false,
      filename: '',
      error: error.message
    };
  }
}

// ==================== TRANSLATION FILE CONVERTERS ====================

function convertTranslationFile(
  buffer: Buffer,
  fromExt: string,
  toExt: string,
  filename: string
): ConversionResult {
  let translationObj: any;
  
  // Parse input
  if (fromExt === 'ts') {
    let content = buffer.toString('utf-8');
    content = content
      .replace(/export\s+default\s+/, '')
      .replace(/\s+as\s+const\s*;?\s*$/, '');
    translationObj = eval(`(${content})`);
  } else if (fromExt === 'json') {
    translationObj = JSON.parse(buffer.toString('utf-8'));
  }
  
  const flatData = flattenObject(translationObj);
  
  // Convert to output format
  if (toExt === 'xlsx') {
    const worksheetData = [
      ['Key', 'Value'],
      ...flatData.map(item => [item.key, item.value])
    ];
    
    const workbook = XLSX.utils.book_new();
    const worksheet = XLSX.utils.aoa_to_sheet(worksheetData);
    
    const maxKeyLength = Math.max(...flatData.map(item => item.key.length), 10);
    const maxValueLength = Math.max(...flatData.map(item => item.value.length), 50);
    
    worksheet['!cols'] = [
      { wch: Math.min(maxKeyLength + 2, 60) },
      { wch: Math.min(maxValueLength + 2, 80) }
    ];
    
    XLSX.utils.book_append_sheet(workbook, worksheet, 'Translations');
    const data = XLSX.write(workbook, { type: 'buffer', bookType: 'xlsx' });
    
    return {
      success: true,
      data: data as Buffer,
      filename: filename.replace(/\.(ts|json)$/, '.xlsx'),
      metadata: { entries: flatData.length, format: 'xlsx' }
    };
  } else if (toExt === 'csv') {
    const csv = Papa.unparse(flatData.map(item => ({ Key: item.key, Value: item.value })));
    
    return {
      success: true,
      data: Buffer.from(csv, 'utf-8'),
      filename: filename.replace(/\.(ts|json)$/, '.csv'),
      metadata: { entries: flatData.length, format: 'csv' }
    };
  } else if (toExt === 'json') {
    const json = JSON.stringify(translationObj, null, 2);
    
    return {
      success: true,
      data: json,
      filename: filename.replace(/\.ts$/, '.json'),
      metadata: { entries: flatData.length, format: 'json' }
    };
  } else if (toExt === 'ts') {
    const tsContent = `export default ${objectToTsString(translationObj)} as const;\n`;
    
    return {
      success: true,
      data: tsContent,
      filename: filename.replace(/\.json$/, '.ts'),
      metadata: { entries: flatData.length, format: 'ts' }
    };
  }
  
  throw new Error('Unsupported conversion');
}

// ==================== SPREADSHEET CONVERTERS ====================

function convertSpreadsheet(
  buffer: Buffer,
  fromExt: string,
  toExt: string,
  filename: string
): ConversionResult {
  // Read input
  let workbook: XLSX.WorkBook;
  
  if (fromExt === 'csv') {
    const csvContent = buffer.toString('utf-8');
    const parsed = Papa.parse(csvContent, { header: true });
    const worksheet = XLSX.utils.json_to_sheet(parsed.data);
    workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, 'Sheet1');
  } else {
    workbook = XLSX.read(buffer, { type: 'buffer' });
  }
  
  const sheetName = workbook.SheetNames[0];
  const worksheet = workbook.Sheets[sheetName];
  
  // Convert to output format
  if (toExt === 'xlsx') {
    const data = XLSX.write(workbook, { type: 'buffer', bookType: 'xlsx' });
    return {
      success: true,
      data: data as Buffer,
      filename: filename.replace(/\.(xls|csv)$/, '.xlsx'),
      metadata: { format: 'xlsx' }
    };
  } else if (toExt === 'csv') {
    const csv = XLSX.utils.sheet_to_csv(worksheet);
    return {
      success: true,
      data: Buffer.from(csv, 'utf-8'),
      filename: filename.replace(/\.(xlsx|xls)$/, '.csv'),
      metadata: { format: 'csv' }
    };
  } else if (toExt === 'json') {
    const jsonData = XLSX.utils.sheet_to_json(worksheet);
    const json = JSON.stringify(jsonData, null, 2);
    return {
      success: true,
      data: json,
      filename: filename.replace(/\.(xlsx|xls|csv)$/, '.json'),
      metadata: { entries: jsonData.length, format: 'json' }
    };
  } else if (toExt === 'html') {
    const html = XLSX.utils.sheet_to_html(worksheet);
    const styledHtml = `
<!DOCTYPE html>
<html>
<head>
  <meta charset="UTF-8">
  <style>
    body { font-family: Arial, sans-serif; padding: 20px; }
    table { border-collapse: collapse; width: 100%; }
    th, td { border: 1px solid #ddd; padding: 8px; text-align: left; }
    th { background-color: #4CAF50; color: white; }
    tr:nth-child(even) { background-color: #f2f2f2; }
  </style>
</head>
<body>
  ${html}
</body>
</html>`;
    return {
      success: true,
      data: styledHtml,
      filename: filename.replace(/\.(xlsx|xls|csv)$/, '.html'),
      metadata: { format: 'html' }
    };
  } else if (toExt === 'ts') {
    // Check if it has Key/Value columns for translation format
    const data = XLSX.utils.sheet_to_json(worksheet) as any[];
    if (data.length > 0 && 'Key' in data[0] && 'Value' in data[0]) {
      const flatData: FlatEntry[] = data.map((row: any) => ({
        key: row.Key || row.key,
        value: row.Value || row.value
      }));
      const translationObj = unflattenObject(flatData);
      const tsContent = `export default ${objectToTsString(translationObj)} as const;\n`;
      
      return {
        success: true,
        data: tsContent,
        filename: filename.replace(/\.(xlsx|xls|csv)$/, '.ts'),
        metadata: { entries: flatData.length, format: 'ts' }
      };
    }
  }
  
  throw new Error('Unsupported conversion');
}

// ==================== DATA FORMAT CONVERTERS ====================

function convertDataFormat(
  buffer: Buffer,
  fromExt: string,
  toExt: string,
  filename: string
): ConversionResult {
  let data: any;
  
  // Parse input
  const content = buffer.toString('utf-8');
  
  if (fromExt === 'json') {
    data = JSON.parse(content);
  } else if (['yaml', 'yml'].includes(fromExt)) {
    data = yaml.load(content);
  } else if (fromExt === 'csv') {
    const parsed = Papa.parse(content, { header: true });
    data = parsed.data;
  } else if (fromExt === 'xml') {
    // Basic XML parsing (simplified)
    throw new Error('XML parsing requires additional setup');
  }
  
  // Convert to output format
  if (toExt === 'json') {
    const json = JSON.stringify(data, null, 2);
    return {
      success: true,
      data: json,
      filename: filename.replace(/\.(yaml|yml|csv|xml)$/, '.json'),
      metadata: { format: 'json' }
    };
  } else if (toExt === 'yaml') {
    const yamlContent = yaml.dump(data);
    return {
      success: true,
      data: yamlContent,
      filename: filename.replace(/\.(json|csv|xml)$/, '.yaml'),
      metadata: { format: 'yaml' }
    };
  } else if (toExt === 'csv') {
    const csv = Papa.unparse(data);
    return {
      success: true,
      data: Buffer.from(csv, 'utf-8'),
      filename: filename.replace(/\.(json|yaml|yml|xml)$/, '.csv'),
      metadata: { format: 'csv' }
    };
  }
  
  throw new Error('Unsupported conversion');
}

// ==================== MARKDOWN CONVERTERS ====================

function convertMarkdown(
  buffer: Buffer,
  toExt: string,
  filename: string
): ConversionResult {
  const content = buffer.toString('utf-8');
  
  if (toExt === 'html') {
    // Simple markdown to HTML (you can use markdown-it for better conversion)
    const lines = content.split('\n');
    let html = '<html><head><meta charset="UTF-8"></head><body>\n';
    
    for (const line of lines) {
      if (line.startsWith('# ')) {
        html += `<h1>${line.substring(2)}</h1>\n`;
      } else if (line.startsWith('## ')) {
        html += `<h2>${line.substring(3)}</h2>\n`;
      } else if (line.startsWith('### ')) {
        html += `<h3>${line.substring(4)}</h3>\n`;
      } else if (line.trim()) {
        html += `<p>${line}</p>\n`;
      }
    }
    
    html += '</body></html>';
    
    return {
      success: true,
      data: html,
      filename: filename.replace(/\.md$/, '.html'),
      metadata: { format: 'html' }
    };
  } else if (toExt === 'txt') {
    return {
      success: true,
      data: content,
      filename: filename.replace(/\.md$/, '.txt'),
      metadata: { format: 'txt' }
    };
  }
  
  throw new Error('Unsupported conversion');
}
