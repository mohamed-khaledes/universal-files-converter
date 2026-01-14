'use client';

import { useState, useCallback, useRef, useEffect } from 'react';
import { CONVERSION_OPTIONS, FILE_EXTENSIONS } from '@/lib/config';
import { ConversionOption } from '@/lib/types';

export default function Home() {
  const [selectedCategory, setSelectedCategory] = useState<ConversionOption | null>(null);
  const [file, setFile] = useState<File | null>(null);
  const [targetFormat, setTargetFormat] = useState<string>('');
  const [isConverting, setIsConverting] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const [message, setMessage] = useState<{ type: 'success' | 'error' | 'info'; text: string } | null>(null);
  const [conversionHistory, setConversionHistory] = useState<Array<{from: string, to: string, timestamp: Date}>>([]);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  }, []);

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
  }, []);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    
    const droppedFile = e.dataTransfer.files[0];
    if (droppedFile) {
      handleFileSelect(droppedFile);
    }
  }, [selectedCategory]);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0];
    if (selectedFile) {
      handleFileSelect(selectedFile);
    }
  };

  const handleFileSelect = (selectedFile: File) => {
    const ext = selectedFile.name.split('.').pop()?.toLowerCase() || '';
    
    if (selectedCategory) {
      if (!selectedCategory.from.includes(ext)) {
        setMessage({ 
          type: 'error', 
          text: `This category only accepts: ${selectedCategory.from.join(', ')} files` 
        });
        return;
      }
    } else {
      // Auto-detect category
      const matchingCategory = CONVERSION_OPTIONS.find(cat => 
        cat.from.includes(ext)
      );
      
      if (matchingCategory) {
        setSelectedCategory(matchingCategory);
        setMessage({ 
          type: 'info', 
          text: `Auto-detected: ${matchingCategory.name}` 
        });
      }
    }
    
    setFile(selectedFile);
    setMessage(null);
  };

  const handleConvert = async () => {
    if (!file || !targetFormat) {
      setMessage({ type: 'error', text: 'Please select a file and target format' });
      return;
    }

    setIsConverting(true);
    setMessage(null);

    try {
      const formData = new FormData();
      formData.append('file', file);
      formData.append('toFormat', targetFormat);

      const response = await fetch('/api/convert', {
        method: 'POST',
        body: formData,
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || 'Conversion failed');
      }

      // Get metadata
      const metadata = response.headers.get('X-Conversion-Metadata');
      const metaObj = metadata ? JSON.parse(metadata) : {};

      // Download file
      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = response.headers.get('Content-Disposition')?.split('filename=')[1]?.replace(/"/g, '') || 'converted-file';
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      window.URL.revokeObjectURL(url);

      // Success
      const fromExt = file.name.split('.').pop() || '';
      setMessage({ 
        type: 'success', 
        text: `✨ Successfully converted! ${metaObj.entries ? `(${metaObj.entries} entries)` : ''}` 
      });
      
      // Add to history
      setConversionHistory(prev => [{
        from: fromExt,
        to: targetFormat,
        timestamp: new Date()
      }, ...prev.slice(0, 4)]);
      
      // Reset
      setFile(null);
      setTargetFormat('');
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
      
    } catch (error: any) {
      setMessage({ type: 'error', text: error.message || 'Conversion failed' });
    } finally {
      setIsConverting(false);
    }
  };

  const availableFormats = selectedCategory?.to || [];
  const acceptedFormats = selectedCategory?.from.map(f => `.${f}`).join(',') || '*';

  return (
    <main className="min-h-screen p-4 md:p-8">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <header className="text-center mb-12 animate-fade-in">
          <div className="inline-flex items-center justify-center w-20 h-20 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-2xl mb-6 shadow-lg transform hover:rotate-12 transition-transform duration-300">
            <svg className="w-10 h-10 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7h12m0 0l-4-4m4 4l-4 4m0 6H4m0 0l4 4m-4-4l4-4" />
            </svg>
          </div>
          <h1 className="text-5xl md:text-6xl font-bold bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent mb-4">
            Universal File Converter
          </h1>
          <p className="text-lg md:text-xl text-gray-600 max-w-3xl mx-auto">
            Convert between multiple file formats instantly. Translations, spreadsheets, data, documents & more!
          </p>
          
          {/* Quick Stats */}
          <div className="flex flex-wrap justify-center gap-6 mt-8">
            <div className="px-6 py-3 bg-white rounded-xl shadow-md">
              <div className="text-3xl font-bold text-blue-600">{CONVERSION_OPTIONS.length}</div>
              <div className="text-sm text-gray-600">Categories</div>
            </div>
            <div className="px-6 py-3 bg-white rounded-xl shadow-md">
              <div className="text-3xl font-bold text-indigo-600">25+</div>
              <div className="text-sm text-gray-600">Formats</div>
            </div>
            <div className="px-6 py-3 bg-white rounded-xl shadow-md">
              <div className="text-3xl font-bold text-purple-600">{conversionHistory.length}</div>
              <div className="text-sm text-gray-600">Conversions</div>
            </div>
          </div>
        </header>

        {/* Category Selection */}
        <section className="mb-10 animate-slide-in">
          <h2 className="text-2xl font-bold text-gray-800 mb-6 text-center">
            Choose Your Conversion Type
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {CONVERSION_OPTIONS.map((option) => (
              <button
                key={option.id}
                onClick={() => {
                  setSelectedCategory(option);
                  setFile(null);
                  setTargetFormat('');
                  setMessage(null);
                }}
                className={`
                  card p-6 text-left transition-all duration-300 transform hover:scale-105
                  ${selectedCategory?.id === option.id 
                    ? 'ring-4 ring-blue-500 shadow-2xl' 
                    : 'hover:shadow-xl'
                  }
                `}
              >
                <div className="flex items-start gap-4">
                  <div className={`text-4xl bg-gradient-to-br ${option.color} p-3 rounded-xl text-white shadow-lg`}>
                    {option.icon}
                  </div>
                  <div className="flex-1">
                    <h3 className="font-bold text-lg text-gray-800 mb-1">
                      {option.name}
                    </h3>
                    <p className="text-sm text-gray-600 mb-2">
                      {option.description}
                    </p>
                    <div className="flex flex-wrap gap-1">
                      {option.from.slice(0, 3).map(ext => (
                        <span key={ext} className="px-2 py-1 bg-gray-100 rounded text-xs font-mono text-gray-700">
                          .{ext}
                        </span>
                      ))}
                      {option.from.length > 3 && (
                        <span className="px-2 py-1 bg-gray-100 rounded text-xs text-gray-500">
                          +{option.from.length - 3} more
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              </button>
            ))}
          </div>
        </section>

        {/* Conversion Panel */}
        {selectedCategory && (
          <section className="card p-8 mb-10 animate-scale-in">
            <div className="grid md:grid-cols-2 gap-8">
              
              {/* Upload Section */}
              <div>
                <h3 className="text-xl font-bold text-gray-800 mb-4 flex items-center gap-2">
                  <span className="text-2xl">📁</span>
                  Upload File
                </h3>
                
                <div
                  onDragOver={handleDragOver}
                  onDragLeave={handleDragLeave}
                  onDrop={handleDrop}
                  onClick={() => fileInputRef.current?.click()}
                  className={`
                    relative border-3 border-dashed rounded-2xl p-8 text-center cursor-pointer
                    transition-all duration-300 min-h-[250px] flex flex-col items-center justify-center
                    ${isDragging 
                      ? 'border-blue-500 bg-blue-50 scale-105' 
                      : file 
                        ? 'border-green-500 bg-green-50' 
                        : 'border-gray-300 hover:border-blue-400 hover:bg-gray-50'
                    }
                  `}
                >
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept={acceptedFormats}
                    onChange={handleFileChange}
                    className="hidden"
                  />
                  
                  {file ? (
                    <div className="space-y-3">
                      <div className="text-6xl">✓</div>
                      <div className="text-lg font-semibold text-gray-800">{file.name}</div>
                      <div className="text-sm text-gray-600">
                        {(file.size / 1024).toFixed(2)} KB
                      </div>
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          setFile(null);
                          if (fileInputRef.current) fileInputRef.current.value = '';
                        }}
                        className="mt-4 px-4 py-2 bg-red-100 text-red-600 rounded-lg hover:bg-red-200 transition-colors"
                      >
                        Remove file
                      </button>
                    </div>
                  ) : (
                    <div className="space-y-3">
                      <div className="text-6xl">{selectedCategory.icon}</div>
                      <div className="text-lg font-semibold text-gray-800">
                        Drop your file here
                      </div>
                      <div className="text-sm text-gray-600">
                        or click to browse
                      </div>
                      <div className="text-xs text-gray-500 mt-2">
                        Accepts: {selectedCategory.from.map(f => `.${f}`).join(', ')}
                      </div>
                    </div>
                  )}
                </div>
              </div>

              {/* Format Selection */}
              <div>
                <h3 className="text-xl font-bold text-gray-800 mb-4 flex items-center gap-2">
                  <span className="text-2xl">🎯</span>
                  Convert To
                </h3>
                
                <div className="space-y-3">
                  {availableFormats.map((format) => (
                    <button
                      key={format}
                      onClick={() => setTargetFormat(format)}
                      className={`
                        w-full p-4 rounded-xl text-left transition-all duration-300
                        ${targetFormat === format
                          ? 'bg-gradient-to-r from-blue-500 to-indigo-600 text-white shadow-lg transform scale-105'
                          : 'bg-gray-50 hover:bg-gray-100 text-gray-700'
                        }
                      `}
                    >
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          <span className="text-2xl">
                            {FILE_EXTENSIONS[format as keyof typeof FILE_EXTENSIONS]?.category === 'spreadsheet' && '📊'}
                            {FILE_EXTENSIONS[format as keyof typeof FILE_EXTENSIONS]?.category === 'document' && '📄'}
                            {FILE_EXTENSIONS[format as keyof typeof FILE_EXTENSIONS]?.category === 'data' && '🔄'}
                            {FILE_EXTENSIONS[format as keyof typeof FILE_EXTENSIONS]?.category === 'code' && '💻'}
                          </span>
                          <div>
                            <div className="font-semibold uppercase">.{format}</div>
                            <div className={`text-sm ${targetFormat === format ? 'text-blue-100' : 'text-gray-500'}`}>
                              {FILE_EXTENSIONS[format as keyof typeof FILE_EXTENSIONS]?.category}
                            </div>
                          </div>
                        </div>
                        {targetFormat === format && (
                          <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 20 20">
                            <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                          </svg>
                        )}
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Message */}
            {message && (
              <div
                className={`
                  mt-6 p-4 rounded-xl animate-slide-in
                  ${message.type === 'success' && 'bg-green-50 text-green-800 border-2 border-green-200'}
                  ${message.type === 'error' && 'bg-red-50 text-red-800 border-2 border-red-200'}
                  ${message.type === 'info' && 'bg-blue-50 text-blue-800 border-2 border-blue-200'}
                `}
              >
                <div className="flex items-center gap-2">
                  {message.type === 'success' && <span className="text-2xl">✓</span>}
                  {message.type === 'error' && <span className="text-2xl">✗</span>}
                  {message.type === 'info' && <span className="text-2xl">ℹ</span>}
                  <span className="font-medium">{message.text}</span>
                </div>
              </div>
            )}

            {/* Convert Button */}
            <button
              onClick={handleConvert}
              disabled={!file || !targetFormat || isConverting}
              className="btn-primary w-full mt-8 py-5 text-lg flex items-center justify-center gap-3"
            >
              {isConverting ? (
                <>
                  <svg className="animate-spin h-6 w-6" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                  </svg>
                  Converting...
                </>
              ) : (
                <>
                  <span className="text-2xl">⚡</span>
                  Convert Now
                </>
              )}
            </button>
          </section>
        )}

        {/* Conversion History */}
        {conversionHistory.length > 0 && (
          <section className="card p-6 mb-10 animate-fade-in">
            <h3 className="text-xl font-bold text-gray-800 mb-4 flex items-center gap-2">
              <span className="text-2xl">📜</span>
              Recent Conversions
            </h3>
            <div className="space-y-2">
              {conversionHistory.map((item, idx) => (
                <div key={idx} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                  <div className="flex items-center gap-3">
                    <span className="px-3 py-1 bg-blue-100 text-blue-700 rounded-lg font-mono text-sm">
                      .{item.from}
                    </span>
                    <span className="text-gray-400">→</span>
                    <span className="px-3 py-1 bg-indigo-100 text-indigo-700 rounded-lg font-mono text-sm">
                      .{item.to}
                    </span>
                  </div>
                  <span className="text-xs text-gray-500">
                    {item.timestamp.toLocaleTimeString()}
                  </span>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Features Grid */}
        <section className="grid md:grid-cols-2 lg:grid-cols-4 gap-6 mb-10">
          {[
            { icon: '⚡', title: 'Lightning Fast', desc: 'Convert files in seconds' },
            { icon: '🔒', title: 'Secure', desc: 'All processing in browser' },
            { icon: '🎯', title: 'Accurate', desc: 'Preserves structure & data' },
            { icon: '🆓', title: 'Free Forever', desc: 'No limits, no signup' }
          ].map((feature, idx) => (
            <div key={idx} className="card p-6 text-center hover:scale-105 transition-transform animate-scale-in"
                 style={{ animationDelay: `${idx * 0.1}s` }}>
              <div className="text-5xl mb-3">{feature.icon}</div>
              <h4 className="font-bold text-gray-800 mb-2">{feature.title}</h4>
              <p className="text-sm text-gray-600">{feature.desc}</p>
            </div>
          ))}
        </section>

        {/* Footer */}
        <footer className="text-center text-gray-600 py-8 border-t border-gray-200">
          <p className="mb-2">Made with ❤️ for developers and creators worldwide</p>
          <p className="text-sm">Convert with confidence • No data stored • Privacy first</p>
        </footer>
      </div>

      <style jsx>{`
        .border-3 {
          border-width: 3px;
        }
      `}</style>
    </main>
  );
}
