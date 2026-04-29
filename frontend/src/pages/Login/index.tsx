import { Form, Input, Button, Card, message } from 'antd'
import { UserOutlined, LockOutlined } from '@ant-design/icons'
import { useNavigate } from 'react-router-dom'
import { authApi } from '../../api'

interface LoginForm {
  username: string
  password: string
}

const Login = () => {
  const navigate = useNavigate()
  const [form] = Form.useForm<LoginForm>()

  const onFinish = async (values: LoginForm) => {
    try {
      const res = await authApi.login(values.username, values.password)
      if (res.code === 200) {
        const { token, username, name } = res.data
        localStorage.setItem('token', token)
        localStorage.setItem('userInfo', JSON.stringify({ username, name }))
        message.success('登录成功')
        navigate('/')
      }
    } catch (error) {
      console.error('登录失败:', error)
    }
  }

  return (
    <div className="login-container">
      <div className="login-box">
        <h2 className="login-title">图书借阅管理系统</h2>
        <Card>
          <Form
            form={form}
            name="login"
            onFinish={onFinish}
            autoComplete="off"
            size="large"
          >
            <Form.Item
              name="username"
              rules={[{ required: true, message: '请输入用户名' }]}
            >
              <Input prefix={<UserOutlined />} placeholder="用户名" />
            </Form.Item>

            <Form.Item
              name="password"
              rules={[{ required: true, message: '请输入密码' }]}
            >
              <Input.Password prefix={<LockOutlined />} placeholder="密码" />
            </Form.Item>

            <Form.Item>
              <Button type="primary" htmlType="submit" block>
                登录
              </Button>
            </Form.Item>
          </Form>
          <p style={{ textAlign: 'center', color: '#999', fontSize: '12px' }}>
            默认账号: admin / admin123
          </p>
        </Card>
      </div>
    </div>
  )
}

export default Login
