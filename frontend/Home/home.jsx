import React, { useState } from 'react';
import Sidebar from './components/Sidebar';
import MessageContainer from './components/MessageContainer';
import './home.css';

const Home = () => {
  const [selectedUser, setSelectedUser] = useState(null);
  const [isSidebarVisible, setIsSidebarVisible] = useState(true);

  const handleUserSelect = (user) => {
    setSelectedUser(user);
    setIsSidebarVisible(false);
  };

  const handleShowSidebar = () => {
    setIsSidebarVisible(true);
    setSelectedUser(null);
  };

  return (
    <div className="home-root">
      <div className="chat-frame">
        <div className={`sidebar-panel ${!isSidebarVisible ? 'hidden-mobile' : ''}`}>
          <Sidebar
            onSelectUser={handleUserSelect}
            selectedConversation={selectedUser}
          />
        </div>
        <div className={`chat-panel ${isSidebarVisible && !selectedUser ? 'hidden-mobile' : ''}`}>
          <MessageContainer
            selectedConversation={selectedUser}
            onBackUser={handleShowSidebar}
          />
        </div>
      </div>
    </div>
  );
};

export default Home;