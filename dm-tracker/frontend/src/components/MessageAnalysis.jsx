import React from 'react';

function MessageAnalysis({ analysis }) {
  if (!analysis || !analysis.aiInsights) {
    return (
      <div className="bg-white rounded-lg shadow p-6">
        <h2 className="text-xl font-semibold text-gray-900 mb-4">
          Message Analysis
        </h2>
        <p className="text-gray-600">
          {analysis?.message || 'AI insights will appear after logging 20+ DMs'}
        </p>
      </div>
    );
  }

  const { aiInsights, topKeywords } = analysis;

  return (
    <div className="bg-white rounded-lg shadow">
      <div className="px-6 py-4 border-b border-gray-200">
        <h2 className="text-xl font-semibold text-gray-900">
          AI-Powered Message Analysis
        </h2>
        <p className="text-sm text-gray-600 mt-1">
          Based on {analysis.totalMessagesAnalyzed} logged messages
        </p>
      </div>

      <div className="p-6 space-y-6">
        {/* Patterns */}
        {aiInsights.patterns && aiInsights.patterns.length > 0 && (
          <div>
            <h3 className="text-lg font-semibold text-gray-900 mb-3">
              Key Patterns
            </h3>
            <ul className="space-y-2">
              {aiInsights.patterns.map((pattern, index) => (
                <li key={index} className="flex items-start">
                  <span className="text-primary-500 mr-2">→</span>
                  <span className="text-gray-700">{pattern}</span>
                </li>
              ))}
            </ul>
          </div>
        )}

        {/* Optimal Length */}
        {aiInsights.optimalLength && (
          <div>
            <h3 className="text-lg font-semibold text-gray-900 mb-2">
              Optimal Message Length
            </h3>
            <p className="text-gray-700">{aiInsights.optimalLength}</p>
          </div>
        )}

        {/* Successful Phrases */}
        {aiInsights.successfulPhrases && aiInsights.successfulPhrases.length > 0 && (
          <div>
            <h3 className="text-lg font-semibold text-gray-900 mb-3">
              Successful Phrases
            </h3>
            <div className="flex flex-wrap gap-2">
              {aiInsights.successfulPhrases.map((phrase, index) => (
                <span
                  key={index}
                  className="px-3 py-1 bg-green-100 text-green-800 rounded-full text-sm"
                >
                  {phrase}
                </span>
              ))}
            </div>
          </div>
        )}

        {/* Recommendations */}
        {aiInsights.recommendations && aiInsights.recommendations.length > 0 && (
          <div>
            <h3 className="text-lg font-semibold text-gray-900 mb-3">
              Recommendations
            </h3>
            <ul className="space-y-2">
              {aiInsights.recommendations.map((recommendation, index) => (
                <li key={index} className="flex items-start">
                  <span className="text-green-500 mr-2">✓</span>
                  <span className="text-gray-700">{recommendation}</span>
                </li>
              ))}
            </ul>
          </div>
        )}

        {/* Top Keywords */}
        {topKeywords && topKeywords.length > 0 && (
          <div>
            <h3 className="text-lg font-semibold text-gray-900 mb-3">
              Top Keywords by Response Rate
            </h3>
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                      Keyword
                    </th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                      Uses
                    </th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                      Response Rate
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {topKeywords.slice(0, 10).map((keyword, index) => (
                    <tr key={index}>
                      <td className="px-4 py-3 text-sm text-gray-900">
                        {keyword.keyword}
                      </td>
                      <td className="px-4 py-3 text-sm text-gray-600">
                        {keyword.total_uses}
                      </td>
                      <td className="px-4 py-3 text-sm">
                        <span
                          className={`px-2 py-1 rounded-full text-xs font-medium ${
                            keyword.response_rate > 50
                              ? 'bg-green-100 text-green-800'
                              : keyword.response_rate > 25
                              ? 'bg-yellow-100 text-yellow-800'
                              : 'bg-red-100 text-red-800'
                          }`}
                        >
                          {keyword.response_rate}%
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default MessageAnalysis;
