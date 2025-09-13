import React, { useState, useEffect } from 'react';
import {
  Card,
  Typography,
  Button,
  Statistic,
  Spin,
  message,
  Select,
  DatePicker,
  Table,
  Tag,
  Progress
} from 'antd';
import {
  BarChartOutlined,
  DownloadOutlined,
  UserOutlined,
  MailOutlined,
  ClockCircleOutlined,
  SecurityScanOutlined,
  ReloadOutlined
} from '@ant-design/icons';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  BarChart,
  Bar
} from 'recharts';
import PageHeader from '../../components/common/PageHeader';
import analyticsService from '../../services/analytics/analyticsService';
import { useEmail } from '../../contexts/email/EmailContext';

const { Title, Text } = Typography;
const { RangePicker } = DatePicker;
const { Option } = Select;

const Analytics = () => {
  const { emailAccounts } = useEmail();
  const [loading, setLoading] = useState(false);
  const [analyticsData, setAnalyticsData] = useState({
    overview: null,
    senderStats: [],
    domainStats: [],
    espStats: [],
    timeDelta: [],
    security: null,
    volumeTrends: []
  });
  const [selectedAccount, setSelectedAccount] = useState(null);
  const [dateRange, setDateRange] = useState(null);
  const [period, setPeriod] = useState('30d');

  // Load analytics data
  const loadAnalyticsData = async () => {
    setLoading(true);
    try {
      const params = {
        accountId: selectedAccount,
        period: period,
        dateFrom: dateRange?.[0]?.toISOString(),
        dateTo: dateRange?.[1]?.toISOString()
      };

      const [
        overview,
        senderStats,
        domainStats,
        espStats,
        timeDelta,
        security,
        volumeTrends
      ] = await Promise.allSettled([
        analyticsService.getOverview(params),
        analyticsService.getSenderStats(params),
        analyticsService.getDomainStats(params),
        analyticsService.getESPStats(params),
        analyticsService.getTimeDeltaAnalysis(params),
        analyticsService.getSecurityAnalysis(params),
        analyticsService.getEmailVolumeTrends(params)
      ]);

      const newAnalyticsData = {
        overview: overview.status === 'fulfilled' ? overview.value.data.overview : null,
        senderStats: senderStats.status === 'fulfilled' ? senderStats.value.data.senderAnalytics || [] : [],
        domainStats: domainStats.status === 'fulfilled' ? domainStats.value.data.domainAnalytics || [] : [],
        espStats: espStats.status === 'fulfilled' ? espStats.value.data.espAnalytics || [] : [],
        timeDelta: timeDelta.status === 'fulfilled' ? timeDelta.value.data.timeDeltaAnalytics || [] : [],
        security: security.status === 'fulfilled' ? security.value.data.securityAnalytics : null,
        volumeTrends: volumeTrends.status === 'fulfilled' ? volumeTrends.value.data.volumeTrends || [] : []
      };

      setAnalyticsData(newAnalyticsData);
    } catch (error) {
      console.error('Error loading analytics:', error);
      message.error('Failed to load analytics data');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAnalyticsData();
  }, [selectedAccount, period, dateRange]);

  // Export handler
  const handleExport = async () => {
    try {
      const params = {
        accountId: selectedAccount,
        period: period,
        dateFrom: dateRange?.[0]?.toISOString(),
        dateTo: dateRange?.[1]?.toISOString(),
        format: 'csv'
      };

      const response = await analyticsService.generateCustomReport(params);
      const blob = new Blob([response.data], { type: 'text/csv' });
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `email-analytics-${new Date().toISOString().split('T')[0]}.csv`;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);

      message.success('Analytics report exported successfully');
    } catch (error) {
      console.error('Export error:', error);
      message.error('Failed to export analytics report');
    }
  };

  // Table columns
  const senderColumns = [
    {
      title: 'Sender',
      dataIndex: 'sender',
      key: 'sender',
      render: (sender) => (
        <div>
          <Text strong>{sender.email}</Text>
          <br />
          <Text type="secondary" style={{ fontSize: '12px' }}>{sender.name || 'Unknown'}</Text>
        </div>
      ),
    },
    {
      title: 'Emails',
      dataIndex: 'count',
      key: 'count',
      render: (count) => <Tag color="blue">{count}</Tag>,
    },
    {
      title: 'Percentage',
      dataIndex: 'percentage',
      key: 'percentage',
      render: (percentage) => (
        <Progress percent={percentage} size="small" strokeColor="#1890ff" showInfo={false} />
      ),
    },
  ];

  const domainColumns = [
    {
      title: 'Domain',
      dataIndex: 'domain',
      key: 'domain',
      render: (domain) => <Tag color="green">{domain}</Tag>,
    },
    {
      title: 'Emails',
      dataIndex: 'count',
      key: 'count',
    },
    {
      title: 'ESP',
      dataIndex: 'esp',
      key: 'esp',
      render: (esp) => <Tag color="purple">{esp || 'Unknown'}</Tag>,
    },
  ];

  return (
    <div className="container-fluid p-3" style={{ backgroundColor: "#c19e9e" }}>

      <PageHeader
        title="Analytics"
        subtitle="Email analytics and insights"
        extra={[
          <div key="actions" className="d-flex flex-wrap gap-2">
            <Button icon={<ReloadOutlined />} onClick={loadAnalyticsData} loading={loading}>
              Refresh
            </Button>
            <Button icon={<DownloadOutlined />} onClick={handleExport} disabled={loading}>
              Export Report
            </Button>
          </div>
        ]}
      />

      {/* Filters */}
      <Card className="mb-3">
        <div className="row g-3 align-items-end">
          <div className="col-md-4">
            <Text strong>Email Account:</Text>
            <Select
              className="w-100 mt-1"
              placeholder="All Accounts"
              value={selectedAccount}
              onChange={setSelectedAccount}
              allowClear
            >
              {emailAccounts?.map(account => (
                <Option key={account._id} value={account._id}>
                  {account.name} ({account.email})
                </Option>
              ))}
            </Select>
          </div>
          <div className="col-md-4">
            <Text strong>Period:</Text>
            <Select className="w-100 mt-1" value={period} onChange={setPeriod}>
              <Option value="7d">Last 7 days</Option>
              <Option value="30d">Last 30 days</Option>
              <Option value="90d">Last 90 days</Option>
              <Option value="1y">Last year</Option>
            </Select>
          </div>
          <div className="col-md-4">
            <Text strong>Custom Date Range:</Text>
            <RangePicker className="w-100 mt-1" value={dateRange} onChange={setDateRange} />
          </div>
        </div>
      </Card>

      {loading ? (
        <div className="text-center p-5">
          <Spin size="large" />
          <div className="mt-3">
            <Text type="secondary">Loading analytics data...</Text>
          </div>
        </div>
      ) : (
        <>
          {/* Overview Stats */}
          {analyticsData.overview ? (
            <>
              <div className="row g-3 mb-3">
                <div className="col-md-3"><Card><Statistic title="Total Emails" value={analyticsData.overview.totalEmails || 0} prefix={<MailOutlined />} /></Card></div>
                <div className="col-md-3"><Card><Statistic title="Total Accounts" value={analyticsData.overview.totalAccounts || 0} prefix={<UserOutlined />} /></Card></div>
                <div className="col-md-3"><Card><Statistic title="Active Accounts" value={analyticsData.overview.activeAccounts || 0} prefix={<ClockCircleOutlined />} /></Card></div>
                <div className="col-md-3"><Card><Statistic title="Storage Used" value={analyticsData.overview.storageUsed || 0} suffix="MB" prefix={<SecurityScanOutlined />} /></Card></div>
              </div>
            </>
          ) : (
            <Card className="text-center p-5 mb-3">
              <Text type="secondary" style={{ fontSize: '16px' }}>
                No analytics data available. This could be because:
              </Text>
              <ul className="text-start mx-auto mt-3" style={{ maxWidth: '400px' }}>
                <li>No emails have been synced yet</li>
                <li>The selected date range has no data</li>
                <li>Email accounts are not properly configured</li>
              </ul>
            </Card>
          )}

          {/* Charts */}
          <div className="row g-3 mb-3">
            <div className="col-md-6">
              <Card title="Email Volume Trends" extra={<BarChartOutlined />}>
                {analyticsData.volumeTrends.length > 0 ? (
                  <LineChart width={400} height={300} data={analyticsData.volumeTrends}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="date" />
                    <YAxis />
                    <Tooltip />
                    <Legend />
                    <Line type="monotone" dataKey="count" stroke="#1890ff" strokeWidth={2} />
                  </LineChart>
                ) : (
                  <div className="text-center p-5">
                    <Text type="secondary">No volume data available</Text>
                  </div>
                )}
              </Card>
            </div>
            <div className="col-md-6">
              <Card title="Top Senders">
                {analyticsData.senderStats.length > 0 ? (
                  <Table
                    dataSource={analyticsData.senderStats.slice(0, 5)}
                    columns={senderColumns}
                    pagination={false}
                    size="small"
                  />
                ) : (
                  <div className="text-center p-5">
                    <Text type="secondary">No sender data available</Text>
                  </div>
                )}
              </Card>
            </div>
          </div>
        </>
      )}
    </div>
  );
};

export default Analytics;
