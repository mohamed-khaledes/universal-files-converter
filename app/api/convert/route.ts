import { NextRequest, NextResponse } from 'next/server';
import { convertFile } from '@/lib/converter';
import { FILE_EXTENSIONS } from '@/lib/config';

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData();
    const file = formData.get('file') as File;
    const toFormat = formData.get('toFormat') as string;
    
    if (!file) {
      return NextResponse.json(
        { error: 'No file provided' },
        { status: 400 }
      );
    }
    
    if (!toFormat) {
      return NextResponse.json(
        { error: 'Target format not specified' },
        { status: 400 }
      );
    }
    
    // Get file extension
    const fromExt = file.name.split('.').pop()?.toLowerCase() || '';
    const toExt = toFormat.toLowerCase();
    
    // Read file
    const buffer = Buffer.from(await file.arrayBuffer());
    
    // Convert
    const result = await convertFile(buffer, fromExt, toExt, file.name);
    
    if (!result.success) {
      return NextResponse.json(
        { error: result.error },
        { status: 500 }
      );
    }
    
    // Get MIME type
    const mimeType = FILE_EXTENSIONS[toExt as keyof typeof FILE_EXTENSIONS]?.mime || 'application/octet-stream';
    
    // Return file
    return new NextResponse(result.data as any, {
      headers: {
        'Content-Type': mimeType,
        'Content-Disposition': `attachment; filename="${result.filename}"`,
        'X-Conversion-Metadata': JSON.stringify(result.metadata || {})
      }
    });
    
  } catch (error: any) {
    console.error('Conversion error:', error);
    return NextResponse.json(
      { error: error.message || 'Conversion failed' },
      { status: 500 }
    );
  }
}
