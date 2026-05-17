import React, { useEffect, useState } from 'react';
import { FaSearch } from 'react-icons/fa';
import axios from 'axios';
import { toast } from 'react-toastify';
import { useAuthStore } from '../../src/stores/authStore';
import { useNavigate } from 'react-router-dom';
import { IoArrowBackSharp } from 'react-icons/io5';
import { BiLogOut } from "react-icons/bi";
import '../../src/sidebar.css';

const Sidebar = ({ onSelectUser, selectedConversation }) => {
    const navigate = useNavigate();
    const authUser = useAuthStore((state) => state.authUser);
    const setAuthUser = useAuthStore((state) => state.setAuthUser);

    const [searchInput, setSearchInput] = useState('');
    const [searchUser, setSearchUser] = useState([]);
    const [chatUser, setChatUser] = useState([]);
    const [loading, setLoading] = useState(false);
    const [selectedUserId, setSelectedUserId] = useState(null);

    // Keep selectedUserId in sync if parent changes selectedConversation
    useEffect(() => {
        setSelectedUserId(selectedConversation?._id || null);
    }, [selectedConversation]);

    useEffect(() => {
        const chatUserHandler = async () => {
            setLoading(true);
            try {
                const chatters = await axios.get(`/api/user/currentChatUser`);
                const data = chatters.data;

                setChatUser(Array.isArray(data) ? data : []);
            } catch (error) {
                console.log(error);
                toast.error("Failed to load chats");
            } finally {
                setLoading(false);
            }
        };

        chatUserHandler();
    }, []);

    const handelSearchSubmit = async (e) => {
        e.preventDefault();
        if (!searchInput.trim()) {
            toast.info("Please enter a search query");
            return;
        }
        setLoading(true);

        try {
            const search = await axios.get(`/api/user/search?search=${searchInput}`);
            const data = search.data;

            if (Array.isArray(data) && data.length === 0) {
                toast.info("User not found");
                setSearchUser([]);
            } else if (Array.isArray(data)) {
                setSearchUser(data);
            } else {
                setSearchUser([]);
            }
        } catch (error) {
            console.log(error);
            toast.error("Search failed");
        } finally {
            setLoading(false);
        }
    };

    const handelUserClick = (user) => {
        onSelectUser(user);
        setSelectedUserId(user._id);
    };

    const handSearchback = () => {
        setSearchUser([]);
        setSearchInput('');
    };

    const handelLogOut = async () => {
        const confirmLogout = window.prompt("Type your username to logout");

        if (confirmLogout === authUser?.username) {
            setLoading(true);
            try {
                const logout = await axios.post('/api/auth/logout');
                const data = logout.data;

                if (data?.success === false) {
                    toast.error(data?.message || "Logout failed");
                    return;
                }

                toast.info(data?.message || "Logged out");
                localStorage.removeItem('chatapp');
                setAuthUser(null);
                navigate('/login');
            } catch (error) {
                console.log(error);
                toast.error("Logout failed");
            } finally {
                setLoading(false);
            }
        } else {
            toast.info("Logout cancelled");
        }
    };

    const renderUserCard = (user) => (
        <div key={user._id} className="sidebar-user-wrap">
            <div
                onClick={() => handelUserClick(user)}
                className={`sidebar-user-card ${selectedUserId === user._id ? 'active' : ''}`}
            >
                <div className="avatar">
                    <div className="avatar-img">
                        <img src={user.profilepic} alt="user" />
                    </div>
                </div>

                <div className="sidebar-user-info">
                    <p className="sidebar-username">{user.username}</p>
                    <p className="sidebar-fullname">{user.fullname}</p>
                </div>
            </div>

            <div className="sidebar-divider" />
        </div>
    );

   // ... (keep all the logic the same, only update the return)

return (
  <div className="sidebar-shell">
    <div className="sidebar-top">
      <form onSubmit={handelSearchSubmit} className="sidebar-search-form">
        <input
          value={searchInput}
          onChange={(e) => setSearchInput(e.target.value)}
          type="text"
          className="sidebar-search-input"
          placeholder="Search users..."
        />
        <button type="submit" className="sidebar-search-btn">
          <FaSearch size={14} />
        </button>
      </form>
      <img
        onClick={() => {
          // Profile route not yet implemented
          toast.info("Profile page coming soon");
        }}
        src={authUser?.profilepic}
        className="sidebar-profile-pic"
        alt="profile"
      />
    </div>

    <div className="sidebar-top-divider" />

    {searchUser?.length > 0 ? (
      <>
        <p className="sidebar-section-label">Search Results</p>
        <div className="sidebar-list">
          {searchUser.map((user) => renderUserCard(user))}
        </div>
        <div className="sidebar-bottom-actions">
          <button onClick={handSearchback} className="sidebar-back-btn">
            <IoArrowBackSharp size={18} />
          </button>
          <p className="sidebar-logout-text">Back to chats</p>
        </div>
      </>
    ) : (
      <>
        <p className="sidebar-section-label">Messages</p>
        <div className="sidebar-list">
          {loading ? (
            <div className="sidebar-empty-state">
              <div className="loading loading-spinner" />
            </div>
          ) : chatUser.length === 0 ? (
            <div className="sidebar-empty-state">
              <h1>Why are you alone? 🤔</h1>
              <p>Search a username to start chatting</p>
            </div>
          ) : (
            chatUser.map((user) => renderUserCard(user))
          )}
        </div>
        <div className="sidebar-bottom-actions">
          <button onClick={handelLogOut} className="sidebar-logout-btn" disabled={loading}>
            <BiLogOut size={18} />
          </button>
          <p className="sidebar-logout-text">Logout</p>
        </div>
      </>
    )}
  </div>
);
}

export default Sidebar;