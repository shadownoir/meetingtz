import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';

const DashboardPage: React.FC = () => {
  const { user, logout } = useAuth();
  const [activeTab, setActiveTab] = useState('overview');

  return (
    <div className="max-w-6xl mx-auto">
      <div className="bg-white rounded-lg shadow-md p-6 mb-6">
        <div className="flex justify-between items-center mb-6">
          <h1 className="text-2xl font-bold">Dashboard</h1>
          <div>
            <button 
              onClick={logout}
              className="text-gray-600 hover:text-primary transition-colors"
            >
              Sign Out
            </button>
          </div>
        </div>
        
        <div className="bg-gray-50 rounded-lg p-4 mb-6">
          <h2 className="font-semibold mb-2">Welcome back, {user?.fullName}</h2>
          <p className="text-gray-600">
            Use this dashboard to manage your time zone settings and saved configurations.
          </p>
        </div>
        
        {/* Dashboard Tabs */}
        <div className="border-b border-gray-200 mb-6">
          <nav className="flex space-x-8">
            <button
              className={`pb-4 px-1 ${
                activeTab === 'overview'
                  ? 'border-b-2 border-primary font-medium text-primary'
                  : 'text-gray-500 hover:text-gray-700'
              }`}
              onClick={() => setActiveTab('overview')}
            >
              Overview
            </button>
            <button
              className={`pb-4 px-1 ${
                activeTab === 'timezones'
                  ? 'border-b-2 border-primary font-medium text-primary'
                  : 'text-gray-500 hover:text-gray-700'
              }`}
              onClick={() => setActiveTab('timezones')}
            >
              My Time Zones
            </button>
            <button
              className={`pb-4 px-1 ${
                activeTab === 'settings'
                  ? 'border-b-2 border-primary font-medium text-primary'
                  : 'text-gray-500 hover:text-gray-700'
              }`}
              onClick={() => setActiveTab('settings')}
            >
              Settings
            </button>
          </nav>
        </div>
      </div>
      
      {/* Tab Content */}
      <div className="bg-white rounded-lg shadow-md p-6">
        {activeTab === 'overview' && (
          <div>
            <h3 className="text-xl font-semibold mb-4">Your Overview</h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="bg-gray-50 p-4 rounded-lg">
                <div className="text-lg font-medium">Saved Time Zone Sets</div>
                <div className="text-3xl font-bold mt-2">0</div>
              </div>
              <div className="bg-gray-50 p-4 rounded-lg">
                <div className="text-lg font-medium">Recent Sessions</div>
                <div className="text-3xl font-bold mt-2">0</div>
              </div>
              <div className="bg-gray-50 p-4 rounded-lg">
                <div className="text-lg font-medium">Active Favorites</div>
                <div className="text-3xl font-bold mt-2">0</div>
              </div>
            </div>
            
            <div className="mt-8">
              <h4 className="font-semibold mb-4">Quick Actions</h4>
              <div className="flex flex-wrap gap-4">
                <button className="btn btn-primary">New Timezone Set</button>
                <button className="btn bg-gray-200 text-gray-800 hover:bg-gray-300">View Tutorial</button>
              </div>
            </div>
          </div>
        )}
        
        {activeTab === 'timezones' && (
          <div>
            <h3 className="text-xl font-semibold mb-4">My Time Zones</h3>
            <div className="bg-gray-50 border border-dashed border-gray-300 rounded-lg h-64 flex items-center justify-center p-6">
              <div className="text-center">
                <p className="text-gray-500 mb-4">You don't have any saved time zone configurations yet.</p>
                <button className="btn btn-primary">Create Your First Set</button>
              </div>
            </div>
          </div>
        )}
        
        {activeTab === 'settings' && (
          <div>
            <h3 className="text-xl font-semibold mb-4">Account Settings</h3>
            <div className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-4">
                <div className="form-group">
                  <label className="form-label">Name</label>
                  <input type="text" className="input-field" value={user?.fullName || ''} readOnly />
                </div>
                <div className="form-group">
                  <label className="form-label">Email</label>
                  <input type="email" className="input-field" value={user?.email || ''} readOnly />
                </div>
              </div>
              
              <div className="form-group">
                <label className="form-label">Default Working Hours</label>
                <div className="grid grid-cols-2 gap-4">
                  <input type="time" className="input-field" defaultValue="09:00" />
                  <input type="time" className="input-field" defaultValue="17:00" />
                </div>
              </div>
              
              <div className="form-group">
                <label className="form-label">Theme Preference</label>
                <select className="input-field">
                  <option>Light Mode</option>
                  <option>Dark Mode</option>
                  <option>System Default</option>
                </select>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default DashboardPage;
