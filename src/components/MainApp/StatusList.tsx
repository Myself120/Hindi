import React, { useState, useEffect } from 'react';
import { useAuthStore } from '../../store/authStore';
import { Status } from '../../types';
import { IoIosAdd, IoIosCamera, IoIosText, IoIosMore } from 'react-icons/io';
import { BsThreeDotsVertical } from 'react-icons/bs';
import { formatDistanceToNow } from 'date-fns';
import './StatusList.css';

const StatusList: React.FC = () => {
  const { user } = useAuthStore();
  const [statuses, setStatuses] = useState<Status[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    loadStatuses();
  }, []);

  const loadStatuses = async () => {
    setIsLoading(true);
    try {
      const response = await fetch('/api/status', {
        headers: {
          Authorization: `Bearer ${useAuthStore.getState().token}`,
        },
      });

      if (response.ok) {
        const statusesData = await response.json();
        setStatuses(statusesData);
      }
    } catch (error) {
      console.error('Error loading statuses:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const getStatusIcon = (type: string) => {
    switch (type) {
      case 'image':
        return <IoIosCamera size={20} />;
      case 'video':
        return <IoIosCamera size={20} />;
      default:
        return <IoIosText size={20} />;
    }
  };

  const getStatusPreview = (status: Status) => {
    if (status.type === 'text') {
      return status.content;
    } else {
      return `${status.type.charAt(0).toUpperCase() + status.type.slice(1)} status`;
    }
  };

  const isStatusExpired = (status: Status) => {
    return new Date(status.expiresAt) < new Date();
  };

  const filteredStatuses = statuses.filter(status => !isStatusExpired(status));

  return (
    <div className="status-list">
      <div className="status-list-header">
        <h2>Status</h2>
        <div className="status-actions">
          <button className="status-action-btn">
            <IoIosMore size={20} />
          </button>
        </div>
      </div>

      <div className="status-list-content">
        {/* My Status */}
        <div className="my-status-section">
          <div className="my-status-item">
            <div className="status-avatar">
              {user?.profilePicture ? (
                <img src={user.profilePicture} alt={user.username} />
              ) : (
                <div className="status-avatar-initial">
                  {user?.username?.charAt(0).toUpperCase()}
                </div>
              )}
            </div>
            <div className="status-info">
              <h3>My Status</h3>
              <p>Tap to add status update</p>
            </div>
            <button className="add-status-btn">
              <IoIosAdd size={24} />
            </button>
          </div>
        </div>

        {/* Recent Updates */}
        <div className="recent-updates-section">
          <h4>Recent Updates</h4>
          {isLoading ? (
            <div className="loading-state">
              <div className="loading-spinner"></div>
              <p>Loading statuses...</p>
            </div>
          ) : filteredStatuses.length === 0 ? (
            <div className="empty-state">
              <div className="empty-icon">📱</div>
              <h3>No status updates</h3>
              <p>Your contacts haven't shared any status updates</p>
            </div>
          ) : (
            <div className="status-items">
              {filteredStatuses.map((status) => (
                <div key={status._id} className="status-item">
                  <div className="status-avatar">
                    <div className="status-avatar-initial">
                      {status.userId.charAt(0).toUpperCase()}
                    </div>
                  </div>
                  <div className="status-content">
                    <div className="status-header">
                      <h4>Contact Name</h4>
                      <span className="status-time">
                        {formatDistanceToNow(new Date(status.createdAt), { addSuffix: true })}
                      </span>
                    </div>
                    <div className="status-preview">
                      <div className="status-type-icon">
                        {getStatusIcon(status.type)}
                      </div>
                      <p>{getStatusPreview(status)}</p>
                    </div>
                    <div className="status-views">
                      {status.views.length} view{status.views.length !== 1 ? 's' : ''}
                    </div>
                  </div>
                  <button className="status-menu-btn">
                    <BsThreeDotsVertical size={16} />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default StatusList;