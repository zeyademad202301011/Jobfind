import { useState, useEffect, useRef } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { 
  MessageSquare, Send, User, Briefcase, Search, MoreVertical, 
  Phone, Video, Paperclip, Smile, ArrowLeft, Plus 
} from 'lucide-react';
import { apiClient } from '@/lib/api';
import { Message, User as UserType } from '@/types';
import { formatRelativeTime, formatDate } from '@/utils';
import { useAuthStore } from '@/stores/authStore';
import { Link } from 'react-router-dom';

interface Conversation {
  id: string;
  participants: UserType[];
  lastMessage: Message;
  unreadCount: number;
  isActive: boolean;
}

const Messages = () => {
  const { isAuthenticated, user } = useAuthStore();
  const [selectedConversation, setSelectedConversation] = useState<Conversation | null>(null);
  const [newMessage, setNewMessage] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [showCompose, setShowCompose] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const queryClient = useQueryClient();

  const { data: messagesResponse, isLoading, error } = useQuery({
    queryKey: ['messages'],
    queryFn: () => apiClient.getMessages(),
    enabled: isAuthenticated,
    retry: false,
  });

  const sendMessageMutation = useMutation({
    mutationFn: (data: { receiver_id: string; job_id?: string; content: string }) => 
      apiClient.sendMessage(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['messages'] });
      setNewMessage('');
    },
  });

  const messages = messagesResponse?.data || [];

  // Add welcome message for new users if no messages exist
  const messagesWithWelcome = messages.length === 0 && isAuthenticated && user ? [
    {
      _id: 'welcome-message',
      sender_id: 'manager',
      receiver_id: user._id,
      content: `Welcome to JobFind, ${user.name}! 👋\n\nI'm Alex Chen, your dedicated career manager here at JobFind. I'm here to help you:\n\n• Find the perfect job opportunities\n• Optimize your profile and resume\n• Navigate the application process\n• Connect with top employers\n\nFeel free to reach out anytime with questions about your job search journey. I'm here to support your success!\n\nBest regards,\nAlex Chen\nCareer Manager, JobFind`,
      created_at: new Date().toISOString(),
      sender: {
        _id: 'manager',
        name: 'Alex Chen',
        email: 'alex.chen@jobfind.com',
        role: 'admin',
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
        profilePhoto: '/manager-photo.jpg'
      },
      receiver: user
    } as Message
  ] : messages;

  // Group messages into conversations
  const conversations = messagesWithWelcome.reduce((acc: Conversation[], message: Message) => {
    const otherUserId = message.sender_id === user?._id ? message.receiver_id : message.sender_id;
    const conversationId = [user?._id, otherUserId].sort().join('_');
    
    const existingConversation = acc.find(c => c.id === conversationId);
    
    if (existingConversation) {
      // Update last message if this one is newer
      if (new Date(message.created_at) > new Date(existingConversation.lastMessage.created_at)) {
        existingConversation.lastMessage = message;
      }
      // Increment unread count if message is from other user and not read
      if (message.sender_id !== user?._id && !message.read_at) {
        existingConversation.unreadCount++;
      }
    } else {
      // Create new conversation
      acc.push({
        id: conversationId,
        participants: [
          { 
            _id: otherUserId, 
            name: message.sender?.name || 'Unknown User', 
            email: message.sender?.email || '',
            role: message.sender?.role || 'job_seeker',
            created_at: message.sender?.created_at || new Date().toISOString(),
            updated_at: message.sender?.updated_at || new Date().toISOString()
          }
        ],
        lastMessage: message,
        unreadCount: message.sender_id !== user?._id && !message.read_at ? 1 : 0,
        isActive: false,
      });
    }
    
    return acc;
  }, []);

  // Filter conversations based on search
  const filteredConversations = conversations.filter((conversation: Conversation) =>
    conversation.participants.some((participant: UserType) =>
      participant.name.toLowerCase().includes(searchQuery.toLowerCase())
    )
  );

  // Get messages for selected conversation
  const conversationMessages = selectedConversation 
    ? messages.filter(message => {
        const otherUserId = message.sender_id === user?._id ? message.receiver_id : message.sender_id;
        const conversationId = [user?._id, otherUserId].sort().join('_');
        return conversationId === selectedConversation.id;
      }).sort((a, b) => new Date(a.created_at).getTime() - new Date(b.created_at).getTime())
    : [];

  // Auto-scroll to bottom when new messages arrive
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [conversationMessages]);

  // Show login prompt if not authenticated
  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900 py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <div className="text-gray-400 dark:text-gray-500 mb-4">
            <MessageSquare className="w-16 h-16 mx-auto mb-4" />
            <h3 className="text-lg font-medium mb-2">Please log in</h3>
            <p className="text-gray-600 dark:text-gray-400 mb-6">
              You need to be logged in to view your messages.
            </p>
            <Link
              to="/login"
              className="btn-primary inline-flex items-center space-x-2"
            >
              <span>Login</span>
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const handleSendMessage = () => {
    if (!newMessage.trim() || !selectedConversation) return;

    const otherUser = selectedConversation.participants[0];
    
    sendMessageMutation.mutate({
      receiver_id: otherUser._id,
      job_id: selectedConversation.lastMessage.job_id,
      content: newMessage.trim(),
    });
  };

  const handleConversationSelect = (conversation: Conversation) => {
    setSelectedConversation(conversation);
    setShowCompose(false);
    // Mark conversation as active
    conversation.isActive = true;
    conversation.unreadCount = 0;
  };

  const handleComposeNew = () => {
    setShowCompose(true);
    setSelectedConversation(null);
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900 py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600 mx-auto"></div>
            <p className="mt-4 text-gray-600 dark:text-gray-400">Loading messages...</p>
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900 py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <div className="text-red-600 dark:text-red-400 mb-4">
            <MessageSquare className="w-16 h-16 mx-auto mb-4" />
            <h3 className="text-lg font-medium mb-2">Error loading messages</h3>
            <p className="text-gray-600 dark:text-gray-400">
              Something went wrong while fetching your messages. Please try again later.
            </p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      <div className="h-screen flex">
        {/* Conversations Sidebar */}
        <div className="w-80 bg-white dark:bg-gray-800 border-r border-gray-200 dark:border-gray-700 flex flex-col">
          {/* Header */}
          <div className="p-4 border-b border-gray-200 dark:border-gray-700">
            <div className="flex items-center justify-between mb-4">
              <h1 className="text-xl font-bold text-gray-900 dark:text-white">
                Messages
              </h1>
              <button
                onClick={handleComposeNew}
                className="p-2 rounded-full hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
              >
                <Plus className="w-5 h-5 text-gray-600 dark:text-gray-400" />
              </button>
            </div>
            
            {/* Search */}
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
              <input
                type="text"
                placeholder="Search conversations..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-10 pr-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-gray-50 dark:bg-gray-700 text-gray-900 dark:text-white placeholder-gray-500 dark:placeholder-gray-400 focus:ring-2 focus:ring-primary-500 focus:border-transparent"
              />
            </div>
          </div>

          {/* Conversations List */}
          <div className="flex-1 overflow-y-auto">
            {filteredConversations.length === 0 ? (
              <div className="p-8 text-center">
                <MessageSquare className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                <p className="text-gray-600 dark:text-gray-400">No conversations yet</p>
              </div>
            ) : (
              <div className="space-y-1 p-2">
                {filteredConversations.map((conversation: Conversation) => {
                  const otherUser = conversation.participants[0];
                  const isSelected = selectedConversation?.id === conversation.id;
                  
                  return (
                    <div
                      key={conversation.id}
                      onClick={() => handleConversationSelect(conversation)}
                      className={`
                        p-3 rounded-lg cursor-pointer transition-colors duration-200
                        ${isSelected
                          ? 'bg-primary-50 dark:bg-primary-900/20 border border-primary-200 dark:border-primary-800'
                          : 'hover:bg-gray-50 dark:hover:bg-gray-700'
                        }
                      `}
                    >
                      <div className="flex items-center space-x-3">
                        <div className="relative">
                          <div className="w-12 h-12 bg-primary-100 dark:bg-primary-900/20 rounded-full flex items-center justify-center">
                            <User className="w-6 h-6 text-primary-600 dark:text-primary-400" />
                          </div>
                          {conversation.unreadCount > 0 && (
                            <div className="absolute -top-1 -right-1 w-5 h-5 bg-red-500 text-white text-xs rounded-full flex items-center justify-center">
                              {conversation.unreadCount}
                            </div>
                          )}
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center justify-between">
                            <p className="text-sm font-medium text-gray-900 dark:text-white truncate">
                              {otherUser.name}
                            </p>
                            <span className="text-xs text-gray-500 dark:text-gray-400">
                              {formatRelativeTime(conversation.lastMessage.created_at)}
                            </span>
                          </div>
                          <p className="text-xs text-gray-600 dark:text-gray-400 truncate">
                            {conversation.lastMessage.content}
                          </p>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        {/* Chat Area */}
        <div className="flex-1 flex flex-col bg-white dark:bg-gray-800">
          {!selectedConversation && !showCompose ? (
            // Empty State
            <div className="flex-1 flex items-center justify-center">
              <div className="text-center text-gray-500 dark:text-gray-400">
                <MessageSquare className="w-16 h-16 mx-auto mb-4" />
                <h3 className="text-lg font-medium mb-2">Select a conversation</h3>
                <p>Choose a conversation from the sidebar to start messaging</p>
              </div>
            </div>
          ) : showCompose ? (
            // Compose New Message
            <div className="flex-1 flex flex-col">
              <div className="border-b border-gray-200 dark:border-gray-700 p-4">
                <div className="flex items-center space-x-3">
                  <button
                    onClick={() => setShowCompose(false)}
                    className="p-2 rounded-full hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
                  >
                    <ArrowLeft className="w-5 h-5 text-gray-600 dark:text-gray-400" />
                  </button>
                  <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                    New Message
                  </h3>
                </div>
              </div>
              
              <div className="flex-1 p-4">
                <div className="bg-gray-50 dark:bg-gray-700 rounded-lg p-4 mb-4">
                  <p className="text-sm text-gray-600 dark:text-gray-400">
                    To send a new message, you'll need to select a recipient. This feature will be implemented soon.
                  </p>
                </div>
              </div>
            </div>
          ) : (
            // Chat Thread
            <>
              {/* Chat Header */}
              <div className="border-b border-gray-200 dark:border-gray-700 p-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-3">
                    <button
                      onClick={() => setSelectedConversation(null)}
                      className="p-2 rounded-full hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors lg:hidden"
                    >
                      <ArrowLeft className="w-5 h-5 text-gray-600 dark:text-gray-400" />
                    </button>
                    <div className="w-10 h-10 bg-primary-100 dark:bg-primary-900/20 rounded-full flex items-center justify-center">
                      <User className="w-5 h-5 text-primary-600 dark:text-primary-400" />
                    </div>
                    <div>
                      <h3 className="font-semibold text-gray-900 dark:text-white">
                        {selectedConversation?.participants[0].name}
                      </h3>
                      <div className="flex items-center space-x-4 text-sm text-gray-500 dark:text-gray-400">
                        <span className="flex items-center space-x-1">
                          <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                          <span>Online</span>
                        </span>
                        {selectedConversation?.lastMessage.job && (
                          <span className="flex items-center space-x-1">
                            <Briefcase className="w-4 h-4" />
                            <span>Job related</span>
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                  
                  <div className="flex items-center space-x-2">
                    <button className="p-2 rounded-full hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors">
                      <Phone className="w-5 h-5 text-gray-600 dark:text-gray-400" />
                    </button>
                    <button className="p-2 rounded-full hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors">
                      <Video className="w-5 h-5 text-gray-600 dark:text-gray-400" />
                    </button>
                    <button className="p-2 rounded-full hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors">
                      <MoreVertical className="w-5 h-5 text-gray-600 dark:text-gray-400" />
                    </button>
                  </div>
                </div>
              </div>

              {/* Messages */}
              <div className="flex-1 overflow-y-auto p-4 space-y-4">
                {conversationMessages.length === 0 ? (
                  <div className="text-center text-gray-500 dark:text-gray-400 py-8">
                    <MessageSquare className="w-12 h-12 mx-auto mb-4" />
                    <p>No messages yet</p>
                    <p className="text-sm">Start the conversation!</p>
                  </div>
                ) : (
                  conversationMessages.map((message, index) => {
                    const isOwnMessage = message.sender_id === user?._id;
                    const showDate = index === 0 || 
                      new Date(message.created_at).toDateString() !== 
                      new Date(conversationMessages[index - 1].created_at).toDateString();

                    return (
                      <div key={message._id}>
                        {showDate && (
                          <div className="text-center mb-4">
                            <span className="text-xs text-gray-500 dark:text-gray-400 bg-gray-100 dark:bg-gray-700 px-3 py-1 rounded-full">
                              {formatDate(message.created_at)}
                            </span>
                          </div>
                        )}
                        
                        <div className={`flex ${isOwnMessage ? 'justify-end' : 'justify-start'}`}>
                          <div className={`max-w-xs lg:max-w-md ${isOwnMessage ? 'order-2' : 'order-1'}`}>
                            <div className={`
                              p-3 rounded-lg
                              ${isOwnMessage
                                ? 'bg-primary-600 text-white'
                                : 'bg-gray-100 dark:bg-gray-700 text-gray-900 dark:text-white'
                              }
                            `}>
                              <p className="text-sm">{message.content}</p>
                              <div className={`text-xs mt-1 ${isOwnMessage ? 'text-primary-100' : 'text-gray-500 dark:text-gray-400'}`}>
                                {formatRelativeTime(message.created_at)}
                                {isOwnMessage && (
                                  <span className="ml-2">
                                    {message.read_at ? '✓✓' : '✓'}
                                  </span>
                                )}
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>
                    );
                  })
                )}
                <div ref={messagesEndRef} />
              </div>

              {/* Message Input */}
              <div className="border-t border-gray-200 dark:border-gray-700 p-4">
                <div className="flex items-end space-x-3">
                  <button className="p-2 rounded-full hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors">
                    <Paperclip className="w-5 h-5 text-gray-600 dark:text-gray-400" />
                  </button>
                  <div className="flex-1 relative">
                    <textarea
                      value={newMessage}
                      onChange={(e) => setNewMessage(e.target.value)}
                      onKeyPress={handleKeyPress}
                      placeholder="Type a message..."
                      rows={1}
                      className="w-full resize-none border border-gray-300 dark:border-gray-600 rounded-lg px-4 py-3 bg-white dark:bg-gray-700 text-gray-900 dark:text-white placeholder-gray-500 dark:placeholder-gray-400 focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                    />
                    <button className="absolute right-2 bottom-2 p-1 rounded-full hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors">
                      <Smile className="w-5 h-5 text-gray-600 dark:text-gray-400" />
                    </button>
                  </div>
                  <button
                    onClick={handleSendMessage}
                    disabled={!newMessage.trim() || sendMessageMutation.isPending}
                    className="p-3 bg-primary-600 text-white rounded-full hover:bg-primary-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                  >
                    <Send className="w-5 h-5" />
                  </button>
                </div>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default Messages;

