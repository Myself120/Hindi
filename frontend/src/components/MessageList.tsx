'use client';

import { useEffect, useRef } from 'react';
import { useChatStore } from '@/store/chatStore';
import { useAuthStore } from '@/store/authStore';
import { format } from 'date-fns';
import { BsCheck, BsCheckAll } from 'react-icons/bs';

export default function MessageList() {
  const { messages, selectedChat } = useChatStore();
  const { user } = useAuthStore();
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  if (!selectedChat) {
    return (
      <div className="flex-1 flex items-center justify-center chat-pattern">
        <div className="text-center text-text-secondary max-w-md px-8">
          <div className="mb-6">
            <svg
              viewBox="0 0 303 172"
              width="360"
              height="205"
              className="mx-auto opacity-10"
            >
              <path
                fill="currentColor"
                d="M229.5 101.5l-1.5-1.5c-1-.5-2-1.5-2.5-2.5-1-1.5-1-3-1-4.5 0-7.5 6-13.5 13.5-13.5s13.5 6 13.5 13.5c0 3.5-1.5 7-4 9.5l-18 18z"
              />
            </svg>
          </div>
          <h2 className="text-3xl font-light mb-4">WhatsApp Clone</h2>
          <p className="text-sm">
            Send and receive messages without keeping your phone online.
            <br />
            Use WhatsApp on up to 4 linked devices and 1 phone at the same time.
          </p>
        </div>
      </div>
    );
  }

  const getMessageStatus = (message: any) => {
    const isOwnMessage = message.sender._id === user?._id;
    if (!isOwnMessage) return null;

    if (message.status === 'read') {
      return <BsCheckAll className="text-blue-400" size={16} />;
    } else if (message.status === 'delivered') {
      return <BsCheckAll className="text-text-secondary" size={16} />;
    } else {
      return <BsCheck className="text-text-secondary" size={16} />;
    }
  };

  return (
    <div className="flex-1 overflow-y-auto chat-pattern px-4 sm:px-12 py-4">
      {messages.map((message) => {
        const isOwnMessage = message.sender._id === user?._id;

        return (
          <div
            key={message._id}
            className={`flex mb-2 ${isOwnMessage ? 'justify-end' : 'justify-start'}`}
          >
            <div
              className={`message-bubble px-3 py-2 rounded-lg ${
                isOwnMessage
                  ? 'bg-[#005c4b] text-white'
                  : 'bg-bg-panel text-text-primary'
              }`}
            >
              {selectedChat.isGroupChat && !isOwnMessage && (
                <p className="text-xs font-semibold text-primary mb-1">
                  {message.sender.name}
                </p>
              )}

              {message.replyTo && (
                <div className="bg-black/20 border-l-4 border-primary pl-2 py-1 mb-2 text-sm">
                  <p className="text-primary font-semibold text-xs">
                    {typeof message.replyTo === 'object' && message.replyTo.sender
                      ? message.replyTo.sender._id === user?._id
                        ? 'You'
                        : message.replyTo.sender.name
                      : 'Unknown'}
                  </p>
                  <p className="opacity-75 truncate">
                    {typeof message.replyTo === 'object' ? message.replyTo.content : ''}
                  </p>
                </div>
              )}

              {message.messageType === 'image' && message.mediaUrl && (
                <img
                  src={`${process.env.NEXT_PUBLIC_API_URL}${message.mediaUrl}`}
                  alt="Shared image"
                  className="rounded mb-1 max-w-sm"
                />
              )}

              {message.messageType === 'video' && message.mediaUrl && (
                <video
                  src={`${process.env.NEXT_PUBLIC_API_URL}${message.mediaUrl}`}
                  controls
                  className="rounded mb-1 max-w-sm"
                />
              )}

              {message.messageType === 'audio' && message.mediaUrl && (
                <audio
                  src={`${process.env.NEXT_PUBLIC_API_URL}${message.mediaUrl}`}
                  controls
                  className="mb-1"
                />
              )}

              {message.messageType === 'document' && message.mediaUrl && (
                <div className="flex items-center space-x-2 bg-black/20 p-2 rounded mb-1">
                  <span>📄</span>
                  <div>
                    <p className="text-sm font-semibold">{message.fileName}</p>
                    <p className="text-xs opacity-75">
                      {message.mediaSize
                        ? `${(message.mediaSize / 1024).toFixed(2)} KB`
                        : 'Document'}
                    </p>
                  </div>
                </div>
              )}

              {message.content && <p className="whitespace-pre-wrap break-words">{message.content}</p>}

              <div className="flex items-center justify-end space-x-1 mt-1">
                {message.isForwarded && (
                  <span className="text-xs opacity-75 mr-1">Forwarded</span>
                )}
                <span className="text-xs opacity-75">
                  {format(new Date(message.createdAt), 'HH:mm')}
                </span>
                {getMessageStatus(message)}
              </div>

              {message.reactions && message.reactions.length > 0 && (
                <div className="flex items-center space-x-1 mt-1">
                  {message.reactions.map((reaction, idx) => (
                    <span key={idx} className="text-sm">
                      {reaction.emoji}
                    </span>
                  ))}
                </div>
              )}
            </div>
          </div>
        );
      })}
      <div ref={messagesEndRef} />
    </div>
  );
}
