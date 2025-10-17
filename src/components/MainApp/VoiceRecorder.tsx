import React, { useState, useRef, useEffect } from 'react';
import { IoIosMic, IoIosStop, IoIosPlay, IoIosPause, IoIosSend, IoIosTrash } from 'react-icons/io';
import './VoiceRecorder.css';

interface VoiceRecorderProps {
  onClose: () => void;
  onSend: (audioBlob: Blob) => void;
}

const VoiceRecorder: React.FC<VoiceRecorderProps> = ({ onClose, onSend }) => {
  const [isRecording, setIsRecording] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [recordingTime, setRecordingTime] = useState(0);
  const [audioBlob, setAudioBlob] = useState<Blob | null>(null);
  const [audioUrl, setAudioUrl] = useState<string | null>(null);
  
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const timerRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current) {
        clearInterval(timerRef.current);
      }
      if (audioUrl) {
        URL.revokeObjectURL(audioUrl);
      }
    };
  }, [audioUrl]);

  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mediaRecorder = new MediaRecorder(stream);
      mediaRecorderRef.current = mediaRecorder;

      const chunks: BlobPart[] = [];
      mediaRecorder.ondataavailable = (event) => {
        chunks.push(event.data);
      };

      mediaRecorder.onstop = () => {
        const blob = new Blob(chunks, { type: 'audio/webm' });
        setAudioBlob(blob);
        const url = URL.createObjectURL(blob);
        setAudioUrl(url);
        stream.getTracks().forEach(track => track.stop());
      };

      mediaRecorder.start();
      setIsRecording(true);
      setRecordingTime(0);

      timerRef.current = setInterval(() => {
        setRecordingTime(prev => prev + 1);
      }, 1000);
    } catch (error) {
      console.error('Error starting recording:', error);
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop();
      setIsRecording(false);
      if (timerRef.current) {
        clearInterval(timerRef.current);
      }
    }
  };

  const playRecording = () => {
    if (audioUrl && audioRef.current) {
      if (isPlaying) {
        audioRef.current.pause();
        setIsPlaying(false);
      } else {
        audioRef.current.play();
        setIsPlaying(true);
      }
    }
  };

  const handlePlayEnd = () => {
    setIsPlaying(false);
  };

  const deleteRecording = () => {
    setAudioBlob(null);
    if (audioUrl) {
      URL.revokeObjectURL(audioUrl);
      setAudioUrl(null);
    }
    setRecordingTime(0);
  };

  const sendRecording = () => {
    if (audioBlob) {
      onSend(audioBlob);
      onClose();
    }
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <div className="voice-recorder-overlay" onClick={onClose}>
      <div className="voice-recorder-container" onClick={(e) => e.stopPropagation()}>
        <div className="voice-recorder-header">
          <h3>Voice Message</h3>
          <button className="close-btn" onClick={onClose}>
            ×
          </button>
        </div>

        <div className="voice-recorder-content">
          {!audioBlob ? (
            <div className="recording-section">
              <div className="recording-visual">
                <div className={`recording-circle ${isRecording ? 'recording' : ''}`}>
                  <IoIosMic size={32} />
                </div>
                <div className="recording-waves">
                  <div className="wave"></div>
                  <div className="wave"></div>
                  <div className="wave"></div>
                </div>
              </div>
              
              <div className="recording-info">
                <p className="recording-time">
                  {formatTime(recordingTime)}
                </p>
                <p className="recording-status">
                  {isRecording ? 'Recording...' : 'Tap to record'}
                </p>
              </div>

              <div className="recording-controls">
                {!isRecording ? (
                  <button 
                    className="record-btn"
                    onClick={startRecording}
                  >
                    <IoIosMic size={24} />
                  </button>
                ) : (
                  <button 
                    className="stop-btn"
                    onClick={stopRecording}
                  >
                    <IoIosStop size={24} />
                  </button>
                )}
              </div>
            </div>
          ) : (
            <div className="playback-section">
              <div className="playback-visual">
                <div className="playback-circle">
                  <IoIosPlay size={32} />
                </div>
                <div className="playback-waveform">
                  <div className="wave-bar"></div>
                  <div className="wave-bar"></div>
                  <div className="wave-bar"></div>
                  <div className="wave-bar"></div>
                  <div className="wave-bar"></div>
                  <div className="wave-bar"></div>
                  <div className="wave-bar"></div>
                  <div className="wave-bar"></div>
                </div>
              </div>

              <div className="playback-info">
                <p className="playback-time">
                  {formatTime(recordingTime)}
                </p>
                <p className="playback-status">
                  {isPlaying ? 'Playing...' : 'Tap to play'}
                </p>
              </div>

              <div className="playback-controls">
                <button 
                  className="play-btn"
                  onClick={playRecording}
                >
                  {isPlaying ? <IoIosPause size={24} /> : <IoIosPlay size={24} />}
                </button>
                
                <button 
                  className="delete-btn"
                  onClick={deleteRecording}
                >
                  <IoIosTrash size={20} />
                </button>
                
                <button 
                  className="send-btn"
                  onClick={sendRecording}
                >
                  <IoIosSend size={20} />
                </button>
              </div>

              <audio
                ref={audioRef}
                src={audioUrl || undefined}
                onEnded={handlePlayEnd}
                preload="metadata"
              />
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default VoiceRecorder;