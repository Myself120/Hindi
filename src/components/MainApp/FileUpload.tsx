import React, { useState, useCallback } from 'react';
import { useDropzone } from 'react-dropzone';
import { 
  IoIosImage, 
  IoIosDocument, 
  IoIosVideocam, 
  IoIosLocation, 
  IoIosContact,
  IoIosClose,
  IoIosSend
} from 'react-icons/io';
import './FileUpload.css';

interface FileUploadProps {
  onClose: () => void;
  onSend: (file: File, type: string) => void;
}

const FileUpload: React.FC<FileUploadProps> = ({ onClose, onSend }) => {
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [fileType, setFileType] = useState<string>('document');

  const onDrop = useCallback((acceptedFiles: File[]) => {
    if (acceptedFiles.length > 0) {
      const file = acceptedFiles[0];
      setSelectedFile(file);
      
      // Determine file type
      if (file.type.startsWith('image/')) {
        setFileType('image');
      } else if (file.type.startsWith('video/')) {
        setFileType('video');
      } else if (file.type.startsWith('audio/')) {
        setFileType('audio');
      } else {
        setFileType('document');
      }
    }
  }, []);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      'image/*': ['.png', '.jpg', '.jpeg', '.gif', '.webp'],
      'video/*': ['.mp4', '.avi', '.mov', '.wmv', '.webm'],
      'audio/*': ['.mp3', '.wav', '.ogg', '.m4a'],
      'application/*': ['.pdf', '.doc', '.docx', '.txt', '.zip', '.rar']
    },
    maxFiles: 1,
    maxSize: 100 * 1024 * 1024 // 100MB
  });

  const handleFileTypeSelect = (type: string) => {
    setFileType(type);
    setSelectedFile(null);
  };

  const handleSend = () => {
    if (selectedFile) {
      onSend(selectedFile, fileType);
    }
  };

  const formatFileSize = (bytes: number) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  const getFileIcon = (type: string) => {
    switch (type) {
      case 'image':
        return <IoIosImage size={24} />;
      case 'video':
        return <IoIosVideocam size={24} />;
      case 'audio':
        return <IoIosDocument size={24} />;
      case 'location':
        return <IoIosLocation size={24} />;
      case 'contact':
        return <IoIosContact size={24} />;
      default:
        return <IoIosDocument size={24} />;
    }
  };

  return (
    <div className="file-upload-overlay" onClick={onClose}>
      <div className="file-upload-container" onClick={(e) => e.stopPropagation()}>
        <div className="file-upload-header">
          <h3>Send File</h3>
          <button className="close-btn" onClick={onClose}>
            <IoIosClose size={24} />
          </button>
        </div>

        <div className="file-upload-content">
          {/* File Type Selection */}
          <div className="file-type-selection">
            <h4>Choose file type:</h4>
            <div className="file-type-options">
              <button
                className={`file-type-btn ${fileType === 'image' ? 'active' : ''}`}
                onClick={() => handleFileTypeSelect('image')}
              >
                <IoIosImage size={20} />
                <span>Image</span>
              </button>
              <button
                className={`file-type-btn ${fileType === 'video' ? 'active' : ''}`}
                onClick={() => handleFileTypeSelect('video')}
              >
                <IoIosVideocam size={20} />
                <span>Video</span>
              </button>
              <button
                className={`file-type-btn ${fileType === 'audio' ? 'active' : ''}`}
                onClick={() => handleFileTypeSelect('audio')}
              >
                <IoIosDocument size={20} />
                <span>Audio</span>
              </button>
              <button
                className={`file-type-btn ${fileType === 'document' ? 'active' : ''}`}
                onClick={() => handleFileTypeSelect('document')}
              >
                <IoIosDocument size={20} />
                <span>Document</span>
              </button>
              <button
                className={`file-type-btn ${fileType === 'location' ? 'active' : ''}`}
                onClick={() => handleFileTypeSelect('location')}
              >
                <IoIosLocation size={20} />
                <span>Location</span>
              </button>
              <button
                className={`file-type-btn ${fileType === 'contact' ? 'active' : ''}`}
                onClick={() => handleFileTypeSelect('contact')}
              >
                <IoIosContact size={20} />
                <span>Contact</span>
              </button>
            </div>
          </div>

          {/* File Upload Area */}
          <div className="file-upload-area">
            {fileType === 'location' ? (
              <div className="location-picker">
                <IoIosLocation size={48} />
                <h4>Share Location</h4>
                <p>Get current location or search for a place</p>
                <button className="location-btn">
                  Get Current Location
                </button>
              </div>
            ) : fileType === 'contact' ? (
              <div className="contact-picker">
                <IoIosContact size={48} />
                <h4>Share Contact</h4>
                <p>Select a contact to share</p>
                <button className="contact-btn">
                  Choose Contact
                </button>
              </div>
            ) : (
              <div
                {...getRootProps()}
                className={`dropzone ${isDragActive ? 'active' : ''}`}
              >
                <input {...getInputProps()} />
                <div className="dropzone-content">
                  {selectedFile ? (
                    <div className="selected-file">
                      <div className="file-icon">
                        {getFileIcon(fileType)}
                      </div>
                      <div className="file-info">
                        <h4>{selectedFile.name}</h4>
                        <p>{formatFileSize(selectedFile.size)}</p>
                      </div>
                      <button
                        className="remove-file-btn"
                        onClick={(e) => {
                          e.stopPropagation();
                          setSelectedFile(null);
                        }}
                      >
                        <IoIosClose size={20} />
                      </button>
                    </div>
                  ) : (
                    <div className="dropzone-placeholder">
                      <div className="dropzone-icon">
                        {getFileIcon(fileType)}
                      </div>
                      <h4>
                        {isDragActive ? 'Drop the file here' : 'Drag & drop a file here'}
                      </h4>
                      <p>or click to browse</p>
                      <div className="file-types">
                        {fileType === 'image' && 'PNG, JPG, GIF, WebP'}
                        {fileType === 'video' && 'MP4, AVI, MOV, WebM'}
                        {fileType === 'audio' && 'MP3, WAV, OGG, M4A'}
                        {fileType === 'document' && 'PDF, DOC, TXT, ZIP'}
                      </div>
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>

          {/* Action Buttons */}
          <div className="file-upload-actions">
            <button className="cancel-btn" onClick={onClose}>
              Cancel
            </button>
            <button
              className="send-btn"
              onClick={handleSend}
              disabled={!selectedFile && fileType !== 'location' && fileType !== 'contact'}
            >
              <IoIosSend size={20} />
              Send
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default FileUpload;