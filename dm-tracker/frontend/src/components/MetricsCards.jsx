import React from 'react';

function MetricsCards({ metrics }) {
  const cards = [
    {
      title: 'Total DMs Sent',
      value: metrics.totalDMs,
      subtitle: `${metrics.uniqueRecipients || 0} unique recipients`,
      icon: '📤',
    },
    {
      title: 'Response Rate',
      value: `${metrics.responseRate}%`,
      subtitle: `${metrics.responded || 0} responded`,
      icon: '💬',
    },
    {
      title: 'Avg Time to Response',
      value: metrics.avgTimeToResponse
        ? `${metrics.avgTimeToResponse}h`
        : 'N/A',
      subtitle: 'From send to reply',
      icon: '⏱️',
    },
  ];

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
      {cards.map((card, index) => (
        <div
          key={index}
          className="bg-white rounded-lg shadow p-6 hover:shadow-lg transition-shadow"
        >
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">{card.title}</p>
              <p className="text-3xl font-bold text-gray-900 mt-2">
                {card.value}
              </p>
              {card.subtitle && (
                <p className="text-xs text-gray-500 mt-1">{card.subtitle}</p>
              )}
            </div>
            <div className="text-4xl">{card.icon}</div>
          </div>
        </div>
      ))}

      {/* Status Breakdown */}
      {metrics.statusBreakdown && metrics.statusBreakdown.length > 0 && (
        <div className="bg-white rounded-lg shadow p-6 md:col-span-3">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">
            Status Breakdown
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {metrics.statusBreakdown.map((status) => (
              <div key={status.status} className="flex items-center">
                <div
                  className={`px-3 py-1 rounded-full text-sm font-medium ${
                    status.status === 'responded'
                      ? 'bg-green-100 text-green-800'
                      : status.status === 'attempted'
                      ? 'bg-primary-100 text-primary-800'
                      : 'bg-red-100 text-red-800'
                  }`}
                >
                  {status.status}
                </div>
                <span className="ml-2 text-lg font-semibold text-gray-700">
                  {status.count}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

export default MetricsCards;
