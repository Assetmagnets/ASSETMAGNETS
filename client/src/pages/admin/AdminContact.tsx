import React, { useState, useEffect } from 'react';
// 1. Import the PDF libraries
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';

import {
  MessageSquare,
  Search,
  Trash2,
  Eye,
  Download,
  Mail,
  Phone,
  CheckCircle,
  XCircle,
  AlertCircle,
  User,
  Calendar,
  Send,
} from 'lucide-react';
import { Card, Button, Modal, Textarea } from '../../components/ui';
import { databaseService } from '../../services/httpClient';
// You can remove exportService if you are replacing it completely
// import { exportService } from '../../services/exportService';

// Type definitions for contact management
interface ContactMessage {
  id: string;
  name: string;
  email: string;
  phone?: string;
  subject: string;
  message: string;
  status: 'new' | 'read' | 'replied' | 'archived';
  priority: 'low' | 'medium' | 'high';
  createdAt: string;
  updatedAt: string;
  reply?: string;
  repliedAt?: string;
  repliedBy?: string;
}

export default function AdminContact() {
  const [messages, setMessages] = useState<ContactMessage[]>([]);
  const [filteredMessages, setFilteredMessages] = useState<ContactMessage[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedStatus, setSelectedStatus] = useState<string>('all');
  const [selectedPriority, setSelectedPriority] = useState<string>('all');
  const [showReplyModal, setShowReplyModal] = useState(false);
  const [selectedMessage, setSelectedMessage] = useState<ContactMessage | null>(null);
  const [replyText, setReplyText] = useState('');

  // Load data from database
  useEffect(() => {
    const fetchData = async () => {
      setIsLoading(true);

      // Fetch Messages
      try {
        const dbMessagesRaw = await databaseService.getContactMessages();

        const formattedMessages: ContactMessage[] = dbMessagesRaw.map((msg: any) => ({
          id: msg.id,
          name: msg.name,
          email: msg.email,
          subject: msg.subject,
          message: msg.message,
          createdAt: msg.createdAt,
          phone: msg.phone || '',
          updatedAt: msg.updatedAt || msg.createdAt,
          status: (msg.status && ['new', 'read', 'replied', 'archived'].includes(msg.status)) ? msg.status : 'new',
          priority: (msg.priority && ['low', 'medium', 'high'].includes(msg.priority)) ? msg.priority : 'medium',
          reply: msg.reply || undefined,
          repliedAt: msg.repliedAt || undefined,
          repliedBy: msg.repliedBy || undefined
        }));

        setMessages(formattedMessages);
        setFilteredMessages(formattedMessages);
      } catch (error) {
        console.error('Error loading messages:', error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchData();
  }, []);

  // Filter messages logic
  useEffect(() => {
    let filtered = messages;

    if (searchTerm) {
      filtered = filtered.filter(message =>
        message.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        message.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
        message.subject.toLowerCase().includes(searchTerm.toLowerCase()) ||
        message.message.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    if (selectedStatus !== 'all') {
      filtered = filtered.filter(message => message.status === selectedStatus);
    }

    if (selectedPriority !== 'all') {
      filtered = filtered.filter(message => message.priority === selectedPriority);
    }

    setFilteredMessages(filtered);
  }, [messages, searchTerm, selectedStatus, selectedPriority]);

  // Helper functions for UI
  const getStatusColor = (status: string) => {
    switch (status) {
      case 'new': return 'bg-blue-100 text-blue-800 dark:bg-blue-900/20 dark:text-blue-400';
      case 'read': return 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/20 dark:text-yellow-400';
      case 'replied': return 'bg-green-100 text-green-800 dark:bg-green-900/20 dark:text-green-400';
      case 'archived': return 'bg-gray-100 text-gray-800 dark:bg-gray-900/20 dark:text-gray-400';
      default: return 'bg-gray-100 text-gray-800 dark:bg-gray-900/20 dark:text-gray-400';
    }
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'high': return 'bg-red-100 text-red-800 dark:bg-red-900/20 dark:text-red-400';
      case 'medium': return 'bg-orange-100 text-orange-800 dark:bg-orange-900/20 dark:text-orange-400';
      case 'low': return 'bg-green-100 text-green-800 dark:bg-green-900/20 dark:text-green-400';
      default: return 'bg-gray-100 text-gray-800 dark:bg-gray-900/20 dark:text-gray-400';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'new': return AlertCircle;
      case 'read': return Eye;
      case 'replied': return CheckCircle;
      case 'archived': return XCircle;
      default: return AlertCircle;
    }
  };

  // Actions
  const handleDeleteMessage = async (messageId: string) => {
    if (window.confirm('Are you sure you want to delete this message?')) {
      try {
        await databaseService.deleteContactMessage(messageId);
        setMessages(messages.filter(message => message.id !== messageId));
      } catch (error) {
        console.error('Error deleting message:', error);
        alert('Failed to delete message. Please try again.');
      }
    }
  };

  const handleReplyMessage = async () => {
    if (!selectedMessage || !replyText.trim()) return;

    try {
      await databaseService.updateContactMessage(selectedMessage.id, {
        status: 'replied',
        reply: replyText,
        repliedAt: new Date().toISOString(),
        repliedBy: 'Admin User'
      });

      setMessages(messages.map(message =>
        message.id === selectedMessage.id
          ? {
            ...message,
            status: 'replied',
            reply: replyText,
            repliedAt: new Date().toISOString(),
            repliedBy: 'Admin User'
          }
          : message
      ));
      setShowReplyModal(false);
      setSelectedMessage(null);
      setReplyText('');
    } catch (error) {
      console.error('Error replying to message:', error);
      alert('Failed to send reply. Please try again.');
    }
  };

  const handleStatusChange = async (messageId: string, newStatus: 'new' | 'read' | 'replied' | 'archived') => {
    try {
      await databaseService.updateContactMessage(messageId, {
        status: newStatus
      });

      setMessages(messages.map(message =>
        message.id === messageId ? { ...message, status: newStatus } : message
      ));
    } catch (error) {
      console.error('Error updating message status:', error);
      alert('Failed to update message status. Please try again.');
    }
  };

  const openReplyModal = (message: ContactMessage) => {
    setSelectedMessage(message);
    setReplyText(message.reply || '');
    setShowReplyModal(true);

    if (message.status === 'new') {
      handleStatusChange(message.id, 'read');
    }
  };

  // --- NEW PDF EXPORT FUNCTION ---
  const handleExportAll = () => {
    try {
      console.log('📄 Generating PDF...');
      
      // Initialize jsPDF
      const doc = new jsPDF();
      
      // Add Title
      doc.setFontSize(18);
      doc.text("Contact Messages Report", 14, 22);
      
      // Add Date of Export
      doc.setFontSize(11);
      doc.setTextColor(100);
      doc.text(`Exported on: ${new Date().toLocaleDateString()}`, 14, 30);

      // Define Table Columns and Data
      const tableColumn = ["Date", "Name", "Email", "Subject", "Status", "Priority"];
      const tableRows: any[] = [];

      // Loop through currently filtered messages
      filteredMessages.forEach(msg => {
        const messageData = [
          new Date(msg.createdAt).toLocaleDateString(),
          msg.name,
          msg.email,
          msg.subject,
          msg.status.toUpperCase(),
          msg.priority.toUpperCase()
        ];
        tableRows.push(messageData);
      });

      // Generate Table using autoTable
      autoTable(doc, {
        head: [tableColumn],
        body: tableRows,
        startY: 35,
        styles: { fontSize: 10 },
        headStyles: { fillColor: [234, 88, 12] } // Orange color to match your theme
      });

      // Save the PDF
      doc.save(`contact_messages_${new Date().toISOString().slice(0, 10)}.pdf`);
      
      console.log('✅ PDF exported successfully');
    } catch (error) {
      console.error('❌ Export failed:', error);
      alert('Failed to export PDF');
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
            Contact Messages
          </h1>
          <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
            View and manage inquiries from the contact form
          </p>
        </div>
        <div className="mt-4 sm:mt-0 flex space-x-3">
          <Button
            variant="outline"
            size="sm"
            onClick={handleExportAll}
          >
            <Download className="w-4 h-4 mr-2" />
            Export to PDF
          </Button>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <Card className="p-6 bg-white dark:bg-gray-800 shadow-lg border-0">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600 dark:text-gray-400">Total Messages</p>
              <p className="text-2xl font-bold text-gray-900 dark:text-white">{messages.length}</p>
            </div>
            <MessageSquare className="w-8 h-8 text-blue-500" />
          </div>
        </Card>

        <Card className="p-6 bg-white dark:bg-gray-800 shadow-lg border-0">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600 dark:text-gray-400">New Messages</p>
              <p className="text-2xl font-bold text-gray-900 dark:text-white">
                {messages.filter(m => m.status === 'new').length}
              </p>
            </div>
            <AlertCircle className="w-8 h-8 text-orange-500" />
          </div>
        </Card>

        <Card className="p-6 bg-white dark:bg-gray-800 shadow-lg border-0">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600 dark:text-gray-400">Replied</p>
              <p className="text-2xl font-bold text-gray-900 dark:text-white">
                {messages.filter(m => m.status === 'replied').length}
              </p>
            </div>
            <CheckCircle className="w-8 h-8 text-green-500" />
          </div>
        </Card>

        <Card className="p-6 bg-white dark:bg-gray-800 shadow-lg border-0">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600 dark:text-gray-400">High Priority</p>
              <p className="text-2xl font-bold text-gray-900 dark:text-white">
                {messages.filter(m => m.priority === 'high').length}
              </p>
            </div>
            <XCircle className="w-8 h-8 text-red-500" />
          </div>
        </Card>
      </div>

      {/* Filters and Search */}
      <Card className="p-6 bg-white dark:bg-gray-800 shadow-lg border-0">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between space-y-4 sm:space-y-0 sm:space-x-4">
          {/* Search */}
          <div className="relative flex-1 max-w-md">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
            <input
              type="text"
              placeholder="Search messages..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent dark:bg-gray-700 dark:text-white"
            />
          </div>

          {/* Filters */}
          <div className="flex space-x-3">
            <select
              value={selectedStatus}
              onChange={(e) => setSelectedStatus(e.target.value)}
              className="px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent dark:bg-gray-700 dark:text-white"
            >
              <option value="all">All Status</option>
              <option value="new">New</option>
              <option value="read">Read</option>
              <option value="replied">Replied</option>
              <option value="archived">Archived</option>
            </select>

            <select
              value={selectedPriority}
              onChange={(e) => setSelectedPriority(e.target.value)}
              className="px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent dark:bg-gray-700 dark:text-white"
            >
              <option value="all">All Priority</option>
              <option value="high">High</option>
              <option value="medium">Medium</option>
              <option value="low">Low</option>
            </select>
          </div>
        </div>
      </Card>

      {/* Messages List */}
      <div className="space-y-4">
        {isLoading ? (
          Array.from({ length: 3 }).map((_, index) => (
            <Card key={index} className="p-6 bg-white dark:bg-gray-800 shadow-lg border-0">
              <div className="space-y-4">
                <div className="h-6 bg-gray-200 dark:bg-gray-700 rounded animate-pulse"></div>
                <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded animate-pulse"></div>
                <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded w-3/4 animate-pulse"></div>
              </div>
            </Card>
          ))
        ) : filteredMessages.length === 0 ? (
          <Card className="p-12 bg-white dark:bg-gray-800 shadow-lg border-0 text-center">
            <MessageSquare className="w-12 h-12 text-gray-400 mx-auto mb-4" />
            <p className="text-gray-500 dark:text-gray-400">No messages found</p>
          </Card>
        ) : (
          filteredMessages.map((message) => {
            const StatusIcon = getStatusIcon(message.status);
            return (
              <Card key={message.id} className="p-6 bg-white dark:bg-gray-800 shadow-lg hover:shadow-xl transition-all duration-300 border-0">
                {/* Message Header */}
                <div className="flex items-start justify-between mb-4">
                  <div className="flex-1">
                    <div className="flex items-center space-x-3 mb-2">
                      <User className="w-5 h-5 text-gray-400" />
                      <h3 className="text-lg font-semibold text-gray-900 dark:text-white">{message.name}</h3>
                      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getStatusColor(message.status)}`}>
                        <StatusIcon className="w-3 h-3 mr-1" />
                        {message.status.charAt(0).toUpperCase() + message.status.slice(1)}
                      </span>
                      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getPriorityColor(message.priority)}`}>
                        {message.priority.charAt(0).toUpperCase() + message.priority.slice(1)} Priority
                      </span>
                    </div>
                    <div className="flex items-center space-x-4 text-sm text-gray-600 dark:text-gray-400">
                      <div className="flex items-center space-x-1">
                        <Mail className="w-4 h-4" />
                        <span>{message.email}</span>
                      </div>
                      {message.phone && (
                        <div className="flex items-center space-x-1">
                          <Phone className="w-4 h-4" />
                          <span>{message.phone}</span>
                        </div>
                      )}
                      <div className="flex items-center space-x-1">
                        <Calendar className="w-4 h-4" />
                        <span>{new Date(message.createdAt).toLocaleDateString()}</span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Subject */}
                <div className="mb-3">
                  <h4 className="text-md font-medium text-gray-900 dark:text-white">{message.subject}</h4>
                </div>

                {/* Message */}
                <div className="mb-4">
                  <p className="text-sm text-gray-600 dark:text-gray-400 whitespace-pre-line">{message.message}</p>
                </div>

                {/* Reply */}
                {message.reply && (
                  <div className="mb-4 p-3 bg-gray-50 dark:bg-gray-700 rounded-lg">
                    <div className="flex items-center space-x-2 mb-2">
                      <CheckCircle className="w-4 h-4 text-green-500" />
                      <span className="text-sm font-medium text-gray-900 dark:text-white">Reply from {message.repliedBy || 'Admin'}</span>
                      <span className="text-xs text-gray-500 dark:text-gray-400">
                        {message.repliedAt && new Date(message.repliedAt).toLocaleDateString()}
                      </span>
                    </div>
                    <p className="text-sm text-gray-600 dark:text-gray-400">{message.reply}</p>
                  </div>
                )}

                {/* Actions */}
                <div className="flex space-x-2 pt-4 border-t border-gray-200 dark:border-gray-700">
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => openReplyModal(message)}
                  >
                    <MessageSquare className="w-4 h-4 mr-2" />
                    {message.reply ? 'Update Reply' : 'Reply'}
                  </Button>
                  <select
                    value={message.status}
                    onChange={(e) => handleStatusChange(message.id, e.target.value as any)}
                    className="px-3 py-1 text-sm border border-gray-300 dark:border-gray-600 rounded focus:ring-2 focus:ring-orange-500 focus:border-transparent dark:bg-gray-700 dark:text-white"
                  >
                    <option value="new">New</option>
                    <option value="read">Read</option>
                    <option value="replied">Replied</option>
                    <option value="archived">Archived</option>
                  </select>
                  <Button
                    size="sm"
                    variant="outline"
                    className="text-red-600 hover:text-red-700 border-red-200 hover:border-red-300"
                    onClick={() => handleDeleteMessage(message.id)}
                  >
                    <Trash2 className="w-4 h-4" />
                  </Button>
                </div>
              </Card>
            );
          })
        )}
      </div>

      {/* Reply Modal */}
      <Modal
        isOpen={showReplyModal}
        onClose={() => {
          setShowReplyModal(false);
          setSelectedMessage(null);
          setReplyText('');
        }}
        title={`Reply to ${selectedMessage?.name}`}
      >
        <div className="space-y-4">
          {selectedMessage && (
            <div className="p-4 bg-gray-50 dark:bg-gray-700 rounded-lg">
              <h4 className="font-medium text-gray-900 dark:text-white mb-2">Original Message:</h4>
              <p className="text-sm text-gray-600 dark:text-gray-400 mb-2">
                <strong>Subject:</strong> {selectedMessage.subject}
              </p>
              <p className="text-sm text-gray-600 dark:text-gray-400 whitespace-pre-line">
                {selectedMessage.message}
              </p>
            </div>
          )}

          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Your Reply *
            </label>
            <Textarea
              value={replyText}
              onChange={(e) => setReplyText(e.target.value)}
              placeholder="Type your reply here..."
              rows={6}
              required
            />
          </div>

          <div className="flex justify-end space-x-3 pt-4 border-t border-gray-200 dark:border-gray-700">
            <Button
              variant="outline"
              onClick={() => {
                setShowReplyModal(false);
                setSelectedMessage(null);
                setReplyText('');
              }}
            >
              Cancel
            </Button>
            <Button
              onClick={handleReplyMessage}
              className="bg-gradient-to-r from-orange-600 to-orange-800 text-white"
              disabled={!replyText.trim()}
            >
              <Send className="w-4 h-4 mr-2" />
              Send Reply
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
