import React, { useState, useMemo } from 'react';
import { format } from 'date-fns';
import { updateDMLog } from '../services/api';

function DMLogTable({ logs, onRefresh }) {
  const [selectedLog, setSelectedLog] = useState(null);
  const [updatingStatus, setUpdatingStatus] = useState(null);
  const [expandedRecipients, setExpandedRecipients] = useState(new Set());

  // Group logs by recipient
  const groupedLogs = useMemo(() => {
    const groups = {};

    logs.forEach(log => {
      const key = log.recipient_handle;
      if (!groups[key]) {
        groups[key] = {
          recipient_handle: log.recipient_handle,
          recipient_name: log.recipient_name,
          platform: log.platform,
          messages: [],
          totalMessages: 0,
          responded: 0,
          blocked: 0,
          attempted: 0,
          lastSent: log.sent_timestamp,
          latestStatus: log.status
        };
      }

      groups[key].messages.push(log);
      groups[key].totalMessages++;

      // Initialize status count if it doesn't exist
      if (!groups[key][log.status]) {
        groups[key][log.status] = 0;
      }
      groups[key][log.status]++;

      // Track most recent message
      if (new Date(log.sent_timestamp) > new Date(groups[key].lastSent)) {
        groups[key].lastSent = log.sent_timestamp;
        groups[key].latestStatus = log.status;
      }
    });

    // Convert to array and sort by most recent
    return Object.values(groups).sort((a, b) =>
      new Date(b.lastSent) - new Date(a.lastSent)
    );
  }, [logs]);

  const toggleRecipient = (handle) => {
    const newExpanded = new Set(expandedRecipients);
    if (newExpanded.has(handle)) {
      newExpanded.delete(handle);
    } else {
      newExpanded.add(handle);
    }
    setExpandedRecipients(newExpanded);
  };

  const handleStatusUpdate = async (logId, newStatus) => {
    try {
      setUpdatingStatus(logId);
      await updateDMLog(logId, {
        status: newStatus,
        response_timestamp: newStatus === 'responded' ? new Date().toISOString() : null
      });
      onRefresh();
    } catch (error) {
      console.error('Error updating status:', error);
      alert('Failed to update status');
    } finally {
      setUpdatingStatus(null);
    }
  };

  const getStatusBadge = (status) => {
    const colors = {
      responded: 'bg-green-100 text-green-800',
      seen: 'bg-blue-100 text-blue-800',
      attempted: 'bg-primary-100 text-primary-800',
      blocked: 'bg-red-100 text-red-800'
    };

    return (
      <span className={`px-2 py-1 rounded-full text-xs font-medium ${colors[status] || 'bg-gray-100 text-gray-800'}`}>
        {status}
      </span>
    );
  };

  const getPlatformIcon = (platform) => {
    const icons = {
      instagram: '📷',
      twitter: '🐦',
      tiktok: '🎵'
    };
    return icons[platform] || '💬';
  };

  return (
    <>
      <div className="bg-white rounded-lg shadow">
        <div className="px-6 py-4 border-b border-gray-200">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-xl font-semibold text-gray-900">DM Log</h2>
              <p className="text-sm text-gray-500 mt-1">
                {groupedLogs.length} unique recipients • {logs.length} total messages
              </p>
            </div>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider w-12">
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Recipient
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Messages
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Status Breakdown
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Last Contact
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Latest Status
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {groupedLogs.length === 0 ? (
                <tr>
                  <td colSpan="6" className="px-6 py-4 text-center text-gray-500">
                    No DM logs yet. Install the Chrome extension to start tracking!
                  </td>
                </tr>
              ) : (
                groupedLogs.map((group) => (
                  <React.Fragment key={group.recipient_handle}>
                    {/* Main recipient row */}
                    <tr
                      className="hover:bg-gray-50 cursor-pointer"
                      onClick={() => toggleRecipient(group.recipient_handle)}
                    >
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className="text-gray-400">
                          {expandedRecipients.has(group.recipient_handle) ? '▼' : '▶'}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="flex items-center">
                          <span className="text-xl mr-2">{getPlatformIcon(group.platform)}</span>
                          <div>
                            <div className="text-sm font-medium text-gray-900">
                              {group.recipient_name || `@${group.recipient_handle}`}
                            </div>
                            <div className="text-xs text-gray-500">
                              @{group.recipient_handle}
                            </div>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className="text-sm font-semibold text-gray-900">
                          {group.totalMessages}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="flex gap-2 text-xs">
                          {group.responded > 0 && (
                            <span className="px-2 py-1 bg-green-100 text-green-800 rounded">
                              ✓ {group.responded}
                            </span>
                          )}
                          {group.seen > 0 && (
                            <span className="px-2 py-1 bg-blue-100 text-blue-800 rounded">
                              👁 {group.seen}
                            </span>
                          )}
                          {group.attempted > 0 && (
                            <span className="px-2 py-1 bg-primary-100 text-primary-800 rounded">
                              → {group.attempted}
                            </span>
                          )}
                          {group.blocked > 0 && (
                            <span className="px-2 py-1 bg-red-100 text-red-800 rounded">
                              ✕ {group.blocked}
                            </span>
                          )}
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        {format(new Date(group.lastSent), 'MMM d, yyyy')}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        {getStatusBadge(group.latestStatus)}
                      </td>
                    </tr>

                    {/* Expanded message details */}
                    {expandedRecipients.has(group.recipient_handle) && group.messages.map((log) => (
                      <tr key={log.id} className="bg-gray-50">
                        <td className="px-6 py-3"></td>
                        <td colSpan="2" className="px-6 py-3">
                          <div className="text-sm text-gray-700 max-w-2xl">
                            {log.message_text}
                          </div>
                        </td>
                        <td className="px-6 py-3 text-sm text-gray-500">
                          {format(new Date(log.sent_timestamp), 'MMM d, h:mm a')}
                        </td>
                        <td className="px-6 py-3">
                          {getStatusBadge(log.status)}
                        </td>
                        <td className="px-6 py-3">
                          <select
                            value={log.status}
                            onChange={(e) => {
                              e.stopPropagation();
                              handleStatusUpdate(log.id, e.target.value);
                            }}
                            disabled={updatingStatus === log.id}
                            className="block w-full px-2 py-1 border border-gray-300 rounded text-xs focus:outline-none focus:ring-primary-500 focus:border-primary-500"
                          >
                            <option value="attempted">Attempted</option>
                            <option value="seen">Seen</option>
                            <option value="responded">Responded</option>
                            <option value="blocked">Blocked</option>
                          </select>
                        </td>
                      </tr>
                    ))}
                  </React.Fragment>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal for full log details */}
      {selectedLog && (
        <div
          className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50"
          onClick={() => setSelectedLog(null)}
        >
          <div
            className="bg-white rounded-lg max-w-2xl w-full p-6"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex justify-between items-start mb-4">
              <h3 className="text-lg font-semibold text-gray-900">DM Details</h3>
              <button
                onClick={() => setSelectedLog(null)}
                className="text-gray-400 hover:text-gray-600"
              >
                ✕
              </button>
            </div>

            <div className="space-y-4">
              <div>
                <label className="text-sm font-medium text-gray-500">Recipient</label>
                <p className="text-lg text-gray-900">@{selectedLog.recipient_handle}</p>
              </div>

              <div>
                <label className="text-sm font-medium text-gray-500">Platform</label>
                <p className="text-lg text-gray-900 flex items-center gap-2">
                  <span>{getPlatformIcon(selectedLog.platform)}</span>
                  {selectedLog.platform}
                </p>
              </div>

              <div>
                <label className="text-sm font-medium text-gray-500">Message</label>
                <p className="text-gray-900 mt-1 p-3 bg-gray-50 rounded-md">
                  {selectedLog.message_text}
                </p>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-sm font-medium text-gray-500">Sent</label>
                  <p className="text-gray-900">
                    {format(new Date(selectedLog.sent_timestamp), 'PPpp')}
                  </p>
                </div>

                {selectedLog.response_timestamp && (
                  <div>
                    <label className="text-sm font-medium text-gray-500">Responded</label>
                    <p className="text-gray-900">
                      {format(new Date(selectedLog.response_timestamp), 'PPpp')}
                    </p>
                  </div>
                )}
              </div>

              <div>
                <label className="text-sm font-medium text-gray-500">Status</label>
                <div className="mt-1">{getStatusBadge(selectedLog.status)}</div>
              </div>

              {selectedLog.notes && (
                <div>
                  <label className="text-sm font-medium text-gray-500">Notes</label>
                  <p className="text-gray-900 mt-1">{selectedLog.notes}</p>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
}

export default DMLogTable;
