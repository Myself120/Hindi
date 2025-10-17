import React, { useState, useEffect } from 'react';
import { useChatStore } from '../../store/chatStore';
import { useAuthStore } from '../../store/authStore';
import { Contact } from '../../types';
import { IoIosSearch, IoIosClose, IoIosPersonAdd } from 'react-icons/io';
import { BsThreeDotsVertical } from 'react-icons/bs';
import './ContactList.css';

interface ContactListProps {
  onContactSelect: (contact: Contact) => void;
  onClose: () => void;
}

const ContactList: React.FC<ContactListProps> = ({ onContactSelect, onClose }) => {
  const { contacts, setContacts } = useChatStore();
  const { user } = useAuthStore();
  const [searchQuery, setSearchQuery] = useState('');
  const [filteredContacts, setFilteredContacts] = useState<Contact[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    loadContacts();
  }, []);

  useEffect(() => {
    if (!searchQuery.trim()) {
      setFilteredContacts(contacts);
    } else {
      const filtered = contacts.filter(contact => {
        const searchLower = searchQuery.toLowerCase();
        return contact.name.toLowerCase().includes(searchLower) ||
               contact.phone.includes(searchQuery) ||
               contact.user.username.toLowerCase().includes(searchLower) ||
               contact.user.email.toLowerCase().includes(searchLower);
      });
      setFilteredContacts(filtered);
    }
  }, [contacts, searchQuery]);

  const loadContacts = async () => {
    setIsLoading(true);
    try {
      const response = await fetch('/api/contacts', {
        headers: {
          Authorization: `Bearer ${useAuthStore.getState().token}`,
        },
      });

      if (response.ok) {
        const contactsData = await response.json();
        setContacts(contactsData);
      }
    } catch (error) {
      console.error('Error loading contacts:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const getContactAvatar = (contact: Contact) => {
    if (contact.user.profilePicture) {
      return (
        <div className="contact-avatar">
          <img src={contact.user.profilePicture} alt={contact.name} />
        </div>
      );
    } else {
      return (
        <div className="contact-avatar">
          {contact.name.charAt(0).toUpperCase()}
        </div>
      );
    }
  };

  const getContactStatus = (contact: Contact) => {
    if (contact.user.isOnline) {
      return 'Online';
    } else if (contact.user.lastSeen) {
      const lastSeen = new Date(contact.user.lastSeen);
      const now = new Date();
      const diffInMinutes = Math.floor((now.getTime() - lastSeen.getTime()) / (1000 * 60));
      
      if (diffInMinutes < 1) {
        return 'Just now';
      } else if (diffInMinutes < 60) {
        return `${diffInMinutes} minutes ago`;
      } else if (diffInMinutes < 1440) {
        const hours = Math.floor(diffInMinutes / 60);
        return `${hours} hour${hours > 1 ? 's' : ''} ago`;
      } else {
        return lastSeen.toLocaleDateString();
      }
    } else {
      return 'Offline';
    }
  };

  return (
    <div className="contact-list">
      <div className="contact-list-header">
        <div className="header-content">
          <h2>New Chat</h2>
          <button className="close-btn" onClick={onClose}>
            <IoIosClose size={24} />
          </button>
        </div>
        
        <div className="search-container">
          <div className="search-box">
            <IoIosSearch className="search-icon" size={20} />
            <input
              type="text"
              placeholder="Search contacts"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
        </div>
      </div>

      <div className="contact-list-content">
        {isLoading ? (
          <div className="loading-state">
            <div className="loading-spinner"></div>
            <p>Loading contacts...</p>
          </div>
        ) : filteredContacts.length === 0 ? (
          <div className="empty-state">
            <div className="empty-icon">👥</div>
            <h3>No contacts found</h3>
            <p>Add some contacts to start chatting</p>
          </div>
        ) : (
          <div className="contact-items">
            {filteredContacts.map((contact) => (
              <div
                key={contact._id}
                className="contact-item"
                onClick={() => onContactSelect(contact)}
              >
                <div className="contact-avatar-container">
                  {getContactAvatar(contact)}
                  {contact.user.isOnline && (
                    <div className="online-indicator" />
                  )}
                </div>
                
                <div className="contact-info">
                  <div className="contact-header">
                    <h4 className="contact-name">{contact.name}</h4>
                    <button className="contact-menu-btn">
                      <BsThreeDotsVertical size={16} />
                    </button>
                  </div>
                  
                  <div className="contact-details">
                    <p className="contact-phone">{contact.phone}</p>
                    <p className="contact-status">{getContactStatus(contact)}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="contact-list-footer">
        <button className="add-contact-btn">
          <IoIosPersonAdd size={20} />
          <span>Add Contact</span>
        </button>
      </div>
    </div>
  );
};

export default ContactList;