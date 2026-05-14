import React, { useEffect, useState, useCallback } from 'react';
import { Row, Col, Card, Spin, Typography, message } from 'antd';
import {
  FileTextOutlined,
  ClockCircleOutlined,
  SendOutlined,
  EyeOutlined,
  CheckCircleOutlined,
  CloseCircleOutlined,
  CalendarOutlined,
} from '@ant-design/icons';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Cell,
} from 'recharts';
import { getDashboardStats } from '../services/requestService';
import { DashboardStats } from '../types';

const { Title } = Typography;

interface KpiConfig {
  key: keyof DashboardStats;
  label: string;
  icon: React.ReactNode;
  color: string;
}

const kpiConfigs: KpiConfig[] = [
  {
    key: 'total',
    label: 'Total demandes',
    icon: <FileTextOutlined style={{ fontSize: 24 }} />,
    color: '#1a3a5c',
  },
  {
    key: 'pending',
    label: 'En attente',
    icon: <ClockCircleOutlined style={{ fontSize: 24 }} />,
    color: '#8c8c8c',
  },
  {
    key: 'submitted',
    label: 'Soumises',
    icon: <SendOutlined style={{ fontSize: 24 }} />,
    color: '#fa8c16',
  },
  {
    key: 'underReview',
    label: 'En examen',
    icon: <EyeOutlined style={{ fontSize: 24 }} />,
    color: '#722ed1',
  },
  {
    key: 'approved',
    label: 'Approuvées',
    icon: <CheckCircleOutlined style={{ fontSize: 24 }} />,
    color: '#27ae60',
  },
  {
    key: 'rejected',
    label: 'Rejetées',
    icon: <CloseCircleOutlined style={{ fontSize: 24 }} />,
    color: '#e74c3c',
  },
  {
    key: 'todaySubmissions',
    label: "Soumissions aujourd'hui",
    icon: <CalendarOutlined style={{ fontSize: 24 }} />,
    color: '#2e86c1',
  },
];

const DashboardPage: React.FC = () => {
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [loading, setLoading] = useState(true);

  const fetchStats = useCallback(async () => {
    setLoading(true);
    try {
      const data = await getDashboardStats();
      setStats(data);
    } catch {
      message.error('Impossible de charger les statistiques');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchStats();
  }, [fetchStats]);

  const chartData = stats
    ? [
        { name: 'En attente', value: stats.pending, color: '#8c8c8c' },
        { name: 'Soumises', value: stats.submitted, color: '#fa8c16' },
        { name: 'En examen', value: stats.underReview, color: '#722ed1' },
        { name: 'Approuvées', value: stats.approved, color: '#27ae60' },
        { name: 'Rejetées', value: stats.rejected, color: '#e74c3c' },
      ]
    : [];

  if (loading) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: 400 }}>
        <Spin size="large" />
      </div>
    );
  }

  return (
    <div>
      <Title level={3} style={{ color: '#1a3a5c', marginBottom: 24 }}>
        Tableau de bord
      </Title>

      <Row gutter={[16, 16]}>
        {kpiConfigs.map((kpi) => (
          <Col xs={24} sm={12} md={8} lg={6} key={kpi.key}>
            <Card
              style={{
                borderRadius: 10,
                borderTop: `4px solid ${kpi.color}`,
                boxShadow: '0 2px 8px rgba(0,0,0,0.07)',
              }}
              bodyStyle={{ padding: '20px 24px' }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
                <div
                  style={{
                    color: kpi.color,
                    background: `${kpi.color}18`,
                    borderRadius: 10,
                    padding: 12,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  {kpi.icon}
                </div>
                <div>
                  <div style={{ color: '#8c8c8c', fontSize: 13, marginBottom: 2 }}>
                    {kpi.label}
                  </div>
                  <div
                    style={{
                      fontSize: 28,
                      fontWeight: 700,
                      color: '#1a3a5c',
                      lineHeight: 1.2,
                    }}
                  >
                    {stats ? stats[kpi.key] : 0}
                  </div>
                </div>
              </div>
            </Card>
          </Col>
        ))}
      </Row>

      <Card
        style={{
          marginTop: 32,
          borderRadius: 10,
          boxShadow: '0 2px 8px rgba(0,0,0,0.07)',
        }}
        title={
          <span style={{ color: '#1a3a5c', fontWeight: 600 }}>
            Répartition des demandes par statut
          </span>
        }
      >
        <ResponsiveContainer width="100%" height={320}>
          <BarChart
            data={chartData}
            margin={{ top: 10, right: 30, left: 0, bottom: 5 }}
          >
            <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
            <XAxis dataKey="name" tick={{ fill: '#595959', fontSize: 13 }} />
            <YAxis tick={{ fill: '#595959', fontSize: 13 }} allowDecimals={false} />
            <Tooltip
              contentStyle={{ borderRadius: 8, border: '1px solid #e8e8e8' }}
              formatter={(value) => [value, 'Demandes']}
            />
            <Bar dataKey="value" radius={[6, 6, 0, 0]}>
              {chartData.map((entry, index) => (
                <Cell key={index} fill={entry.color} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </Card>
    </div>
  );
};

export default DashboardPage;
