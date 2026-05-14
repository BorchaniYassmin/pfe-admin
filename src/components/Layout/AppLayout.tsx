import React from 'react';
import { Layout, Menu, Avatar, Button, Space, Typography } from 'antd';
import {
  DashboardOutlined,
  FileTextOutlined,
  LogoutOutlined,
  UserOutlined,
} from '@ant-design/icons';
import { Outlet, useNavigate, useLocation } from 'react-router-dom';
import { useAuthStore } from '../../store/authStore';

const { Sider, Header, Content } = Layout;
const { Text } = Typography;

const AppLayout: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const admin = useAuthStore((s) => s.admin);
  const logout = useAuthStore((s) => s.logout);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const selectedKey = location.pathname.startsWith('/requests')
    ? '/requests'
    : '/dashboard';

  return (
    <Layout style={{ minHeight: '100vh' }}>
      <Sider
        width={230}
        style={{
          background: '#1a3a5c',
          position: 'fixed',
          height: '100vh',
          left: 0,
          top: 0,
          bottom: 0,
          zIndex: 100,
        }}
      >
        <div
          style={{
            padding: '24px 20px 20px',
            borderBottom: '1px solid rgba(255,255,255,0.1)',
          }}
        >
          <div
            style={{
              color: '#fff',
              fontSize: 18,
              fontWeight: 800,
              letterSpacing: 0.5,
            }}
          >
            Attijari Bank
          </div>
          <div style={{ color: 'rgba(255,255,255,0.55)', fontSize: 12, marginTop: 2 }}>
            Admin EER
          </div>
        </div>

        <Menu
          mode="inline"
          selectedKeys={[selectedKey]}
          style={{
            background: '#1a3a5c',
            border: 'none',
            marginTop: 8,
          }}
          theme="dark"
          items={[
            {
              key: '/dashboard',
              icon: <DashboardOutlined />,
              label: 'Dashboard',
              onClick: () => navigate('/dashboard'),
            },
            {
              key: '/requests',
              icon: <FileTextOutlined />,
              label: 'Demandes',
              onClick: () => navigate('/requests'),
            },
          ]}
        />
      </Sider>

      <Layout style={{ marginLeft: 230 }}>
        <Header
          style={{
            background: '#fff',
            padding: '0 24px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'flex-end',
            boxShadow: '0 2px 8px rgba(0,0,0,0.08)',
            position: 'sticky',
            top: 0,
            zIndex: 99,
            height: 64,
          }}
        >
          <Space size={16}>
            <Avatar
              style={{ background: '#1a3a5c' }}
              icon={<UserOutlined />}
              size={36}
            />
            <Text strong style={{ color: '#1a3a5c' }}>
              {admin ? `${admin.firstName} ${admin.lastName}` : 'Administrateur'}
            </Text>
            <Button
              icon={<LogoutOutlined />}
              onClick={handleLogout}
              style={{ borderColor: '#e74c3c', color: '#e74c3c' }}
            >
              Déconnexion
            </Button>
          </Space>
        </Header>

        <Content
          style={{
            background: '#f0f2f5',
            padding: 24,
            minHeight: 'calc(100vh - 64px)',
          }}
        >
          <Outlet />
        </Content>
      </Layout>
    </Layout>
  );
};

export default AppLayout;
