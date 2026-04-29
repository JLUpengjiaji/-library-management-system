import { Outlet, useNavigate, useLocation } from 'react-router-dom'
import { Layout, Menu, Dropdown, Avatar, Button, message } from 'antd'
import { 
  BookOutlined, 
  TeamOutlined, 
  HistoryOutlined, 
  LogoutOutlined, 
  UserOutlined 
} from '@ant-design/icons'
import type { MenuProps } from 'antd'

const { Header, Sider, Content } = Layout

const MainLayout = () => {
  const navigate = useNavigate()
  const location = useLocation()

  const userInfo = JSON.parse(localStorage.getItem('userInfo') || '{}')

  const menuItems: MenuProps['items'] = [
    {
      key: '/',
      icon: <BookOutlined />,
      label: '图书管理',
      onClick: () => navigate('/')
    },
    {
      key: '/readers',
      icon: <TeamOutlined />,
      label: '读者管理',
      onClick: () => navigate('/readers')
    },
    {
      key: '/records',
      icon: <HistoryOutlined />,
      label: '借阅记录',
      onClick: () => navigate('/records')
    }
  ]

  const userMenuItems: MenuProps['items'] = [
    {
      key: 'logout',
      icon: <LogoutOutlined />,
      label: '退出登录',
      onClick: () => {
        localStorage.removeItem('token')
        localStorage.removeItem('userInfo')
        message.success('已退出登录')
        navigate('/login')
      }
    }
  ]

  return (
    <Layout style={{ minHeight: '100vh' }}>
      <Header style={{ display: 'flex', alignItems: 'center', padding: '0 24px' }}>
        <div style={{ color: 'white', fontSize: '20px', fontWeight: 'bold' }}>
          图书借阅管理系统
        </div>
        <div style={{ marginLeft: 'auto' }}>
          <Dropdown menu={{ items: userMenuItems }} placement="bottomRight">
            <Button type="text" style={{ color: 'white', height: '48px' }}>
              <Avatar size="small" icon={<UserOutlined />} style={{ marginRight: 8 }} />
              {userInfo.name || userInfo.username}
            </Button>
          </Dropdown>
        </div>
      </Header>
      <Layout>
        <Sider width={200} theme="light">
          <Menu
            mode="inline"
            selectedKeys={[location.pathname]}
            items={menuItems}
            style={{ height: '100%', borderRight: 0 }}
          />
        </Sider>
        <Layout style={{ padding: '24px' }}>
          <Content
            style={{
              background: '#fff',
              padding: 24,
              margin: 0,
              minHeight: 280,
              borderRadius: 4
            }}
          >
            <Outlet />
          </Content>
        </Layout>
      </Layout>
    </Layout>
  )
}

export default MainLayout
