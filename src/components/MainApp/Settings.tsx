import React, { useState } from 'react';
import { useAuthStore } from '../../store/authStore';
import { 
  IoIosPerson, 
  IoIosChatbubbles, 
  IoIosNotifications, 
  IoIosMoon, 
  IoIosShield, 
  IoIosHelp, 
  IoIosLogOut,
  IoIosArrowForward,
  IoIosCheckmark
} from 'react-icons/io';
import { BsThreeDotsVertical } from 'react-icons/bs';
import './Settings.css';

const Settings: React.FC = () => {
  const { user, logout } = useAuthStore();
  const [activeSection, setActiveSection] = useState('profile');

  const handleLogout = () => {
    logout();
  };

  const settingsSections = [
    { id: 'profile', title: 'Profile', icon: IoIosPerson },
    { id: 'chats', title: 'Chats', icon: IoIosChatbubbles },
    { id: 'notifications', title: 'Notifications', icon: IoIosNotifications },
    { id: 'appearance', title: 'Appearance', icon: IoIosMoon },
    { id: 'privacy', title: 'Privacy', icon: IoIosShield },
    { id: 'help', title: 'Help', icon: IoIosHelp },
  ];

  const renderProfileSection = () => (
    <div className="settings-section">
      <div className="profile-header">
        <div className="profile-avatar">
          {user?.profilePicture ? (
            <img src={user.profilePicture} alt={user.username} />
          ) : (
            <div className="profile-avatar-initial">
              {user?.username?.charAt(0).toUpperCase()}
            </div>
          )}
        </div>
        <div className="profile-info">
          <h3>{user?.username}</h3>
          <p>{user?.email}</p>
          <p>{user?.phone}</p>
        </div>
        <button className="edit-profile-btn">
          Edit
        </button>
      </div>

      <div className="profile-options">
        <div className="setting-item">
          <div className="setting-info">
            <h4>Profile Photo</h4>
            <p>Change your profile picture</p>
          </div>
          <IoIosArrowForward size={16} />
        </div>
        
        <div className="setting-item">
          <div className="setting-info">
            <h4>Username</h4>
            <p>Change your username</p>
          </div>
          <IoIosArrowForward size={16} />
        </div>
        
        <div className="setting-item">
          <div className="setting-info">
            <h4>About</h4>
            <p>Tell others about yourself</p>
          </div>
          <IoIosArrowForward size={16} />
        </div>
      </div>
    </div>
  );

  const renderChatsSection = () => (
    <div className="settings-section">
      <div className="setting-item">
        <div className="setting-info">
          <h4>Chat Wallpaper</h4>
          <p>Set a wallpaper for your chats</p>
        </div>
        <IoIosArrowForward size={16} />
      </div>
      
      <div className="setting-item">
        <div className="setting-info">
          <h4>Font Size</h4>
          <p>Medium</p>
        </div>
        <IoIosArrowForward size={16} />
      </div>
      
      <div className="setting-item">
        <div className="setting-info">
          <h4>Enter Key</h4>
          <p>Send message</p>
        </div>
        <IoIosArrowForward size={16} />
      </div>
      
      <div className="setting-item">
        <div className="setting-info">
          <h4>Media Auto-Download</h4>
          <p>Configure auto-download settings</p>
        </div>
        <IoIosArrowForward size={16} />
      </div>
    </div>
  );

  const renderNotificationsSection = () => (
    <div className="settings-section">
      <div className="setting-item">
        <div className="setting-info">
          <h4>Message Notifications</h4>
          <p>Receive notifications for new messages</p>
        </div>
        <div className="toggle-switch">
          <input type="checkbox" id="message-notifications" defaultChecked />
          <label htmlFor="message-notifications"></label>
        </div>
      </div>
      
      <div className="setting-item">
        <div className="setting-info">
          <h4>Group Notifications</h4>
          <p>Receive notifications for group messages</p>
        </div>
        <div className="toggle-switch">
          <input type="checkbox" id="group-notifications" defaultChecked />
          <label htmlFor="group-notifications"></label>
        </div>
      </div>
      
      <div className="setting-item">
        <div className="setting-info">
          <h4>Sound</h4>
          <p>Play sound for notifications</p>
        </div>
        <div className="toggle-switch">
          <input type="checkbox" id="sound" defaultChecked />
          <label htmlFor="sound"></label>
        </div>
      </div>
      
      <div className="setting-item">
        <div className="setting-info">
          <h4>Vibration</h4>
          <p>Vibrate for notifications</p>
        </div>
        <div className="toggle-switch">
          <input type="checkbox" id="vibration" defaultChecked />
          <label htmlFor="vibration"></label>
        </div>
      </div>
    </div>
  );

  const renderAppearanceSection = () => (
    <div className="settings-section">
      <div className="setting-item">
        <div className="setting-info">
          <h4>Theme</h4>
          <p>Dark</p>
        </div>
        <IoIosArrowForward size={16} />
      </div>
      
      <div className="setting-item">
        <div className="setting-info">
          <h4>Accent Color</h4>
          <p>Green</p>
        </div>
        <IoIosArrowForward size={16} />
      </div>
      
      <div className="setting-item">
        <div className="setting-info">
          <h4>Language</h4>
          <p>English</p>
        </div>
        <IoIosArrowForward size={16} />
      </div>
    </div>
  );

  const renderPrivacySection = () => (
    <div className="settings-section">
      <div className="setting-item">
        <div className="setting-info">
          <h4>Last Seen</h4>
          <p>Everyone</p>
        </div>
        <IoIosArrowForward size={16} />
      </div>
      
      <div className="setting-item">
        <div className="setting-info">
          <h4>Profile Photo</h4>
          <p>Everyone</p>
        </div>
        <IoIosArrowForward size={16} />
      </div>
      
      <div className="setting-item">
        <div className="setting-info">
          <h4>Status</h4>
          <p>Everyone</p>
        </div>
        <IoIosArrowForward size={16} />
      </div>
      
      <div className="setting-item">
          <div className="setting-info">
            <h4>Read Receipts</h4>
            <p>Send read receipts</p>
          </div>
          <div className="toggle-switch">
            <input type="checkbox" id="read-receipts" defaultChecked />
            <label htmlFor="read-receipts"></label>
          </div>
        </div>
      
      <div className="setting-item">
        <div className="setting-info">
          <h4>Blocked Contacts</h4>
          <p>Manage blocked contacts</p>
        </div>
        <IoIosArrowForward size={16} />
      </div>
    </div>
  );

  const renderHelpSection = () => (
    <div className="settings-section">
      <div className="setting-item">
        <div className="setting-info">
          <h4>Help Center</h4>
          <p>Get help and support</p>
        </div>
        <IoIosArrowForward size={16} />
      </div>
      
      <div className="setting-item">
        <div className="setting-info">
          <h4>Contact Us</h4>
          <p>Send feedback or report issues</p>
        </div>
        <IoIosArrowForward size={16} />
      </div>
      
      <div className="setting-item">
        <div className="setting-info">
          <h4>Privacy Policy</h4>
          <p>Read our privacy policy</p>
        </div>
        <IoIosArrowForward size={16} />
      </div>
      
      <div className="setting-item">
        <div className="setting-info">
          <h4>Terms of Service</h4>
          <p>Read our terms of service</p>
        </div>
        <IoIosArrowForward size={16} />
      </div>
    </div>
  );

  const renderSectionContent = () => {
    switch (activeSection) {
      case 'profile':
        return renderProfileSection();
      case 'chats':
        return renderChatsSection();
      case 'notifications':
        return renderNotificationsSection();
      case 'appearance':
        return renderAppearanceSection();
      case 'privacy':
        return renderPrivacySection();
      case 'help':
        return renderHelpSection();
      default:
        return renderProfileSection();
    }
  };

  return (
    <div className="settings">
      <div className="settings-sidebar">
        <div className="settings-header">
          <h2>Settings</h2>
        </div>
        
        <div className="settings-nav">
          {settingsSections.map((section) => {
            const Icon = section.icon;
            return (
              <button
                key={section.id}
                className={`settings-nav-item ${activeSection === section.id ? 'active' : ''}`}
                onClick={() => setActiveSection(section.id)}
              >
                <Icon size={20} />
                <span>{section.title}</span>
              </button>
            );
          })}
        </div>
        
        <div className="settings-footer">
          <button className="logout-btn" onClick={handleLogout}>
            <IoIosLogOut size={20} />
            <span>Logout</span>
          </button>
        </div>
      </div>
      
      <div className="settings-content">
        <div className="settings-content-header">
          <h3>{settingsSections.find(s => s.id === activeSection)?.title}</h3>
        </div>
        
        <div className="settings-content-body">
          {renderSectionContent()}
        </div>
      </div>
    </div>
  );
};

export default Settings;