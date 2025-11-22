'use client';

import { useState, useEffect } from 'react';
import { 
  Shield,
  AlertTriangle,
  Eye,
  Clock,
  MapPin,
  Smartphone,
  Monitor,
  Users,
  Activity,
  Lock,
  Unlock,
  Ban,
  RefreshCw,
  Loader2,
  CheckCircle,
  XCircle,
  Calendar,
  Globe
} from 'lucide-react';

interface SecurityEvent {
  id: string;
  type: string;
  description: string;
  ipAddress: string;
  location?: string;
  device?: string;
  riskLevel: 'Low' | 'Medium' | 'High';
  timestamp: string;
  resolved: boolean;
  user?: {
    id: string;
    name: string;
    email: string;
    role: string;
  };
}

interface ActiveSession {
  id: string;
  ipAddress: string;
  location?: string;
  device?: string;
  browser?: string;
  lastActivity: string;
  status: string;
  duration?: string;
  user?: {
    id: string;
    name: string;
    email: string;
    role: string;
  };
}

export default function AdminSecurityPage() {
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [activeTab, setActiveTab] = useState('events');
  
  const [securityEvents, setSecurityEvents] = useState<SecurityEvent[]>([]);
  const [activeSessions, setActiveSessions] = useState<ActiveSession[]>([]);

  useEffect(() => {
    fetchSecurityData();
  }, []);

  const fetchSecurityData = async () => {
    try {
      const isRefresh = !loading;
      if (isRefresh) setRefreshing(true);

      // Fetch security events and sessions
      const [eventsRes, sessionsRes] = await Promise.all([
        fetch('/api/admin/security?type=events', { credentials: 'include' }),
        fetch('/api/admin/security?type=sessions', { credentials: 'include' })
      ]);

      if (eventsRes.ok) {
        const eventsData = await eventsRes.json();
        // API returns: { success: true, data: [...] }
        const events = eventsData.data || [];
        setSecurityEvents(Array.isArray(events) ? events : []);
      }

      if (sessionsRes.ok) {
        const sessionsData = await sessionsRes.json();
        // API returns: { success: true, data: [...] }
        const sessions = sessionsData.data || [];
        setActiveSessions(Array.isArray(sessions) ? sessions : []);
      }

    } catch (error) {
      console.error('Error fetching security data:', error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const getRiskLevelColor = (level: string) => {
    switch (level.toLowerCase()) {
      case 'high':
        return 'bg-red-100 text-red-800';
      case 'medium':
        return 'bg-yellow-100 text-yellow-800';
      case 'low':
        return 'bg-green-100 text-green-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const getRiskLevelIcon = (level: string) => {
    switch (level.toLowerCase()) {
      case 'high':
        return <AlertTriangle className="h-3 w-3" />;
      case 'medium':
        return <Clock className="h-3 w-3" />;
      case 'low':
        return <CheckCircle className="h-3 w-3" />;
      default:
        return <Shield className="h-3 w-3" />;
    }
  };

  const getDeviceIcon = (device?: string) => {
    if (!device) return <Monitor className="h-4 w-4" />;
    
    const deviceLower = device.toLowerCase();
    if (deviceLower.includes('mobile') || deviceLower.includes('phone')) {
      return <Smartphone className="h-4 w-4" />;
    }
    return <Monitor className="h-4 w-4" />;
  };

  const formatDateTime = (dateString: string) => {
    return new Date(dateString).toLocaleString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const formatTimeAgo = (dateString: string) => {
    const now = new Date();
    const date = new Date(dateString);
    const diffInMinutes = Math.floor((now.getTime() - date.getTime()) / (1000 * 60));
    
    if (diffInMinutes < 60) {
      return `${diffInMinutes}m ago`;
    } else if (diffInMinutes < 1440) {
      return `${Math.floor(diffInMinutes / 60)}h ago`;
    } else {
      return `${Math.floor(diffInMinutes / 1440)}d ago`;
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50">
        <div className="p-8">
          <div className="flex items-center justify-center h-64">
            <div className="flex items-center space-x-2">
              <Loader2 className="h-6 w-6 animate-spin text-blue-600" />
              <span className="text-lg text-gray-600">Loading security data...</span>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="p-8">
        {/* Header */}
        <div className="mb-8">
            <div className="flex items-center justify-between">
              <div>
              <h1 className="text-3xl font-bold text-gray-900">Security Center</h1>
              <p className="text-gray-600">Monitor system security and user activity</p>
            </div>

            <div className="flex items-center space-x-3">
              <button
                onClick={() => fetchSecurityData()}
                disabled={refreshing}
                className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 flex items-center space-x-2 disabled:opacity-50"
              >
                <RefreshCw className={`h-4 w-4 ${refreshing ? 'animate-spin' : ''}`} />
                <span>{refreshing ? 'Refreshing...' : 'Refresh'}</span>
              </button>
            </div>
          </div>
        </div>

        {/* Security Metrics */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Security Events</p>
                <p className="text-2xl font-bold text-gray-900 mt-1">{securityEvents.length}</p>
              </div>
              <div className="p-3 bg-red-100 rounded-lg">
                <AlertTriangle className="h-6 w-6 text-red-600" />
          </div>
        </div>
      </div>

          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Active Sessions</p>
                <p className="text-2xl font-bold text-gray-900 mt-1">{activeSessions.length}</p>
              </div>
              <div className="p-3 bg-green-100 rounded-lg">
                <Users className="h-6 w-6 text-green-600" />
              </div>
            </div>
          </div>

          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">High Risk Events</p>
                <p className="text-2xl font-bold text-gray-900 mt-1">
                  {securityEvents.filter(e => e.riskLevel === 'High').length}
                </p>
              </div>
              <div className="p-3 bg-orange-100 rounded-lg">
                <Shield className="h-6 w-6 text-orange-600" />
              </div>
            </div>
          </div>

          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Resolved Events</p>
                <p className="text-2xl font-bold text-gray-900 mt-1">
                  {securityEvents.filter(e => e.resolved).length}
                </p>
              </div>
              <div className="p-3 bg-blue-100 rounded-lg">
                <CheckCircle className="h-6 w-6 text-blue-600" />
              </div>
            </div>
          </div>
        </div>

        {/* Tabs */}
        <div className="mb-8">
          <div className="border-b border-gray-200">
            <nav className="-mb-px flex space-x-8">
              <button
                onClick={() => setActiveTab('events')}
                className={`py-2 px-1 border-b-2 font-medium text-sm ${
                  activeTab === 'events'
                    ? 'border-blue-500 text-blue-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
              >
                <AlertTriangle className="h-5 w-5 inline mr-2" />
                Security Events
              </button>
              <button
                onClick={() => setActiveTab('sessions')}
                className={`py-2 px-1 border-b-2 font-medium text-sm ${
                  activeTab === 'sessions'
                    ? 'border-blue-500 text-blue-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
              >
                <Activity className="h-5 w-5 inline mr-2" />
                Active Sessions
            </button>
            </nav>
          </div>
        </div>

        {/* Security Events */}
        {activeTab === 'events' && (
          <div className="bg-white rounded-xl shadow-sm border border-gray-200">
            <div className="p-6 border-b border-gray-200">
              <h3 className="text-lg font-semibold text-gray-900">Security Events</h3>
      </div>
      <div className="overflow-x-auto">
              {securityEvents.length > 0 ? (
        <table className="w-full">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Event</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">User</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Location</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Risk Level</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Time</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Status</th>
            </tr>
          </thead>
                  <tbody className="divide-y divide-gray-200">
            {securityEvents.map((event) => (
              <tr key={event.id} className="hover:bg-gray-50">
                <td className="px-6 py-4">
                  <div>
                    <div className="text-sm font-medium text-gray-900">{event.type}</div>
                    <div className="text-sm text-gray-500">{event.description}</div>
                            <div className="text-xs text-gray-400 mt-1 flex items-center">
                              <Globe className="h-3 w-3 mr-1" />
                              {event.ipAddress}
                            </div>
                  </div>
                </td>
                <td className="px-6 py-4">
                          {event.user ? (
                  <div>
                              <div className="text-sm text-gray-900">{event.user.name}</div>
                    <div className="text-sm text-gray-500">{event.user.email}</div>
                              <div className="text-xs text-gray-400">{event.user.role}</div>
                  </div>
                          ) : (
                            <span className="text-sm text-gray-500">Unknown User</span>
                          )}
                </td>
                <td className="px-6 py-4">
                          <div className="flex items-center text-sm text-gray-900">
                            <MapPin className="h-4 w-4 mr-2 text-gray-400" />
                            <div>
                              <div>{event.location || 'Unknown Location'}</div>
                              {event.device && (
                                <div className="flex items-center text-xs text-gray-500 mt-1">
                                  {getDeviceIcon(event.device)}
                                  <span className="ml-1">{event.device}</span>
                                </div>
                              )}
                            </div>
                          </div>
                </td>
                <td className="px-6 py-4">
                          <span className={`inline-flex items-center px-2 py-1 text-xs font-semibold rounded-full ${getRiskLevelColor(event.riskLevel)}`}>
                            {getRiskLevelIcon(event.riskLevel)}
                            <span className="ml-1">{event.riskLevel}</span>
                  </span>
                </td>
                <td className="px-6 py-4 text-sm text-gray-900">
                          {formatDateTime(event.timestamp)}
                          <div className="text-xs text-gray-500">{formatTimeAgo(event.timestamp)}</div>
                </td>
                <td className="px-6 py-4">
                          {event.resolved ? (
                            <span className="inline-flex items-center px-2 py-1 text-xs font-semibold rounded-full bg-green-100 text-green-800">
                              <CheckCircle className="h-3 w-3 mr-1" />
                              Resolved
                            </span>
                          ) : (
                            <span className="inline-flex items-center px-2 py-1 text-xs font-semibold rounded-full bg-red-100 text-red-800">
                              <XCircle className="h-3 w-3 mr-1" />
                              Open
                            </span>
                          )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
              ) : (
                <div className="p-8 text-center">
                  <Shield className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                  <h3 className="text-lg font-medium text-gray-900 mb-2">No security events</h3>
                  <p className="text-gray-500">Your system is secure. No recent security events detected.</p>
                </div>
              )}
      </div>
    </div>
        )}

        {/* Active Sessions */}
        {activeTab === 'sessions' && (
    <div className="bg-white rounded-xl shadow-sm border border-gray-200">
      <div className="p-6 border-b border-gray-200">
              <h3 className="text-lg font-semibold text-gray-900">Active Sessions</h3>
      </div>
      <div className="overflow-x-auto">
              {activeSessions.length > 0 ? (
        <table className="w-full">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">User</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Location</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Device</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Last Activity</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Duration</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Status</th>
            </tr>
          </thead>
                  <tbody className="divide-y divide-gray-200">
            {activeSessions.map((session) => (
              <tr key={session.id} className="hover:bg-gray-50">
                <td className="px-6 py-4">
                          {session.user ? (
                  <div>
                    <div className="text-sm font-medium text-gray-900">{session.user.name}</div>
                    <div className="text-sm text-gray-500">{session.user.email}</div>
                              <div className="text-xs text-gray-400">{session.user.role}</div>
                  </div>
                          ) : (
                            <span className="text-sm text-gray-500">Unknown User</span>
                          )}
                </td>
                <td className="px-6 py-4">
                          <div className="flex items-center text-sm text-gray-900">
                            <MapPin className="h-4 w-4 mr-2 text-gray-400" />
                    <div>
                              <div>{session.location || 'Unknown Location'}</div>
                              <div className="text-xs text-gray-500 flex items-center mt-1">
                                <Globe className="h-3 w-3 mr-1" />
                                {session.ipAddress}
                              </div>
                    </div>
                  </div>
                </td>
                <td className="px-6 py-4">
                          <div className="flex items-center text-sm text-gray-900">
                            {getDeviceIcon(session.device)}
                            <div className="ml-2">
                              <div>{session.device || 'Unknown Device'}</div>
                              {session.browser && (
                                <div className="text-xs text-gray-500">{session.browser}</div>
                              )}
                    </div>
                  </div>
                </td>
                <td className="px-6 py-4 text-sm text-gray-900">
                          {formatDateTime(session.lastActivity)}
                          <div className="text-xs text-gray-500">{formatTimeAgo(session.lastActivity)}</div>
                </td>
                <td className="px-6 py-4 text-sm text-gray-900">
                          {session.duration || 'N/A'}
                </td>
                <td className="px-6 py-4">
                          <span className={`inline-flex items-center px-2 py-1 text-xs font-semibold rounded-full ${
                            session.status === 'Active' ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'
                          }`}>
                            <Activity className="h-3 w-3 mr-1" />
                            {session.status}
                          </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
              ) : (
                <div className="p-8 text-center">
                  <Activity className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                  <h3 className="text-lg font-medium text-gray-900 mb-2">No active sessions</h3>
                  <p className="text-gray-500">No user sessions are currently active.</p>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}