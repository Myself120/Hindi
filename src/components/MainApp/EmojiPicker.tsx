import React from 'react';
import EmojiPicker from 'emoji-picker-react';
import './EmojiPicker.css';

interface EmojiPickerProps {
  onEmojiSelect: (emoji: string) => void;
  onClose: () => void;
}

const CustomEmojiPicker: React.FC<EmojiPickerProps> = ({ onEmojiSelect, onClose }) => {
  const handleEmojiClick = (emojiObject: any) => {
    onEmojiSelect(emojiObject.emoji);
  };

  return (
    <div className="emoji-picker-overlay" onClick={onClose}>
      <div className="emoji-picker-container" onClick={(e) => e.stopPropagation()}>
        <div className="emoji-picker-header">
          <h3>Choose an emoji</h3>
          <button className="close-btn" onClick={onClose}>
            ×
          </button>
        </div>
        <div className="emoji-picker-content">
          <EmojiPicker
            onEmojiClick={handleEmojiClick}
            skinTonesDisabled
            searchDisabled
            previewConfig={{
              showPreview: false
            }}
            width="100%"
            height="300px"
          />
        </div>
      </div>
    </div>
  );
};

export default CustomEmojiPicker;