'use client'

import { useCallback, useState } from 'react'
import { useDropzone } from 'react-dropzone'
import { UploadCloud, FileText, Video, Loader2, X } from 'lucide-react'
import { createClient } from '@/lib/supabase/client'
import { cn } from '@/lib/utils'

export function FileDropzone({ 
  onUploadComplete, 
  type 
}: { 
  onUploadComplete: (path: string) => void,
  type: 'pdf' | 'video'
}) {
  const [uploading, setUploading] = useState(false)
  const [file, setFile] = useState<File | null>(null)
  
  const supabase = createClient()

  const onDrop = useCallback(async (acceptedFiles: File[]) => {
    const selectedFile = acceptedFiles[0]
    if (!selectedFile) return
    setFile(selectedFile)
    setUploading(true)

    // 1. Upload to Supabase Storage
    const fileExt = selectedFile.name.split('.').pop()
    const fileName = `${Math.random().toString(36).substring(2)}.${fileExt}`
    const filePath = `${type}s/${fileName}` // e.g. 'pdfs/abc.pdf'

    const { error } = await supabase.storage
      .from('course-content')
      .upload(filePath, selectedFile)

    if (error) {
      alert("Upload failed: " + error.message)
      setFile(null)
    } else {
      // Pass the path back to the parent form
      onUploadComplete(filePath)
    }
    setUploading(false)

  }, [supabase, type, onUploadComplete])

  const { getRootProps, getInputProps, isDragActive } = useDropzone({ 
    onDrop,
    maxFiles: 1,
    accept: type === 'pdf' ? {'application/pdf': ['.pdf']} : {'video/*': ['.mp4', '.mov']}
  })

  if (file) {
    return (
        <div className="p-4 border rounded-lg bg-green-50 border-green-200 flex items-center justify-between">
            <div className="flex items-center gap-3">
                {type === 'pdf' ? <FileText className="text-green-600" /> : <Video className="text-blue-600" />}
                <div>
                    <p className="text-sm font-bold text-green-900">{file.name}</p>
                    <p className="text-xs text-green-700">Ready to publish</p>
                </div>
            </div>
            <button type="button" onClick={() => setFile(null)} className="p-1 hover:bg-green-100 rounded">
                <X className="w-4 h-4 text-green-700" />
            </button>
        </div>
    )
  }

  return (
    <div 
        {...getRootProps()} 
        className={cn(
            "border-2 border-dashed rounded-xl p-10 text-center transition-colors cursor-pointer",
            isDragActive ? "border-brand-teal bg-brand-teal/5" : "border-gray-300 hover:bg-gray-50",
            uploading && "opacity-50 pointer-events-none"
        )}
    >
        <input {...getInputProps()} />
        {uploading ? (
            <div className="flex flex-col items-center">
                <Loader2 className="w-10 h-10 animate-spin text-brand-teal mb-4" />
                <p className="font-medium text-gray-600">Uploading to Secure Storage...</p>
            </div>
        ) : (
            <>
                <UploadCloud className="w-10 h-10 mx-auto text-gray-400 mb-4" />
                <p className="font-medium text-gray-600">Drag & Drop your {type.toUpperCase()}</p>
                <p className="text-xs text-gray-400 mt-2">Max size: 50MB</p>
            </>
        )}
    </div>
  )
}