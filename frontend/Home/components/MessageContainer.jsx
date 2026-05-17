import React, { useEffect, useState, useRef } from 'react';
import { useAuthStore } from '../../src/stores/authStore';
import { useSocketStore } from '../../src/stores/socketStore';

import { TiMessages } from "react-icons/ti";
import { IoArrowBackSharp, IoSend } from 'react-icons/io5';

import axios from 'axios';

import '../../src/messageContainer.css';

const MessageContainer = ({ selectedConversation, onBackUser }) => {

    const authUser = useAuthStore((state) => state.authUser);
    const socket = useSocketStore((state) => state.socket);
    const onlineUsers = useSocketStore((state) => state.onlineUsers);

    const [messages, setMessages] = useState([]);
    const [loading, setLoading] = useState(false);
    const [sending, setSending] = useState(false);
    const [sendData, setSendData] = useState("");

    const lastMessageRef = useRef();

    

    useEffect(() => {
        setTimeout(() => {
            lastMessageRef?.current?.scrollIntoView({
                behavior: "smooth"
            });
        }, 100);
    }, [messages]);

   

    useEffect(() => {

        const getMessages = async () => {

            if (!selectedConversation?._id) return;

            setLoading(true);

            try {

                const res = await axios.get(
                    `/api/message/${selectedConversation._id}`
                );

                setMessages(res.data);

            } catch (error) {

                console.log(error);

            } finally {

                setLoading(false);
            }
        };

        setMessages([]);

        getMessages();

    }, [selectedConversation]);

    // SOCKET LISTENER

    useEffect(() => {

        if (!socket) return;

        const handleNewMessage = (newMessage) => {

            // only add messages of current chat
            const isSender = newMessage.senderId === authUser._id;
            const isReceiver = newMessage.receiverId === authUser._id;
            const isFromSelected = newMessage.senderId === selectedConversation?._id || newMessage.receiverId === selectedConversation?._id;

            if (isFromSelected && (isSender || isReceiver)) {

                setMessages((prev) => [...prev, newMessage]);
            }
        };

        socket.on("newMessage", handleNewMessage);

        return () => {
            socket.off("newMessage", handleNewMessage);
        };

    }, [socket, selectedConversation, authUser]);

    // SEND MESSAGE

    const handleSubmit = async (e) => {

        e.preventDefault();

        if (!sendData.trim()) return;

        setSending(true);

        try {

            const res = await axios.post(
                `/api/message/send/${selectedConversation._id}`,
                {
                    message: sendData
                }
            );

            // Add message to state immediately (optimistic update)
            
            setSendData('');

        } catch (error) {

            console.log(error);

        } finally {

            setSending(false);
        }
    };

    return (
        <div className="message-shell">

            {selectedConversation === null ? (

                <div className="message-empty-state">

                    <div className="message-empty-card">

                        <div className="message-empty-icon">
                            <TiMessages />
                        </div>

                        <p className="message-empty-greet">
                            Hey, {authUser?.username} 👋
                        </p>

                        <p className="message-empty-text">
                            Pick a conversation or search someone to start chatting
                        </p>

                    </div>

                </div>

            ) : (

                <>

                    {/* HEADER */}

                    <div className="message-header">

                        <button
                            onClick={onBackUser}
                            className="message-back-btn"
                        >
                            <IoArrowBackSharp size={18} />
                        </button>

                        <div className="message-user-meta">

                            <div className="message-user-avatar-wrap">

                                <img
                                    className="message-user-avatar"
                                    src={selectedConversation?.profilepic}
                                    alt={selectedConversation?.username}
                                />

                            </div>

                            <div className="message-user-text">

                                <span className="message-user-name">
                                    {selectedConversation?.username}
                                </span>

                                <span className="message-user-subtitle">
                                    {onlineUsers?.includes(selectedConversation?._id?.toString()) ? "🟢 Online" : "⚫ Offline"}
                                </span>

                            </div>

                        </div>

                    </div>

                    {/* MESSAGE LIST */}

                    <div className="message-list">

                        {loading && (
                            <div className="message-loading">
                                <div className="loading loading-spinner" />
                            </div>
                        )}

                        {!loading && messages.length === 0 && (

                            <div className="message-start-state">
                                Say hello to {selectedConversation?.username} 👋
                            </div>

                        )}

                        {!loading && messages.map((message) => {

                            const isMe =
                                message.senderId === authUser._id;

                            return (

                                <div
                                    key={message?._id}
                                    ref={lastMessageRef}
                                    className={`message-row ${isMe ? 'end' : 'start'}`}
                                >

                                    <div
                                        className={`message-bubble ${isMe ? 'me' : 'them'}`}
                                    >
                                        {message?.message}
                                    </div>

                                    <div className="message-meta">

                                        {new Date(
                                            message?.createdAt
                                        ).toLocaleTimeString(
                                            'en-IN',
                                            {
                                                hour: 'numeric',
                                                minute: 'numeric'
                                            }
                                        )}

                                    </div>

                                </div>
                            );
                        })}

                    </div>

                    {/* INPUT */}

                    <form
                        onSubmit={handleSubmit}
                        className="message-input-form"
                    >

                        <div className="message-input-wrap">

                            <input
                                value={sendData}
                                onChange={(e) => setSendData(e.target.value)}
                                required
                                type="text"
                                placeholder="Type a message..."
                                className="message-input"
                            />

                            <button
                                type="submit"
                                className="message-send-btn"
                                disabled={sending}
                            >

                                {sending ? (

                                    <div
                                        className="loading loading-spinner"
                                        style={{
                                            width: 18,
                                            height: 18
                                        }}
                                    />

                                ) : (

                                    <IoSend size={18} />

                                )}

                            </button>

                        </div>

                    </form>

                </>
            )}

        </div>
    );
};

export default MessageContainer;