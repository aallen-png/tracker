import React from 'react';

function GettingStarted() {
  return (
    <div className="bg-white rounded-lg shadow-lg p-8 max-w-3xl mx-auto">
      <div className="text-center mb-8">
        <div className="text-6xl mb-4">🚀</div>
        <h2 className="text-3xl font-bold text-gray-900 mb-2">
          Welcome to DM Tracker!
        </h2>
        <p className="text-lg text-gray-600">
          Get started by installing the Chrome extension
        </p>
      </div>

      <div className="space-y-6">
        <div className="border-l-4 border-primary-500 pl-4">
          <h3 className="text-xl font-semibold text-gray-900 mb-3">
            Installation Steps
          </h3>
          <ol className="space-y-3">
            <li className="flex items-start">
              <span className="flex-shrink-0 w-6 h-6 rounded-full bg-primary-500 text-white flex items-center justify-center text-sm font-bold mr-3">
                1
              </span>
              <div>
                <p className="text-gray-700">
                  Open Chrome and navigate to <code className="bg-gray-100 px-2 py-1 rounded text-sm">chrome://extensions/</code>
                </p>
              </div>
            </li>
            <li className="flex items-start">
              <span className="flex-shrink-0 w-6 h-6 rounded-full bg-primary-500 text-white flex items-center justify-center text-sm font-bold mr-3">
                2
              </span>
              <div>
                <p className="text-gray-700">
                  Enable <strong>"Developer mode"</strong> (toggle in top-right corner)
                </p>
              </div>
            </li>
            <li className="flex items-start">
              <span className="flex-shrink-0 w-6 h-6 rounded-full bg-primary-500 text-white flex items-center justify-center text-sm font-bold mr-3">
                3
              </span>
              <div>
                <p className="text-gray-700">
                  Click <strong>"Load unpacked"</strong>
                </p>
              </div>
            </li>
            <li className="flex items-start">
              <span className="flex-shrink-0 w-6 h-6 rounded-full bg-primary-500 text-white flex items-center justify-center text-sm font-bold mr-3">
                4
              </span>
              <div>
                <p className="text-gray-700 mb-2">
                  Select the extension folder:
                </p>
                <code className="block bg-gray-100 px-3 py-2 rounded text-sm text-gray-800 break-all">
                  /Users/alexisallen/tracker/dm-tracker/extension
                </code>
              </div>
            </li>
          </ol>
        </div>

        <div className="bg-primary-50 border border-primary-200 rounded-lg p-4">
          <h4 className="font-semibold text-primary-900 mb-2">📌 Usage</h4>
          <ol className="text-sm text-primary-800 space-y-1">
            <li>1. Navigate to an Instagram DM conversation</li>
            <li>2. Send your outreach message</li>
            <li>3. Click the DM Tracker extension icon in your toolbar</li>
            <li>4. Verify the pre-filled information and click "Save"</li>
            <li>5. Your DM will appear in this dashboard!</li>
          </ol>
        </div>

        <div className="bg-gray-50 border border-gray-200 rounded-lg p-4">
          <h4 className="font-semibold text-gray-900 mb-2">💡 Tips</h4>
          <ul className="text-sm text-gray-700 space-y-1 list-disc list-inside">
            <li>The extension auto-scrapes recipient handles and messages from Instagram</li>
            <li>Badge counter shows how many DMs you've logged today</li>
            <li>AI insights appear after logging 20+ DMs</li>
            <li>You can manually edit or update status at any time</li>
          </ul>
        </div>

        <div className="flex justify-center gap-4 pt-4">
          <button
            onClick={() => window.location.href = 'chrome://extensions/'}
            className="px-6 py-3 bg-primary-500 text-white font-medium rounded-lg hover:bg-primary-600 transition-colors shadow-lg"
          >
            Open Chrome Extensions
          </button>
          <button
            onClick={() => window.location.reload()}
            className="px-6 py-3 bg-gray-200 text-gray-700 font-medium rounded-lg hover:bg-gray-300 transition-colors"
          >
            Refresh Dashboard
          </button>
        </div>

        <div className="text-center text-sm text-gray-500 pt-4">
          <p>Need help? Check the extension README or backend documentation</p>
        </div>
      </div>
    </div>
  );
}

export default GettingStarted;
