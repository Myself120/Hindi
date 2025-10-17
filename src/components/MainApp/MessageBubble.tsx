import React, { useState } from 'react';
import { Message } from '../../types';
import { format } from 'date-fns';
import { 
  IoIosCheckmark, 
  IoIosCheckmarkDone, 
  IoIosMore, 
  IoIosDownload,
  IoIosPlay,
  IoIosPause,
  IoIosLocation,
  IoIosContact
} from 'react-icons/io';
import { BsThreeDotsVertical } from 'react-icons/bs';
import './MessageBubble.css';

interface MessageBubbleProps {
  message: Message;
  isOwn: boolean;
}

const MessageBubble: React.FC<MessageBubbleProps> = ({ message, isOwn }) => {
  const [showMenu, setShowMenu] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);

  const getStatusIcon = () => {
    switch (message.status) {
      case 'sending':
        return <IoIosCheckmark size={16} className="status-icon sending" />;
      case 'sent':
        return <IoIosCheckmark size={16} className="status-icon sent" />;
      case 'delivered':
        return <IoIosCheckmarkDone size={16} className="status-icon delivered" />;
      case 'read':
        return <IoIosCheckmarkDone size={16} className="status-icon read" />;
      default:
        return null;
    }
  };

  const getMessageContent = () => {
    switch (message.type) {
      case 'image':
        return (
          <div className="message-image">
            <img src={message.content} alt="Shared image" />
            {message.metadata?.thumbnail && (
              <div className="image-overlay">
                <IoIosPlay size={24} />
              </div>
            )}
          </div>
        );
      
      case 'video':
        return (
          <div className="message-video">
            <video 
              src={message.content} 
              poster={message.metadata?.thumbnail}
              controls
              preload="metadata"
            />
            <div className="video-duration">
              {message.metadata?.duration && formatDuration(message.metadata.duration)}
            </div>
          </div>
        );
      
      case 'audio':
        return (
          <div className="message-audio">
            <button 
              className="play-button"
              onClick={() => setIsPlaying(!isPlaying)}
            >
              {isPlaying ? <IoIosPause size={20} /> : <IoIosPlay size={20} />}
            </button>
            <div className="audio-waveform">
              <div className="waveform-bar"></div>
              <div className="waveform-bar"></div>
              <div className="waveform-bar"></div>
              <div className="waveform-bar"></div>
              <div className="waveform-bar"></div>
            </div>
            <span className="audio-duration">
              {message.metadata?.duration && formatDuration(message.metadata.duration)}
            </span>
          </div>
        );
      
      case 'document':
        return (
          <div className="message-document">
            <div className="document-icon">
              📄
            </div>
            <div className="document-info">
              <div className="document-name">
                {message.metadata?.fileName || 'Document'}
              </div>
              <div className="document-size">
                {message.metadata?.fileSize && formatFileSize(message.metadata.fileSize)}
              </div>
            </div>
            <button className="download-button">
              <IoIosDownload size={20} />
            </button>
          </div>
        );
      
      case 'location':
        return (
          <div className="message-location">
            <div className="location-icon">
              <IoIosLocation size={24} />
            </div>
            <div className="location-info">
              <div className="location-text">Location</div>
              <div className="location-coords">
                {message.metadata?.latitude?.toFixed(4)}, {message.metadata?.longitude?.toFixed(4)}
              </div>
            </div>
          </div>
        );
      
      case 'contact':
        return (
          <div className="message-contact">
            <div className="contact-icon">
              <IoIosContact size={24} />
            </div>
            <div className="contact-info">
              <div className="contact-name">{message.content}</div>
              <div className="contact-phone">{message.metadata?.fileName}</div>
            </div>
          </div>
        );
      
      default:
        return (
          <div className="message-text">
            {message.content}
            {message.isEdited && (
              <span className="edited-indicator">(edited)</span>
            )}
          </div>
        );
    }
  };

  const formatDuration = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const formatFileSize = (bytes: number) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  const handleMenuToggle = (e: React.MouseEvent) => {
    e.stopPropagation();
    setShowMenu(!showMenu);
  };

  const handleMenuAction = (action: string) => {
    console.log('Menu action:', action);
    setShowMenu(false);
  };

  return (
    <div className={`message-bubble ${isOwn ? 'own' : 'other'}`}>
      <div className="message-content">
        {getMessageContent()}
        
        <div className="message-footer">
          <span className="message-time">
            {format(new Date(message.timestamp), 'HH:mm')}
          </span>
          {isOwn && getStatusIcon()}
        </div>
      </div>
      
      <div className="message-actions">
        <button 
          className="message-menu-btn"
          onClick={handleMenuToggle}
        >
          <BsThreeDotsVertical size={16} />
        </button>
        
        {showMenu && (
          <div className="message-menu">
            <button onClick={() => handleMenuAction('reply')}>
              Reply
            </button>
            <button onClick={() => handleMenuAction('forward')}>
              Forward
            </button>
            <button onClick={() => handleMenuAction('star')}>
              Star
            </button>
            <button onClick={() => handleMenuAction('copy')}>
              Copy
            </button>
            <button onClick={() => handleMenuAction('delete')}>
              Delete
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default MessageBubble;