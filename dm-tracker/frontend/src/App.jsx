import { useState, useEffect } from 'react';
import MetricsCards from './components/MetricsCards';
import DMLogTable from './components/DMLogTable';
import MessageAnalysis from './components/MessageAnalysis';
import GettingStarted from './components/GettingStarted';
import { fetchMetrics, fetchDMLogs, fetchAnalysis } from './services/api';

function App() {
  const [metrics, setMetrics] = useState(null);
  const [logs, setLogs] = useState([]);
  const [analysis, setAnalysis] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      setLoading(true);
      const [metricsData, logsData, analysisData] = await Promise.allSettled([
        fetchMetrics(),
        fetchDMLogs(),
        fetchAnalysis()
      ]);

      // Handle metrics (required)
      if (metricsData.status === 'fulfilled') {
        setMetrics(metricsData.value);
      } else {
        throw new Error('Failed to load metrics');
      }

      // Handle logs (required)
      if (logsData.status === 'fulfilled') {
        setLogs(logsData.value);
      } else {
        throw new Error('Failed to load DM logs');
      }

      // Handle analysis (optional - may fail if API key not set)
      if (analysisData.status === 'fulfilled') {
        setAnalysis(analysisData.value);
      } else {
        console.warn('Analysis failed (this is ok if API key not configured):', analysisData.reason);
        setAnalysis(null);
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-100 flex items-center justify-center">
        <div className="text-xl text-gray-600">Loading...</div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gray-100 flex items-center justify-center">
        <div className="text-xl text-red-600">Error: {error}</div>
      </div>
    );
  }

  // Show getting started guide if no logs yet
  const showGettingStarted = logs.length === 0;

  return (
    <div className="min-h-screen bg-gray-100">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">DM Tracker Dashboard</h1>
          <p className="mt-2 text-sm text-gray-600">
            Track and analyze your DM outreach performance
          </p>
        </div>

        {showGettingStarted ? (
          /* Getting Started Guide */
          <GettingStarted />
        ) : (
          <>
            {/* Metrics Cards */}
            {metrics && <MetricsCards metrics={metrics} />}

            {/* Message Analysis */}
            {analysis && analysis.aiInsights && (
              <div className="mt-8">
                <MessageAnalysis analysis={analysis} />
              </div>
            )}

            {/* DM Log Table */}
            <div className="mt-8">
              <DMLogTable logs={logs} onRefresh={loadData} />
            </div>
          </>
        )}
      </div>
    </div>
  );
}

export default App;
