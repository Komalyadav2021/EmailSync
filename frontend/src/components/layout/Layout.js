import React, { useState, useEffect } from 'react';
import { Layout as AntLayout, Menu, Button, Avatar, Dropdown, Space, Typography } from 'antd';
import { 
  MenuFoldOutlined, 
  MenuUnfoldOutlined, 
  UserOutlined, 
  LogoutOutlined,
  SettingOutlined,
  MailOutlined,
  BarChartOutlined,
  SearchOutlined,
  SyncOutlined,
  MenuOutlined,
  CloseOutlined
} from '@ant-design/icons';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../contexts/auth/AuthContext';
import styles from './Layout.module.css';

const { Header, Sider, Content } = AntLayout;
const { Text } = Typography;

const Layout = ({ children }) => {
  const [collapsed, setCollapsed] = useState(false);
  const [mobileSidebarVisible, setMobileSidebarVisible] = useState(false);
  const [isMobile, setIsMobile] = useState(false);

  const navigate = useNavigate();
  const location = useLocation();
  const { user, logout } = useAuth();

  // Detect screen size
  useEffect(() => {
    const handleResize = () => {
      setIsMobile(window.innerWidth < 992);
      if (window.innerWidth >= 992) {
        setMobileSidebarVisible(false);
      }
    };
    handleResize();
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  // Menu items
  const menuItems = [
    { key: '/dashboard', icon: <BarChartOutlined />, label: 'Dashboard' },
    { key: '/emails', icon: <MailOutlined />, label: 'Emails' },
    { key: '/email-accounts', icon: <SyncOutlined />, label: 'Email Accounts' },
    { key: '/analytics', icon: <BarChartOutlined />, label: 'Analytics' },
    { key: '/search', icon: <SearchOutlined />, label: 'Search' },
  ];

  const userMenuItems = [
    { key: 'profile', icon: <UserOutlined />, label: 'Profile' },
    { key: 'settings', icon: <SettingOutlined />, label: 'Settings' },
    { type: 'divider' },
    { key: 'logout', icon: <LogoutOutlined />, label: 'Logout', danger: true },
  ];

  const handleMenuClick = ({ key }) => {
    navigate(key);
    if (isMobile) setMobileSidebarVisible(false); // close sidebar after navigation on mobile
  };

  const handleUserMenuClick = ({ key }) => {
    switch (key) {
      case 'profile': navigate('/profile'); break;
      case 'settings': navigate('/settings'); break;
      case 'logout': logout(); break;
      default: break;
    }
  };

  return (
    <AntLayout className={styles.layout}>
      {/* Sidebar */}
      <Sider
        trigger={null}
        collapsible
        collapsed={collapsed}
        className={`${styles.sider} ${isMobile && mobileSidebarVisible ? styles.siderMobileOpen : ''}`}
        width={250}
        collapsedWidth={80}
        style={
          isMobile 
            ? { position: 'fixed', zIndex: 1000, height: '100vh', left: mobileSidebarVisible ? 0 : -250, transition: 'left 0.3s' } 
            : {}
        }
      >
        {/* Close button only in mobile */}
        {isMobile && (
          <div className={styles.closeBtn}>
            <Button
              type="text"
              icon={<CloseOutlined />}
              onClick={() => setMobileSidebarVisible(false)}
            />
          </div>
        )}

        <div className={styles.logo}>
          {collapsed ? (
            <MailOutlined className={styles.logoIcon} />
          ) : (
            <div className={styles.logoText}>
              <MailOutlined className={styles.logoIcon} />
              <span>SyncEmail</span>
            </div>
          )}
        </div>

        <Menu
          theme="dark"
          mode="inline"
          selectedKeys={[location.pathname]}
          items={menuItems}
          onClick={handleMenuClick}
          className={styles.menu}
        />
      </Sider>

      {/* Overlay for mobile */}
      {isMobile && mobileSidebarVisible && (
        <div 
          className={styles.overlay} 
          onClick={() => setMobileSidebarVisible(false)} 
        />
      )}

      <AntLayout>
        <Header className={styles.header}>
          <div className={styles.headerLeft}>
            {isMobile ? (
              <Button
                type="text"
                icon={<MenuOutlined />}
                onClick={() => setMobileSidebarVisible(!mobileSidebarVisible)}
                className={styles.trigger}
              />
            ) : (
              <Button
                type="text"
                icon={collapsed ? <MenuUnfoldOutlined /> : <MenuFoldOutlined />}
                onClick={() => setCollapsed(!collapsed)}
                className={styles.trigger}
              />
            )}
          </div>

          <div className={styles.headerRight}>
            <Space>
              <Text className={styles.welcomeText}>
                Heyy, {user?.name || user?.email}
              </Text>

              <Dropdown
                menu={{
                  items: userMenuItems,
                  onClick: handleUserMenuClick,
                }}
                placement="bottomRight"
                arrow
              >
                <Avatar 
                  size="small" 
                  icon={<UserOutlined />}
                  className={styles.avatar}
                />
              </Dropdown>
            </Space>
          </div>
        </Header>

        <Content className={styles.content}>
          <div className={styles.contentInner}>
            {children}
          </div>
        </Content>
      </AntLayout>
    </AntLayout>
  );
};

export default Layout;
